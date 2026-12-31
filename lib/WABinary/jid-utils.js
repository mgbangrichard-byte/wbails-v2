/**
 * File: lib/WABinary/jid-utils.js
 * Purpose: Gitplog module for jid utils.
 */












// Exported value: S_WHATSAPP_NET.
export const S_WHATSAPP_NET = '@s.whatsapp.net';
// Exported value: OFFICIAL_BIZ_JID.
export const OFFICIAL_BIZ_JID = '16505361212@c.us';
// Exported value: SERVER_JID.
export const SERVER_JID = 'server@c.us';
// Exported value: PSA_WID.
export const PSA_WID = '0@c.us';
// Exported value: STORIES_JID.
export const STORIES_JID = 'status@broadcast';
// Exported value: META_AI_JID.
export const META_AI_JID = '13135550002@c.us';
// Exported value: WAJIDDomains.
export var WAJIDDomains;
(function (WAJIDDomains) {
    WAJIDDomains[WAJIDDomains["WHATSAPP"] = 0] = "WHATSAPP";
    WAJIDDomains[WAJIDDomains["LID"] = 1] = "LID";
    WAJIDDomains[WAJIDDomains["HOSTED"] = 128] = "HOSTED";
    WAJIDDomains[WAJIDDomains["HOSTED_LID"] = 129] = "HOSTED_LID";
})(WAJIDDomains || (WAJIDDomains = {}));
// Exported value: getServerFromDomainType.
export const getServerFromDomainType = (initialServer, domainType) => {
    switch (domainType) {
        case WAJIDDomains.LID:
            return 'lid';
        case WAJIDDomains.HOSTED:
            return 'hosted';
        case WAJIDDomains.HOSTED_LID:
            return 'hosted.lid';
        case WAJIDDomains.WHATSAPP:
        default:
            return initialServer;
    }
};
// Exported value: jidEncode.
export const jidEncode = (user, server, device, agent) => {
    return `${user || ''}${!!agent ? `_${agent}` : ''}${!!device ? `:${device}` : ''}@${server || 'lid'}`;
};
// Exported value: jidDecode.
export const jidDecode = (jid) => {
    
    const sepIdx = typeof jid === 'string' ? jid.indexOf('@') : -1;
    if (sepIdx < 0) {
        return undefined;
    }
    const server = jid.slice(sepIdx + 1);
    const userCombined = jid.slice(0, sepIdx);
    const [userAgent, device] = userCombined.split(':');
    const [user, agent] = userAgent.split('_');
    let domainType = WAJIDDomains.WHATSAPP;
    if (server === 'lid') {
        domainType = WAJIDDomains.LID;
    }
    else if (server === 'hosted') {
        domainType = WAJIDDomains.HOSTED;
    }
    else if (server === 'hosted.lid') {
        domainType = WAJIDDomains.HOSTED_LID;
    }
    else if (agent) {
        domainType = parseInt(agent);
    }
    return {
        server: server,
        user: user,
        domainType,
        device: device ? +device : undefined
    };
};
 
// Exported value: areJidsSameUser.
export const areJidsSameUser = (jid1, jid2) => jidDecode(jid1)?.user === jidDecode(jid2)?.user;
 
// Exported value: isJidMetaAI.
export const isJidMetaAI = (jid) => jid?.endsWith('@bot');
 
// Exported value: isPnUser.
export const isPnUser = (jid) => jid?.endsWith('@s.whatsapp.net');
 
// Exported value: isLidUser.
export const isLidUser = (jid) => jid?.endsWith('@lid');
 
// Exported value: isJidBroadcast.
export const isJidBroadcast = (jid) => jid?.endsWith('@broadcast');
 
// Exported value: isJidGroup.
export const isJidGroup = (jid) => jid?.endsWith('@g.us');
 
// Exported value: isJidStatusBroadcast.
export const isJidStatusBroadcast = (jid) => jid === 'status@broadcast';
 
// Exported value: isJidNewsletter.
export const isJidNewsletter = (jid) => jid?.endsWith('@newsletter');
 
// Exported value: isHostedPnUser.
export const isHostedPnUser = (jid) => jid?.endsWith('@hosted');
 
// Exported value: isHostedLidUser.
export const isHostedLidUser = (jid) => jid?.endsWith('@hosted.lid');
// Internal value: botRegexp.
const botRegexp = /^1313555\d{4}$|^131655500\d{2}$/;
// Exported value: isJidBot.
export const isJidBot = (jid) => jid && botRegexp.test(jid.split('@')[0]) && jid.endsWith('@c.us');
// Exported value: jidNormalizedUser.
export const jidNormalizedUser = (jid) => {
    const result = jidDecode(jid);
    if (!result) {
        return '';
    }
    const { user, server } = result;
    return jidEncode(user, server === 'c.us' ? 's.whatsapp.net' : server);
};
// Exported value: transferDevice.
export const transferDevice = (fromJid, toJid) => {
    const fromDecoded = jidDecode(fromJid);
    const deviceId = fromDecoded?.device || 0;
    const { server, user } = jidDecode(toJid);
    return jidEncode(user, server, deviceId);
};