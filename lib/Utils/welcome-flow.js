/**
 * File: lib/Utils/welcome-flow.js
 * Purpose: Utility module for welcome flow inside Gitplog.
 */

































// Module imports.
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { isJidGroup, isJidNewsletter, isJidBroadcast, jidNormalizedUser } from '../WABinary/index.js';
import { delay } from './generics.js';



// Internal value: DEFAULT_CONFIG.
const DEFAULT_CONFIG = {
    greeting: '👋 Welcome! How can I help you today?',
    footer: 'Powered by @gitplog/GO',
    buttonText: '📋 Choose an option',
    faqs: [
        { id: 'faq_1', title: '📦 Track my order',       description: 'Check order status' },
        { id: 'faq_2', title: '💳 Billing & payments',   description: 'Payment issues & invoices' },
        { id: 'faq_3', title: '🛠️ Technical support',    description: 'Get help with a problem' },
        { id: 'faq_4', title: '📞 Talk to a human',      description: 'Connect with support staff' },
    ],
    sectionTitle: 'How can we help?',
    typingDelayMs: 1200,        
    persistPath: null,          
    ignoreGroups: true,         
    ignoreNewsletter: true,     
    ignoreBroadcast: true,      
    onGreet: null,              
    onFaqReply: null,           
};



// Internal value: createSeenStore.
const createSeenStore = (persistPath) => {
    const seen = new Set();

    
    if (persistPath && existsSync(persistPath)) {
        try {
            const data = JSON.parse(readFileSync(persistPath, 'utf8'));
            if (Array.isArray(data)) data.forEach(jid => seen.add(jid));
        } catch (_) {}
    }

    const save = () => {
        if (!persistPath) return;
        try {
            writeFileSync(persistPath, JSON.stringify([...seen]), 'utf8');
        } catch (_) {}
    };

    return {
        has: (jid) => seen.has(jid),
        add: (jid) => { seen.add(jid); save(); },
        delete: (jid) => { seen.delete(jid); save(); },
        clear: () => { seen.clear(); save(); }
    };
};



// Internal value: buildWelcomeMessage.
const buildWelcomeMessage = (config, quotedMsg = null) => {
    const { greeting, footer, buttonText, faqs, sectionTitle } = config;

    const content = {
        text: greeting,
        footer,
        buttonText,
        sections: [
            {
                title: sectionTitle,
                rows: faqs.map(faq => ({
                    title: faq.title,
                    description: faq.description || '',
                    rowId: faq.id
                }))
            }
        ]
    };

    if (quotedMsg) {
        content.quoted = quotedMsg;
    }

    return content;
};










// Exported value: createWelcomeFlow.
export const createWelcomeFlow = (sock, config = {}) => {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    const seen = createSeenStore(cfg.persistPath);

    
    const handleFaqReply = async (msg) => {
        if (typeof cfg.onFaqReply !== 'function') return;
        const reply = msg.message?.listResponseMessage;
        if (!reply) return;
        const faqId = reply.singleSelectReply?.selectedRowId;
        const jid = jidNormalizedUser(msg.key.remoteJid);
        if (faqId) {
            await cfg.onFaqReply(jid, faqId, msg);
        }
    };

    
    const handleMessage = async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            try {
                const jid = msg.key?.remoteJid;
                if (!jid || msg.key?.fromMe) continue;

                
                if (cfg.ignoreGroups && isJidGroup(jid)) continue;
                if (cfg.ignoreNewsletter && isJidNewsletter(jid)) continue;
                if (cfg.ignoreBroadcast && isJidBroadcast(jid)) continue;

                const normalizedJid = jidNormalizedUser(jid);

                
                if (msg.message?.listResponseMessage) {
                    await handleFaqReply(msg);
                    continue;
                }

                
                if (seen.has(normalizedJid)) continue;

                
                seen.add(normalizedJid);

                
                if (cfg.typingDelayMs > 0) {
                    await sock.sendPresenceUpdate('composing', jid);
                    await delay(cfg.typingDelayMs);
                    await sock.sendPresenceUpdate('paused', jid);
                }

                
                await sock.sendMessage(jid, buildWelcomeMessage(cfg, msg));

                
                if (typeof cfg.onGreet === 'function') {
                    await cfg.onGreet(normalizedJid, msg).catch(() => {});
                }
            } catch (_) {}
        }
    };

    
    return {
        


        listen() {
            sock.ev.on('messages.upsert', handleMessage);
        },

        


        stop() {
            sock.ev.off('messages.upsert', handleMessage);
        },

        



        reset(jid) {
            seen.delete(jidNormalizedUser(jid));
        },

        


        resetAll() {
            seen.clear();
        },

        




        hasGreeted(jid) {
            return seen.has(jidNormalizedUser(jid));
        }
    };
};

