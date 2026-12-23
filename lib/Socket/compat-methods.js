// Additive compatibility socket layer.
//
// Defines the helper methods used by downstream bots on top of the fork's
// own utilities so both the Baileys package and the bot expose the exact
// same socket method surface. Nothing in the core socket layers is changed.
import { generateWAMessageFromContent, normalizeMessageContent } from '../Utils/messages.js';
import { getBizNodeForMessage } from '../Utils/interactive-messages.js';
import * as botCapabilities from '../Utils/bot-capabilities.js';
import * as botPlanningReplay from '../Utils/bot-planning-replay.js';
import * as metaComposing from '../Utils/meta-compositing.js';
import * as baileysNativeFlow from '../Utils/native-flow.js';
import { createWelcomeFlow } from '../Utils/welcome-flow.js';

const BOT_NODE = { tag: 'bot', attrs: { biz_bot: '1' } };
const INTERACTIVE_KEYS = [
    'interactiveMessage', 'interactiveButtons', 'requestPaymentMessage',
    'productMessage', 'albumMessage', 'album', 'eventMessage',
    'pollResultMessage', 'groupStatusMessage'
];

const flow = (name, params) => ({
    name,
    buttonParamsJson: JSON.stringify(params)
});

const isHttpUrl = (u) => /^https?:\/\/\S+$/i.test(String(u || ''));
const isPrivateChatJid = (jid) => typeof jid === 'string' && (
    jid.endsWith('@s.whatsapp.net') ||
    jid.endsWith('@c.us') ||
    jid.endsWith('@lid')
);
const normalizeQuoted = (q) => (q?.key ? q : null);
const buildContextInfo = (quoted) => {
    const q = normalizeQuoted(quoted);
    if (!q?.key) return undefined;
    return {
        stanzaId: q.key.id,
        participant: q.key.participant || q.key.remoteJid,
        quotedMessage: q.message
    };
};
const isRawOptions = (options) =>
    Boolean(options?.__rawRelay || options?.__squichyRaw || options?.rawRelay);

const unwrapContent = (message) => {
    let content = normalizeMessageContent(message);
    for (let i = 0; i < 5 && content?.deviceSentMessage?.message; i++) {
        content = normalizeMessageContent(content.deviceSentMessage.message);
    }
    for (let i = 0; i < 5 && content?.groupMentionedMessage?.message; i++) {
        content = normalizeMessageContent(content.groupMentionedMessage.message);
    }
    return content;
};

const getInteractiveContent = (message) => {
    const content = unwrapContent(message);
    if (!content) return null;
    if (content.interactiveMessage || content.buttonsMessage || content.listMessage) {
        return content;
    }
    return null;
};

const needsInteractiveNodes = (content) =>
    Array.isArray(content?.interactiveButtons) || Boolean(getInteractiveContent(content));

const withInteractiveNodes = (jid, content, options = {}) => {
    const interactiveContent = getInteractiveContent(content);
    if (!interactiveContent) return options;

    const nodes = Array.isArray(options.additionalNodes)
        ? [...options.additionalNodes]
        : [];
    let changed = false;

    if (!nodes.some(node => node?.tag === 'biz')) {
        const bizNode = getBizNodeForMessage(interactiveContent);
        if (bizNode) {
            nodes.push(bizNode);
            changed = true;
        }
    }
    if (isPrivateChatJid(jid) && !nodes.some(node => node?.tag === 'bot')) {
        nodes.push({ ...BOT_NODE, attrs: { ...BOT_NODE.attrs } });
        changed = true;
    }
    return changed ? { ...options, additionalNodes: nodes } : options;
};

const convertAuthoringContent = (content) => {
    if (!Array.isArray(content?.interactiveButtons)) return content;
    const { interactiveButtons, text, title, subtitle, footer, ...rest } = content;
    return {
        ...rest,
        interactiveMessage: {
            header: title || subtitle ? { title: title || subtitle } : undefined,
            body: text !== undefined ? { text: String(text) } : undefined,
            footer: footer ? { text: String(footer) } : undefined,
            nativeFlowMessage: { buttons: interactiveButtons, messageVersion: 1 }
        }
    };
};

const attachQuotedContext = (payload, quoted) => {
    const contextInfo = buildContextInfo(quoted);
    if (!contextInfo) return payload;
    for (const key of ['interactiveMessage', 'buttonsMessage', 'listMessage']) {
        if (payload?.[key]) {
            return { ...payload, [key]: { ...payload[key], contextInfo } };
        }
    }
    return payload;
};

export const sendInteractiveContent = async (sock, jid, content, options = {}) => {
    const payload = attachQuotedContext(convertAuthoringContent(content), options?.quoted);
    const opts = { ...options, __waCompatSkipInteractiveRoute: true };
    if (typeof sock.sendMessage === 'function') {
        try {
            return await sock.sendMessage(jid, payload, opts);
        } catch (err) {
            if (opts.__rawRelay || opts.__squichyRaw) throw err;
        }
    }

    const fullMsg = generateWAMessageFromContent(jid, payload, {
        logger: sock.logger,
        userJid: sock.authState?.creds?.me?.id || sock.user?.id,
        timestamp: new Date(),
        ...opts
    });
    const relayOptions = {
        ...opts,
        messageId: fullMsg.key.id
    };
    delete relayOptions.quoted;
    delete relayOptions.timestamp;
    delete relayOptions.userJid;
    delete relayOptions.logger;
    await sock.relayMessage(jid, fullMsg.message, withInteractiveNodes(jid, fullMsg.message, relayOptions));
    return fullMsg;
};

const interactivePayload = ({ text, footer, title, buttons, header }) => ({
    interactiveMessage: {
        header: header || (title ? { title: String(title) } : undefined),
        body: text !== undefined ? { text: String(text) } : undefined,
        footer: footer ? { text: String(footer) } : undefined,
        nativeFlowMessage: { buttons, messageVersion: 1 }
    }
});

const stealthCapMs = () => {
    const v = Number(process.env.HEX_STEALTH_MAX_MS);
    return Number.isFinite(v) && v > 0 ? v : 1000;
};

const sendStealth = async (sock, jid, payload, quoted = null, options = {}) => {
    let sendOptions = { ...(options || {}) };
    if (quoted && typeof quoted === 'object' &&
        ('quoted' in quoted || 'additionalNodes' in quoted ||
         'participant' in quoted || 'messageId' in quoted)) {
        sendOptions = { ...quoted, ...sendOptions };
    } else if (quoted) {
        sendOptions = { quoted, ...sendOptions };
    }

    try {
        const cap = stealthCapMs();
        await new Promise(resolve =>
            setTimeout(resolve, Math.min(Math.floor(Math.random() * 800) + 600, cap))
        );
        sock.sendPresenceUpdate?.(payload?.audio ? 'recording' : 'composing', jid)?.catch?.(() => {});
        const typingMs = payload?.text
            ? (payload.text.length < 40 ? 0 : Math.min(3000, payload.text.length * 12))
            : 2000;
        await new Promise(resolve => setTimeout(resolve, Math.min(typingMs, cap)));
        sock.sendPresenceUpdate?.('paused', jid)?.catch?.(() => {});
        return await sock.sendMessage(jid, payload, sendOptions);
    } catch {
        try {
            return await sock.sendMessage(jid, payload, { quoted });
        } catch {
            return null;
        }
    }
};

export const makeCompatMethodsSocket = (sock) => {
    if (sock.__waCompatMethodsInstalled) return sock;
    sock.__waCompatMethodsInstalled = true;

    // Utility-backed methods
    sock.botCapabilities = botCapabilities;
    sock.buildBotCapabilityMetadata = botCapabilities.buildBotCapabilityMetadata;
    sock.buildBotRichResponse = botCapabilities.buildBotRichResponse;
    sock.buildReasoningSteps = botPlanningReplay.buildReasoningSteps;
    sock.buildSearchSteps = botPlanningReplay.buildSearchSteps;
    sock.mixedSteps = botPlanningReplay.mixedSteps;
    sock.replayPlanning = (jid, steps, finalContent, opts) =>
        botPlanningReplay.replayPlanning(sock, jid, steps, finalContent, opts);
    sock.replayPlanningOnly = (jid, steps, opts) =>
        botPlanningReplay.replayPlanningOnly(sock, jid, steps, opts);
    sock.metaComposing = metaComposing;
    sock.metaTyping = (jid, opts) => metaComposing.metaTyping(sock, jid, opts);
    sock.sendMetaComposited = (jid, content, opts) =>
        metaComposing.sendMetaComposited(sock, jid, content, opts);
    sock.nativeFlow = { ...(sock.nativeFlow || {}), ...baileysNativeFlow };
    sock.parseNativeFlowResponse = baileysNativeFlow.parseNativeFlowResponse;
    sock.parseWhatsAppFlowResponse = baileysNativeFlow.parseWhatsAppFlowResponse;
    sock.createWelcomeFlow = (config = {}) => createWelcomeFlow(sock, config);
    if (!('welcomeFlow' in sock)) sock.welcomeFlow = null;

    // Core-method compatibility shims
    if (typeof sock.copyNForward !== 'function') {
        sock.copyNForward = async (jid, quotedMsg, forceForward = true, options = {}) => {
            const content = normalizeMessageContent(quotedMsg?.message) || quotedMsg?.message;
            if (!content || typeof sock.sendMessage !== 'function') {
                throw new Error('copyNForward: no message content or sendMessage');
            }
            const forwardInfo = forceForward ? { isForwarded: true, forwardingScore: 2 } : {};
            const payload = {};
            for (const [key, value] of Object.entries(content)) {
                if (value && typeof value === 'object' && !Buffer.isBuffer(value) && 'contextInfo' in value) {
                    payload[key] = { ...value, contextInfo: { ...(value.contextInfo || {}), ...forwardInfo } };
                } else {
                    payload[key] = value;
                }
            }
            return sock.sendMessage(jid, payload, options);
        };
    }
    if (typeof sock.sendGroupStatus !== 'function') {
        sock.sendGroupStatus = (jid, content = {}, options = {}) =>
            sock.sendMessage(jid, { ...content, groupStatus: true }, options);
    }
    if (typeof sock.sendMessageVerified !== 'function') {
        sock.sendMessageVerified = (jid, content, options) =>
            sock.sendMessage(jid, content, options);
    }
    if (typeof sock.patchMessageBeforeSending !== 'function') {
        sock.patchMessageBeforeSending = (message) => message;
    }
    if (typeof sock.grouplockUpssUpdate !== 'function' && typeof sock.groupParticipantsUpdate === 'function') {
        sock.grouplockUpssUpdate = (...args) => sock.groupParticipantsUpdate(...args);
    }

    // Interactive node injection on relays
    if (typeof sock.relayMessage === 'function' && !sock.__waCompatInteractiveRelay) {
        const originalRelay = sock.relayMessage.bind(sock);
        sock.relayMessage = async (jid, message, options = {}) =>
            originalRelay(
                jid,
                message,
                isRawOptions(options) ? options : withInteractiveNodes(jid, message, options)
            );
        sock.__waCompatInteractiveRelay = true;
    }

    // Route interactive authoring/proto payloads through the interactive path
    if (typeof sock.sendMessage === 'function' && !sock.__waCompatInteractiveSend) {
        const originalSend = sock.sendMessage.bind(sock);
        sock.sendMessage = (jid, content, options = {}) => {
            if (options?.__waCompatSkipInteractiveRoute) {
                const { __waCompatSkipInteractiveRoute, ...rest } = options;
                return originalSend(jid, content, rest);
            }
            let relay = false;
            try { relay = needsInteractiveNodes(content); } catch { relay = false; }
            if (!relay) return originalSend(jid, content, options);
            return sendInteractiveContent(sock, jid, content, options);
        };
        sock.__waCompatInteractiveSend = true;
    }

    // Interactive send helpers
    sock.sendInteractive = (jid, content, options) =>
        sendInteractiveContent(sock, jid, content, options);

    const baseSendRichLink = sock.sendRichLink?.bind(sock);
    const baseSendCopyButton = sock.sendCopyButton?.bind(sock);

    sock.sendRichLink = (jid, opts = {}, quoted) => {
        if (!Array.isArray(opts?.links) || !opts.links.length) {
            if (baseSendRichLink) return baseSendRichLink(jid, opts, quoted);
            throw new Error('sendRichLink: links[] is required');
        }
        for (const l of opts.links) {
            if (!isHttpUrl(l?.url)) throw new Error(`sendRichLink: invalid url "${l?.url}"`);
        }
        const text = opts.text ?? opts.links.map(l => l.text || l.url).join('\n');
        const q = normalizeQuoted(quoted || opts.quoted);
        return sendInteractiveContent(sock, jid, interactivePayload({
            text: text || opts.links[0].url,
            footer: opts.footer,
            buttons: opts.links.map(l => flow('cta_url', {
                display_text: l.text || 'Open',
                url: l.url,
                merchant_url: l.url
            }))
        }), { quoted: q || undefined });
    };

    sock.sendCopyButton = (jid, opts = {}, quoted) => {
        if (opts?.copy === undefined && opts?.copy_code === undefined) {
            if (baseSendCopyButton) return baseSendCopyButton(jid, opts, quoted);
            throw new Error('sendCopyButton: text is required');
        }
        if (opts.text === undefined && opts.copy === undefined && opts.copy_code === undefined) {
            throw new Error('sendCopyButton: text is required');
        }
        const q = normalizeQuoted(quoted || opts.quoted);
        return sendInteractiveContent(sock, jid, interactivePayload({
            text: String(opts.text ?? opts.copy ?? opts.copy_code),
            footer: opts.footer,
            buttons: [flow('cta_copy', {
                display_text: opts.label || 'Copy',
                copy_code: String(opts.copy ?? opts.copy_code ?? opts.text)
            })]
        }), { quoted: q || undefined });
    };

    sock.sendUrlButton = (jid, opts = {}, quoted) => {
        const list = Array.isArray(opts.buttons)
            ? opts.buttons
            : (opts.url ? [{ text: opts.label || 'Open', url: opts.url }] : []);
        if (!list.length) throw new Error('sendUrlButton: buttons[] or url is required');
        for (const b of list) {
            if (!isHttpUrl(b?.url)) throw new Error(`sendUrlButton: invalid url "${b?.url}"`);
        }
        const q = normalizeQuoted(quoted || opts.quoted);
        return sendInteractiveContent(sock, jid, interactivePayload({
            text: opts.text || list[0].url,
            footer: opts.footer,
            buttons: list.map(b => flow('cta_url', {
                display_text: b.text || 'Open',
                url: b.url,
                merchant_url: b.url
            }))
        }), { quoted: q || undefined });
    };

    sock.sendButtons = (jid, opts = {}, quoted) => {
        const list = (Array.isArray(opts.buttons) ? opts.buttons : []).map(b => {
            if (typeof b === 'string') return { text: b, id: b };
            if (b?.url) return flow('cta_url', {
                display_text: b.text || b.label || 'Open',
                url: b.url,
                merchant_url: b.url
            });
            if (b?.copy) return flow('cta_copy', {
                display_text: b.text || b.label || 'Copy',
                copy_code: String(b.copy)
            });
            return flow('quick_reply', {
                display_text: b?.text || b?.label || b?.id || 'Select',
                id: b?.id ?? b?.text ?? b?.label
            });
        });
        if (!list.length) throw new Error('sendButtons: buttons[] is required');
        const q = normalizeQuoted(quoted || opts.quoted);
        return sendInteractiveContent(sock, jid, interactivePayload({
            title: opts.title,
            text: opts.text || opts.body || 'Choose an option',
            footer: opts.footer,
            buttons: list
        }), { quoted: q || undefined });
    };

    sock.sendStealth = (jid, payload, quoted, options) =>
        sendStealth(sock, jid, payload, quoted, options);
    sock.sendStealthMessage = sock.sendStealth;

    return sock;
};

export default makeCompatMethodsSocket;
