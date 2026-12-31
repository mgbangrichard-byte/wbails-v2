/**
 * File: lib/Utils/companion-reg-client-utils.js
 * Purpose: Utility module for companion reg client utils inside Gitplog.
 */












// Module imports.
import { randomBytes } from 'crypto';
import { getBinaryNodeChild } from '../WABinary/index.js';
// Exported value: CompanionWebClientType.
export const CompanionWebClientType = {
    UNKNOWN: 0,
    CHROME: 1,
    EDGE: 2,
    FIREFOX: 3,
    IE: 4,
    OPERA: 5,
    SAFARI: 6,
    ELECTRON: 7,
    UWP: 8,
    OTHER_WEB_CLIENT: 9
};
// Internal value: BROWSER_TO_COMPANION_WEB_CLIENT.
const BROWSER_TO_COMPANION_WEB_CLIENT = {
    Chrome: CompanionWebClientType.CHROME,
    Edge: CompanionWebClientType.EDGE,
    Firefox: CompanionWebClientType.FIREFOX,
    IE: CompanionWebClientType.IE,
    Opera: CompanionWebClientType.OPERA,
    Safari: CompanionWebClientType.SAFARI
};
// Internal value: DEFAULT_PAIRING_CODE_BROWSER_PLATFORM.
const DEFAULT_PAIRING_CODE_BROWSER_PLATFORM = { id: '1', displayName: 'Chrome' };
// Internal value: PAIRING_CODE_BROWSER_PLATFORM.
const PAIRING_CODE_BROWSER_PLATFORM = {
    Chrome: DEFAULT_PAIRING_CODE_BROWSER_PLATFORM,
    Firefox: { id: '2', displayName: 'Firefox' },
    IE: { id: '3', displayName: 'IE' },
    Opera: { id: '4', displayName: 'Opera' },
    Safari: { id: '5', displayName: 'Safari' },
    Edge: { id: '6', displayName: 'Edge' }
};
// Internal value: PAIRING_CODE_OS_DISPLAY.
const PAIRING_CODE_OS_DISPLAY = new Set(['Mac OS', 'Windows', 'Ubuntu']);
// Exported value: getCompanionWebClientType.
export const getCompanionWebClientType = ([os, browserName]) => {
    if (browserName === 'Desktop') {
        return os === 'Windows' ? CompanionWebClientType.UWP : CompanionWebClientType.ELECTRON;
    }
    return BROWSER_TO_COMPANION_WEB_CLIENT[browserName] || CompanionWebClientType.OTHER_WEB_CLIENT;
};
// Exported value: getCompanionPlatformId.
export const getCompanionPlatformId = (browser) => {
    return getCompanionWebClientType(browser).toString();
};
// Exported value: getPairingCodePlatform.
export const getPairingCodePlatform = ([os, browserName]) => {
    const browser = PAIRING_CODE_BROWSER_PLATFORM[browserName] || DEFAULT_PAIRING_CODE_BROWSER_PLATFORM;
    const osDisplay = PAIRING_CODE_OS_DISPLAY.has(os) ? os : 'Mac OS';
    return {
        id: browser.id,
        display: `${browser.displayName} (${osDisplay})`
    };
};
// Exported value: buildPairingQRData.
export const buildPairingQRData = (ref, noiseKeyB64, identityKeyB64, advB64, browser) => {
    return [ref, noiseKeyB64, identityKeyB64, advB64, getCompanionPlatformId(browser)].join(',');
};

// Exported value: makePairingQRRenderer.
export const makePairingQRRenderer = (refs, render) => {
    let index = 0;
    let current;
    return {
        next() {
            const ref = refs[index];
            if (ref === undefined)
                return false;
            index += 1;
            current = ref;
            render(ref);
            return true;
        },
        refresh() {
            if (current === undefined)
                return false;
            render(current);
            return true;
        }
    };
};

// Internal value: COMPANION_REG_REFRESH_CHILDREN.
const COMPANION_REG_REFRESH_CHILDREN = ['companion_reg_refresh', 'pair-device-rotate-qr'];

// Exported value: handleCompanionRegRefresh.
export const handleCompanionRegRefresh = (node, { creds, emitCredsUpdate, refreshQR, logger }) => {
    if (!COMPANION_REG_REFRESH_CHILDREN.some(tag => getBinaryNodeChild(node, tag))) {
        logger.warn({ node }, 'companion_reg_refresh carries neither expected child; ignoring');
        return 'ignored_malformed';
    }
    if (creds.me) {
        logger.debug({ id: node.attrs.id }, 'companion_reg_refresh on a registered session; keeping the adv secret');
        return 'ignored_registered';
    }
    creds.advSecretKey = randomBytes(32).toString('base64');
    emitCredsUpdate({ advSecretKey: creds.advSecretKey });
    logger.info({ id: node.attrs.id }, 'rotated the adv secret; re-rendering the pairing QR');
    refreshQR();
    return 'rotated';
};
