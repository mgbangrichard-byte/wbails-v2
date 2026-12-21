/**
 * View-Once Message Utilities
 *
 * Provides detection and helper utilities for view-once messages.
 */

import { downloadContentFromMessage } from './messages-media.js'
import type { WAMessage, WAMessageContent } from '../Types/index.js'

export const isViewOnceMessage = (message: WAMessage | WAMessageContent | undefined | null): boolean => {
	if (!message) return false
	const content = ('message' in message ? message.message : message) as WAMessageContent | undefined | null
	if (!content) return false
	return !!(content.viewOnceMessage || content.viewOnceMessageV2 || content.viewOnceMessageV2Extension)
}

export const extractViewOnceContent = (
	message: WAMessage | WAMessageContent | undefined | null
): WAMessageContent | null => {
	const content = ('message' in (message as any) ? (message as WAMessage).message : message) as
		| WAMessageContent
		| undefined
		| null
	const viewOnceWrapper = (content as any)?.viewOnceMessage ||
		(content as any)?.viewOnceMessageV2 ||
		(content as any)?.viewOnceMessageV2Extension

	if (!viewOnceWrapper) return null
	return (viewOnceWrapper.message || viewOnceWrapper) as WAMessageContent
}

export const getViewOnceMediaType = (
	message: WAMessage | WAMessageContent | undefined | null
): 'image' | 'video' | 'audio' | 'document' | 'sticker' | null => {
	const innerContent = extractViewOnceContent(message) as any
	if (!innerContent) return null

	if (innerContent.imageMessage) return 'image'
	if (innerContent.videoMessage) return 'video'
	if (innerContent.audioMessage) return 'audio'
	if (innerContent.documentMessage) return 'document'
	if (innerContent.stickerMessage) return 'sticker'

	return null
}

export const getViewOnceMediaContent = (message: WAMessage | WAMessageContent | undefined | null): any => {
	const innerContent = extractViewOnceContent(message) as any
	if (!innerContent) return null

	return (
		innerContent.imageMessage ||
		innerContent.videoMessage ||
		innerContent.audioMessage ||
		innerContent.documentMessage ||
		innerContent.stickerMessage ||
		null
	)
}

export const downloadViewOnceMedia = async (message: WAMessage, options: any = {}): Promise<Buffer> => {
	const mediaContent = getViewOnceMediaContent(message)
	if (!mediaContent) {
		throw new Error('No media content found in view-once message')
	}

	const mediaType = getViewOnceMediaType(message)
	if (!mediaType) {
		throw new Error('Could not determine media type')
	}

	const stream = await downloadContentFromMessage(mediaContent as any, mediaType as any, options)
	const chunks: Buffer[] = []
	for await (const chunk of stream as any) {
		chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
	}

	return Buffer.concat(chunks)
}

export const createRegularMessageFromViewOnce = (originalMessage: WAMessage, mediaBuffer: Buffer) => {
	const innerContent = extractViewOnceContent(originalMessage)
	if (!innerContent) return null

	const mediaType = getViewOnceMediaType(originalMessage)
	const mediaContent = getViewOnceMediaContent(originalMessage) as any

	return {
		key: originalMessage.key,
		messageTimestamp: originalMessage.messageTimestamp,
		pushName: (originalMessage as any).pushName,
		participant: (originalMessage as any).participant,
		decryptedMedia: {
			type: mediaType,
			buffer: mediaBuffer,
			mimeType: mediaContent?.mimetype,
			fileName: mediaContent?.fileName,
			caption: mediaContent?.caption,
			fileLength: mediaContent?.fileLength
		},
		originalViewOnceMessage: originalMessage.message
	}
}

export const shouldAutoDecryptViewOnce = (message: WAMessage, config: { autoVV?: boolean } = {}): boolean => {
	if (!isViewOnceMessage(message)) return false
	if (config.autoVV === false) return false
	if (message.key?.fromMe) return false
	return true
}

export const shouldDeleteViewOnce = (message: WAMessage, config: { antiVV?: boolean } = {}): boolean => {
	if (!isViewOnceMessage(message)) return false
	if (config.antiVV === false) return false
	if (message.key?.fromMe) return false
	return true
}

export const parseViewOnceInfo = (message: WAMessage | WAMessageContent) => {
	const mediaType = getViewOnceMediaType(message)
	const mediaContent = getViewOnceMediaContent(message) as any

	return {
		isViewOnce: isViewOnceMessage(message),
		mediaType,
		mimeType: mediaContent?.mimetype,
		fileName: mediaContent?.fileName,
		caption: mediaContent?.caption,
		fileLength: mediaContent?.fileLength,
		hasUrl: !!mediaContent?.url,
		hasDirectPath: !!mediaContent?.directPath,
		hasMediaKey: !!mediaContent?.mediaKey
	}
}
