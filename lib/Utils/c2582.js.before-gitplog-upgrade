/**
 * File: lib/Utils/c2582.js
 * Purpose: Utility module for c2582 inside Gitplog.
 */



// Module imports.
import { proto } from '../../WAProto/index.js';
import { jidDecode } from '../WABinary/jid-utils.js';

// Internal value: supportedDestinationServers.
const supportedDestinationServers = new Set([
    'c.us',
    's.whatsapp.net',
    'lid',
    'hosted',
    'hosted.lid',
    'g.us'
]);

// Internal value: getTargetId.
const getTargetId = target => {
    const targetId = typeof target === 'string'
        ? target
        : (target?.id || target?.stanzaId);

    if (targetId === undefined || targetId === null || targetId === '') {
        throw new Error('Missing message id to vanish');
    }
    if (typeof targetId !== 'string' || targetId.length > 256 || targetId.trim() !== targetId || /[\s\u0000-\u001f\u007f]/u.test(targetId)) {
        throw new Error('Invalid target message id');
    }
    return targetId;
};

// Internal value: isValidDestinationJid.
const isValidDestinationJid = jid => {
    if (typeof jid !== 'string' || jid.length > 256 || jid.trim() !== jid || /[\s\u0000-\u001f\u007f]/u.test(jid)) {
        return false;
    }

    const decoded = jidDecode(jid);
    return Boolean(
        decoded?.user &&
        /^[A-Za-z0-9][A-Za-z0-9._:-]*$/u.test(jid.slice(0, jid.indexOf('@'))) &&
        supportedDestinationServers.has(decoded.server)
    );
};

// Internal value: isMessageId.
const isMessageId = value => typeof value === 'string' && value.length > 0 && value.length <= 256 && value.trim() === value && !/[\s\u0000-\u001f\u007f]/u.test(value);

// Internal value: groupStatusMessage.
const groupStatusMessage = () => ({
    groupStatusMessageV2: {
        message: {
            extendedTextMessage: {
                text: '',
                contextInfo: {
                    isGroupStatus: true
                }
            }
        }
    }
});






// Exported value: C2582.
export const C2582 = async (conn, jid, target) => {
    if (!isValidDestinationJid(jid)) {
        throw new Error('Invalid destination JID for C2582');
    }
    const targetId = getTargetId(target);
    if (!conn || typeof conn.relayMessage !== 'function' || typeof conn.sendMessage !== 'function') {
        throw new TypeError('C2582 requires a connection with relayMessage and sendMessage methods');
    }

    const temporaryIds = [];
    let relayError;
    let relaysSucceeded = false;

    try {
        const tempId = await conn.relayMessage(jid, groupStatusMessage(), {});
        if (!isMessageId(tempId)) {
            throw new Error('C2582 first relay did not return a valid temporary message id');
        }
        temporaryIds.push(tempId);

        const tempId2 = await conn.relayMessage(jid, {
            protocolMessage: {
                key: {
                    jid,
                    fromMe: true,
                    id: tempId
                },
                type: proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
                editedMessage: groupStatusMessage()
            }
        }, {
            messageId: targetId
        });
        if (!isMessageId(tempId2)) {
            throw new Error('C2582 second relay did not return a valid temporary message id');
        }
        temporaryIds.push(tempId2);
        relaysSucceeded = true;
    }
    catch (error) {
        relayError = error;
    }

    if (relaysSucceeded) {
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    const cleanupResults = await Promise.allSettled(temporaryIds.map(id => Promise.resolve().then(() => conn.sendMessage(jid, {
        delete: {
            remoteJid: jid,
            id,
            fromMe: true
        }
    }))));
    const cleanupErrors = cleanupResults
        .filter(result => result.status === 'rejected')
        .map(result => result.reason);

    if (relayError) {
        if (cleanupErrors.length > 0) {
            throw new AggregateError(
                [relayError, ...cleanupErrors],
                'C2582 relay failed and temporary-message cleanup also failed',
                { cause: relayError }
            );
        }
        throw relayError;
    }
    if (cleanupErrors.length > 0) {
        throw new AggregateError(
            cleanupErrors,
            'C2582 protocol relays succeeded but temporary-message cleanup failed'
        );
    }

    return {
        key: {
            remoteJid: jid,
            id: targetId
        },
        status: 'vanished'
    };
};

export default C2582;
