/**
 * File: lib/Utils/sync-action-utils.js
 * Purpose: Utility module for sync action utils inside Gitplog.
 */












// Module imports.
import { proto } from '../../WAProto/index.js';
import { isLidUser, isPnUser } from '../WABinary/index.js';

// Internal value: BIRTHDAY_RE.
const BIRTHDAY_RE = /^(\d{4}-(\d{2})-(\d{2})|--(\d{2})-(\d{2}))$/;

// Internal value: daysInMonth.
const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();

// Exported value: normalizeContactBirthday.
export const normalizeContactBirthday = (value) => {
    if (value === null || value === undefined || value === '') {
        return null;
    }
    if (typeof value !== 'string') {
        throw new Error('invalid contact birthday: expected a string or null');
    }

    let match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
            throw new Error('invalid contact birthday: date is out of range');
        }
        return `${String(year).padStart(4, '0')}-${match[2]}-${match[3]}`;
    }

    match = value.match(/^--(\d{2})-(\d{2})$/);
    if (match) {
        const month = Number(match[1]);
        const day = Number(match[2]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(2000, month)) {
            throw new Error('invalid contact birthday: date is out of range');
        }
        return `--${match[1]}-${match[2]}`;
    }

    
    match = value.match(/^(\d{2})-(\d{2})$/);
    if (match) {
        const month = Number(match[1]);
        const day = Number(match[2]);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(2000, month)) {
            throw new Error('invalid contact birthday: date is out of range');
        }
        return `--${match[1]}-${match[2]}`;
    }

    throw new Error('invalid contact birthday: use YYYY-MM-DD or --MM-DD');
};

// Exported value: buildContactBirthdayAction.
export const buildContactBirthdayAction = (birthday, contact = {}) => {
    const normalizedBirthday = normalizeContactBirthday(birthday);
    const action = {};

    const fullName = contact.fullName ?? contact.displayName ?? contact.name;
    if (fullName !== undefined) {
        action.fullName = fullName || '';
    }
    const firstName = contact.firstName ?? contact.givenName;
    if (firstName !== undefined) {
        action.firstName = firstName || '';
    }
    const lidJid = contact.lidJid ?? contact.lid;
    if (lidJid !== undefined) {
        action.lidJid = lidJid || undefined;
    }
    const pnJid = contact.pnJid ?? contact.phoneNumber;
    if (pnJid !== undefined) {
        action.pnJid = pnJid || undefined;
    }
    const username = contact.username;
    if (username !== undefined) {
        action.username = username || undefined;
    }
    if (contact.nonE2EeType !== undefined) {
        action.nonE2EeType = contact.nonE2EeType;
    }
    if (contact.saveOnPrimaryAddressbook !== undefined) {
        action.saveOnPrimaryAddressbook = !!contact.saveOnPrimaryAddressbook;
    }
    else {
        action.saveOnPrimaryAddressbook = true;
    }

    if (normalizedBirthday !== null) {
        action.birthday = normalizedBirthday;
    }

    return action;
};





// Exported value: processContactAction.
export const processContactAction = (action, id, logger) => {
    const results = [];
    if (!id) {
        logger?.warn({ hasFullName: !!action.fullName, hasLidJid: !!action.lidJid, hasPnJid: !!action.pnJid }, 'contactAction sync: missing id in index');
        return results;
    }
    const lidJid = action.lidJid;
    const idIsPn = isPnUser(id);
    
    const phoneNumber = idIsPn ? id : action.pnJid || undefined;
    
    results.push({
        event: 'contacts.upsert',
        data: [
            {
                id,
                name: action.fullName || action.firstName || action.username || undefined,
                lid: lidJid || undefined,
                phoneNumber,
                birthday: action.birthday || undefined
            }
        ]
    });
    
    if (lidJid && isLidUser(lidJid) && idIsPn) {
        results.push({
            event: 'lid-mapping.update',
            data: { lid: lidJid, pn: id }
        });
    }
    return results;
};
// Exported value: emitSyncActionResults.
export const emitSyncActionResults = (ev, results) => {
    for (const result of results) {
        if (result.event === 'contacts.upsert') {
            ev.emit('contacts.upsert', result.data);
        }
        else {
            ev.emit('lid-mapping.update', result.data);
        }
    }
};