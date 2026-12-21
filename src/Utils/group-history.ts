import { inflateSync } from 'zlib'
import { proto } from '../../WAProto/index.js'
import type { WAMessage } from '../Types'

/**
 * Group-history decoding helpers ported from plogme (Utils/group-history.js).
 * Additive only: pure decoders over WAProto.GroupHistory /
 * GroupHistoryWithMessageBytes. No existing history-sync behaviour changes.
 */

export type GroupHistoryBucketed = {
	messages: proto.IWebMessageInfo[]
	commentMessages: proto.IWebMessageInfo[]
	outOfWindowPinnedMessages: proto.IWebMessageInfo[]
	uncountedAssociatedMessageLists: proto.IUnCountedAssociatedMessageList[]
}

export type GroupHistoryWithMessageBytesExpanded = {
	messages: WAMessage[]
	commentMessages: WAMessage[]
	outOfWindowPinnedMessages: WAMessage[]
	uncountedAssociatedMessageLists: {
		parentMessage: proto.IWebMessageInfo | null | undefined
		messages: WAMessage[]
	}[]
}

type GroupHistoryEntry = proto.IWebMessageInfoWithMessageBytes

const expandEntry = (entry: GroupHistoryEntry | null | undefined): WAMessage => {
	if (entry?.messageBytes) {
		return proto.WebMessageInfo.decode(entry.messageBytes) as WAMessage
	}

	return { key: entry?.key } as WAMessage
}

const expand = (list: GroupHistoryEntry[] | null | undefined): WAMessage[] =>
	(list || []).map(entry => expandEntry(entry))

/**
 * Decode a GroupHistory protobuf blob (community/group history container).
 * @param buffer raw bytes, optionally zlib-compressed
 * @param options.inflate try zlib.inflateSync first, falling back to raw bytes (default true)
 * @param options.withMessageBytes decode the GroupHistoryWithMessageBytes variant,
 *   expanding each entry's messageBytes into a WebMessageInfo (default false)
 */
export const decodeGroupHistory = (
	buffer: Buffer | Uint8Array,
	options: { inflate?: boolean; withMessageBytes?: boolean } = {}
): proto.GroupHistory | GroupHistoryWithMessageBytesExpanded => {
	const { inflate = true, withMessageBytes = false } = options

	if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) {
		throw new TypeError('decodeGroupHistory: buffer must be Buffer or Uint8Array')
	}

	let data = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer)
	if (inflate) {
		try {
			data = inflateSync(data)
		} catch {
			// not zlib-compressed — use raw bytes
		}
	}

	if (withMessageBytes) {
		const decoded = proto.GroupHistoryWithMessageBytes.decode(data)
		return {
			messages: expand(decoded.messages),
			commentMessages: expand(decoded.commentMessages),
			outOfWindowPinnedMessages: expand(decoded.outOfWindowPinnedMessages),
			uncountedAssociatedMessageLists: (decoded.uncountedAssociatedMessageLists || []).map(list => ({
				parentMessage: list.parentMessage,
				messages: expand(list.messages)
			}))
		}
	}

	return proto.GroupHistory.decode(data)
}

/**
 * Normalize a decoded GroupHistory into stable message buckets.
 * @param groupHistory a decoded proto.GroupHistory (or the withMessageBytes shape)
 */
export const processGroupHistory = (
	groupHistory: Partial<GroupHistoryBucketed> | GroupHistoryWithMessageBytesExpanded | null | undefined
): GroupHistoryBucketed => {
	const gh = (groupHistory || {}) as Partial<GroupHistoryBucketed>
	return {
		messages: (gh.messages as proto.IWebMessageInfo[]) || [],
		commentMessages: (gh.commentMessages as proto.IWebMessageInfo[]) || [],
		outOfWindowPinnedMessages: (gh.outOfWindowPinnedMessages as proto.IWebMessageInfo[]) || [],
		uncountedAssociatedMessageLists: (gh.uncountedAssociatedMessageLists as proto.IUnCountedAssociatedMessageList[]) || []
	}
}
