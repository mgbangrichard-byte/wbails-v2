import { proto } from '../../WAProto/index.js'

/**
 * Bot capability helpers ported from plogme (Utils/bot-capabilities.js).
 * Additive only: pure builders over WAProto.BotCapabilityMetadata, no socket
 * or wire behaviour of existing wbails code is touched.
 */

/**
 * Numeric capability values exposed by WAProto.BotCapabilityMetadata.
 * Keep this derived from the generated protobuf so callers cannot drift from
 * the checked-in schema.
 */
export const BotCapabilityType = proto.BotCapabilityMetadata.BotCapabilityType

export type BotCapability = proto.BotCapabilityMetadata.BotCapabilityType | string

const capabilityNames = new Set(
	Object.keys(BotCapabilityType).filter(name => Number.isNaN(Number(name)))
)

/** Normalize enum names/numbers and reject unknown capability values. */
export const normalizeBotCapabilities = (
	capabilities: BotCapability[] = []
): proto.BotCapabilityMetadata.BotCapabilityType[] => {
	if (!Array.isArray(capabilities)) {
		throw new TypeError('capabilities must be an array')
	}

	const values = capabilities.map(capability => {
		if (typeof capability === 'string' && capabilityNames.has(capability)) {
			return BotCapabilityType[capability as keyof typeof BotCapabilityType]
		}

		if (typeof capability === 'string') {
			throw new TypeError(`Unknown bot capability: ${capability}`)
		}

		if (
			Number.isInteger(capability) &&
			BotCapabilityType[capability as proto.BotCapabilityMetadata.BotCapabilityType] !== undefined
		) {
			return capability as proto.BotCapabilityMetadata.BotCapabilityType
		}

		throw new TypeError(`Invalid bot capability: ${String(capability)}`)
	})

	return [...new Set(values)]
}

export const buildBotCapabilityMetadata = (
	capabilities: BotCapability[] = []
): proto.IBotCapabilityMetadata => ({
	capabilities: normalizeBotCapabilities(capabilities)
})

export type BotRichResponseSubMessage = proto.IAIRichResponseSubMessage

/**
 * Build the canonical wrapper used by WhatsApp's bot rich-response messages.
 * The capability list is deliberately explicit; unknown or duplicate values
 * are never put on the wire.
 */
export const buildBotRichResponse = ({
	text,
	submessages,
	capabilities = [],
	botMetadata = {},
	botJid = '867051314767696@bot',
	richResponse = {}
}: {
	text?: string | null
	submessages?: BotRichResponseSubMessage[] | null
	capabilities?: BotCapability[]
	botMetadata?: proto.IBotMetadata
	botJid?: string
	richResponse?: proto.IAIRichResponseMessage
} = {}): { messageContextInfo: proto.IMessageContextInfo; botForwardedMessage: proto.Message.IFutureProofMessage } => {
	const resolvedSubmessages: BotRichResponseSubMessage[] =
		submessages || (text == null ? [] : [{ messageType: proto.AIRichResponseSubMessageType.AI_RICH_RESPONSE_TEXT, messageText: String(text) }])

	return {
		messageContextInfo: {
			botMetadata: {
				...botMetadata,
				capabilityMetadata: buildBotCapabilityMetadata(capabilities)
			}
		},
		botForwardedMessage: {
			message: {
				richResponseMessage: {
					messageType: proto.AIRichResponseMessageType.AI_RICH_RESPONSE_TYPE_STANDARD,
					submessages: resolvedSubmessages,
					...richResponse,
					contextInfo: {
						isForwarded: true,
						forwardingScore: 1,
						forwardedAiBotMessageInfo: { botJid },
						forwardOrigin: 4,
						...(richResponse.contextInfo || {})
					}
				}
			}
		}
	}
}

export const capability = (name: string): proto.BotCapabilityMetadata.BotCapabilityType => {
	if (!capabilityNames.has(name)) {
		throw new TypeError(`Unknown bot capability: ${name}`)
	}

	return BotCapabilityType[name as keyof typeof BotCapabilityType]
}
