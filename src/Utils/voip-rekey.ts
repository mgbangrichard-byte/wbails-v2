import { proto } from '../../WAProto/index.js'

/**
 * VoIP rekey payload decoding, ported from plogme (Utils/voip-rekey.js).
 * Additive only: pure decoder over WAProto.E2eRekeyPayload.
 */

const REKEY_TYPE_NAMES: { [type: number]: string } = {
	[proto.RekeyKeyType.REKEY_KEY_AUDIO]: 'REKEY_KEY_AUDIO',
	[proto.RekeyKeyType.REKEY_KEY_VIDEO]: 'REKEY_KEY_VIDEO',
	[proto.RekeyKeyType.REKEY_KEY_APPDATA]: 'REKEY_KEY_APPDATA'
}

export type DecodedE2eRekeyPayload = {
	keys: { type: string | number | null | undefined; key: Buffer }[]
}

export const decodeE2eRekeyPayload = (buffer: Buffer | Uint8Array): DecodedE2eRekeyPayload => {
	if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) {
		throw new TypeError('decodeE2eRekeyPayload: buffer must be Buffer or Uint8Array')
	}

	const decoded = proto.E2eRekeyPayload.decode(buffer)
	return {
		keys: (decoded.keys || []).map(entry => {
			const t = entry.type
			return {
				type: t != null ? (REKEY_TYPE_NAMES[t] ?? t) : t,
				key: entry.key ? Buffer.from(entry.key) : Buffer.alloc(0)
			}
		})
	}
}
