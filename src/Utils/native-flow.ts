import type { proto } from '../../WAProto/index.js'
import type { WAMessage } from '../Types'

/**
 * Native-flow response parsing helpers ported from plogme
 * (Utils/native-flow.js). Additive only: pure parsers/builders, no socket
 * behaviour is changed. Complements (does not replace) the native-flow
 * button building in Utils/interactive-messages.ts.
 */

type NativeFlowResponseMessage = proto.Message.InteractiveResponseMessage.INativeFlowResponseMessage

const parseJsonObject = (value: string | null | undefined): Record<string, unknown> => {
	if (!value) {
		return {}
	}

	if (typeof value === 'object') {
		return value as Record<string, unknown>
	}

	try {
		const parsed = JSON.parse(value)
		return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
	} catch {
		return {}
	}
}

const pick = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
	for (const key of keys) {
		if (obj[key] !== undefined && obj[key] !== null) {
			return obj[key]
		}
	}

	return undefined
}

const asRecord = (value: unknown): Record<string, unknown> =>
	value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}

export type ParsedNativeFlowResponse = {
	name: string
	version: number | null | undefined
	paramsJson: string
	params: Record<string, unknown>
	isFlow: boolean
	flowId: unknown
	flowToken: unknown
	screen: unknown
	action: unknown
	actionPayload: Record<string, unknown>
	data: Record<string, unknown>
	buttonId: unknown
	displayText: unknown
	raw: NativeFlowResponseMessage
}

/**
 * Extracts a native-flow response from an incoming WhatsApp message.
 * Supports ordinary quick replies, single-select responses, and WhatsApp Flow
 * form responses carried by nativeFlowResponseMessage.paramsJson.
 */
export const parseNativeFlowResponse = (
	message: WAMessage | proto.IWebMessageInfo | proto.IMessage | null | undefined
): ParsedNativeFlowResponse | null => {
	const content = ((message as proto.IWebMessageInfo | null | undefined)?.message || message) as
		| (proto.IMessage & { nativeFlowResponseMessage?: NativeFlowResponseMessage })
		| null
		| undefined
	const response =
		content?.interactiveResponseMessage?.nativeFlowResponseMessage || content?.nativeFlowResponseMessage
	if (!response) {
		return null
	}

	const params = parseJsonObject(response.paramsJson)
	const actionPayload = asRecord(pick(params, 'flow_action_payload', 'flowActionPayload') || {})
	const data = asRecord(
		pick(params, 'data', 'response', 'form_data', 'formData') || actionPayload['data'] || {}
	)

	return {
		name: response.name || '',
		version: response.version,
		paramsJson: response.paramsJson || '',
		params,
		isFlow:
			response.name === 'galaxy_message' ||
			response.name === 'flow' ||
			!!(params['flow_id'] || params['flow_token'] || params['flow_message_version']),
		flowId: pick(params, 'flow_id', 'flowId'),
		flowToken: pick(params, 'flow_token', 'flowToken'),
		screen: params['screen'] || actionPayload['screen'],
		action: pick(params, 'flow_action', 'flowAction') || actionPayload['action'],
		actionPayload,
		data,
		buttonId: pick(params, 'id', 'button_id', 'buttonId'),
		displayText: pick(params, 'display_text', 'displayText'),
		raw: response
	}
}

/**
 * Extracts only completed or navigated WhatsApp Flow data from a message.
 * Returns null for ordinary native-flow buttons.
 */
export const parseWhatsAppFlowResponse = (
	message: WAMessage | proto.IWebMessageInfo | proto.IMessage | null | undefined
): ParsedNativeFlowResponse | null => {
	const response = parseNativeFlowResponse(message)
	if (!response?.isFlow) {
		return null
	}

	return response
}

export type WhatsAppFlowButtonParams = {
	flowId?: string
	flowToken?: string
	cta?: string
	action?: string
	actionPayload?: unknown
	/** Accepted for plogme compat; not emitted in the button payload. */
	mode?: string
	flowMessageVersion?: string
	metadata?: unknown
	name?: string
}

/**
 * Builds the native-flow button payload used to launch a published WhatsApp Flow.
 * The caller must own the Flow ID/token and publish the Flow through Meta's
 * WhatsApp Flows API or Flow Builder.
 */
export const buildWhatsAppFlowButton = ({
	flowId,
	flowToken,
	cta = 'Open form',
	action = 'navigate',
	actionPayload,
	mode: _mode,
	flowMessageVersion = '3',
	metadata,
	name = 'galaxy_message'
}: WhatsAppFlowButtonParams = {}): Record<string, string | unknown> => {
	if (!flowId) {
		throw new TypeError('flowId is required to launch a WhatsApp Flow')
	}

	if (!flowToken) {
		throw new TypeError('flowToken is required to launch a WhatsApp Flow')
	}

	return {
		name,
		flow_message_version: String(flowMessageVersion),
		flow_token: String(flowToken),
		flow_id: String(flowId),
		flow_cta: String(cta),
		flow_action: action,
		...(actionPayload ? { flow_action_payload: actionPayload } : {}),
		...(metadata ? { flow_metadata: metadata } : {})
	}
}

export const makeWhatsAppFlowButton = (
	flow: WhatsAppFlowButtonParams & { nativeFlowName?: string } = {}
): { name: string; buttonParamsJson: string } => ({
	name: flow?.nativeFlowName || 'galaxy_message',
	buttonParamsJson: JSON.stringify(buildWhatsAppFlowButton(flow))
})
