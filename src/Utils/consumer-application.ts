import { proto } from '../../WAProto/index.js'

/**
 * ConsumerApplication decoding helpers ported from plogme
 * (Utils/consumer-application.js). Additive only: pure decoders over
 * WAProto.ConsumerApplication. The mapped shape intentionally mirrors the
 * plogme `mediaPayload` carrier instead of pretending to be a sendable
 * proto.IMessage; only the revoke mapping yields a real IMessage.
 */

export const decodeConsumerApplication = (buffer: Buffer | Uint8Array): proto.ConsumerApplication => {
	if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) {
		throw new TypeError('decodeConsumerApplication: buffer must be Buffer or Uint8Array')
	}

	return proto.ConsumerApplication.decode(buffer)
}

export type ConsumerApplicationMessage =
	| { conversation: string }
	| {
			extendedTextMessage: {
				text?: string
				matchedText?: string | null
				canonicalUrl?: string | null
				description?: string | null
				title?: string | null
			}
	  }
	| { imageMessage: { mediaPayload?: proto.ISubProtocol | null; caption?: string } }
	| { videoMessage: { mediaPayload?: proto.ISubProtocol | null; caption?: string } }
	| { audioMessage: { mediaPayload?: proto.ISubProtocol | null; ptt?: boolean | null } }
	| {
			documentMessage: {
				mediaPayload?: proto.ISubProtocol | null
				fileName?: string | null
			}
	  }
	| { stickerMessage: { mediaPayload?: proto.ISubProtocol | null } }
	| { contactMessage: { mediaPayload?: proto.ISubProtocol | null } }
	| {
			contactsArrayMessage: {
				displayName?: string | null
				contacts: proto.ConsumerApplication.IContactMessage[]
			}
	  }
	| {
			locationMessage: {
				degreesLatitude?: number | null
				degreesLongitude?: number | null
				name?: string | null
			}
	  }
	| {
			liveLocationMessage: {
				degreesLatitude?: number | null
				degreesLongitude?: number | null
				caption?: string
			}
	  }
	| { reactionMessage: proto.ConsumerApplication.IReactionMessage | null | undefined }
	| proto.IMessage

const textOf = (mt: proto.IMessageText | null | undefined): string | undefined =>
	mt && typeof mt.text === 'string' ? mt.text : undefined

const mapContent = (
	content: proto.ConsumerApplication.IContent | null | undefined
): ConsumerApplicationMessage | null => {
	if (!content) {
		return null
	}

	if (content.messageText) {
		return { conversation: textOf(content.messageText) ?? '' }
	}

	if (content.extendedTextMessage) {
		const e = content.extendedTextMessage
		return {
			extendedTextMessage: {
				text: textOf(e.text),
				matchedText: e.matchedText,
				canonicalUrl: e.canonicalUrl,
				description: e.description,
				title: e.title
			}
		}
	}

	if (content.imageMessage) {
		return {
			imageMessage: { mediaPayload: content.imageMessage.image, caption: textOf(content.imageMessage.caption) }
		}
	}

	if (content.videoMessage) {
		return {
			videoMessage: { mediaPayload: content.videoMessage.video, caption: textOf(content.videoMessage.caption) }
		}
	}

	if (content.audioMessage) {
		return { audioMessage: { mediaPayload: content.audioMessage.audio, ptt: content.audioMessage.ptt } }
	}

	if (content.documentMessage) {
		return {
			documentMessage: {
				mediaPayload: content.documentMessage.document,
				fileName: content.documentMessage.fileName
			}
		}
	}

	if (content.stickerMessage) {
		return { stickerMessage: { mediaPayload: content.stickerMessage.sticker } }
	}

	if (content.contactMessage) {
		return { contactMessage: { mediaPayload: content.contactMessage.contact } }
	}

	if (content.contactsArrayMessage) {
		return {
			contactsArrayMessage: {
				displayName: content.contactsArrayMessage.displayName,
				contacts: content.contactsArrayMessage.contacts || []
			}
		}
	}

	if (content.locationMessage) {
		const loc = content.locationMessage.location || {}
		return {
			locationMessage: {
				degreesLatitude: loc.degreesLatitude,
				degreesLongitude: loc.degreesLongitude,
				name: loc.name
			}
		}
	}

	if (content.liveLocationMessage) {
		const loc = content.liveLocationMessage.location || {}
		return {
			liveLocationMessage: {
				degreesLatitude: loc.degreesLatitude,
				degreesLongitude: loc.degreesLongitude,
				caption: textOf(content.liveLocationMessage.caption)
			}
		}
	}

	if (content.reactionMessage) {
		return { reactionMessage: content.reactionMessage }
	}

	return null
}

export const consumerApplicationToMessage = (
	app: proto.IConsumerApplication | null | undefined
): ConsumerApplicationMessage | null => {
	const payload = app?.payload
	if (!payload) {
		return null
	}

	if (payload.content) {
		return mapContent(payload.content)
	}

	if (payload.applicationData) {
		const ad = payload.applicationData
		if (ad?.revoke?.key) {
			return {
				protocolMessage: {
					key: ad.revoke.key,
					type: proto.Message.ProtocolMessage.Type.REVOKE
				}
			}
		}

		return null
	}

	return null
}
