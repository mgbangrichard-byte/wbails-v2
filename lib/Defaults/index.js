/**
 * File: lib/Defaults/index.js
 * Purpose: Gitplog module for index.
 */












// Module imports.
import { proto } from '../../WAProto/index.js';
import { makeLibSignalRepository } from '../Signal/libsignal.js';
import { Browsers } from '../Utils/browser-utils.js';
import logger from '../Utils/logger.js';
// Internal value: version.
const version = [2, 3000, 1049983640];
// Exported value: UNAUTHORIZED_CODES.
export const UNAUTHORIZED_CODES = [401, 403, 419];
// Exported value: BIZ_BOT_SUPPORT_PAYLOAD.
export const BIZ_BOT_SUPPORT_PAYLOAD = '{"version":1,"is_ai_message":true,"should_upload_client_logs":false,"should_show_system_message":false,"ticket_id":"7004947587700716","citation_items":[],"ticket_locale":"us"}';
// Exported value: DEFAULT_ORIGIN.
export const DEFAULT_ORIGIN = 'https://web.whatsapp.com';
// Exported value: CALL_VIDEO_PREFIX.
export const CALL_VIDEO_PREFIX = 'https://call.whatsapp.com/video/';
// Exported value: CALL_AUDIO_PREFIX.
export const CALL_AUDIO_PREFIX = 'https://call.whatsapp.com/voice/';
// Exported value: DEF_CALLBACK_PREFIX.
export const DEF_CALLBACK_PREFIX = 'CB:';
// Exported value: DEF_TAG_PREFIX.
export const DEF_TAG_PREFIX = 'TAG:';
// Exported value: LIBRARY_NAME.
export const LIBRARY_NAME = 'gitplog/GO';
// Exported value: PHONE_CONNECTION_CB.
export const PHONE_CONNECTION_CB = 'CB:Pong';
// Exported value: WA_ADV_ACCOUNT_SIG_PREFIX.
export const WA_ADV_ACCOUNT_SIG_PREFIX = Buffer.from([6, 0]);
// Exported value: WA_ADV_DEVICE_SIG_PREFIX.
export const WA_ADV_DEVICE_SIG_PREFIX = Buffer.from([6, 1]);
// Exported value: WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX.
export const WA_ADV_HOSTED_ACCOUNT_SIG_PREFIX = Buffer.from([6, 5]);
// Exported value: WA_ADV_HOSTED_DEVICE_SIG_PREFIX.
export const WA_ADV_HOSTED_DEVICE_SIG_PREFIX = Buffer.from([6, 6]);
// Exported value: WA_DEFAULT_EPHEMERAL.
export const WA_DEFAULT_EPHEMERAL = 7 * 24 * 60 * 60;
 
// Exported value: STATUS_EXPIRY_SECONDS.
export const STATUS_EXPIRY_SECONDS = 24 * 60 * 60;
 
// Exported value: PLACEHOLDER_MAX_AGE_SECONDS.
export const PLACEHOLDER_MAX_AGE_SECONDS = 14 * 24 * 60 * 60;
// Exported value: NOISE_MODE.
export const NOISE_MODE = 'Noise_XX_25519_AESGCM_SHA256\0\0\0\0';
// Exported value: DICT_VERSION.
export const DICT_VERSION = 3;
// Exported value: KEY_BUNDLE_TYPE.
export const KEY_BUNDLE_TYPE = Buffer.from([5]);
// Exported value: NOISE_WA_HEADER.
export const NOISE_WA_HEADER = Buffer.from([87, 65, 6, DICT_VERSION]); 
// Exported value: LEXER_REGEX.
export const LEXER_REGEX = /(\/\/.*|\/\*[\s\S]*?\*\/|#.*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[\s\S]*?`)|(\b[a-zA-Z_]\w*\b)(?=\s*\()|(\b[a-zA-Z_]\w*\b)|(\b\d+(?:\.\d+)?\b)|(\s+|[^\w\s]+)/g;
 
// Exported value: URL_REGEX.
export const URL_REGEX = /https:\/\/(?![^:@\/\s]+:[^:@\/\s]+@)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?/g;
// Exported value: WA_CERT_DETAILS.
export const WA_CERT_DETAILS = {
    SERIAL: 0,
    ISSUER: 'WhatsAppLongTerm1',
    PUBLIC_KEY: Buffer.from('142375574d0a587166aae71ebe516437c4a28b73e3695c6ce1f7f9545da8ee6b', 'hex')
};
// Exported value: PROCESSABLE_HISTORY_TYPES.
export const PROCESSABLE_HISTORY_TYPES = [
    proto.HistorySync.HistorySyncType.INITIAL_BOOTSTRAP,
    proto.HistorySync.HistorySyncType.PUSH_NAME,
    proto.HistorySync.HistorySyncType.RECENT,
    proto.HistorySync.HistorySyncType.FULL,
    proto.HistorySync.HistorySyncType.ON_DEMAND,
    proto.HistorySync.HistorySyncType.NON_BLOCKING_DATA,
    proto.HistorySync.HistorySyncType.INITIAL_STATUS_V3
];
// Exported value: DEFAULT_CONNECTION_CONFIG.
export const DEFAULT_CONNECTION_CONFIG = {
    version: version,
    browser: Browsers.macOS('Chrome'),
    waWebSocketUrl: 'wss://web.whatsapp.com/ws/chat',
    connectTimeoutMs: 20000,
    keepAliveIntervalMs: 15000,
    logger: logger.child({ class: 'baileys' }),
    emitOwnEvents: true,
    defaultQueryTimeoutMs: 60000,
    customUploadHosts: [],
    retryRequestDelayMs: 250,
    maxMsgRetryCount: 3,
    fireInitQueries: true,
    auth: undefined,
    markOnlineOnConnect: true,
    syncFullHistory: true,
    patchMessageBeforeSending: msg => msg,
    shouldSyncHistoryMessage: ({ syncType }) => {
        return syncType !== proto.HistorySync.HistorySyncType.FULL;
    },
    shouldIgnoreJid: () => false,
    linkPreviewImageThumbnailWidth: 192,
    transactionOpts: { maxCommitRetries: 10, delayBetweenTriesMs: 3000 },
    generateHighQualityLinkPreview: true,
    enableAutoSessionRecreation: true,
    enableRecentMessageCache: true,
    options: {},
    appStateMacVerification: {
        patch: false,
        snapshot: false
    },
    countryCode: 'US',
    getMessage: async () => undefined,
    cachedGroupMetadata: async () => undefined,
    makeSignalRepository: makeLibSignalRepository
};
// Exported value: MEDIA_PATH_MAP.
export const MEDIA_PATH_MAP = {
    image: '/mms/image',
    'chat-wallpaper-image': '/mms/chat-wallpaper-image',
    video: '/mms/video',
    document: '/mms/document',
    audio: '/mms/audio',
    sticker: '/mms/image',
    'sticker-pack': '/mms/sticker-pack',
 	'thumbnail-sticker-pack': '/mms/thumbnail-sticker-pack',
    'thumbnail-link': '/mms/image',
    'thumbnail-image': '/mms/image',
    'thumbnail-video': '/mms/video',
    'thumbnail-document': '/mms/document',
    'product-catalog-image': '/product/image',
    'md-app-state': '',
    'md-msg-hist': '/mms/md-app-state',
    'biz-cover-photo': '/pps/biz-cover-photo'
};

// Exported value: NEWSLETTER_MEDIA_PATH_MAP.
export const NEWSLETTER_MEDIA_PATH_MAP = {
    image: '/newsletter/newsletter-image',
    video: '/newsletter/newsletter-video',
    document: '/newsletter/newsletter-document',
    audio: '/newsletter/newsletter-audio',
    sticker: '/newsletter/newsletter-image',
    'thumbnail-link': '/newsletter/newsletter-thumbnail-link'
};
// Exported value: MEDIA_HKDF_KEY_MAPPING.
export const MEDIA_HKDF_KEY_MAPPING = {
    audio: 'Audio',
    'chat-wallpaper-image': 'Chat Wallpaper',
    document: 'Document',
    gif: 'Video',
    image: 'Image',
    ppic: '',
    product: 'Image',
    ptt: 'Audio',
    'sticker-pack': 'Sticker Pack',
	 'thumbnail-sticker-pack': 'Sticker Pack Thumbnail',
    sticker: 'Image',
    video: 'Video',
    'thumbnail-document': 'Document Thumbnail',
    'thumbnail-image': 'Image Thumbnail',
    'thumbnail-video': 'Video Thumbnail',
    'thumbnail-link': 'Link Thumbnail',
    'md-msg-hist': 'History',
    'md-app-state': 'App State',
    'product-catalog-image': 'Product Catalog Image',
    'payment-bg-image': 'Payment Background',
    ptv: 'Video',
    'biz-cover-photo': 'Image',
    location: 'Location',
    contact: 'Contact',
    'voip-token': 'Voip Token'
};
// Exported value: MEDIA_KEYS.
export const MEDIA_KEYS = Object.keys(MEDIA_PATH_MAP);
// Exported value: MIN_PREKEY_COUNT.
export const MIN_PREKEY_COUNT = 5;
// Exported value: INITIAL_PREKEY_COUNT.
export const INITIAL_PREKEY_COUNT = 812;
// Exported value: UPLOAD_TIMEOUT.
export const UPLOAD_TIMEOUT = 30000; 
// Exported value: DEFAULT_CACHE_TTLS.
export const DEFAULT_CACHE_TTLS = {
    SIGNAL_STORE: 5 * 60, 
    MSG_RETRY: 60 * 60, 
    CALL_OFFER: 5 * 60, 
    USER_DEVICES: 5 * 60 
};
 
// Exported value: HISTORY_SYNC_PAUSED_TIMEOUT_MS.
export const HISTORY_SYNC_PAUSED_TIMEOUT_MS = 120000;
// Exported value: TimeMs.
export const TimeMs = {
    Minute: 60 * 1000,
    Hour: 60 * 60 * 1000,
    Day: 24 * 60 * 60 * 1000,
    Week: 7 * 24 * 60 * 60 * 1000
};




// Exported value: BOT_RENDERING_CONFIG_METADATA.
export const BOT_RENDERING_CONFIG_METADATA = {
    bloksVersioningId: 'b95615ba78ad09529ba5e8540450c3d35292592ccff1aaf72016b43cac22838b',
    pixelDensity: 2
};
// Exported value: WA_ADV_KEY_INDEX_LIST_SIG_PREFIX.
export const WA_ADV_KEY_INDEX_LIST_SIG_PREFIX = Buffer.from([6, 2]);
// Exported value: WA_ADV_HOSTED_KEY_INDEX_LIST_SIG_PREFIX_VERIFY.
export const WA_ADV_HOSTED_KEY_INDEX_LIST_SIG_PREFIX_VERIFY = true;
// Exported value: WA_ADV_HOSTED_KEY_INDEX_LIST_SIG_PREFIX.
export const WA_ADV_HOSTED_KEY_INDEX_LIST_SIG_PREFIX = Buffer.from([6, 7]);
