/**
 * File: lib/Utils/message-inspect.js
 * Purpose: Utility module for message inspect inside Gitplog.
 */












// Module imports.
import { proto } from '../../WAProto/index.js';
import { isLidUser, jidEncode } from '../WABinary/index.js';







 
// Exported value: isScheduledMessage.
export const isScheduledMessage = (msg) => !!msg?.scheduledMessageMetadata?.scheduledTime;

 
// Exported value: getScheduledMessageTime.
export const getScheduledMessageTime = (msg) => {
    const t = msg?.scheduledMessageMetadata?.scheduledTime;
    if (!t) return null;
    return new Date(Number(t) * 1000);
};

 
// Exported value: getMessagePaymentInfo.
export const getMessagePaymentInfo = (msg) => msg?.paymentInfo || msg?.quotedPaymentInfo || null;

 
// Exported value: getMessageCommentMetadata.
export const getMessageCommentMetadata = (msg) => msg?.commentMetadata || null;

 
// Exported value: getMessageAddOns.
export const getMessageAddOns = (msg) => msg?.messageAddOns || [];

 
// Exported value: getPollCorrectAnswer.
export const getPollCorrectAnswer = (pollMsg) => {
    const poll =
        pollMsg?.pollCreationMessage ||
        pollMsg?.pollCreationMessageV2 ||
        pollMsg?.pollCreationMessageV3 ||
        pollMsg?.pollCreationMessageV5 ||
        pollMsg?.pollCreationMessageV6;
    if (!poll) return null;
    const isQuiz = poll.pollType === proto.Message.PollType?.QUIZ || poll.pollType === 1;
    return isQuiz ? poll.correctAnswer?.optionName || null : null;
};

 
// Exported value: toJid.
export const toJid = (id) => {
    if (!id) return '';
    if (id.includes('@')) return id;
    return `${id}@s.whatsapp.net`;
};

 
// Exported value: getSenderLid.
export const getSenderLid = (message) => {
    const k = message.key;
    if (!k) {
        return { jid: '', lid: '' };
    }
    const jid = k.participant || k.remoteJid || '';
    if (jid.endsWith('@lid') || jid.endsWith('@hosted.lid')) {
        return { jid, lid: jid };
    }
    if (k.lid && typeof k.lid === 'string') {
        const lid = k.lid.includes('@') ? k.lid : jidEncode(k.lid, 'lid');
        return { jid, lid };
    }
    if (k.participantLid && isLidUser(k.participantLid)) {
        return { jid, lid: k.participantLid };
    }
    return { jid, lid: '' };
};
