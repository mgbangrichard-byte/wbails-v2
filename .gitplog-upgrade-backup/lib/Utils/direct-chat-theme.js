/**
 * File: lib/Utils/direct-chat-theme.js
 * Purpose: Utility module for direct chat theme inside Gitplog.
 */
// Module imports.
import { unlink } from 'node:fs/promises';
import { proto } from '../../WAProto/index.js';
import { isHostedLidUser, isHostedPnUser, isLidUser, isPnUser, jidNormalizedUser } from '../WABinary/index.js';
import { encryptedStream } from './messages-media.js';
import { generateMessageIDV2 } from './generics.js';

// Internal value: assertDirectChatScope.
const assertDirectChatScope = (scope = 'everyone') => {
    if (scope === 'me') {
        throw new Error('Client-only chat theme changes are not supported by this API. No message was sent.');
    }
    if (scope !== 'everyone') {
        throw new TypeError("Chat theme scope must be 'everyone' or 'me'.");
    }
};

// Internal value: normalizeDirectChatJid.
const normalizeDirectChatJid = jid => {
    if (typeof jid !== 'string' || !jid.trim()) {
        throw new TypeError('Direct-chat theme changes require a destination user JID');
    }
    const normalized = jidNormalizedUser(jid);
    if (![isPnUser, isLidUser, isHostedPnUser, isHostedLidUser].some(isUserJid => isUserJid(normalized))) {
        throw new TypeError('Direct-chat theme changes require a PN/LID user JID, not a group, broadcast, or newsletter JID');
    }
    return normalized;
};

// Internal value: relayDirectChatThemeSetting.
const relayDirectChatThemeSetting = async (sock, jid, setting, options = {}) => {
    if (!sock || typeof sock.relayMessage !== 'function') {
        throw new TypeError('Direct-chat theme changes require a connected socket');
    }
    const destination = normalizeDirectChatJid(jid);
    assertDirectChatScope(options.scope);

    const message = {
        protocolMessage: {
            type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
            chatThemeSetting: setting
        }
    };
    const messageId = options.messageId || generateMessageIDV2(sock.user?.id);
    await sock.relayMessage(destination, message, {
        messageId,
        additionalAttributes: { type: 'media' }
    });

    return {
        key: { remoteJid: destination, fromMe: true, id: messageId },
        message,
        submissionStatus: 'written',
        serverOutcome: 'unconfirmed'
    };
};

// Internal value: makeWallpaperSetting.
const makeWallpaperSetting = (upload, directPath, options = {}) => ({
    settingTimestampMs: options.settingTimestampMs ?? Date.now(),
    customImage: {
        directPath,
        mediaKey: upload.mediaKey,
        fileEncSha256: upload.fileEncSha256,
        fileSha256: upload.fileSha256,
        dimLevel: options.dimLevel ?? 0
    }
});





















// Exported value: setDirectChatWallpaper.
export const setDirectChatWallpaper = async (sock, jid, image, options = {}) => {
    const destination = normalizeDirectChatJid(jid);
    assertDirectChatScope(options.scope);
    if (image === null) {
        return resetDirectChatWallpaper(sock, destination, options);
    }
    if (!sock || typeof sock.waUploadToServer !== 'function' || typeof sock.relayMessage !== 'function') {
        throw new TypeError('setDirectChatWallpaper requires a connected socket');
    }
    if (!Buffer.isBuffer(image) && typeof image !== 'string' && !(image && typeof image.url === 'string')) {
        throw new TypeError('setDirectChatWallpaper image must be a Buffer, URL, or local file path');
    }

    const media = Buffer.isBuffer(image) ? image : typeof image === 'string' ? { url: image } : image;
    const upload = await encryptedStream(media, 'chat-wallpaper-image', { logger: sock.logger });
    let directPath;
    try {
        const uploaded = await sock.waUploadToServer(upload.encFilePath, {
            mediaType: 'chat-wallpaper-image',
            fileEncSha256B64: upload.fileEncSha256.toString('base64'),
            timeoutMs: options.mediaUploadTimeoutMs
        });
        directPath = uploaded?.directPath;
    }
    finally {
        await unlink(upload.encFilePath).catch(() => undefined);
    }
    if (!directPath) {
        throw new Error('wallpaper upload returned no directPath');
    }

    return relayDirectChatThemeSetting(sock, destination, makeWallpaperSetting(upload, directPath, options), options);
};






// Exported value: resetDirectChatWallpaper.
export const resetDirectChatWallpaper = async (sock, jid, options = {}) => {
    normalizeDirectChatJid(jid);
    assertDirectChatScope(options.scope);
    return relayDirectChatThemeSetting(sock, jid, {
        settingTimestampMs: options.settingTimestampMs ?? Date.now(),
        defaultWallpaper: {
            isDoodleEnabled: options.isDoodleEnabled ?? true
        }
    }, options);
};













// Exported value: setDirectChatColorScheme.
export const setDirectChatColorScheme = async (sock, jid, colorSchemeId, options = {}) => {
    normalizeDirectChatJid(jid);
    assertDirectChatScope(options.scope);
    if (options.scope !== 'everyone') {
        throw new TypeError("setDirectChatColorScheme requires an explicit scope of 'everyone'.");
    }
    if (options.allowUnverifiedPartialUpdate !== true) {
        throw new Error('A color-scheme-only update has unverified wallpaper-preservation semantics. Set allowUnverifiedPartialUpdate: true to send it.');
    }
    if (typeof colorSchemeId !== 'string' || !colorSchemeId.trim()) {
        throw new TypeError('setDirectChatColorScheme requires a non-empty colorSchemeId');
    }

    return relayDirectChatThemeSetting(sock, jid, {
        settingTimestampMs: options.settingTimestampMs ?? Date.now(),
        colorSchemeId: colorSchemeId.trim()
    }, options);
};
