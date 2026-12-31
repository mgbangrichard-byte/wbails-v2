/**
 * File: lib/Utils/view-once-utils.js
 * Purpose: Utility module for view once utils inside Gitplog.
 */




















// Module imports.
import { downloadContentFromMessage } from './messages-media.js';
import { extractMessageContent, getContentType } from './messages.js';






// Exported value: isViewOnceMessage.
export const isViewOnceMessage = (message) => {
    if (!message) return false;
    const content = message.message || message;
    return !!(
        content.viewOnceMessage ||
        content.viewOnceMessageV2 ||
        content.viewOnceMessageV2Extension
    );
};






// Exported value: extractViewOnceContent.
export const extractViewOnceContent = (message) => {
    const content = message.message || message;
    const viewOnceWrapper = 
        content.viewOnceMessage ||
        content.viewOnceMessageV2 ||
        content.viewOnceMessageV2Extension;
    
    if (!viewOnceWrapper) return null;
    return viewOnceWrapper.message || viewOnceWrapper;
};






// Exported value: getViewOnceMediaType.
export const getViewOnceMediaType = (message) => {
    const innerContent = extractViewOnceContent(message);
    if (!innerContent) return null;
    
    if (innerContent.imageMessage) return 'image';
    if (innerContent.videoMessage) return 'video';
    if (innerContent.audioMessage) return 'audio';
    if (innerContent.documentMessage) return 'document';
    if (innerContent.stickerMessage) return 'sticker';
    
    return null;
};






// Exported value: getViewOnceMediaContent.
export const getViewOnceMediaContent = (message) => {
    const innerContent = extractViewOnceContent(message);
    if (!innerContent) return null;
    
    return innerContent.imageMessage ||
           innerContent.videoMessage ||
           innerContent.audioMessage ||
           innerContent.documentMessage ||
           innerContent.stickerMessage ||
           null;
};







// Exported value: downloadViewOnceMedia.
export const downloadViewOnceMedia = async (message, options = {}) => {
    const mediaContent = getViewOnceMediaContent(message);
    if (!mediaContent) {
        throw new Error('No media content found in view-once message');
    }
    
    const mediaType = getViewOnceMediaType(message);
    if (!mediaType) {
        throw new Error('Could not determine media type');
    }
    
    const stream = await downloadContentFromMessage(mediaContent, mediaType, options);
    const chunks = [];
    for await (const chunk of stream) {
        chunks.push(chunk);
    }
    return Buffer.concat(chunks);
};







// Exported value: createRegularMessageFromViewOnce.
export const createRegularMessageFromViewOnce = (originalMessage, mediaBuffer) => {
    const innerContent = extractViewOnceContent(originalMessage);
    if (!innerContent) return null;
    
    const mediaType = getViewOnceMediaType(originalMessage);
    const mediaContent = getViewOnceMediaContent(originalMessage);
    
    
    const newMessage = {
        key: originalMessage.key,
        messageTimestamp: originalMessage.messageTimestamp,
        pushName: originalMessage.pushName,
        participant: originalMessage.participant,
        
        decryptedMedia: {
            type: mediaType,
            buffer: mediaBuffer,
            mimeType: mediaContent?.mimetype,
            fileName: mediaContent?.fileName,
            caption: mediaContent?.caption,
            fileLength: mediaContent?.fileLength,
        },
        
        originalViewOnceMessage: originalMessage.message,
    };
    
    return newMessage;
};







// Exported value: shouldAutoDecryptViewOnce.
export const shouldAutoDecryptViewOnce = (message, config = {}) => {
    if (!isViewOnceMessage(message)) return false;
    
    
    if (config.autoVV === false) return false;
    
    
    if (message.key?.fromMe) return false;
    
    return true;
};







// Exported value: shouldDeleteViewOnce.
export const shouldDeleteViewOnce = (message, config = {}) => {
    if (!isViewOnceMessage(message)) return false;
    
    
    if (config.antiVV === false) return false;
    
    
    if (message.key?.fromMe) return false;
    
    return true;
};






// Exported value: parseViewOnceInfo.
export const parseViewOnceInfo = (message) => {
    const mediaType = getViewOnceMediaType(message);
    const mediaContent = getViewOnceMediaContent(message);
    
    return {
        isViewOnce: isViewOnceMessage(message),
        mediaType,
        mimeType: mediaContent?.mimetype,
        fileName: mediaContent?.fileName,
        caption: mediaContent?.caption,
        fileLength: mediaContent?.fileLength,
        hasUrl: !!mediaContent?.url,
        hasDirectPath: !!mediaContent?.directPath,
        hasMediaKey: !!mediaContent?.mediaKey,
    };
};

export default {
    isViewOnceMessage,
    extractViewOnceContent,
    getViewOnceMediaType,
    getViewOnceMediaContent,
    downloadViewOnceMedia,
    createRegularMessageFromViewOnce,
    shouldAutoDecryptViewOnce,
    shouldDeleteViewOnce,
    parseViewOnceInfo,
};
