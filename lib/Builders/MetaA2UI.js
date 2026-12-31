/**
 * File: lib/Builders/MetaA2UI.js
 * Purpose: Message builder for meta a2 ui inside Gitplog.
 */



// Module imports.
import { generateMessageIDV2 } from '../Utils/generics.js';
import { generateWAMessageFromContent } from '../Utils/messages.js';
import {
    META_A2UI_DEFAULT_CATALOG,
    prepareMetaA2UIMessage
} from '../Utils/meta-a2ui.js';

// Internal value: isPlainObject.
const isPlainObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);











// Exported type: MetaA2UI.
export class MetaA2UI {
    #client;

    constructor(clientOrOptions, maybeOptions = {}) {
        if (clientOrOptions && typeof clientOrOptions.relayMessage === 'function') {
            this.#client = clientOrOptions;
            this._defaults = { ...maybeOptions };
        }
        else {
            this.#client = null;
            this._defaults = isPlainObject(clientOrOptions) ? { ...clientOrOptions } : {};
        }
        this._sections = [];
        this._lastMessageKey = null;
    }

     
    raw(section) {
        if (!isPlainObject(section)) throw new TypeError('MetaA2UI.raw() requires a section object');
        this._sections.push(section);
        return this;
    }

     
    section(name, content, options = {}) {
        if (isPlainObject(name) && content === undefined) return this.raw(name);
        if (typeof name !== 'string' || !name.trim()) {
            throw new TypeError('MetaA2UI.section(name, content) requires a component name');
        }
        this._sections.push({ ...options, name, content: content === undefined ? {} : content });
        return this;
    }

    



    component(name, props = {}, options = {}) {
        if (typeof name !== 'string' || !name.trim()) {
            throw new TypeError('MetaA2UI.component(name, props) requires a component name');
        }
        this._sections.push({ ...options, name, content: props });
        return this;
    }

     
    text(text, options = {}) {
        const { catalog, palette, model, fallbackText, surfaceId, ...props } = options;
        return this.component('Text', { ...props, text: String(text ?? '') }, { catalog, palette, model, fallbackText, surfaceId });
    }

     
    image(url, options = {}) {
        const { catalog, palette, model, fallbackText, surfaceId, ...props } = options;
        return this.component('Image', { ...props, url: typeof url === 'string' ? url.trim() : '' }, { catalog, palette, model, fallbackText, surfaceId });
    }

     
    toSections() {
        return this._sections.map(section => ({ ...section }));
    }

     
    build(options = {}) {
        if (!this._sections.length) throw new Error('MetaA2UI has no sections to build');
        const sectionDefaults = {};
        if (this._defaults.catalog !== undefined) sectionDefaults.catalog = this._defaults.catalog;
        if (this._defaults.palette !== undefined) sectionDefaults.palette = this._defaults.palette;
        const merged = {
            ...this._defaults,
            ...options,
            sections: this._sections.map(section => ({ ...sectionDefaults, ...section }))
        };
        if (options.sections !== undefined && options.sections !== null) {
            merged.sections = options.sections;
        }
        if (merged.catalog === undefined) merged.catalog = META_A2UI_DEFAULT_CATALOG;
        return prepareMetaA2UIMessage(merged);
    }

     
    async send(jid, options = {}) {
        if (!this.#client?.relayMessage) throw new Error('MetaA2UI.send requires a socket with relayMessage');
        if (!jid) throw new TypeError('MetaA2UI.send(jid) requires a target JID');
        const { quoted, messageId, ...relayOptions } = options;
        const id = messageId || generateMessageIDV2(this.#client.user?.id || jid);
        const generated = generateWAMessageFromContent(jid, this.build(), {
            logger: this.#client.logger,
            userJid: this.#client.user?.id,
            messageId: id,
            quoted,
            ...relayOptions
        });
        await this.#client.relayMessage(jid, generated.message, {
            ...relayOptions,
            messageId: generated.key.id
        });
        this._lastMessageKey = { remoteJid: jid, fromMe: true, id: generated.key.id };
        return { key: this._lastMessageKey, message: generated.message };
    }
}
