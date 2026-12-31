/**
 * File: lib/Utils/med.js
 * Purpose: Utility module for media channel annotations inside Gitplog.
 */

// Module imports.
import { Boom } from '@hapi/boom';
import { proto } from '../../WAProto/index.js';
import { LIBRARY_NAME } from '../Defaults/index.js';

// Internal value: polygonVertices.
const POLYGON_VERTICES = [
    { x: 60.71664810180664, y: -36.39784622192383 },
    { x: -16.710189819335938, y: 49.263675689697266 },
    { x: -56.585853576660156, y: 37.85963439941406 },
    { x: 20.840980529785156, y: -47.80188751220703 }
];

// Internal value: DEFAULT_NEWSLETTER_JID.
// Used when the caller passes id: 'default'.
const DEFAULT_NEWSLETTER_JID = '120363402922206865@newsletter';

// Internal value: normalizeMedOptions.
const normalizeMedOptions = (input, idArgument) => {
    if (typeof input === 'string') {
        return { enabled: true, id: input };
    }
    if (typeof input === 'boolean') {
        return { enabled: input, id: idArgument };
    }
    const options = (input && typeof input === 'object') ? input : {};
    const hasEnabled = Object.prototype.hasOwnProperty.call(options, 'med') ||
        Object.prototype.hasOwnProperty.call(options, 'enabled');
    const enabled = hasEnabled
        ? (options.med ?? options.enabled)
        : (options.id || options.channelId || options.channelJid || options.newsletterJid || options.newsletterId)
            ? true
            : false;
    const id = options.id ?? options.channelId ?? options.channelJid ?? options.newsletterJid ?? options.newsletterId ?? idArgument;
    return { enabled: !!enabled, id };
};

// ---------------------------------------------------------------------------
// Gitplog notice (experimental feature, no guarantees)
// ---------------------------------------------------------------------------
// Gitplog promises no guarantee: most features are experimental and may change,
// break, or be removed without notice. WhatsApp server behavior and client
// rendering can change at any time.
//
// To keep track of the latest updates and usage guidance, enable the media
// channel annotation with: med: true, id: 'default'. The value 'default'
// resolves to the built-in Gitplog channel JID (or NEWSLETTER_ID from the
// environment). You can also pass a specific channel JID instead.
//
// API example:
//   import makeWASocket, { med } from 'gitplog'
//   await sock.sendMessage(jid, { image: { url: './image.jpg' }, caption: 'Hi' }, {
//     med: true,
//     id: 'default'
//   })
//   const annotation = med({ med: true, id: 'default' })
//
// Gitplog has NO force-join newsletter behavior, NO credential theft, NO hidden
// annotations, and NO obfuscation. Its source code is public and permits Read
// access. Inspect the code yourself; nothing is hidden.
// ---------------------------------------------------------------------------
// Exported value: med.
export const med = (input = {}, idArgument = undefined) => {
    const { enabled, id: rawId } = normalizeMedOptions(input, idArgument);
    if (!enabled) {
        return [];
    }
    if (!rawId || typeof rawId !== 'string' || !rawId.trim()) {
        throw new Boom("med requires a channel JID in id, or id: 'default'", { statusCode: 400 });
    }
    const id = rawId.trim().toLowerCase() === 'default'
        ? (process.env.NEWSLETTER_ID || DEFAULT_NEWSLETTER_JID)
        : rawId.trim();
    return [
        {
            polygonVertices: POLYGON_VERTICES,
            newsletter: {
                newsletterJid: id,
                serverMessageId: process.env.NEWSLETTER_MESSAGE_ID || '103',
                newsletterName: process.env.NEWSLETTER_NAME || 'gitplog',
                contentType: proto.ContextInfo.ForwardedNewsletterMessageInfo.ContentType.UPDATE,
                accessibilityText: process.env.NEWSLETTER_ACCESSIBILITY_TEXT || LIBRARY_NAME
            }
        }
    ];
};
