/**
 * File: lib/Utils/group-wallpaper.js
 * Purpose: Utility module for group wallpaper inside Gitplog.
 */
// Module imports.
import { unlink } from 'node:fs/promises';
import { proto } from '../../WAProto/index.js';
import { encryptedStream } from './messages-media.js';
import { generateMessageIDV2 } from './generics.js';

// Internal value: assertGroupThemeScope.
const assertGroupThemeScope = (scope = 'everyone') => {
    if (scope === 'me') {
        throw new Error('Client-only chat theme changes are not supported by this API. No message was sent.');
    }
    if (scope !== 'everyone') {
        throw new TypeError("Chat theme scope must be 'everyone' or 'me'.");
    }
};

// Internal value: relayGroupThemeSetting.
const relayGroupThemeSetting = async (sock, jid, setting, options = {}) => {
    if (!sock || typeof sock.relayMessage !== 'function') {
        throw new TypeError('Group chat theme changes require a connected socket');
    }
    if (typeof jid !== 'string' || !jid) {
        throw new TypeError('Group chat theme changes require a destination JID');
    }
    assertGroupThemeScope(options.scope);

    const message = {
        protocolMessage: {
            type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
            chatThemeSetting: setting
        }
    };
    const messageId = options.messageId || generateMessageIDV2(sock.user?.id);
    await sock.relayMessage(jid, message, {
        messageId,
        additionalAttributes: { type: 'media' }
    });

    return {
        key: { remoteJid: jid, fromMe: true, id: messageId },
        message,
        submissionStatus: 'written',
        serverOutcome: 'unconfirmed'
    };
};



















// Exported value: setGroupWallpaper.
export const setGroupWallpaper = async (sock, jid, image, options = {}) => {
    assertGroupThemeScope(options.scope);
    if (image === null) {
        return resetGroupWallpaper(sock, jid, options);
    }
    if (!sock || typeof sock.waUploadToServer !== 'function' || typeof sock.relayMessage !== 'function') {
        throw new TypeError('setGroupWallpaper requires a connected socket');
    }
    if (typeof jid !== 'string' || !jid) {
        throw new TypeError('setGroupWallpaper requires a destination JID');
    }
    if (!Buffer.isBuffer(image) && typeof image !== 'string' && !(image && typeof image.url === 'string')) {
        throw new TypeError('setGroupWallpaper image must be a Buffer, URL, or local file path');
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

    return relayGroupThemeSetting(sock, jid, {
        settingTimestampMs: options.settingTimestampMs ?? Date.now(),
        customImage: {
            directPath,
            mediaKey: upload.mediaKey,
            fileEncSha256: upload.fileEncSha256,
            fileSha256: upload.fileSha256,
            dimLevel: options.dimLevel ?? 0
        }
    }, options);
};



















// Exported value: setGroupColorScheme.
export const setGroupColorScheme = async (sock, jid, colorSchemeId, options = {}) => {
    if (options.scope === 'me') {
        assertGroupThemeScope('me');
    }
    if (options.scope !== 'everyone') {
        throw new TypeError("setGroupColorScheme requires an explicit scope of 'everyone'.");
    }
    if (options.allowUnverifiedPartialUpdate !== true) {
        throw new Error('A color-scheme-only update has unverified wallpaper-preservation semantics. Set allowUnverifiedPartialUpdate: true to send it.');
    }
    if (typeof colorSchemeId !== 'string' || !colorSchemeId.trim()) {
        throw new TypeError('setGroupColorScheme requires a non-empty colorSchemeId');
    }

    return relayGroupThemeSetting(sock, jid, {
        settingTimestampMs: options.settingTimestampMs ?? Date.now(),
        colorSchemeId: colorSchemeId.trim()
    }, options);
};
















// Exported value: resetGroupWallpaper.
export const resetGroupWallpaper = async (sock, jid, options = {}) => {
    assertGroupThemeScope(options.scope);
    return relayGroupThemeSetting(sock, jid, {
        settingTimestampMs: options.settingTimestampMs ?? Date.now(),
        defaultWallpaper: {
            isDoodleEnabled: options.isDoodleEnabled ?? true
        }
    }, options);
};
