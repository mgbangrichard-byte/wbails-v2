/**
 * File: lib/Utils/decode-wa-message.js
 * Purpose: Utility module for decode wa message inside Gitplog.
 */












// Module imports.
import { Boom } from '@hapi/boom';
import { proto } from '../../WAProto/index.js';
import { areJidsSameUser, isHostedLidUser, isHostedPnUser, isJidBroadcast, isJidGroup, isJidMetaAI, isJidNewsletter, isJidStatusBroadcast, isLidUser, isPnUser

 } from '../WABinary/index.js';
import { unpadRandomMax16 } from './generics.js';
import { decodeDecryptedMsmsgMessage, decryptMsmsgBotMessage } from './meta-ai-msmsg.js';
// Internal value: MAX_SECRETS_PER_CHAT.
const MAX_SECRETS_PER_CHAT = 20;



// Internal value: botMessageSecrets.
const botMessageSecrets = new Map();
// Internal value: botRecentSecretsByChat.
const botRecentSecretsByChat = new Map();
// Internal value: pushRecentChatSecret.
const pushRecentChatSecret = (chatJid, id, secretBuf) => {
    if (!chatJid || !secretBuf)
        return;
    const existing = botRecentSecretsByChat.get(chatJid) || [];
    const filtered = existing.filter(item => item.id !== id && !item.secret.equals(secretBuf));
    filtered.unshift({ id, secret: secretBuf });
    if (filtered.length > MAX_SECRETS_PER_CHAT) {
        filtered.length = MAX_SECRETS_PER_CHAT;
    }
    botRecentSecretsByChat.set(chatJid, filtered);
};
// Exported value: setBotMessageSecret.
export const setBotMessageSecret = (id, secret, chatJid) => {
    if (!id || !secret)
        return;
    let buf;
    if (Buffer.isBuffer(secret)) {
        buf = secret;
    }
    else if (secret instanceof Uint8Array) {
        buf = Buffer.from(secret.buffer, secret.byteOffset, secret.byteLength);
    }
    else if (typeof secret === 'string') {
        buf = Buffer.from(secret, 'base64');
    }
    else {
        return;
    }
    botMessageSecrets.set(id, buf);
    if (chatJid) {
        pushRecentChatSecret(chatJid, id, buf);
    }
};
// Exported value: getDecryptionJid.
export const getDecryptionJid = async (sender, repository) => {
    if (isLidUser(sender) || isHostedLidUser(sender)) {
        return sender;
    }
    const mapped = await repository.lidMapping.getLIDForPN(sender);
    return mapped || sender;
};
// Internal value: storeMappingFromEnvelope.
const storeMappingFromEnvelope = async (stanza, sender, repository, decryptionJid, logger) => {
    
    const { senderAlt } = extractAddressingContext(stanza);
    if (senderAlt && isLidUser(senderAlt) && isPnUser(sender) && decryptionJid === sender) {
        try {
            await repository.lidMapping.storeLIDPNMappings([{ lid: senderAlt, pn: sender }]);
            await repository.migrateSession(sender, senderAlt);
            logger.debug({ sender, senderAlt }, 'Stored LID mapping from envelope');
        }
        catch (error) {
            logger.warn({ sender, senderAlt, error }, 'Failed to store LID mapping');
        }
    }
};
// Exported value: NO_MESSAGE_FOUND_ERROR_TEXT.
export const NO_MESSAGE_FOUND_ERROR_TEXT = 'Message absent from node';
// Exported value: MISSING_KEYS_ERROR_TEXT.
export const MISSING_KEYS_ERROR_TEXT = 'Key used already or never filled';
// Exported value: ACCOUNT_RESTRICTED_TEXT.
export const ACCOUNT_RESTRICTED_TEXT = 'Your account has been restricted';

// Exported value: DECRYPTION_RETRY_CONFIG.
export const DECRYPTION_RETRY_CONFIG = {
    maxRetries: 3,
    baseDelayMs: 100,
    sessionRecordErrors: ['No session record', 'SessionError: No session record']
};
 
// Exported value: NACK_REASONS.
export const NACK_REASONS = {
    SenderReachoutTimelocked: 463,
    ParsingError: 487,
    UnrecognizedStanza: 488,
    UnrecognizedStanzaClass: 489,
    UnrecognizedStanzaType: 490,
    InvalidProtobuf: 491,
    InvalidHostedCompanionStanza: 493,
    MissingMessageSecret: 495,
    SignalErrorOldCounter: 496,
    MessageDeletedOnPeer: 499,
    UnhandledError: 500,
    UnsupportedAdminRevoke: 550,
    UnsupportedLIDGroup: 551,
    DBOperationFailed: 552
};





// Exported value: SERVER_ERROR_CODES.
export const SERVER_ERROR_CODES = {
    




    MessageAccountRestriction: '463',
     
    SmaxInvalid: '479'
};
// Exported value: extractAddressingContext.
export const extractAddressingContext = (stanza) => {
    let senderAlt;
    let recipientAlt;
    const sender = stanza.attrs.participant || stanza.attrs.from;
    const addressingMode = stanza.attrs.addressing_mode || (sender?.endsWith('lid') ? 'lid' : 'pn');
    if (addressingMode === 'lid') {
        
        
        senderAlt = stanza.attrs.participant_pn || stanza.attrs.sender_pn || stanza.attrs.peer_recipient_pn;
        recipientAlt = stanza.attrs.recipient_pn;
        
        
    }
    else {
        
        
        senderAlt = stanza.attrs.participant_lid || stanza.attrs.sender_lid || stanza.attrs.peer_recipient_lid;
        recipientAlt = stanza.attrs.recipient_lid;
        
        
    }
    return {
        addressingMode,
        senderAlt,
        recipientAlt
    };
};




// Exported function: decodeMessageNode.
export function decodeMessageNode(stanza, meId, meLid) {
    let msgType;
    let chatId;
    let author;
    let fromMe = false;
    const msgId = stanza.attrs.id;
    const from = stanza.attrs.from;
    const participant = stanza.attrs.participant;
    const recipient = stanza.attrs.recipient;
    if (!msgId) {
        throw new Boom('Invalid message stanza: missing id attribute', { data: stanza });
    }
    if (!from) {
        throw new Boom('Invalid message stanza: missing from attribute', { data: stanza });
    }
    const addressingContext = extractAddressingContext(stanza);
    const isMe = (jid) => areJidsSameUser(jid, meId);
    const isMeLid = (jid) => areJidsSameUser(jid, meLid);
    if (isPnUser(from) || isLidUser(from) || isHostedLidUser(from) || isHostedPnUser(from)) {
        if (recipient && !isJidMetaAI(recipient)) {
            if (!isMe(from) && !isMeLid(from)) {
                throw new Boom('receipient present, but msg not from me', { data: stanza });
            }
            if (isMe(from) || isMeLid(from)) {
                fromMe = true;
            }
            chatId = recipient;
        }
        else {
            
            
            
            if (isMe(from) || isMeLid(from)) {
                fromMe = true;
            }
            chatId = from;
        }
        msgType = 'chat';
        author = from;
    }
    else if (isJidGroup(from)) {
        if (!participant) {
            throw new Boom('No participant in group message');
        }
        if (isMe(participant) || isMeLid(participant)) {
            fromMe = true;
        }
        msgType = 'group';
        author = participant;
        chatId = from;
    }
    else if (isJidBroadcast(from)) {
        if (!participant) {
            throw new Boom('No participant in group message');
        }
        const isParticipantMe = isMe(participant);
        if (isJidStatusBroadcast(from)) {
            msgType = isParticipantMe ? 'direct_peer_status' : 'other_status';
        }
        else {
            msgType = isParticipantMe ? 'peer_broadcast' : 'other_broadcast';
        }
        fromMe = isParticipantMe;
        chatId = from;
        author = participant;
    }
    else if (isJidNewsletter(from)) {
        msgType = 'newsletter';
        chatId = from;
        author = from;
        if (isMe(from) || isMeLid(from)) {
            fromMe = true;
        }
    }
    else {
        throw new Boom('Unknown message type', { data: stanza });
    }
    const pushname = stanza?.attrs?.notify;
    const key = {
        remoteJid: chatId,
        remoteJidAlt: !isJidGroup(chatId) ? addressingContext.senderAlt : undefined,
        remoteJidUsername: !isJidGroup(chatId)
            ? stanza.attrs.peer_recipient_username || stanza.attrs.recipient_username
            : undefined,
        fromMe,
        id: msgId,
        participant,
        participantAlt: isJidGroup(chatId) ? addressingContext.senderAlt : undefined,
        participantUsername: stanza.attrs.participant ? stanza.attrs.participant_username : undefined,
        addressingMode: addressingContext.addressingMode,
        ...(msgType === 'newsletter' && stanza.attrs.server_id ? { server_id: stanza.attrs.server_id } : {})
    };
    const fullMessage = {
        key,
        category: stanza.attrs.category,
        messageTimestamp: +stanza.attrs.t,
        pushName: pushname,
        broadcast: isJidBroadcast(from)
    };
    if (key.fromMe) {
        fullMessage.status = proto.WebMessageInfo.Status.SERVER_ACK;
    }
    return {
        fullMessage,
        author,
        sender: msgType === 'chat' ? author : chatId
    };
}
// Exported value: decryptMessageNode.
export const decryptMessageNode = (stanza, meId, meLid, repository, logger) => {
    const { fullMessage, author, sender } = decodeMessageNode(stanza, meId, meLid);
    return {
        fullMessage,
        category: stanza.attrs.category,
        author,
        async decrypt() {
            let decryptables = 0;
            let metaTargetId = null;
            let botEditTargetId = null;
            let botType = null;
            let metaTargetSenderJid = null;
            if (Array.isArray(stanza.content)) {
                let hasMsmsg = false;
                for (const { attrs } of stanza.content) {
                    if (attrs?.type === 'msmsg') {
                        hasMsmsg = true;
                        break;
                    }
                }
                if (hasMsmsg) {
                    for (const { tag, attrs } of stanza.content) {
                        if (tag === 'meta' && attrs?.target_id) {
                            metaTargetId = attrs.target_id;
                        }
                        if (tag === 'meta' && attrs?.target_sender_jid) {
                            metaTargetSenderJid = attrs.target_sender_jid;
                        }
                        if (tag === 'bot' && attrs && 'edit_target_id' in attrs) {
                            botEditTargetId = attrs.edit_target_id; 
                        }
                        if (tag === 'bot' && attrs?.edit) {
                            botType = attrs.edit;
                        }
                    }
                }
                for (const { tag, attrs, content } of stanza.content) {
                    if (tag === 'verified_name' && content instanceof Uint8Array) {
                        const cert = proto.VerifiedNameCertificate.decode(content);
                        const details = proto.VerifiedNameCertificate.Details.decode(cert.details);
                        fullMessage.verifiedBizName = details.verifiedName;
                    }
                    if (tag === 'unavailable' && attrs.type === 'view_once') {
                        fullMessage.key.isViewOnce = true; 
                    }
                    if (attrs.count && tag === 'enc') {
                        fullMessage.retryCount = Number(attrs.count);
                    }
                    if (tag !== 'enc' && tag !== 'plaintext') {
                        continue;
                    }
                    if (!(content instanceof Uint8Array)) {
                        continue;
                    }
                    decryptables += 1;
                    let msgBuffer;
                    const decryptionJid = await getDecryptionJid(author, repository);
                    if (tag !== 'plaintext') {
                        
                        await storeMappingFromEnvelope(stanza, author, repository, decryptionJid, logger);
                    }
                    try {
                        const e2eType = tag === 'plaintext' ? 'plaintext' : attrs.type;
                        switch (e2eType) {
                            case 'skmsg':
                                msgBuffer = await repository.decryptGroupMessage({
                                    group: sender,
                                    authorJid: author,
                                    msg: content
                                });
                                break;
                            case 'pkmsg':
                            case 'msg':
                                msgBuffer = await repository.decryptMessage({
                                    jid: decryptionJid,
                                    type: e2eType,
                                    ciphertext: content
                                });
                                break;
                            case 'msmsg': 
                                
                                
                                if (botType !== null && !['full', 'last'].includes(botType))
                                    break;
                                {
                                    const secretIdCandidates = [botEditTargetId, metaTargetId, fullMessage.key?.id].filter(Boolean);
                                    const secretCandidates = [];
                                    const seenSecrets = new Set();
                                    for (const idCandidate of secretIdCandidates) {
                                        const byId = botMessageSecrets.get(idCandidate);
                                        if (!byId)
                                            continue;
                                        const fp = byId.toString('hex');
                                        if (!seenSecrets.has(fp)) {
                                            seenSecrets.add(fp);
                                            secretCandidates.push({ source: `id:${idCandidate}`, secret: byId });
                                        }
                                    }
                                    const chatRecent = botRecentSecretsByChat.get(sender) || [];
                                    for (const item of chatRecent) {
                                        const fp = item.secret.toString('hex');
                                        if (!seenSecrets.has(fp)) {
                                            seenSecrets.add(fp);
                                            secretCandidates.push({ source: `chat:${item.id}`, secret: item.secret });
                                        }
                                        if (secretCandidates.length >= 6)
                                            break;
                                    }
                                    if (!secretCandidates.length) {
                                        logger.warn({ metaTargetId, botType, secretIdCandidates }, 'msmsg: no candidate messageSecret found, skipping');
                                        break;
                                    }
                                    const msMsg = proto.MessageSecretMessage.decode(content);
                                    const helperKey = {
                                        participant: author,
                                        meId: metaTargetSenderJid || `${meLid.split(':')[0]}@lid`,
                                        meLid,
                                        botEditTargetId,
                                        metaTargetId,
                                        stanzaId: stanza.attrs?.id
                                    };
                                    let decryptErr;
                                    for (const candidate of secretCandidates) {
                                        try {
                                            msgBuffer = await decryptMsmsgBotMessage(candidate.secret, helperKey, msMsg);
                                            logger.debug({ source: candidate.source }, 'msmsg: decrypted with candidate secret');
                                            break;
                                        }
                                        catch (e) {
                                            decryptErr = e;
                                        }
                                    }
                                    if (!msgBuffer && decryptErr) {
                                        logger.warn({
                                            secretCandidateSources: secretCandidates.map(candidate => candidate.source),
                                            cause: decryptErr?.message
                                        }, 'msmsg: helper decryption failed for all candidate secrets');
                                        throw decryptErr;
                                    }
                                }
                                break;
                            case 'plaintext':
                                msgBuffer = content;
                                break;
                            default:
                                throw new Error(`Unknown e2e type: ${e2eType}`);
                        }
                        if (!msgBuffer) {
                            continue;
                        }
                        let msgToDecode;
                        if (e2eType === 'msmsg') {
                            msgToDecode = null;
                        }
                        else {
                            msgToDecode = e2eType !== 'plaintext' ? unpadRandomMax16(msgBuffer) : msgBuffer;
                        }
                        let msg = e2eType === 'msmsg'
                            ? decodeDecryptedMsmsgMessage(msgBuffer)
                            : proto.Message.decode(msgToDecode);
                        const outerMessageContextInfo = msg.messageContextInfo;
                        msg = msg.deviceSentMessage?.message || msg;
                        
                        
                        if (outerMessageContextInfo && !msg.messageContextInfo) {
                            msg.messageContextInfo = outerMessageContextInfo;
                        }
                        if (msg.senderKeyDistributionMessage) {
                            
                            try {
                                await repository.processSenderKeyDistributionMessage({
                                    authorJid: author,
                                    item: msg.senderKeyDistributionMessage
                                });
                            }
                            catch (err) {
                                logger.error({ key: fullMessage.key, err }, 'failed to process sender key distribution message');
                            }
                        }
                        if (msg.fastRatchetKeySenderKeyDistributionMessage) {
                            
                            try {
                                await repository.processSenderKeyDistributionMessage({
                                    authorJid: author,
                                    item: msg.fastRatchetKeySenderKeyDistributionMessage
                                });
                            }
                            catch (err) {
                                logger.error({ key: fullMessage.key, err }, 'failed to process fast ratchet sender key distribution message');
                            }
                        }
                        if (fullMessage.message) {
                            Object.assign(fullMessage.message, msg);
                        }
                        else {
                            fullMessage.message = msg;
                        }
                        
                        {
                            const secret = msg.messageContextInfo?.messageSecret;
                            if (secret) {
                                const secretBuf = Buffer.isBuffer(secret)
                                    ? secret
                                    : Buffer.from(secret.buffer, secret.byteOffset, secret.byteLength);
                                setBotMessageSecret(fullMessage.key.id, secretBuf, fullMessage.key.remoteJid);
                            }
                        }
                    }
                    catch (err) {
                        const errorContext = {
                            key: fullMessage.key,
                            err,
                            messageType: tag === 'plaintext' ? 'plaintext' : attrs.type,
                            sender,
                            author,
                            isSessionRecordError: isSessionRecordError(err)
                        };
                        logger.error(errorContext, 'failed to decrypt message');
                        fullMessage.messageStubType = proto.WebMessageInfo.StubType.CIPHERTEXT;
                        fullMessage.messageStubParameters = [err.message.toString()];
                    }
                }
            }
            
            if (!decryptables && !fullMessage.key?.isViewOnce) {
                fullMessage.messageStubType = proto.WebMessageInfo.StubType.CIPHERTEXT;
                fullMessage.messageStubParameters = [NO_MESSAGE_FOUND_ERROR_TEXT];
            }
        }
    };
};



// Internal function: isSessionRecordError.
function isSessionRecordError(error) {
    const errorMessage = error?.message || error?.toString() || '';
    return DECRYPTION_RETRY_CONFIG.sessionRecordErrors.some(errorPattern => errorMessage.includes(errorPattern));
}
