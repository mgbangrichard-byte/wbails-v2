import { Boom } from '@hapi/boom'
import { proto } from '../../WAProto/index.js'
import type { BinaryNode } from '../WABinary'
import type { WAMessage, WAMessageContent } from '../Types'
import type { ILogger } from './logger'

/**
 * Interactive-message utilities ported from WhiskeySockets Baileys 7.2.x
 * (packages/baileys/src/Utils/interactive-messages.ts), downgraded to wbails'
 * older architecture: protobufjs static proto (no protococktail), local option
 * types (no wholesale Types sync), and extensionless/legacy import style.
 *
 * Additive: keeps the pre-existing exports/behavior intact and adds the
 * missing grouping/validation and builder helpers.
 */

/** The `<biz>` flow name that accepts any button set on the receiving side */
const MIXED_NATIVE_FLOW = 'mixed'

const MAX_QUICK_REPLY_BUTTONS = 10
const MAX_CTA_BUTTONS = 3

/**
 * Native flow name for a button name, as WA Web maps it
 * (WAWebBizTemplateAndInteractiveMessagesUtils.getNativeFlowNameByButtonName).
 */
const BUTTON_NAME_TO_NATIVE_FLOW: { readonly [name: string]: string } = {
	offer_payment_account: 'offer_payment_account',
	review_and_pay: 'order_details',
	payment_info: 'payment_info',
	br_payment_state: 'br_payment_state',
	review_order: 'order_status',
	order_status: 'order_status',
	payment_status: 'payment_status',
	payment_method: 'payment_method',
	open_webview: 'message_with_link',
	message_with_link_status: 'message_with_link_status',
	cta_url: 'cta_url',
	cta_call: 'cta_call',
	quick_reply: 'quick_reply',
	catalog_message: 'catalog_message',
	cta_catalog: 'cta_catalog',
	cta_copy: 'cta_copy',
	galaxy_message: 'galaxy_message',
	payment_reminder: 'payment_reminder',
	booking_confirmation: 'booking_confirmation',
	booking_status: 'booking_confirmation',
	call_permission_request: 'call_permission_request',
	payment_request: 'payment_request',
	api_signup: 'api_signup',
	inapp_signup: 'inapp_signup',
	cta_app: 'cta_app',
	form_message: 'form_message'
}

/** Own keys only, so a button named like an Object.prototype member (`constructor`) is unknown */
const knownNativeFlow = (name: string | null | undefined) =>
	name && Object.prototype.hasOwnProperty.call(BUTTON_NAME_TO_NATIVE_FLOW, name)
		? BUTTON_NAME_TO_NATIVE_FLOW[name]!
		: undefined

export type ListSectionRow = {
	id?: string
	rowId?: string
	title: string
	description?: string
	header?: string
}

export type ListSection = {
	title?: string
	highlightLabel?: string
	rows: ListSectionRow[]
}

export type NativeFlowButton =
	| { name: string; buttonParamsJson?: string; params?: Record<string, unknown> }
	| { type: 'quick_reply'; id: string; text: string }
	| { type: 'cta_url'; text: string; url: string; merchantUrl?: string }
	| { type: 'cta_call'; text: string; phoneNumber: string }
	| { type: 'cta_copy'; text: string; code: string }
	| { type: 'single_select'; title: string; sections: ListSection[] }
	| { type: 'send_location'; text?: string }

export type InteractiveMediaUpload = any

/** Uploads one media item and returns the message content holding it */
export type InteractiveMediaPreparer = (
	media:
		| { image: InteractiveMediaUpload }
		| { video: InteractiveMediaUpload }
		| { document: InteractiveMediaUpload; mimetype: string; fileName?: string }
) => Promise<WAMessageContent>

export type InteractiveHeader = {
	title?: string
	subtitle?: string
	image?: InteractiveMediaUpload
	video?: InteractiveMediaUpload
	document?: InteractiveMediaUpload
	mimetype?: string
	fileName?: string
	location?: proto.Message.ILocationMessage
	jpegThumbnail?: Uint8Array | string
}

export type InteractiveMessageOptions = {
	header?: InteractiveHeader
	body?: string
	footer?: string
	nativeFlow?: {
		buttons: NativeFlowButton[]
		messageParamsJson?: string
		messageVersion?: number
	}
	carousel?: {
		cardType: proto.Message.InteractiveMessage.CarouselMessage.CarouselCardType
		cards: Array<{
			header: Pick<InteractiveHeader, 'image' | 'video'>
			body?: string
			footer?: string
			buttons: NativeFlowButton[]
		}>
		messageVersion?: number
	}
}

export type ListOptions = {
	title?: string
	body: string
	buttonText: string
	footer?: string
	sections: ListSection[]
}

export type ReplyButton =
	| { text: string; id: string }
	| { buttonId?: string; buttonText?: { displayText?: string | null } | null; nativeFlowInfo?: { name?: string | null; paramsJson?: string | null } | null }

export type ReplyButtonsOptions = {
	header?: InteractiveHeader
	body: string
	footer?: string
	buttons: ReplyButton[]
}

export type TemplateButton =
	| { index?: number; quickReplyButton?: { displayText?: string | null; id?: string | null } | null; urlButton?: { displayText?: string | null; url?: string | null } | null; callButton?: { displayText?: string | null; phoneNumber?: string | null } | null }
	| { type: 'quick_reply'; text: string; id: string }
	| { type: 'url'; text: string; url: string }
	| { type: 'call'; text: string; phoneNumber: string }

export type TemplateOptions = {
	header?: InteractiveHeader & { title?: string }
	body: string
	footer?: string
	buttons: TemplateButton[]
	templateId?: string
}

export type NativeFlowResponseOptions = {
	name: string
	body?: string
	paramsJson?: string
	params?: Record<string, unknown>
	version?: number
}

/** Builds the proto of one native flow button */
export const buildNativeFlowButton = (
	button: NativeFlowButton
): proto.Message.InteractiveMessage.NativeFlowMessage.INativeFlowButton => {
	if (!('type' in button)) {
		return {
			name: button.name,
			buttonParamsJson: button.buttonParamsJson ?? JSON.stringify(button.params ?? {})
		}
	}

	switch (button.type) {
		case 'quick_reply':
			return { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: button.text, id: button.id }) }
		case 'cta_url':
			return {
				name: 'cta_url',
				buttonParamsJson: JSON.stringify({
					display_text: button.text,
					url: button.url,
					...(button.merchantUrl ? { merchant_url: button.merchantUrl } : {})
				})
			}
		case 'cta_call':
			return {
				name: 'cta_call',
				buttonParamsJson: JSON.stringify({ display_text: button.text, phone_number: button.phoneNumber })
			}
		case 'cta_copy':
			return {
				name: 'cta_copy',
				buttonParamsJson: JSON.stringify({ display_text: button.text, copy_code: button.code })
			}
		case 'single_select':
			if (!button.sections.some(section => section.rows.length)) {
				throw new Boom('single_select needs at least one row', { statusCode: 400 })
			}

			return {
				name: 'single_select',
				buttonParamsJson: JSON.stringify({
					title: button.title,
					sections: button.sections.map(section => ({
						title: section.title,
						...(section.highlightLabel ? { highlight_label: section.highlightLabel } : {}),
						rows: section.rows.map(row => ({
							header: row.header ?? '',
							title: row.title,
							description: row.description ?? '',
							id: row.id ?? row.rowId ?? ''
						}))
					}))
				})
			}
		case 'send_location':
			return {
				name: 'send_location',
				buttonParamsJson: JSON.stringify(button.text ? { display_text: button.text } : {})
			}
	}
}

/**
 * Flows WA Web renders next to other buttons
 * (WAWebBizTemplateAndInteractiveMessagesUtils.supportedNativeFlowButtonNamesForInteractiveMsg)
 */
const GROUPABLE_NATIVE_FLOWS: ReadonlySet<string> = new Set([
	'quick_reply',
	'cta_call',
	'cta_url',
	'cta_catalog',
	'catalog_message',
	'cta_copy',
	'galaxy_message',
	'order_status',
	'payment_reminder',
	'booking_confirmation',
	'payment_request',
	'api_signup',
	'inapp_signup',
	'cta_app',
	'form_message'
])

/**
 * Whether buttons break the grouping WhatsApp requires: quick replies only (up to 10) or
 * call-to-action buttons only (up to 3), and every button after the first a flow WA Web groups.
 * WA Web derives no flow name for such a message and does not render it
 * (WAWebBizTemplateAndInteractiveMessagesUtils.buttonsViolateButtonImprovementsConstraints).
 */
const nativeFlowButtonsBreakGrouping = (
	buttons: proto.Message.InteractiveMessage.NativeFlowMessage.INativeFlowButton[]
): boolean => {
	const first = buttons[0]
	if (!first) {
		return false
	}

	const firstIsQuickReply = first.name === 'quick_reply'
	if (buttons.length > (firstIsQuickReply ? MAX_QUICK_REPLY_BUTTONS : MAX_CTA_BUTTONS)) {
		return true
	}

	return buttons.slice(1).some(button => {
		const flow = knownNativeFlow(button.name)
		return (
			(flow !== undefined && !GROUPABLE_NATIVE_FLOWS.has(flow)) || (button.name === 'quick_reply') !== firstIsQuickReply
		)
	})
}

const checkNativeFlowButtonGrouping = (
	buttons: proto.Message.InteractiveMessage.NativeFlowMessage.INativeFlowButton[],
	logger?: ILogger
) => {
	if (nativeFlowButtonsBreakGrouping(buttons)) {
		logger?.warn(
			{ count: buttons.length, names: buttons.map(b => b.name) },
			'native flow buttons break WhatsApp grouping rules; recipients may not see this message'
		)
	}
}

const buildInteractiveHeader = async (
	header: InteractiveHeader,
	prepareMedia: InteractiveMediaPreparer
): Promise<proto.Message.InteractiveMessage.IHeader> => {
	const media = [header.image, header.video, header.document, header.location].filter(m => m !== undefined)
	if (media.length > 1) {
		throw new Boom('An interactive header can carry only one of image, video, document or location', {
			statusCode: 400
		})
	}

	const result: proto.Message.InteractiveMessage.IHeader = {
		title: header.title,
		subtitle: header.subtitle,
		hasMediaAttachment: media.length === 1
	}

	if (header.image) {
		result.imageMessage = (await prepareMedia({ image: header.image })).imageMessage
	} else if (header.video) {
		result.videoMessage = (await prepareMedia({ video: header.video })).videoMessage
	} else if (header.document) {
		if (!header.mimetype) {
			throw new Boom('A document header needs a mimetype', { statusCode: 400 })
		}

		result.documentMessage = (
			await prepareMedia({ document: header.document, mimetype: header.mimetype, fileName: header.fileName })
		).documentMessage
	} else if (header.location) {
		result.locationMessage = header.location
	} else if (header.jpegThumbnail) {
		if (typeof header.jpegThumbnail === 'string') {
			const bin = atob(header.jpegThumbnail)
			const arr = new Uint8Array(bin.length)
			for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
			result.jpegThumbnail = arr
		} else {
			result.jpegThumbnail = header.jpegThumbnail
		}
	}

	return result
}

/** Builds an `interactiveMessage` the way WA Web expects to render it */
export const buildInteractiveMessage = async (
	options: InteractiveMessageOptions,
	prepareMedia: InteractiveMediaPreparer,
	logger?: ILogger
): Promise<proto.Message.IInteractiveMessage> => {
	if (!!options.nativeFlow === !!options.carousel) {
		throw new Boom('Set exactly one of interactive.nativeFlow or interactive.carousel', { statusCode: 400 })
	}

	const message: proto.Message.IInteractiveMessage = {}
	if (options.header) {
		message.header = await buildInteractiveHeader(options.header, prepareMedia)
	}

	if (options.body !== undefined) {
		message.body = { text: options.body }
	}

	if (options.footer !== undefined) {
		message.footer = { text: options.footer }
	}

	if (options.nativeFlow) {
		const buttons = options.nativeFlow.buttons.map(buildNativeFlowButton)
		checkNativeFlowButtonGrouping(buttons, logger)
		message.nativeFlowMessage = {
			buttons,
			messageParamsJson: options.nativeFlow.messageParamsJson,
			// WA Web shows a placeholder unless messageVersion is set and <= 1
			messageVersion: options.nativeFlow.messageVersion ?? 1
		}
	} else if (options.carousel) {
		const { cards } = options.carousel
		if (!cards.length) {
			throw new Boom('A carousel needs at least one card', { statusCode: 400 })
		}

		message.carouselMessage = {
			cards: await Promise.all(
				cards.map(async card => {
					const header = await buildInteractiveHeader(card.header as InteractiveHeader, prepareMedia)
					if (!header.imageMessage && !header.videoMessage) {
						throw new Boom('Each carousel card needs an image or video header', { statusCode: 400 })
					}

					const buttons = card.buttons.map(buildNativeFlowButton)
					checkNativeFlowButtonGrouping(buttons, logger)
					return {
						header,
						body: card.body !== undefined ? { text: card.body } : undefined,
						footer: card.footer !== undefined ? { text: card.footer } : undefined,
						nativeFlowMessage: { buttons, messageVersion: 1 }
					}
				})
			),
			carouselCardType: options.carousel.cardType,
			messageVersion: options.carousel.messageVersion ?? 1
		}
	}

	return message
}

type HeaderMedia = Pick<
	proto.Message.IButtonsMessage,
	'imageMessage' | 'videoMessage' | 'documentMessage' | 'locationMessage'
>

const buildHeaderMedia = async (
	header: InteractiveHeader,
	prepareMedia: InteractiveMediaPreparer
): Promise<{ type: keyof typeof proto.Message.ButtonsMessage.HeaderType; media: HeaderMedia } | undefined> => {
	const count = [header.image, header.video, header.document, header.location].filter(m => m !== undefined).length
	if (count > 1) {
		throw new Boom('A header can carry only one of image, video, document or location', { statusCode: 400 })
	}

	if (header.image) {
		return { type: 'IMAGE', media: { imageMessage: (await prepareMedia({ image: header.image })).imageMessage } }
	}

	if (header.video) {
		return { type: 'VIDEO', media: { videoMessage: (await prepareMedia({ video: header.video })).videoMessage } }
	}

	if (header.document) {
		if (!header.mimetype) {
			throw new Boom('A document header needs a mimetype', { statusCode: 400 })
		}

		const { documentMessage } = await prepareMedia({
			document: header.document,
			mimetype: header.mimetype,
			fileName: header.fileName
		})
		return { type: 'DOCUMENT', media: { documentMessage } }
	}

	if (header.location) {
		return { type: 'LOCATION', media: { locationMessage: header.location } }
	}

	return undefined
}

/** Native flow button for a reply button: a quick reply, or the native flow the proto button names */
const replyButtonToNativeFlow = (button: ReplyButton): NativeFlowButton => {
	if ('text' in button && 'id' in button && !('type' in button)) {
		return { type: 'quick_reply', id: button.id, text: button.text }
	}

	const b = button as { buttonId?: string; buttonText?: { displayText?: string | null } | null; nativeFlowInfo?: { name?: string | null; paramsJson?: string | null } | null }
	if (b.nativeFlowInfo?.name) {
		return { name: b.nativeFlowInfo.name, buttonParamsJson: b.nativeFlowInfo.paramsJson ?? '{}' }
	}

	return { type: 'quick_reply', id: b.buttonId ?? '', text: b.buttonText?.displayText ?? '' }
}

/**
 * Reply buttons as an interactive message with native flow quick replies, the one form every
 * client renders. Baileys never sends a `buttonsMessage`: WA Web drops it and the phone apps
 * do not render it.
 */
export const replyButtonsToInteractive = (options: ReplyButtonsOptions): InteractiveMessageOptions => {
	if (!options.buttons.length) {
		throw new Boom('buttons must not be empty', { statusCode: 400 })
	}

	return {
		header: options.header,
		body: options.body,
		footer: options.footer,
		nativeFlow: { buttons: options.buttons.map(replyButtonToNativeFlow) }
	}
}

const BUTTONS_MESSAGE_RETIRED =
	'buttonsMessage is no longer sent; use replyButtons or interactive (native flow) instead'

/**
 * @deprecated Baileys no longer builds a `buttonsMessage`: WA Web drops it and the phone apps do not render it.
 * Always throws. Send `replyButtons`, which goes out as native flow quick replies ({@link replyButtonsToInteractive}).
 */
export const buildButtonsMessage: (
	options: ReplyButtonsOptions,
	prepareMedia: InteractiveMediaPreparer
) => Promise<proto.Message.IButtonsMessage> = async () => {
	throw new Boom(BUTTONS_MESSAGE_RETIRED, { statusCode: 400 })
}

/**
 * @deprecated Baileys no longer builds a `buttonsMessage`. Always throws. Send `replyButtons` instead.
 */
export const buildReplyButtons: (buttons: ReplyButton[]) => proto.Message.ButtonsMessage.IButton[] = () => {
	throw new Boom(BUTTONS_MESSAGE_RETIRED, { statusCode: 400 })
}

/** Builds `hydratedButtons` from template buttons */
export const buildTemplateButtons = (buttons: TemplateButton[]): proto.Message.TemplateMessage.IHydratedFourRowTemplate['hydratedButtons'] => {
	if (!buttons.length) {
		throw new Boom('templateButtons must not be empty', { statusCode: 400 })
	}

	return buttons.map((button, index) => {
		if (!('type' in button)) {
			return { index, ...button }
		}

		switch (button.type) {
			case 'quick_reply':
				return { index, quickReplyButton: { displayText: button.text, id: button.id } }
			case 'url':
				return { index, urlButton: { displayText: button.text, url: button.url } }
			case 'call':
				return { index, callButton: { displayText: button.text, phoneNumber: button.phoneNumber } }
		}
	})
}

/** Builds a `templateMessage` with a hydrated four-row template */
export const buildTemplateMessage = async (
	options: TemplateOptions,
	prepareMedia: InteractiveMediaPreparer
): Promise<proto.Message.ITemplateMessage> => {
	const template: proto.Message.TemplateMessage.IHydratedFourRowTemplate = {
		hydratedContentText: options.body,
		hydratedFooterText: options.footer,
		hydratedButtons: buildTemplateButtons(options.buttons),
		templateId: options.templateId
	}
	const header = options.header && (await buildHeaderMedia(options.header, prepareMedia))
	if (header) {
		Object.assign(template, header.media)
	} else if (options.header?.title) {
		template.hydratedTitleText = options.header.title
	}

	// WA Web reads hydratedTemplate first and falls back to hydratedFourRowTemplate
	return { hydratedTemplate: template, hydratedFourRowTemplate: template, templateId: options.templateId }
}

/** Builds `listMessage.sections` from list sections */
export const buildListSections = (sections: ListSection[]): proto.Message.ListMessage.ISection[] => {
	if (!sections.some(section => section.rows.length)) {
		throw new Boom('A list needs at least one row', { statusCode: 400 })
	}

	return sections.map(section => ({
		title: section.title ?? undefined,
		rows: section.rows.map(row => {
			const id = ('id' in row && row.id) || ('rowId' in row && row.rowId) || ''
			return { rowId: id, title: row.title, description: row.description ?? undefined }
		})
	}))
}

/** Builds a single-select `listMessage` */
export const buildListMessage = (options: ListOptions): proto.Message.IListMessage => ({
	title: options.title,
	description: options.body,
	buttonText: options.buttonText,
	footerText: options.footer,
	listType: proto.Message.ListMessage.ListType.SINGLE_SELECT,
	sections: buildListSections(options.sections)
})

/** Builds an `interactiveResponseMessage` answering a native flow */
export const buildNativeFlowResponse = (
	options: NativeFlowResponseOptions
): proto.Message.IInteractiveResponseMessage => ({
	body: { text: options.body ?? '' },
	nativeFlowResponseMessage: {
		name: options.name,
		paramsJson: options.paramsJson ?? JSON.stringify(options.params ?? {}),
		version: options.version ?? 1
	}
})

/**
 * Native flow name for the `<biz>` node: always `mixed` for an interactive message. WA Web accepts
 * `mixed` for any button set (WAWebE2EProtoUtils.isValidNativeFlowName) and still validates each flow
 * from the buttons themselves.
 */
export const getNativeFlowName = (content: WAMessageContent | null | undefined): string | undefined => {
	const interactive = content?.interactiveMessage
	if (interactive && !interactive.shopStorefrontMessage) {
		return MIXED_NATIVE_FLOW
	}

	return undefined
}

const unwrap = (content: WAMessageContent | null | undefined) => {
	for (let i = 0; i < 5 && content; i++) {
		const inner =
			content.ephemeralMessage ||
			content.viewOnceMessage ||
			content.viewOnceMessageV2 ||
			content.viewOnceMessageV2Extension ||
			content.documentWithCaptionMessage ||
			content.deviceSentMessage
		if (!inner?.message) {
			break
		}

		content = inner.message
	}

	return content
}

/**
 * The `<biz>` node WhatsApp requires next to an outgoing list or interactive message,
 * decided in one place for every send path:
 *
 * - interactive message: `<biz><interactive type="native_flow" v="1"><native_flow name="…"/></interactive></biz>`,
 *   named by {@link getNativeFlowName}.
 * - list: `<biz><list type="single_select|product_list" v="2"/></biz>`. Receivers drop a list without it.
 *
 * Returns `undefined` for every other message, templates included.
 */
export const getBizNodeForMessage = (message: WAMessageContent | null | undefined): BinaryNode | undefined => {
	const content = unwrap(message)
	if (!content) {
		return undefined
	}

	if (content.listMessage) {
		const type =
			content.listMessage.listType === proto.Message.ListMessage.ListType.PRODUCT_LIST
				? 'product_list'
				: 'single_select'
		return { tag: 'biz', attrs: {}, content: [{ tag: 'list', attrs: { type, v: '2' } }] }
	}

	const nativeFlowName = getNativeFlowName(content)
	if (nativeFlowName) {
		return {
			tag: 'biz',
			attrs: {},
			content: [
				{
					tag: 'interactive',
					attrs: { type: 'native_flow', v: '1' },
					content: [{ tag: 'native_flow', attrs: { name: nativeFlowName } }]
				}
			]
		}
	}

	return undefined
}

export type InteractiveResponse =
	| {
			type: 'buttons'
			id: string
			text: string
			quotedId?: string
			quotedParticipant?: string
	  }
	| {
			type: 'template'
			id: string
			text: string
			index: number
			carouselCardIndex?: number
			quotedId?: string
			quotedParticipant?: string
	  }
	| {
			type: 'list'
			id: string
			title: string
			description?: string
			quotedId?: string
			quotedParticipant?: string
	  }
	| {
			type: 'native_flow'
			name: string
			version?: number | null
			paramsJson?: string
			params?: unknown
			id?: string
			text: string
			quotedId?: string
			quotedParticipant?: string
	  }

const isWebMessageInfo = (value: proto.IWebMessageInfo | WAMessageContent): value is proto.IWebMessageInfo =>
	'key' in value || 'message' in value

/**
 * Reads the choice a user made on buttons, a list, a template or a native flow.
 * Accepts a full message from `messages.upsert` or its `message` content.
 * Returns `undefined` when the message is not such a reply.
 */
export const getInteractiveResponse = (
	message: WAMessage | proto.IWebMessageInfo | WAMessageContent | null | undefined
): InteractiveResponse | undefined => {
	if (!message) {
		return undefined
	}

	const content = unwrap(isWebMessageInfo(message) ? message.message : message)
	if (!content) {
		return undefined
	}

	const quoted = (contextInfo: proto.IContextInfo | null | undefined) => ({
		quotedId: contextInfo?.stanzaId ?? undefined,
		quotedParticipant: contextInfo?.participant ?? undefined
	})

	if (content.buttonsResponseMessage) {
		const res = content.buttonsResponseMessage
		return {
			type: 'buttons',
			id: res.selectedButtonId ?? '',
			text: res.selectedDisplayText ?? '',
			...quoted(res.contextInfo)
		}
	}

	if (content.templateButtonReplyMessage) {
		const res = content.templateButtonReplyMessage
		return {
			type: 'template',
			id: res.selectedId ?? '',
			text: res.selectedDisplayText ?? '',
			index: res.selectedIndex ?? 0,
			carouselCardIndex: res.selectedCarouselCardIndex ?? undefined,
			...quoted(res.contextInfo)
		}
	}

	if (content.listResponseMessage) {
		const res = content.listResponseMessage
		return {
			type: 'list',
			id: res.singleSelectReply?.selectedRowId ?? '',
			title: res.title ?? '',
			description: res.description ?? undefined,
			...quoted(res.contextInfo)
		}
	}

	if (content.interactiveResponseMessage) {
		const res = content.interactiveResponseMessage
		const flow = res.nativeFlowResponseMessage
		let params: unknown
		try {
			params = flow?.paramsJson ? JSON.parse(flow.paramsJson) : undefined
		} catch {
			params = undefined
		}

		const id =
			params && typeof params === 'object' && typeof (params as { id?: unknown }).id === 'string'
				? (params as { id: string }).id
				: undefined
		return {
			type: 'native_flow',
			name: flow?.name ?? '',
			version: flow?.version ?? undefined,
			paramsJson: flow?.paramsJson ?? undefined,
			params,
			id,
			text: res.body?.text ?? '',
			...quoted(res.contextInfo)
		}
	}

	return undefined
}
