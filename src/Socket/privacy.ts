import { executeWMexQuery } from './mex.js'

interface PrivacySocket {
	query: any
	generateMessageTag: (...args: any[]) => string
	[key: string]: any
}

/**
 * MEX query IDs for privacy, status/profile, account/auth, and misc operations.
 * Source: assets/whatsapp-android-mex_client_persist_ids.json
 */
export const PRIVACY_MEX_IDS = {
	// Privacy settings
	GET_SETTINGS: '32774292262215379',
	SET_SETTING: '26887749497493182',
	UPDATE_CONTACT_LIST: '26375158178762799',
	GET_CONTACT_LIST: '25700444246275822',
	// Status / profile
	UPDATE_TEXT_STATUS: '25863197129975892',
	GET_TEXT_STATUS_LIST: '25741205615468935',
	UPDATE_USER_STATUS: '7452341274886724',
	FETCH_USER_PICTURE: '24983561624604407',
	PROFILE_PICTURE_MUTATION: '24714239711610700',
	// Account / auth
	ACCOUNT_LOGIN: '27298465499757127',
	ACCOUNT_LOGOUT: '26863447609979194',
	MULTI_ACCOUNT_REVOKE: '25846242091639661',
	ADD_MULTI_ACCOUNT_LINK: '25502812266025193',
	ADD_TRUSTED_DEVICE: '24522952587403287',
	GET_TRUSTED_DEVICES: '27391232653862770',
	UNTRUST_TRUSTED_DEVICE: '26574930682133620',
	DELETE_TRUSTED_DEVICE: '33867503889559538',
	// Misc
	MOBILE_CONFIG_FETCH: '25676911271914597',
	NOTIFY_PUSH_NAME: '25900490552974543',
	CONTACT_INTEGRITY: '25924358997169495',
	BIZ_INTEGRITY: '25975613018777537',
	LINKED_PROFILES_SET: '25013968611531010',
	LINKED_PROFILES_REMOVE: '24537675509265525',
	LINKED_PROFILES_UPDATE: '24876967165297614',
	MIGRATE_BLOCKLIST_LID: '25028600226770432',
	QR_CODE_SCAN: '26287165600869744'
} as const

export const makePrivacySocket = <T extends PrivacySocket>(sock: T) => {
	const { query, generateMessageTag } = sock

	const mexQuery = <R = any>(variables: Record<string, unknown>, queryId: string, dataPath: string) =>
		executeWMexQuery<R>(variables, queryId, dataPath, query, generateMessageTag)

	// ── Privacy Settings ────────────────────────────────────────────────────

	const getPrivacySettings = (jid: string, features: string[] | null = null) => {
		const users = [{ jid, ...(features ? { privacy_features: features } : {}) }]
		return mexQuery({ users }, PRIVACY_MEX_IDS.GET_SETTINGS, 'xwa2_fetch_wa_users')
	}

	const setPrivacySetting = (feature: string, setting: string) =>
		mexQuery({ feature, setting }, PRIVACY_MEX_IDS.SET_SETTING, 'xwa2_privacy_feature_update')

	const updatePrivacyContactList = (feature: string, setting: string, jids: string[]) =>
		mexQuery(
			{ feature, setting, contacts: jids.map(jid => ({ jid })) },
			PRIVACY_MEX_IDS.UPDATE_CONTACT_LIST,
			'xwa2_privacy_contact_list_update'
		)

	const getPrivacyContactList = (feature: string, setting: string) =>
		mexQuery({ feature, setting }, PRIVACY_MEX_IDS.GET_CONTACT_LIST, 'xwa2_privacy_contact_list')

	// ── Status / Profile ───────────────────────────────────────────────────

	const updateTextStatus = (text: string, emoji: string | null = null) => {
		const input: Record<string, unknown> = { text }
		if (emoji) input.emoji = { content: emoji }
		return mexQuery({ text_status_input: input }, PRIVACY_MEX_IDS.UPDATE_TEXT_STATUS, 'xwa2_text_status_update')
	}

	const getTextStatusList = (jids: string[], lastUpdateTime: number | null = null) => {
		const input = jids.map(jid => ({ jid, last_update_time: lastUpdateTime }))
		return mexQuery({ input }, PRIVACY_MEX_IDS.GET_TEXT_STATUS_LIST, 'xwa2_text_status_list')
	}

	const updateUserStatus = (status: string) =>
		mexQuery({ status }, PRIVACY_MEX_IDS.UPDATE_USER_STATUS, 'xwa2_update_user_status')

	const fetchUserPictureInfo = (jid: string) =>
		mexQuery({ jid }, PRIVACY_MEX_IDS.FETCH_USER_PICTURE, 'xwa2_fetch_user_picture_info')

	const setProfilePictureMex = (imageBase64: string, type: 'image' | 'preview' = 'image') =>
		mexQuery({ input: { image: imageBase64, type } }, PRIVACY_MEX_IDS.PROFILE_PICTURE_MUTATION, 'xwa2_profile_picture_mutation')

	// ── Account / Auth ─────────────────────────────────────────────────────

	const accountLogin = (phoneNumber: string) =>
		mexQuery({ input: { phone_number: phoneNumber } }, PRIVACY_MEX_IDS.ACCOUNT_LOGIN, 'xwa2_account_login')

	const accountLogout = (phoneNumber: string, enabledBiometric = false) =>
		mexQuery(
			{ input: { phone_number: phoneNumber, enabled_biometric: enabledBiometric } },
			PRIVACY_MEX_IDS.ACCOUNT_LOGOUT,
			'xwa2_account_logout'
		)

	const addMultiAccountLink = (phoneNumber: string) =>
		mexQuery({ input: { phone_number: phoneNumber } }, PRIVACY_MEX_IDS.ADD_MULTI_ACCOUNT_LINK, 'xwa2_add_multi_account_link')

	const addTrustedDevice = (deviceId: string, deviceName: string) =>
		mexQuery({ device_id: deviceId, device_name: deviceName }, PRIVACY_MEX_IDS.ADD_TRUSTED_DEVICE, 'xwa2_add_trusted_device')

	const getTrustedDevices = () => mexQuery({}, PRIVACY_MEX_IDS.GET_TRUSTED_DEVICES, 'xwa2_get_trusted_devices')

	const untrustTrustedDevice = (deviceId: string, reason = 'USER_INITIATED') =>
		mexQuery({ device_id: deviceId, reason }, PRIVACY_MEX_IDS.UNTRUST_TRUSTED_DEVICE, 'xwa2_untrust_trusted_device')

	const deleteTrustedDevice = (deviceId: string) =>
		mexQuery({ device_id: deviceId }, PRIVACY_MEX_IDS.DELETE_TRUSTED_DEVICE, 'xwa2_delete_trusted_device')

	const revokeMultiAccount = (accountJid: string) =>
		mexQuery({ account_jid: accountJid }, PRIVACY_MEX_IDS.MULTI_ACCOUNT_REVOKE, 'xwa2_multi_account_revoke')

	// ── Misc ───────────────────────────────────────────────────────────────

	const fetchMobileConfig = (apiVersion = 0, epRefreshId = 0, flags = '') =>
		mexQuery(
			{ api_version: apiVersion, ep_refresh_id: epRefreshId, flags },
			PRIVACY_MEX_IDS.MOBILE_CONFIG_FETCH,
			'xwa2_mobile_config_fetch'
		)

	const notifyPushName = (groupJid: string, participants: Array<{ jid: string; pushName: string }>) =>
		mexQuery(
			{
				input: {
					group_jid: groupJid,
					participants: participants.map(({ jid, pushName }) => ({ jid, push_name: pushName }))
				}
			},
			PRIVACY_MEX_IDS.NOTIFY_PUSH_NAME,
			'xwa2_notify_push_name'
		)

	const contactIntegrityQuery = (jids: string[], useCase = 'START_CHAT_CONTEXT') =>
		mexQuery({ users: jids.map(jid => ({ jid })), use_case: useCase }, PRIVACY_MEX_IDS.CONTACT_INTEGRITY, 'xwa2_fetch_wa_users')

	const bizIntegrityQuery = (jids: string[]) =>
		mexQuery({ users: jids.map(jid => ({ jid })) }, PRIVACY_MEX_IDS.BIZ_INTEGRITY, 'xwa2_fetch_wa_users')

	const linkedProfilesSet = (profiles: Array<{ type: 'FB' | 'IG'; username?: string; vid?: string }>) => {
		const mapped = profiles.map(p => {
			const entry: Record<string, unknown> = { type: p.type }
			if (p.vid) entry.vid = p.vid
			else if (p.username) entry.username = p.username
			return entry
		})
		return mexQuery({ profiles: mapped }, PRIVACY_MEX_IDS.LINKED_PROFILES_SET, 'xwa2_linked_profiles_set')
	}

	const linkedProfilesRemove = (types: Array<'FB' | 'IG'>) =>
		mexQuery({ profiles: types.map(type => ({ type })) }, PRIVACY_MEX_IDS.LINKED_PROFILES_REMOVE, 'xwa2_linked_profiles_remove')

	const linkedProfilesUpdate = (profiles: Array<{ type: 'FB' | 'IG'; showOnProfile: boolean }>) =>
		mexQuery(
			{ profiles: profiles.map(({ type, showOnProfile }) => ({ type, show_on_profile: showOnProfile })) },
			PRIVACY_MEX_IDS.LINKED_PROFILES_UPDATE,
			'xwa2_linked_profiles_update'
		)

	const migrateBlocklistLid = (jids: string[], dhash = '', dirtyAck = true) =>
		mexQuery(
			{ input: { blocklist: jids.map(jid => ({ jid })), dhash, dirty_ack: dirtyAck } },
			PRIVACY_MEX_IDS.MIGRATE_BLOCKLIST_LID,
			'xwa2_migrate_blocklist_lid'
		)

	const qrCodeScan = (qrData: string) =>
		mexQuery({ qr_data: qrData }, PRIVACY_MEX_IDS.QR_CODE_SCAN, 'xwa2_qr_code_scan')

	return {
		...sock,
		// Privacy
		getPrivacySettings,
		setPrivacySetting,
		updatePrivacyContactList,
		getPrivacyContactList,
		// Status / profile
		updateTextStatus,
		getTextStatusList,
		updateUserStatus,
		fetchUserPictureInfo,
		setProfilePictureMex,
		// Account / auth
		accountLogin,
		accountLogout,
		addMultiAccountLink,
		addTrustedDevice,
		getTrustedDevices,
		untrustTrustedDevice,
		deleteTrustedDevice,
		revokeMultiAccount,
		// Misc
		fetchMobileConfig,
		notifyPushName,
		contactIntegrityQuery,
		bizIntegrityQuery,
		linkedProfilesSet,
		linkedProfilesRemove,
		linkedProfilesUpdate,
		migrateBlocklistLid,
		qrCodeScan,
		PRIVACY_MEX_IDS
	}
}
