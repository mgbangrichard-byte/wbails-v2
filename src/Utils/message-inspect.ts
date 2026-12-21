import { proto } from '../../WAProto/index.js'
import { isLidUser, jidEncode } from '../WABinary'

/**
 * Message inspection helpers ported from plogme (Utils/message-inspect.js).
 * Additive only: read-only accessors over proto.IWebMessageInfo. The shared
 * helpers (getContentType, extractMessageContent, ...) already live in
 * Utils/messages.ts and are not duplicated here.
 */

/** Check if a WebMessageInfo has a scheduled reveal time (ConditionalRevealMessage) */
export const isScheduledMessage = (msg: proto.IWebMessageInfo | null | undefined): boolean =>
	!!msg?.scheduledMessageMetadata?.scheduledTime

/** Get scheduled reveal time of a message as a Date, or null */
export const getScheduledMessageTime = (msg: proto.IWebMessageInfo | null | undefined): Date | null => {
	const t = msg?.scheduledMessageMetadata?.scheduledTime
	if (!t) {
		return null
	}

	return new Date(Number(t) * 1000)
}

/** Extract PaymentInfo from a WebMessageInfo (the payment status field, not the message content) */
export const getMessagePaymentInfo = (
	msg: (proto.IWebMessageInfo & { quotedPaymentInfo?: proto.IPaymentInfo | null }) | null | undefined
): proto.IPaymentInfo | null => msg?.paymentInfo || msg?.quotedPaymentInfo || null

/** Get all comment metadata from a WebMessageInfo */
export const getMessageCommentMetadata = (msg: proto.IWebMessageInfo | null | undefined): proto.ICommentMetadata | null =>
	msg?.commentMetadata || null

/** Get all message add-ons (reactions, poll updates, pins) from a WebMessageInfo */
export const getMessageAddOns = (msg: proto.IWebMessageInfo | null | undefined): proto.IMessageAddOn[] =>
	msg?.messageAddOns || []

/** Get the quiz correct answer from a poll creation message, if it's a quiz */
export const getPollCorrectAnswer = (pollMsg: proto.IMessage | null | undefined): string | null => {
	const poll =
		pollMsg?.pollCreationMessage ||
		pollMsg?.pollCreationMessageV2 ||
		pollMsg?.pollCreationMessageV3 ||
		pollMsg?.pollCreationMessageV5 ||
		pollMsg?.pollCreationMessageV6
	if (!poll) {
		return null
	}

	const pollType = poll.pollType as number | null | undefined
	const isQuiz = pollType === proto.Message.PollType?.QUIZ || pollType === 1
	return isQuiz ? poll.correctAnswer?.optionName || null : null
}

/** Normalizes a bare user id to @s.whatsapp.net. Does not convert LID↔PN; use lidMapping / PN in key.remoteJidAlt when needed. */
export const toJid = (id: string | null | undefined): string => {
	if (!id) {
		return ''
	}

	if (id.includes('@')) {
		return id
	}

	return `${id}@s.whatsapp.net`
}

type MessageKeyWithLid = proto.IMessageKey & {
	lid?: string | null
	participantLid?: string | null
}

/** Returns the peer LID JID when the key is LID-primary (decode sets remoteJid/participant to @lid when WA sends LID). */
export const getSenderLid = (message: { key?: MessageKeyWithLid | null } | null | undefined): { jid: string; lid: string } => {
	const k = message?.key
	if (!k) {
		return { jid: '', lid: '' }
	}

	const jid = k.participant || k.remoteJid || ''
	if (jid.endsWith('@lid') || jid.endsWith('@hosted.lid')) {
		return { jid, lid: jid }
	}

	if (k.lid && typeof k.lid === 'string') {
		const lid = k.lid.includes('@') ? k.lid : jidEncode(k.lid, 'lid')
		return { jid, lid }
	}

	if (k.participantLid && isLidUser(k.participantLid)) {
		return { jid, lid: k.participantLid }
	}

	return { jid, lid: '' }
}
