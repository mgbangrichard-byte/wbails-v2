/**
 * File: lib/index.d.ts
 * Purpose: Public TypeScript declarations for Gitplog.
 */












// Exported value: CallState.
export const CallState: {
    readonly Idle: 0;
    readonly Calling: 1;
    readonly PreacceptReceived: 2;
    readonly ReceivedCall: 3;
    readonly AcceptSent: 4;
    readonly AcceptReceived: 5;
    readonly Active: 6;
    readonly ActiveElsewhere: 7;
    readonly Ending: 13;
};
// Exported type: CallState.
export type CallState = (typeof CallState)[keyof typeof CallState];

// Exported type: VoipAutoRecordingOptions.
export interface VoipAutoRecordingOptions {
     
    directory: string;
     
    maxQueuedBytes?: number;
}
// Exported type: CallRecordingFiles.
export interface CallRecordingFiles {
    inbound: string;
    outbound: string;
}
// Exported type: CallRecordingResult.
export interface CallRecordingResult {
    callId: string;
    startedAt: Date;
    endedAt: Date;
    sampleRate: number;
    channels: number;
    formats: {
        inbound: { sampleRate: number; channels: number };
        outbound: { sampleRate: number; channels: number };
    };
    files: CallRecordingFiles;
    bytesWritten: { inbound: number; outbound: number };
    complete: boolean;
    errors: Array<{ direction: 'inbound' | 'outbound'; error: string }>;
}
// Exported type: CallRecordingError.
export interface CallRecordingError {
    callId: string;
    direction: 'inbound' | 'outbound' | 'both';
    error: Error;
}
// Exported type: VoipResourceManifest.
export interface VoipResourceManifest {
    wasmUrl?: string;
    workerUrl?: string;
    wasmBinary?: Uint8Array | ArrayBuffer | ArrayBufferView;
    workerModulesCode?: string;
    loaderCode?: string;
    wasm?: { url?: string; bytes?: Uint8Array | ArrayBuffer | ArrayBufferView };
    worker?: { url?: string; code?: string };
    loader?: { code?: string };
}
// Exported type: VoipResourceStatus.
export interface VoipResourceStatus {
    resourcesPath: string;
    wasm: boolean;
    worker: boolean;
    loader: boolean;
    complete: boolean;
    files: { wasm: string; worker: string; loader: string };
    source?: 'cache' | 'provider' | 'session' | 'runtime-package' | 'remote-url' | 'browser';
}
// Exported type: VoipSessionResourceCapability.
export interface VoipSessionResourceCapability {
    supported: boolean;
    method?: 'fetchVoipResources' | 'voipResources';
    reason?: string;
}
// Exported type: VoipResourceProvider.
export type VoipResourceProvider = (context: { sock?: WASocket }) => VoipResourceManifest | Promise<VoipResourceManifest>;
// Exported type: VoipResourceUrls.
export interface VoipResourceUrls {
    wasmUrl: string;
    workerUrl: string;
    loaderUrl?: string;
}
// Exported type: EnsureVoipResourcesOptions.
export interface EnsureVoipResourcesOptions {
    resourcesPath?: string;
    sock?: WASocket;
    resourceProvider?: VoipResourceProvider;
    runtimePackage?: string;
    resourceUrls?: VoipResourceUrls;
    debuggerUrl?: string;
    wasmId?: string;
    force?: boolean;
}
// Exported type: VoipResourceError.
export class VoipResourceError extends Error {
    code: string;
    capabilities?: VoipSessionResourceCapability;
}
// Exported value: VOIP_RESOURCE_FILES.
export const VOIP_RESOURCE_FILES: Readonly<{ wasm: string; worker: string; loader: string }>;
// Exported function: inspectVoipResources.
export function inspectVoipResources(resourcesPath?: string): VoipResourceStatus;
// Exported function: inspectSessionVoipResources.
export function inspectSessionVoipResources(sock?: WASocket): VoipSessionResourceCapability;
// Exported function: ensureVoipResources.
export function ensureVoipResources(options?: EnsureVoipResourcesOptions): Promise<VoipResourceStatus>;
// Exported function: fetchVoipResourcesFromBrowser.
export function fetchVoipResourcesFromBrowser(options?: { debuggerUrl?: string; wasmId?: string }): Promise<VoipResourceManifest>;
// Exported function: fetchVoipResourcesFromUrls.
export function fetchVoipResourcesFromUrls(urls: VoipResourceUrls): Promise<VoipResourceManifest>;
// Exported function: loadVoipResourcesFromPackage.
export function loadVoipResourcesFromPackage(packageName: string): Promise<VoipResourceManifest>;

// Exported type: IncomingCallInfo.
export interface IncomingCallInfo {
    callId: string;
    peerJid: string;
    callerJid: string;
    isVideo: boolean;
}
// Exported type: VoipClientEvents.
export interface VoipClientEvents {
    incomingCall: [call: IncomingCallInfo];
    incomingCallEnded: [info: { callId: string; reason: string }];
    recordingStarted: [info: { callId: string; files: CallRecordingFiles }];
    recordingComplete: [result: CallRecordingResult];
    recordingError: [details: CallRecordingError];
    videoError: [details: { callId: string; error: Error }];
}

// Exported type: VoipSdkConfig.
export interface VoipSdkConfig {
     
    sock?: WASocket;
     
    authDir?: string;
     
    resourcesPath?: string;
    wasmPath?: string;
    wasmBinary?: Uint8Array;
    workerModulesCode?: string;
    loaderCode?: string;
     
    autoFetchResources?: boolean;
    resourceProvider?: VoipResourceProvider;
    runtimePackage?: string;
    resourceUrls?: VoipResourceUrls;
    debuggerUrl?: string;
    wasmId?: string;
     
    recording?: false | VoipAutoRecordingOptions;
}

// Exported type: VoipAudioSource.
export type VoipAudioSource = string | NodeJS.ReadableStream;
// Exported type: VoipCallOptions.
export interface VoipCallOptions {
     
    audioSource?: VoipAudioSource;
     
    isVideo?: boolean;
     
    videoSource?: AsyncIterable<VoipVideoFrameInput>;
     
    durationMs?: number;
     
    recording?: false;
}
// Exported type: VoipVideoFrameInput.
export interface VoipVideoFrameInput {
     
    data: Uint8Array | ArrayBuffer | ArrayBufferView;
    width: number;
    height: number;
     
    fps?: number;
     
    format?: number;
    orientation?: number;
     
    timestamp?: number;
}
// Exported type: VoipVideoFrame.
export interface VoipVideoFrame {
    userJid: string;
    frameBuffer: Uint8Array;
    width: number;
    height: number;
    orientation: number;
    format: number;
    timestamp: number;
    isKeyFrame: boolean;
}
// Exported type: VoipCallEvents.
export interface VoipCallEvents {
    ringing: [];
    connected: [];
    audio: [pcm: Float32Array];
     
    videoFrame: [frame: VoipVideoFrame];
    videoError: [error: Error];
    ended: [reason: string];
    recordingComplete: [result: CallRecordingResult];
    recordingError: [details: CallRecordingError];
}
// Exported type: VoipVideoUpgradeResult.
export type VoipVideoUpgradeResult = 'accepted' | 'rejected' | 'rejected_by_timeout' | 'timeout' | 'cancelled' | 'failed';
// Exported type: ActiveCall.
export class ActiveCall {
    readonly callId: string;
    readonly state: CallState;
    readonly direction: 'incoming' | 'outgoing';
    readonly isVideo: boolean;
    readonly peerJid: string;
    readonly recordingDone: Promise<CallRecordingResult | undefined>;
    end(): void;
    mute(muted: boolean): void;
     
    writeAudio(pcm: Float32Array | ArrayBuffer | ArrayBufferView): void;
     
    requestVideoUpgrade(videoSource: AsyncIterable<VoipVideoFrameInput>): Promise<VoipVideoUpgradeResult>;
    waitForEnd(): Promise<string>;
    waitForRecording(): Promise<CallRecordingResult | undefined>;
    on<K extends keyof VoipCallEvents>(event: K, listener: (...args: VoipCallEvents[K]) => void): this;
    once<K extends keyof VoipCallEvents>(event: K, listener: (...args: VoipCallEvents[K]) => void): this;
    off<K extends keyof VoipCallEvents>(event: K, listener: (...args: VoipCallEvents[K]) => void): this;
}
 
// Exported type: VoipClient.
export class VoipClient {
    constructor(config: VoipSdkConfig);
    connect(): Promise<void>;
    call(phoneNumber: string, options?: VoipCallOptions): Promise<ActiveCall>;
    answerIncomingCall(callId: string, options?: VoipCallOptions): Promise<ActiveCall>;
    rejectIncomingCall(callId: string): void;
    disconnect(): Promise<void>;
    on<K extends keyof VoipClientEvents>(event: K, listener: (...args: VoipClientEvents[K]) => void): this;
    once<K extends keyof VoipClientEvents>(event: K, listener: (...args: VoipClientEvents[K]) => void): this;
    off<K extends keyof VoipClientEvents>(event: K, listener: (...args: VoipClientEvents[K]) => void): this;
}

// Exported type: WAMessageKey.
export interface WAMessageKey {
    remoteJid?: string | null;
    fromMe?: boolean | null;
    id?: string | null;
    participant?: string | null;
}

// Exported type: GroupThemeScope.
export type GroupThemeScope = 'everyone' | 'me';

// Exported type: GroupWallpaperOptions.
export interface GroupWallpaperOptions {
     
    scope?: GroupThemeScope;
    dimLevel?: number;
    mediaUploadTimeoutMs?: number;
    settingTimestampMs?: number;
    messageId?: string;
}

// Exported type: GroupWallpaperResetOptions.
export interface GroupWallpaperResetOptions {
     
    scope?: GroupThemeScope;
    isDoodleEnabled?: boolean;
    settingTimestampMs?: number;
    messageId?: string;
}

// Exported type: DirectChatWallpaperOptions.
export interface DirectChatWallpaperOptions {
     
    scope?: GroupThemeScope;
    dimLevel?: number;
    mediaUploadTimeoutMs?: number;
    settingTimestampMs?: number;
    messageId?: string;
}

// Exported type: DirectChatWallpaperResetOptions.
export interface DirectChatWallpaperResetOptions {
     
    scope?: GroupThemeScope;
    isDoodleEnabled?: boolean;
    settingTimestampMs?: number;
    messageId?: string;
}

// Exported type: ChatThemeResult.
export interface ChatThemeResult {
    key: WAMessageKey;
    message: Record<string, unknown>;
     
    submissionStatus: 'written';
     
    serverOutcome: 'unconfirmed';
}

// Exported type: GroupWallpaperResult.
export interface GroupWallpaperResult extends ChatThemeResult {}

// Exported type: GroupColorSchemeOptions.
export interface GroupColorSchemeOptions {
     
    scope: GroupThemeScope;
     
    allowUnverifiedPartialUpdate: true;
    settingTimestampMs?: number;
    messageId?: string;
}

// Exported type: DirectChatColorSchemeOptions.
export interface DirectChatColorSchemeOptions {
     
    scope: GroupThemeScope;
     
    allowUnverifiedPartialUpdate: true;
    settingTimestampMs?: number;
    messageId?: string;
}

// Exported function: setGroupWallpaper.
export function setGroupWallpaper(sock: WASocket, jid: string, image: Buffer | string | { url: string }, options?: GroupWallpaperOptions): Promise<GroupWallpaperResult>;
// Exported function: setGroupWallpaper.
export function setGroupWallpaper(sock: WASocket, jid: string, image: null, options?: GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
 
// Exported function: resetGroupWallpaper.
export function resetGroupWallpaper(sock: WASocket, jid: string, options?: GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
 
// Exported function: setGroupColorScheme.
export function setGroupColorScheme(sock: WASocket, jid: string, colorSchemeId: string, options: GroupColorSchemeOptions): Promise<GroupWallpaperResult>;
 
// Exported function: setDirectChatWallpaper.
export function setDirectChatWallpaper(sock: WASocket, jid: string, image: Buffer | string | { url: string }, options?: DirectChatWallpaperOptions): Promise<ChatThemeResult>;
// Exported function: setDirectChatWallpaper.
export function setDirectChatWallpaper(sock: WASocket, jid: string, image: null, options?: DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
 
// Exported function: resetDirectChatWallpaper.
export function resetDirectChatWallpaper(sock: WASocket, jid: string, options?: DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
 
// Exported function: setDirectChatColorScheme.
export function setDirectChatColorScheme(sock: WASocket, jid: string, colorSchemeId: string, options: DirectChatColorSchemeOptions): Promise<ChatThemeResult>;

// Exported type: CFCMessageOptions.
export interface CFCMessageOptions {
    participant: string;
    timestamp: number;
    fromMe?: boolean;
    messageId?: string;
    pushName?: string;
    quoted?: string | CFCMessageEntry | Record<string, unknown>;
}

// Exported type: CFCMessageEntry.
export interface CFCMessageEntry {
    key: WAMessageKey;
    message: Record<string, unknown>;
    messageTimestamp: number;
    participant: string;
    pushName?: string;
    addText(text: string, options: CFCMessageOptions): CFCMessageEntry;
    addImage(source: unknown, options: CFCMessageOptions & { caption?: string }): Promise<CFCMessageEntry>;
    addRaw(options: CFCMessageOptions & { message: Record<string, unknown> }): CFCMessageEntry;
    addReaction(emoji: string, options: CFCMessageOptions): CFCMessageEntry;
    send(groupJid: string, targetJid: string): Promise<CFCResult>;
    builder: CFCBuilder;
}

// Exported type: CFCGroupHistoryMedia.
export interface CFCGroupHistoryMedia {
    mimetype: string;
    fileSha256: Uint8Array;
    mediaKey: Uint8Array;
    fileEncSha256: Uint8Array;
    directPath: string;
    mediaKeyTimestamp: number;
}

// Exported type: CFCGroupHistoryMetadata.
export interface CFCGroupHistoryMetadata {
    historyReceivers: string[];
    nonHistoryReceivers: string[];
    messageCount: number;
    oldestMessageTimestampInWindow: number;
    oldestMessageTimestampInBundle: number;
}

// Exported type: CFCResult.
export interface CFCResult {
    id: string;
    key?: WAMessageKey;
    group: string;
    target: string;
    messages: number;
    reactions: number;
    media: CFCGroupHistoryMedia;
    metadata: CFCGroupHistoryMetadata;
    encodedBytes: number;
    compressedBytes: number;
}

// Exported type: StatusFont.
export type StatusFont = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

// Exported type: StatusOptions.
export interface StatusOptions {
     
    statusJidList: string[];
     
    backgroundColor?: string | number;
    font?: StatusFont;
    messageId?: string;
    additionalAttributes?: Record<string, string>;
    additionalNodes?: unknown[];
}

// Exported type: PollVoteEvent.
export interface PollVoteEvent {
    pollUpdateMessageKey: WAMessageKey;
    pollCreationMessageKey: WAMessageKey;
    vote: unknown;
    voterJid?: string;
    pollCreatorJid?: string;
    selectedOptions: string[];
    selectedOptionHashes: string[];
    unselectedOptions: string[];
    senderTimestampMs?: number;
}

// Exported type: StatusContent.
export interface StatusContent {
     
    status?: true;
    statusJidList?: string[];
    backgroundColor?: string | number;
    font?: StatusFont;
    text?: string;
    image?: unknown;
    video?: unknown;
    audio?: unknown;
    caption?: string;
    mimetype?: string;
    ptt?: boolean;
    seconds?: number;
    waveform?: Uint8Array;
    [key: string]: unknown;
}

// Exported type: DraftMessageSyncInput.
export interface DraftMessageSyncInput {
    chatJid: string;
    altChatJid?: string;
    action: number;
    editTimestampMs: number;
    draft?: Record<string, unknown>;
    clearReason?: number;
}
// Exported type: ConversationDraftInput.
export interface ConversationDraftInput {
    content: Record<string, unknown>;
    editTimestampMs: number | bigint | string;
    editorDeviceId?: number;
}
// Exported type: GroupMembershipFormQuestion.
export interface GroupMembershipFormQuestion {
    text: string;
    [key: string]: unknown;
}
// Exported type: GroupMembershipFormInput.
export interface GroupMembershipFormInput {
    questions: GroupMembershipFormQuestion[];
    memberTagPrompt?: string;
    schemaVersion?: number;
}
// Exported type: GroupMembershipFormSubmissionInput.
export interface GroupMembershipFormSubmissionInput {
    questionAnswers?: Array<{ question: GroupMembershipFormQuestion; answer: string; [key: string]: unknown }>;
    memberTagAnswer?: { prompt: string; memberTag: string; [key: string]: unknown };
    schemaVersion?: number;
}
// Exported type: StatusTemplateAttributionInput.
export interface StatusTemplateAttributionInput {
    templateId: string;
    templateName?: string;
    thumbnailUrl?: string;
}
// Exported type: MembershipFormPublicKeysInput.
export interface MembershipFormPublicKeysInput {
    mlKemPublicKey: Uint8Array;
    x25519PublicKey: Uint8Array;
}
// Exported type: EncryptedJoinRequestPayloadInput.
export interface EncryptedJoinRequestPayloadInput {
    encryptedAnswers: Uint8Array;
    encIv: Uint8Array;
    signalIdentityPublicKey: Uint8Array;
    kemCiphertext: Uint8Array;
}
 
// Exported function: buildDraftMessageSync.
export function buildDraftMessageSync(input: DraftMessageSyncInput): Record<string, unknown>;
 
// Exported function: buildConversationDraft.
export function buildConversationDraft(input: ConversationDraftInput): Record<string, unknown>;
 
// Exported function: buildGroupMembershipForm.
export function buildGroupMembershipForm(input: GroupMembershipFormInput): Record<string, unknown>;
 
// Exported function: buildGroupMembershipFormSubmission.
export function buildGroupMembershipFormSubmission(input: GroupMembershipFormSubmissionInput): Record<string, unknown>;
 
// Exported function: buildMembershipFormPublicKeys.
export function buildMembershipFormPublicKeys(input: MembershipFormPublicKeysInput): Record<string, unknown>;
 
// Exported function: buildEncryptedJoinRequestPayload.
export function buildEncryptedJoinRequestPayload(input: EncryptedJoinRequestPayloadInput): Record<string, unknown>;
 
// Exported function: buildMusicLyrics.
export function buildMusicLyrics(input: { lines: MusicMessageLyricLine[] }): Record<string, unknown>;
 
// Exported function: buildMusicMessage.
export function buildMusicMessage(input: MusicMessageContent): Record<string, unknown>;
 
// Exported function: buildStatusTemplateAttribution.
export function buildStatusTemplateAttribution(input: StatusTemplateAttributionInput): Record<string, unknown>;
 
// Exported function: withStatusTemplateAttribution.
export function withStatusTemplateAttribution(content: StatusContent, template: StatusTemplateAttributionInput): StatusContent;

// Exported type: NewsletterStatusContent.
export interface NewsletterStatusContent {
    text?: string;
    backgroundColor?: string | number;
     
    backgroundArgb?: number;
    font?: StatusFont;
    image?: unknown;
    video?: unknown;
    audio?: unknown;
     
    ptt?: boolean;
    caption?: string;
    mimetype?: string;
    seconds?: number;
    contextInfo?: Record<string, unknown>;
    [key: string]: unknown;
}

// Exported type: NewsletterStatusSendOptions.
export interface NewsletterStatusSendOptions {
     
    messageId?: string;
     
    ackTimeoutMs?: number;
     
    resolveServerId?: boolean;
     
    serverIdTimeoutMs?: number;
     
    mediaUploadTimeoutMs?: number;
}

// Exported type: NewsletterStatusEligibility.
export interface NewsletterStatusEligibility {
     
    canPost: boolean;
     
    capabilities: string[];
}

// Exported type: NewsletterLiveUpdateMessage.
export interface NewsletterLiveUpdateMessage {
    serverId: number;
    forwardsCount?: number;
    reactions?: Array<{ code: string; count: number }>;
     
    votes?: Array<{ optionHash: string; count: number }>;
}

// Exported type: NewsletterLiveUpdate.
export interface NewsletterLiveUpdate {
    newsletter: string;
     
    messages: NewsletterLiveUpdateMessage[];
}

 
// Exported type: FakeChatEvent.
export interface FakeChatEvent {
    jid: string;
    ids: string[];
    type: 'delivery' | 'read' | 'played';
}

// Exported type: GroupStatusContent.
export interface GroupStatusContent extends StatusContent {
    groupStatus: true;
     
    groupStatusVersion?: 'legacy' | 'v1' | 'v2';
}

 
// Exported type: StatusPrivacyList.
export interface StatusPrivacyList {
    type?: string;
    id?: string;
    listname?: string;
    emoji?: string;
    selected?: boolean;
    deleted?: boolean;
    members: string[];
}

 
// Exported type: StatusCustomList.
export interface StatusCustomList {
    id: string;
    listname: string;
    emoji?: string;
    selected?: boolean;
    deleted?: boolean;
    members?: string[];
}

 
// Exported type: BroadcastListQuota.
export interface BroadcastListQuota {
    messagesLeft: number;
    totalLimit: number;
    isHeavySender: boolean;
    startTs: number;
    endTs: number;
    resetTs: number;
}

 
// Exported type: PrivacyTokenEntry.
export interface PrivacyTokenEntry {
    jid: string;
    privacyToken: Buffer;
    privacyModeTs?: number | string;
}

 
// Exported type: BotProfile.
export interface BotProfile {
    jid?: string;
    personaId?: string;
    name?: string;
    description?: string;
}

 
// Exported type: GroupProfilePicture.
export interface GroupProfilePicture {
    jid?: string;
    type?: string;
    directPath?: string;
    url?: string;
}

 
// Exported type: GroupJoinLinkedResult.
export interface GroupJoinLinkedResult {
    approvalRequested: boolean;
}

 
// Exported type: AIGroupCreateOptions.
export interface AIGroupCreateOptions {
    ephemeralExpiration?: number;
    memberAddMode?: string;
    memberShareGroupHistoryMode?: string;
    memberLinkMode?: string;
}

 
// Exported type: AIPromptOptions.
export interface AIPromptOptions {
     
    timeout?: number;
     
    onPartial?: (message: unknown, key: WAMessageKey) => void;
     
    botUser?: string;
     
    mentions?: string[];
     
    [key: string]: unknown;
}
 
// Exported type: MetaAISendOptions.
export interface MetaAISendOptions {
     
    jid?: string;
    invokerJid?: string;
    sessionId?: string;
    messageSecret?: Buffer;
    capabilities?: number[];
     
    botFbid?: string;
     
    mention?: boolean;
    personaType?: string;
    agentEngagementType?: string;
    modeSelected?: string;
    conversationContext?: Uint8Array | Buffer;
    quoted?: unknown;
    links?: unknown;
}

// Exported type: RichMenuButton.
export interface RichMenuButton {
    id?: string;
    text?: string;
    label?: string;
    toast?: string;
    url?: string;
    useWebview?: boolean;
    call?: string;
    copy?: string;
    icon?: string;
    sections?: unknown[];
}

// Exported type: RichMenuContent.
export interface RichMenuContent {
    header?: {
        title?: string;
        disclaimer?: boolean;
        disclaimerText?: string;
        image?: { url: string; mime_type?: string; mimeType?: string; width?: number; height?: number; inline?: boolean };
    };
    body?: {
        title?: string;
        toast?: string;
        carousel?: boolean;
        row?: boolean;
        buttons?: Array<string | RichMenuButton>;
        cards?: Array<{ title?: string; toast?: string; buttons?: Array<string | RichMenuButton> }>;
    };
    footer?: {
        text?: string;
        url?: string;
        image?: { url: string; mime_type?: string; mimeType?: string; width?: number; height?: number };
    };
}

// Exported type: RichGenerationContent.
export interface RichGenerationContent {
    text?: string;
    mediaType?: 'image' | 'video' | string;
    url?: string;
    thumbnail?: string | Uint8Array | Record<string, unknown>;
    mimeType?: string;
    fileLength?: number;
    duration?: number;
    status?: 'GENERATING' | 'READY' | 'FAILED' | string;
    estimatedMs?: number;
    itemId?: string;
}

// Exported type: RichGenerationResult.
export interface RichGenerationResult {
    message: unknown;
    messageId: string;
    responseId: string;
    itemId: string;
    targetId?: string;
}

// Exported type: WhatsAppFlowResponse.
export interface WhatsAppFlowResponse {
    name: string;
    version?: number;
    paramsJson: string;
    params: Record<string, unknown>;
    isFlow: boolean;
    flowId?: string;
    flowToken?: string;
    flowTokenPayload?: Record<string, unknown>;
    flowName?: string;
    flowTitle?: string;
    flowCreationSource?: string;
    screen?: string;
    action?: string;
    actionPayload: Record<string, unknown>;
    data: Record<string, unknown>;
    flowResponse?: Record<string, unknown>;
    screens: unknown[];
    formData: Record<string, unknown>;
    buttonId?: string;
    displayText?: string;
    raw: Record<string, unknown>;
}

// Exported type: WhatsAppFeedbackResponse.
export interface WhatsAppFeedbackResponse extends WhatsAppFlowResponse {
    feedback: {
        satisfactionLevel?: string;
        questionAnswered?: string;
        improvementSuggestion?: string;
    };
}

 
// Exported function: parseWhatsAppFlowResponse.
export declare function parseWhatsAppFlowResponse(message: unknown): WhatsAppFlowResponse | null;
 
// Exported function: parseWhatsAppFeedbackResponse.
export declare function parseWhatsAppFeedbackResponse(message: unknown): WhatsAppFeedbackResponse | null;
 
// Exported function: buildBookingConfirmationButton.
export declare function buildBookingConfirmationButton(booking: {
    location: string;
    startDatetime: string;
    endDatetime: string;
    email?: string;
}): { name: 'booking_confirmation'; buttonParamsJson: string };
 
// Exported function: buildRequestContactInfoButton.
export declare function buildRequestContactInfoButton(content?: {
    buttonParams?: Record<string, unknown>;
}): { name: 'request_contact_info'; buttonParamsJson?: string };

// Exported type: RelayMessageOptions.
export interface RelayMessageOptions {
    messageId?: string;
     
    participant?: { jid: string };
     
    participants?: { jid: string; count: number };
    retryParticipants?: { jid: string; count: number };
     
    isSecret?: boolean;
     
    protected?: boolean;
     
    me?: boolean;
    [key: string]: unknown;
}

// Exported type: AlbumMediaInput.
export interface AlbumMediaInput {
    image?: unknown;
    video?: unknown;
    type?: 'image' | 'video';
    data?: unknown;
    sourceUrl?: string;
    imagePreviewUrl?: string;
    imageHighResUrl?: string;
    darkModePreviewUrl?: string;
    darkModeHighResUrl?: string;
    width?: number;
    height?: number;
    darkWidth?: number;
    darkHeight?: number;
    caption?: string;
    [key: string]: unknown;
}

// Exported type: AnimatedWallpaperInput.
export interface AnimatedWallpaperInput {
    id?: string;
    animatedWallpaperId?: string;
    dimLevel?: number;
    opacity?: number;
}

// Exported type: ChatThemeInput.
export interface ChatThemeInput {
    settingTimestampMs?: number;
    clearTheme?: boolean;
    colorSchemeId?: string;
    chatThemeId?: string;
    dimLevel?: number;
    defaultWallpaper?: boolean | { isDoodleEnabled?: boolean };
    solidColor?: string | number | {
        color?: string | number;
        colorLight?: string | number;
        colorDark?: string | number;
        doodleColorLight?: string | number;
        doodleColorDark?: string | number;
        isDoodleEnabled?: boolean;
    };
    stockImage?: { id?: string; stockImageId?: string; dimLevel?: number; opacity?: number };
    animatedWallpaper?: AnimatedWallpaperInput;
}

// Exported type: MetaA2UIComponent.
export interface MetaA2UIComponent {
    id?: string;
    component?: string;
    [key: string]: unknown;
}
// Exported type: MetaA2UISectionInput.
export interface MetaA2UISectionInput {
     
    name?: string;
    component?: string;
     
    catalog?: number;
    catalogVersion?: number;
    catalogId?: string;
    content?: MetaA2UIComponent | Record<string, unknown> | MetaA2UIComponent[];
    components?: MetaA2UIComponent[];
    items?: MetaA2UIComponent[];
    model?: Record<string, unknown>;
    data?: Record<string, unknown>;
    palette?: string | Record<string, unknown>;
    paletteName?: string;
    fallbackText?: string;
    fallback?: string;
    surfaceId?: string;
    uuid?: string;
    isStreaming?: number | boolean;
     
    sendDataModel?: boolean;
     
    operations?: Array<Record<string, unknown>>;
     
    messages?: Array<Record<string, unknown>>;
    wrap?: boolean;
    wrapRoot?: boolean;
    [key: string]: unknown;
}
// Exported type: MetaA2UIMessageContent.
export interface MetaA2UIMessageContent {
    sections?: Array<MetaA2UISectionInput | Record<string, unknown>>;
    responseId?: string;
    botName?: string;
    botJid?: string;
    creatorName?: string;
    forwardingScore?: number;
    isForwarded?: boolean;
    forwardOrigin?: number | string;
    pairedMediaType?: number | string;
    botEntryPointOrigin?: number | string;
    forwardScore?: number;
    contextInfo?: Record<string, unknown>;
    [key: string]: unknown;
}
// Exported type: MetaA2UIBuilderOptions.
export interface MetaA2UIBuilderOptions {
    catalog?: number;
    palette?: string | Record<string, unknown>;
    botName?: string;
    botJid?: string;
    creatorName?: string;
    [key: string]: unknown;
}
// Exported value: META_A2UI_FORMAT.
export declare const META_A2UI_FORMAT: 'a2ui/1.0';
// Exported value: META_A2UI_CATALOG_BASE.
export declare const META_A2UI_CATALOG_BASE: string;
// Exported value: META_A2UI_DEFAULT_CATALOG.
export declare const META_A2UI_DEFAULT_CATALOG: number;
// Exported value: META_A2UI_BOT_NAME.
export declare const META_A2UI_BOT_NAME: string;
// Exported value: META_A2UI_BOT_JID.
export declare const META_A2UI_BOT_JID: string;
// Exported value: META_A2UI_COMPONENT_CATALOGS.
export declare const META_A2UI_COMPONENT_CATALOGS: Readonly<Record<string, number>>;
// Exported value: META_A2UI_COMPONENTS.
export declare const META_A2UI_COMPONENTS: ReadonlyArray<string>;
// Exported value: A2UI_BASIC_COMPONENTS.
export declare const A2UI_BASIC_COMPONENTS: ReadonlyArray<string>;
// Exported value: A2UI_BASIC_EXTRA_COMPONENTS.
export declare const A2UI_BASIC_EXTRA_COMPONENTS: ReadonlyArray<string>;
// Exported function: buildMetaA2UICatalogId.
export declare function buildMetaA2UICatalogId(version?: number): string;
// Exported function: metaA2UIPath.
export declare function metaA2UIPath(path: string): { '@path': string };
// Exported function: metaA2UICall.
export declare function metaA2UICall(name: string, args?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIFormatString.
export declare function metaA2UIFormatString(value: unknown, args?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIFormatNumber.
export declare function metaA2UIFormatNumber(value: unknown, args?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIFormatCurrency.
export declare function metaA2UIFormatCurrency(value: unknown, currency: string, args?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIPluralize.
export declare function metaA2UIPluralize(value: unknown, one: string, other: string): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UICalc.
export declare function metaA2UICalc(expression: string | number): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIAnd.
export declare function metaA2UIAnd(...values: unknown[]): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIOr.
export declare function metaA2UIOr(...values: unknown[]): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UINot.
export declare function metaA2UINot(value: unknown): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIFormatDate.
export declare function metaA2UIFormatDate(value: unknown, format: string, args?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIOpenUrl.
export declare function metaA2UIOpenUrl(url: string): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIRequired.
export declare function metaA2UIRequired(value: unknown): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIRegex.
export declare function metaA2UIRegex(value: unknown, pattern: string): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UILength.
export declare function metaA2UILength(value: unknown, constraints?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UINumeric.
export declare function metaA2UINumeric(value: unknown, constraints?: Record<string, unknown>): { '@call': string; args: Record<string, unknown> };
// Exported function: metaA2UIEmail.
export declare function metaA2UIEmail(value: unknown): { '@call': string; args: Record<string, unknown> };
// Exported type: MetaA2UICheckRule.
export interface MetaA2UICheckRule {
    condition: Record<string, unknown>;
    message?: string;
    [key: string]: unknown;
}
// Exported function: metaA2UICheck.
export declare function metaA2UICheck(condition: Record<string, unknown>, message?: string, extra?: Record<string, unknown>): MetaA2UICheckRule;
// Exported function: metaA2UIChecks.
export declare function metaA2UIChecks(...rules: unknown[]): MetaA2UICheckRule[];
// Exported type: MetaA2UIComponentOptions.
export interface MetaA2UIComponentOptions {
    id?: string;
    catalogId?: string;
    checks?: unknown;
    accessibility?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
}
// Exported function: metaA2UIComponent.
export declare function metaA2UIComponent(component: string, props?: Record<string, unknown>, options?: MetaA2UIComponentOptions): Record<string, unknown>;
// Exported function: metaA2UIActionEvent.
export declare function metaA2UIActionEvent(name: string, context?: Record<string, unknown>, userMessage?: string): { event: { name: string; context: Record<string, unknown>; userMessage?: string } };
// Exported function: metaA2UIUpdateDataModel.
export declare function metaA2UIUpdateDataModel(surfaceId: string, path: string, value: unknown): Record<string, unknown>;
// Exported function: metaA2UIUpdateComponents.
export declare function metaA2UIUpdateComponents(surfaceId: string, components: Array<Record<string, unknown>>): Record<string, unknown>;
// Exported function: metaA2UIDeleteSurface.
export declare function metaA2UIDeleteSurface(surfaceId: string): Record<string, unknown>;
// Exported function: normalizeMetaA2UISurface.
export declare function normalizeMetaA2UISurface(input?: MetaA2UISectionInput | Record<string, unknown>, index?: number): Record<string, unknown>;
// Exported function: createMetaA2UISections.
export declare function createMetaA2UISections(input: MetaA2UISectionInput | MetaA2UISectionInput[] | MetaA2UIMessageContent | Array<Record<string, unknown>>): Array<Record<string, unknown>>;
// Exported function: prepareMetaA2UIMessage.
export declare function prepareMetaA2UIMessage(content?: MetaA2UISectionInput | MetaA2UISectionInput[] | MetaA2UIMessageContent, options?: MetaA2UIMessageContent): Record<string, unknown>;
// Exported value: buildMetaA2UIMessage.
export declare const buildMetaA2UIMessage: typeof prepareMetaA2UIMessage;
// Exported type: MetaA2UI.
export declare class MetaA2UI {
    constructor(client?: { relayMessage(jid: string, message: unknown, options?: Record<string, unknown>): Promise<unknown>; user?: { id?: string }; logger?: unknown }, options?: MetaA2UIBuilderOptions);
    constructor(options?: MetaA2UIBuilderOptions);
    raw(section: MetaA2UISectionInput | Record<string, unknown>): this;
    section(name: string | MetaA2UISectionInput, content?: MetaA2UIComponent | Record<string, unknown> | MetaA2UIComponent[], options?: Omit<MetaA2UISectionInput, 'name' | 'content'>): this;
    component(name: string, props?: Record<string, unknown>, options?: Omit<MetaA2UISectionInput, 'name' | 'content'>): this;
    text(text: string, options?: Omit<MetaA2UISectionInput, 'name' | 'content'> & Record<string, unknown>): this;
    image(url: string, options?: Omit<MetaA2UISectionInput, 'name' | 'content'> & Record<string, unknown>): this;
    toSections(): Array<MetaA2UISectionInput>;
    build(options?: Partial<MetaA2UIMessageContent>): Record<string, unknown>;
    send(jid: string, options?: Record<string, unknown>): Promise<{ key: Record<string, unknown>; message: Record<string, unknown> }>;
}

// Exported type: A2UIMessageContent.
export interface A2UIMessageContent {
    image?: unknown;
    bloksWidget?: { type?: string; data?: unknown; fallback?: string };
    nativeFlowMessage?: { messageParamsJson?: string; buttons?: unknown[]; [key: string]: unknown };
    [key: string]: unknown;
}

// Exported type: A2UIBuildOptions.
export interface A2UIBuildOptions {
    uuid?: string;
    surfaceId?: string;
    type?: string;
    wrapped?: boolean;
}

// Exported type: A2UIBuildResult.
export interface A2UIBuildResult {
    uuid: string;
    data: string;
    type: string;
    fallback?: string;
}

// Exported type: A2UIWidgetSendOptions.
export interface A2UIWidgetSendOptions {
    a2ui: A2UI;
    bodyText?: string;
    fallback?: string;
    footer?: string;
    buttons?: Array<{ name?: string; params?: string | Record<string, unknown> }>;
    contextInfo?: Record<string, unknown>;
    expiration?: number;
    quoted?: unknown;
    type?: string;
    wrapped?: boolean;
    singleScreen?: boolean;
}

// Exported type: A2UI.
export class A2UI {
    constructor(options?: { catalogId?: string; version?: string });
    text(text: string, options?: { id?: string; variant?: string }): string;
    image(url: string, options?: { id?: string; variant?: string; fit?: string }): string;
     
    header(url: string, options?: { id?: string; variant?: string; fit?: string }): string;
    video(url: string, options?: { id?: string }): string;
    checkbox(label: string, options?: { id?: string; value?: boolean }): string;
    textField(label: string, options?: { id?: string; variant?: string }): string;
    button(childId: string, options?: { id?: string; variant?: string; action?: Record<string, unknown> }): string;
    card(childId: string, options?: { id?: string }): string;
    column(children?: string[], options?: { id?: string; justify?: string; align?: string }): string;
    row(children?: string[], options?: { id?: string }): string;
    divider(options?: { id?: string }): string;
    choicePicker(label: string, options: Array<Record<string, unknown>>, settings?: { id?: string; variant?: string; value?: unknown; displayStyle?: string; filterable?: boolean }): string;
    root(children: string[]): this;
    only(componentId: string): this;
     
    imageOnly(url: string, options?: { id?: string; variant?: string; fit?: string }): this;
     
    videoOnly(url: string, options?: { id?: string }): this;
    headerOnly(url: string, options?: { id?: string; variant?: string; fit?: string }): this;
    cardOnly(childId: string, options?: { id?: string }): this;
    listCard(options: { title: string; items: Array<{ assetId?: string; assetType?: string; title?: string; price?: string; trailingLabel?: string; emphasis?: string }>; fallbackText?: string; uuid?: string }): this;
    build(options?: A2UIBuildOptions): A2UIBuildResult;
}

// Exported function: sendA2UIWidget.
export function sendA2UIWidget(client: { relayMessage(jid: string, message: unknown, options?: Record<string, unknown>): Promise<unknown> }, jid: string, options: A2UIWidgetSendOptions): Promise<unknown>;

// Exported type: A2UICommandMenuContent.
export interface A2UICommandMenuContent {
    image?: unknown;
    title?: string;
    rows?: Array<[string, string, string?] | { title?: string; description?: string; id?: string }>;
    buttons?: Array<{ text?: string; label?: string; url?: string }>;
    fallback?: string;
}

// Exported type: InteractiveContactCardContent.
export interface InteractiveContactCardContent {
     
    title: string;
     
    body?: string;
    detailLabel?: string;
    description?: string;
     
    buttonName?: string;
     
    buttonParams?: Record<string, unknown>;
    footer?: string;
     
    image?: unknown;
     
    video?: unknown;
     
    gif?: unknown;
     
    livePhoto?: {
        video: unknown;
        image?: unknown;
        thumbnail?: unknown;
        videoThumbnail?: Uint8Array;
        imageThumbnail?: Uint8Array;
        caption?: string;
        text?: string;
        motionPhotoPresentationOffsetMs?: number;
        presentationOffsetMs?: number;
    };
}

// Exported type: LocationButtonCardContent.
export interface LocationButtonCardContent {
     
    title: string;
     
    subtitle?: string;
     
    text: string;
     
    thumbnail?: Uint8Array;
     
    latitude?: number;
    longitude?: number;
    buttons: Array<{ id: string; text: string }>;
    footer?: string;
}

// Exported type: MenuButtonCardContent.
export interface MenuButtonCardContent {
     
    title: string;
     
    subtitle?: string;
     
    text?: string;
     
    thumbnail?: Uint8Array;
     
    image?: Uint8Array;
     
    latitude?: number;
    longitude?: number;
    buttons: Array<{ id: string; text: string }>;
    footer?: string;
}

// Exported type: StickerAnnotationContent.
export interface StickerAnnotationContent {
     
    parentMessageKey: WAMessageKey & { id: string };
     
    stickerMessage: Record<string, unknown> & { url?: string; directPath?: string; isAnimated?: boolean };
     
    count?: number;
     
    intervalMs?: number;
}

// Exported type: SocialEntityContent.
export interface SocialEntityContent {
    username?: string;
    platform?: string;
    title?: string;
    subtitle?: string;
    imageUrl?: string;
    entityId?: string | number;
    entityUrl?: string;
    entityType?: string;
    fullName?: string;
    isVerified?: boolean;
    resultText?: string;
    botJid?: string;
    responseId?: string;
}

// Exported type: RichMapAnnotation.
export interface RichMapAnnotation {
    annotationNumber?: number;
    latitude: number;
    longitude: number;
    title?: string;
    body?: string;
}

// Exported type: RichMapContent.
export interface RichMapContent {
    centerLatitude: number;
    centerLongitude: number;
    latitudeDelta?: number;
    longitudeDelta?: number;
    annotations?: RichMapAnnotation[];
    showInfoList?: boolean;
    verificationMetadata?: Record<string, unknown>;
}

// Exported type: RichQuizQuestionInput.
export interface RichQuizQuestionInput {
    question: string | { text: string };
    options: Array<string | { text: string }>;
     
    correctIndices?: number[];
     
    correct_indices?: number[];
    explanation?: string | { text: string };
}

// Exported type: RichQuizContent.
export interface RichQuizContent {
    title?: string;
    subject?: string;
    questions: RichQuizQuestionInput[];
    responseId?: string;
    contextInfo?: Record<string, unknown>;
}

// Exported type: BotPromptSuggestionInput.
export interface BotPromptSuggestionInput {
    prompt?: string;
    promptId?: string;
    text?: string;
    id?: string;
}
// Exported type: BotPromptSuggestionsContent.
export interface BotPromptSuggestionsContent {
    text?: string;
    suggestions: Array<string | BotPromptSuggestionInput>;
    selectedPromptIndex?: number;
    selectedPromptId?: string;
    verificationMetadata?: Record<string, unknown>;
}

// Exported type: BotSourceContent.
export interface BotSourceContent {
    provider?: number;
    thumbnailCdnUrl?: string;
    thumbnailUrl?: string;
    sourceProviderUrl?: string;
    url?: string;
    sourceQuery?: string;
    query?: string;
    faviconCdnUrl?: string;
    faviconUrl?: string;
    citationNumber?: number;
    sourceTitle?: string;
    title?: string;
}

// Exported type: BotSourcesContent.
export interface BotSourcesContent {
    text?: string;
    sources: BotSourceContent[];
    verificationMetadata?: Record<string, unknown>;
}

// Exported type: RichDynamicMediaContent.
export interface RichDynamicMediaContent {
    url: string;
    type?: 'IMAGE' | 'GIF' | string;
    version?: number;
    loopCount?: number;
    verificationMetadata?: Record<string, unknown>;
}

// Exported type: BotPttTranscriptContent.
export interface BotPttTranscriptContent {
    transcript: string;
    text?: string;
    verificationMetadata?: Record<string, unknown>;
}

// Exported type: AIRichCommandMenuContent.
export interface AIRichCommandMenuContent {
    image: string;
    title?: string;
    subtitle?: string;
    code?: string;
    rows?: Array<[string, string] | { command?: string; description?: string }>;
    latexImage?: string;
    latexExpression?: string;
    buttons?: Array<{ id?: string; text?: string; label?: string; url?: string; toast?: string }>;
    footer?: string;
}

// Exported function: parseUnifiedResponseData.
export declare function parseUnifiedResponseData(data: unknown): Record<string, unknown> | null;
// Exported function: textFromUnifiedResponse.
export declare function textFromUnifiedResponse(data: unknown): string | null;
// Exported function: textFromRichResponse.
export declare function textFromRichResponse(message: unknown): string | null;
// Exported function: extractMetaAiText.
export declare function extractMetaAiText(message: unknown): string | null;
// Exported function: decodeUnifiedResponseInPlace.
export declare function decodeUnifiedResponseInPlace<T extends Record<string, unknown>>(message: T): T;
// Exported type: MetaCompositedOptions.
export interface MetaCompositedOptions {
    thinkingMs?: number;
    description?: string;
    steps?: Array<Record<string, unknown>>;
    estimatedMs?: number;
    placeholderText?: string;
    sendOptions?: Record<string, unknown>;
    useNativeMeta?: boolean;
    streamUpdates?: Array<string | Record<string, unknown>>;
    streamUpdateDelayMs?: number;
    streamContext?: Record<string, unknown>;
}
// Exported function: editMetaMessage.
export declare function editMetaMessage(sock: WASocket, jid: string, key: WAMessageKey, content: Record<string, unknown>, sendOptions?: Record<string, unknown>, streamContext?: Record<string, unknown>): Promise<unknown>;
// Exported function: sendMetaComposited.
export declare function sendMetaComposited(sock: WASocket, jid: string, content: Record<string, unknown>, options?: MetaCompositedOptions): Promise<unknown>;

// Exported type: GitplogSimpleTable.
export type GitplogSimpleTable = unknown[][];
// Exported type: GitplogRichTable.
export interface GitplogRichTable {
    title?: string;
    headers: unknown[];
    rows: unknown[][];
    headerText?: string;
    footer?: string;
}
// Exported type: GitplogTableInput.
export type GitplogTableInput = GitplogSimpleTable | GitplogRichTable;
// Exported type: GitplogCalendarWidgetAction.
export interface GitplogCalendarWidgetAction {
    label: string;
    state?: string;
    kind?: string;
    id?: string;
    toolCallId?: string;
    tool_call_id?: string;
    toast?: string | { label?: string };
}
// Exported type: GitplogCalendarWidget.
export interface GitplogCalendarWidget {
    title?: string;
     
    sections?: Array<Record<string, unknown>>;
    actions?: GitplogCalendarWidgetAction[];
}
// Exported type: GitplogEmbeddedScreenTab.
export interface GitplogEmbeddedScreenTab {
    id?: string;
    tab_header?: string;
    title?: string;
    sections: Array<Record<string, unknown>>;
     
    media?: RichMediaItem | string | Array<RichMediaItem | string>;
    step_entries?: unknown[];
}
// Exported type: GitplogEmbeddedScreen.
export interface GitplogEmbeddedScreen extends Record<string, unknown> {
    title?: string;
     
    content?: Array<Record<string, unknown>>;
    tabs?: GitplogEmbeddedScreenTab[];
}
// Exported type: RichMediaItem.
export interface RichMediaItem extends Record<string, unknown> {
    type?: 'image' | 'photo' | 'video' | string;
    url?: string;
    imageUrl?: string;
    videoUrl?: string;
    reelsUrl?: string;
    thumbnailUrl?: string;
    thumbnail?: string;
    mimeType?: string;
    width?: number;
    height?: number;
    duration?: number;
    progressiveUrls?: string[];
    dashManifests?: string[];
}
// Exported type: RichMediaTab.
export interface RichMediaTab extends Record<string, unknown> {
    id?: string;
    tab_header?: string;
    tabHeader?: string;
    title?: string;
    media?: RichMediaItem | string | Array<RichMediaItem | string>;
    html?: string;
    trustedSources?: string[];
    sections?: Array<Record<string, unknown>>;
    step_entries?: unknown[];
}
// Exported type: RichMediaMessageContent.
export interface RichMediaMessageContent extends Record<string, unknown> {
    title?: string;
    tabHeader?: string;
    media?: RichMediaItem | string | Array<RichMediaItem | string>;
    tabs?: RichMediaTab[];
    trustedSources?: string[];
    verificationMetadata?: Record<string, unknown>;
}
// Exported type: GitplogReminderAction.
export type GitplogReminderAction = 'NOTIFY' | 'CREATE' | 'DELETE' | 'UPDATE' | 1 | 2 | 3 | 4;
// Exported type: GitplogReminderFrequency.
export type GitplogReminderFrequency = 'ONCE' | 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 1 | 2 | 3 | 4 | 5;
// Exported type: GitplogReminderMetadata.
export interface GitplogReminderMetadata {
    requestMessageKey?: Record<string, unknown>;
    action?: GitplogReminderAction;
    name?: string;
     
    nextTriggerTimestamp?: number | string;
    frequency?: GitplogReminderFrequency;
}
// Exported type: RichAIImageURL.
export type RichAIImageURL = string | {
    imagePreviewUrl?: string;
    imageHighResUrl?: string;
    sourceUrl?: string;
    url?: string;
    [key: string]: unknown;
};
// Exported type: RichAIResponseSection.
export type RichAIResponseSection =
    | { type: 'table'; title?: string; headers?: unknown[]; rows?: unknown[][]; headerText?: string; footer?: string; value?: unknown; options?: Record<string, unknown> }
    | { type: 'list'; title?: string; items?: unknown[]; headerText?: string; footer?: string; value?: unknown; options?: Record<string, unknown> }
    | { type: 'codeBlock'; code?: string; language?: string; title?: string; footer?: string; value?: unknown; options?: Record<string, unknown> }
    | { type: 'latex'; text?: string; expressions?: Array<Record<string, unknown>>; headerText?: string; footer?: string; value?: string | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'plain' | 'text'; text?: string; messageText?: string; inlineEntities?: Array<Record<string, unknown>>; value?: string; options?: Record<string, unknown> }
    | { type: 'gridImage'; imageUrls?: RichAIImageURL[]; images?: RichAIImageURL[]; gridImageUrl?: RichAIImageURL; value?: RichAIImageURL[] | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'inlineImage'; imageUrl?: RichAIImageURL; url?: string; image?: RichAIImageURL; imageText?: string; text?: string; alignment?: number | string; tapLinkUrl?: string; value?: RichAIImageURL | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'dynamic'; url?: string; imageUrl?: string; mediaUrl?: string; mediaType?: 'IMAGE' | 'GIF'; dynamicType?: 'IMAGE' | 'GIF'; kind?: 'IMAGE' | 'GIF'; version?: number; loopCount?: number; value?: string | Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'map'; centerLatitude?: number; centerLongitude?: number; latitudeDelta?: number; longitudeDelta?: number; annotations?: Array<Record<string, unknown>>; showInfoList?: boolean; text?: string; value?: Record<string, unknown>; options?: Record<string, unknown> }
    | { type: 'contentItems'; items?: Array<Record<string, unknown>>; itemsMetadata?: Array<Record<string, unknown>>; contentType?: number | string; value?: Array<Record<string, unknown>> | Record<string, unknown>; options?: Record<string, unknown> };
// Exported type: RichAIResponseContent.
export interface RichAIResponseContent extends Record<string, unknown> {
     
    sections?: RichAIResponseSection[];
     
    table?: { title?: string; headers?: unknown[]; rows?: unknown[][]; headerText?: string; footer?: string };
    list?: { title?: string; items?: unknown[]; headerText?: string; footer?: string };
    codeBlock?: { code?: string; language?: string; title?: string; footer?: string };
    latex?: string | { text?: string; expressions?: Array<Record<string, unknown>>; headerText?: string; footer?: string; [key: string]: unknown };
    plain?: string | { text?: string; messageText?: string; inlineEntities?: Array<Record<string, unknown>> };
    text?: string | { text?: string; messageText?: string; inlineEntities?: Array<Record<string, unknown>> };
    gridImage?: { imageUrls?: RichAIImageURL[]; images?: RichAIImageURL[]; gridImageUrl?: RichAIImageURL } | RichAIImageURL[];
    inlineImage?: RichAIImageURL | { imageUrl?: RichAIImageURL; url?: string; image?: RichAIImageURL; imageText?: string; text?: string; alignment?: number | string; tapLinkUrl?: string };
    dynamic?: { url?: string; imageUrl?: string; mediaUrl?: string; mediaType?: 'IMAGE' | 'GIF'; dynamicType?: 'IMAGE' | 'GIF'; kind?: 'IMAGE' | 'GIF'; version?: number; loopCount?: number } | string;
    map?: { centerLatitude: number; centerLongitude: number; latitudeDelta?: number; longitudeDelta?: number; annotations?: Array<Record<string, unknown>>; showInfoList?: boolean; text?: string };
    contentItems?: { items?: Array<Record<string, unknown>>; itemsMetadata?: Array<Record<string, unknown>>; contentType?: number | string } | Array<Record<string, unknown>>;
}
// Exported type: GitplogResponseContent.
export interface GitplogResponseContent extends Record<string, unknown> {
     
    a2ui?: A2UIMessageContent;
     
    metaA2UI?: MetaA2UISectionInput | MetaA2UISectionInput[];
     
    declarativeUI?: MetaA2UISectionInput | MetaA2UISectionInput[];
    table?: GitplogTableInput;
    richTable?: GitplogRichTable;
    tables?: GitplogTableInput[];
     
    calendarWidget?: GitplogCalendarWidget;
     
    embeddedScreen?: GitplogEmbeddedScreen;
    embeddedScreens?: GitplogEmbeddedScreen[];
     
    reminderMetadata?: GitplogReminderMetadata;
     
    richLabel?: {
        text?: string;
        variant?: string;
        backgroundColor?: string;
        textColor?: string;
        responseId?: string;
    } | Array<{
        text?: string;
        variant?: string;
        backgroundColor?: string;
        textColor?: string;
        responseId?: string;
    }>;
     
    richLabels?: Array<{
        text?: string;
        variant?: string;
        backgroundColor?: string;
        textColor?: string;
        responseId?: string;
    }>;
     
    suggestedPrompt?: BotPromptSuggestionsContent | BotPromptSuggestionsContent[];
     
    suggested?: boolean | BotPromptSuggestionsContent | BotPromptSuggestionsContent[];
}
// Exported type: SendGitplogContent.
export interface SendGitplogContent extends GitplogResponseContent {
     
    sections?: Array<RichAIResponseSection | Record<string, unknown>>;
    list?: { title?: string; items?: unknown[]; headerText?: string; footer?: string };
    codeBlock?: { code?: string; language?: string; title?: string; footer?: string };
    latex?: RichAIResponseContent['latex'];
    plain?: RichAIResponseContent['plain'];
    text?: RichAIResponseContent['text'];
    gridImage?: RichAIResponseContent['gridImage'];
    inlineImage?: RichAIResponseContent['inlineImage'];
    dynamic?: RichAIResponseContent['dynamic'];
    map?: RichAIResponseContent['map'];
    contentItems?: RichAIResponseContent['contentItems'];
    richResponse?: Array<Record<string, unknown>>;
}

 
// Exported type: Button.
export declare class Button {
    constructor(socket: Pick<WASocket, 'sendMessage'> & Partial<Pick<WASocket, 'relayMessage'>>);
    setImage(source: unknown, options?: Record<string, unknown>): this;
    setVideo(source: unknown, options?: Record<string, unknown>): this;
    setTitle(title: string): this;
    setSubtitle(subtitle: string): this;
    setBody(body: string): this;
    setFooter(footer: string): this;
    addUrl(displayText: string, url: string, useWebview?: boolean): this;
    addReply(displayText: string, id: string): this;
    addReminder(displayText: string, id: string, options?: Record<string, unknown>): this;
    addCancelReminder(displayText: string, id: string, options?: Record<string, unknown>): this;
    toCard(): Promise<Record<string, unknown>>;
    send(jid: string, options?: Record<string, unknown>): Promise<unknown>;
}
// Exported type: UnifiedThemedMessageContent.
export interface UnifiedThemedMessageContent extends GitplogResponseContent {
     
    title?: string;
     
    subtitle?: string;
     
    text?: string;
     
    body?: string;
     
    footer?: string;
    

}

// Exported type: C2582Target.
export type C2582Target = string | { id?: string | null; stanzaId?: string | null };
// Exported type: C2582Result.
export interface C2582Result {
    key: { remoteJid: string; id: string };
    status: 'vanished';
}

// Exported type: ScheduledMediaPair.
export interface ScheduledMediaPair {
    parent: Record<string, unknown>;
    child: Record<string, unknown>;
     
    associationType?: number | string;
}

 
// Exported type: MusicMessageTimestamp.
export type MusicMessageTimestamp = number | bigint | string;
// Exported type: MusicMessageWordOffset.
export interface MusicMessageWordOffset {
    startIndex?: number;
    endIndex?: number;
    startOffsetMs?: MusicMessageTimestamp;
    endOffsetMs?: MusicMessageTimestamp;
}
// Exported type: MusicMessageLyricLine.
export interface MusicMessageLyricLine {
    startTimeInMs?: MusicMessageTimestamp;
    endTimeInMs?: MusicMessageTimestamp;
    text?: string;
    wordOffsets?: MusicMessageWordOffset[];
}
 
// Exported type: MusicMessageContent.
export type MusicMessageContent = ({
    embeddedMusic?: Record<string, unknown>;
    songUri?: string;
    artworkUri?: string;
     
    style?: number;
     
    lyrics?: { lines?: MusicMessageLyricLine[] };
} & ({ embeddedMusic: Record<string, unknown> } | { songUri: string } | { artworkUri: string }));
 
// Exported type: VpcRequestMessageContent.
export type VpcRequestMessageContent = {
    payloadSchemaVersion?: number;
    scopeHint?: number;
} & (
    | {   requestId: string; token?: Uint8Array }
    | { requestId?: string;   token: Uint8Array }
);
 
// Exported type: PaymentDetailsMessageContent.
export interface PaymentDetailsMessageContent {
    serviceType?: number;
    amount?: Record<string, unknown>;
    payeeName?: string;
    payerName?: string;
    transactionTimestampMs?: number | bigint;
    transactionId: string;
    status?: number;
    contextInfo?: Record<string, unknown>;
}
 
// Exported type: GroupRootKeyRequestContent.
export interface GroupRootKeyRequestContent {
    keyId: string;
}

 
// Exported type: PaymentReminderContent.
export interface PaymentReminderContent {
    reminderId: string;
    instanceId?: string;
    description?: string;
    frequency?: 0 | 1 | 2 | 3 | 4 | 'unknown' | 'weekly' | 'bi_weekly' | 'biweekly' | 'monthly' | 'quarterly';
    status?: 0 | 1 | 2 | 3 | 4 | 5 | 'unknown' | 'active' | 'cancelled_by_creator' | 'stopped_by_receiver' | 'expired' | 'paid';
    payeeVpa?: string;
    payeeJid?: string;
    payerJid?: string;
    amount?: Record<string, unknown>;
}
// Exported type: RequestPaymentGroupMention.
export interface RequestPaymentGroupMention {
    groupJid: string;
    groupSubject: string;
}
 
// Exported type: GroupMention.
export interface GroupMention {
    groupJid: string;
    groupSubject: string;
}
 
// Exported type: MentionSendOptions.
export interface MentionSendOptions extends Record<string, unknown> {
    quoted?: unknown;
}
 
// Exported type: RequestPaymentPayloadContent.
export interface RequestPaymentPayloadContent {
    requestFrom: string;
    noteMessage?: Record<string, unknown>;
    quotedMessage?: Record<string, unknown>;
    groupMention?: RequestPaymentGroupMention;
    amount?: Record<string, unknown>;
    amount1000?: number;
    currencyCodeIso4217?: string;
    expiryTimestamp?: number | bigint;
}

// Exported type: ScheduledCallCreationContent.
export interface ScheduledCallCreationContent {
    scheduledTimestampMs: number;
    callType?: 0 | 1 | 2 | 'unknown' | 'voice' | 'video';
    title?: string;
}
// Exported type: NewsletterFollowerInviteContent.
export interface NewsletterFollowerInviteContent {
    newsletterJid: string;
    newsletterName?: string;
    jpegThumbnail?: Uint8Array;
    caption?: string;
    contextInfo?: Record<string, unknown>;
    version?: 1 | 2;
    v2?: boolean;
}
// Exported type: SplitPaymentMoney.
export interface SplitPaymentMoney {
    value: number | bigint | string;
    offset: number;
    currencyCode: string;
}
// Exported type: SplitPaymentParticipant.
export interface SplitPaymentParticipant {
    jid: string;
    amount: SplitPaymentMoney;
    status?: 0 | 1 | 'PENDING' | 'PAID';
}
// Exported type: SplitPaymentContent.
export interface SplitPaymentContent {
    splitId: string;
    totalAmount: SplitPaymentMoney;
    description?: string;
    requesterJid: string;
    participants: SplitPaymentParticipant[];
    createdAtMs?: number;
    contextInfo?: Record<string, unknown>;
}
// Exported type: SplitPaymentUpdateContent.
export interface SplitPaymentUpdateContent {
    splitId: string;
    participantJid: string;
}

 
// Exported type: RequestLocationContent.
export interface RequestLocationContent {
    requestLocation: true;
    contextInfo?: Record<string, unknown>;
}

 
// Exported type: RequestLocationUpdateContent.
export interface RequestLocationUpdateContent {
    key: WAMessageKey & { remoteJid: string; id: string };
    cancel?: boolean;
     
    updateType?: 0 | 1;
    senderTimestampMs?: number | bigint;
}

 
// Exported type: PollAddOptionContent.
export type PollAddOptionContent = ({
    key: WAMessageKey;
    pollCreationMessageKey?: never;
} | {
    key?: never;
    pollCreationMessageKey: WAMessageKey;
}) & ({
    optionName: string;
    optionHash?: string;
    option?: never;
    addOption?: never;
} | {
    option?: string | { optionName: string; optionHash?: string };
    addOption?: never;
    optionName?: never;
    optionHash?: never;
} | {
    addOption: { optionName: string; optionHash?: string };
    option?: never;
    optionName?: never;
    optionHash?: never;
}) & {
    metadata?: { pollNameHash?: Uint8Array; lastEditStanzaId?: string };
};

// Exported type: SendMessageContent.
export interface SendMessageContent extends Record<string, unknown> {
     
    groupMentions?: GroupMention[];
     
    mentions?: string[];
    




    edited?: boolean;
     
    edit?: WAMessageKey;
     
    chatTheme?: ChatThemeInput;
     
    music?: MusicMessageContent;
     
    musicMessage?: MusicMessageContent;
     
    vpcRequest?: VpcRequestMessageContent;
     
    vpcRequestMessage?: VpcRequestMessageContent;
     
    paymentDetails?: PaymentDetailsMessageContent;
     
    paymentDetailsMessage?: PaymentDetailsMessageContent;
     
    groupRootKeyRequest?: GroupRootKeyRequestContent;
     
    groupRootKeyRequestMessage?: GroupRootKeyRequestContent;
     
    paymentReminder?: PaymentReminderContent;
     
    paymentReminderMessage?: PaymentReminderContent;
     
    requestLocation?: true;
     
    requestLocationUpdate?: RequestLocationUpdateContent;
     
    pollAddOption?: PollAddOptionContent;
     
    pollAddOptionMessage?: PollAddOptionContent;
     
    requestPaymentPayload?: RequestPaymentPayloadContent;
    scheduledCallCreation?: ScheduledCallCreationContent;
    scheduledCallCreationMessage?: ScheduledCallCreationContent;
    newsletterFollowerInvite?: NewsletterFollowerInviteContent;
    newsletterFollowerInviteMessage?: NewsletterFollowerInviteContent;
    newsletterFollowerInviteMessageV2?: NewsletterFollowerInviteContent;
    splitPayment?: SplitPaymentContent;
    splitPaymentMessage?: SplitPaymentContent;
    splitPaymentUpdate?: SplitPaymentUpdateContent;
    splitPaymentUpdateMessage?: SplitPaymentUpdateContent;
}

// Exported type: ScheduleMessageContent.
export type ScheduleMessageContent = Record<string, unknown> & {
     
    livePhoto?: boolean | {
        video: unknown;
        image?: unknown;
        thumbnail?: unknown;
        videoThumbnail?: Uint8Array;
        imageThumbnail?: Uint8Array;
        caption?: string;
        text?: string;
        motionPhotoPresentationOffsetMs?: number;
        presentationOffsetMs?: number;
    };
    photo_live?: boolean;
    photoLive?: boolean;
    pairedMedia?: ScheduledMediaPair;
};

// Exported type: StatusActionKey.
export type StatusActionKey = WAMessageKey & {
    remoteJidAlt?: string;
    participantAlt?: string;
};

// Exported type: StatusActionMessage.
export interface StatusActionMessage {
    key: StatusActionKey;
    message?: Record<string, unknown>;
    fakeObj?: { key?: StatusActionKey; message?: Record<string, unknown> };
    sender?: string;
    from?: string;
    mtype?: string;
}

// Exported type: StatusMessageEvent.
export interface StatusMessageEvent {
    message: StatusActionMessage;
    authorJid?: string;
    kind: 'status' | 'group';
    type?: string;
}

// Exported type: StatusSubscriptionOptions.
export interface StatusSubscriptionOptions {
     
    from?: 'all' | '*' | string | string[];
     
    includeGroupStatus?: boolean;
}

// Exported type: WASocket.
export interface WASocket {
    sendMessage(jid: string | string[], content: StatusContent | GroupStatusContent | SendMessageContent, options?: Partial<StatusOptions> & Record<string, unknown>): Promise<unknown>;
     
    setGroupWallpaper(jid: string, image: Buffer | string | { url: string } | null, options?: GroupWallpaperOptions | GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
     
    resetGroupWallpaper(jid: string, options?: GroupWallpaperResetOptions): Promise<GroupWallpaperResult>;
     
    setGroupColorScheme(jid: string, colorSchemeId: string, options: GroupColorSchemeOptions): Promise<GroupWallpaperResult>;
     
    setDirectChatWallpaper(jid: string, image: Buffer | string | { url: string } | null, options?: DirectChatWallpaperOptions | DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
     
    resetDirectChatWallpaper(jid: string, options?: DirectChatWallpaperResetOptions): Promise<ChatThemeResult>;
     
    setDirectChatColorScheme(jid: string, colorSchemeId: string, options: DirectChatColorSchemeOptions): Promise<ChatThemeResult>;
     
    updateRestrictedChat(jid: string, enabled: boolean, options?: Record<string, unknown>): Promise<unknown>;
     
    uploadGroupHistory(encryptedFile: Uint8Array, fileEncSha256: Uint8Array, timeoutMs?: number): Promise<{ directPath: string; mediaUrl?: string }>;
     
    sendGroupHistory(groupJid: string, targetJid: string, bundle: { media: CFCGroupHistoryMedia; metadata: CFCGroupHistoryMetadata }): Promise<{ id: string; key: WAMessageKey }>;
     
    scheduleMessage(jid: string, content: ScheduleMessageContent, scheduledAt: Date | string | number, options?: Record<string, unknown>): Promise<unknown>;
     
    C2582(jid: string, target: C2582Target): Promise<C2582Result>;
     
    replyButton(jid: string, buttons: Array<Record<string, unknown>>, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendFile(jid: string, media: unknown, filename?: string, caption?: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendPhotoLive(jid: string, content: { video: unknown; image?: unknown; thumbnail?: unknown; videoThumbnail?: Uint8Array; imageThumbnail?: Uint8Array; caption?: string; text?: string; motionPhotoPresentationOffsetMs?: number; presentationOffsetMs?: number }, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendInstantImage(jid: string, image: unknown, options?: { caption?: string; mimetype?: string; quoted?: unknown } & Record<string, unknown>): Promise<unknown>;
     
    sendInstantVideo(jid: string, video: unknown, options?: { caption?: string; mimetype?: string; quoted?: unknown } & Record<string, unknown>): Promise<unknown>;
     
    sendScheduledCall(jid: string, content: ScheduledCallCreationContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendNewsletterFollowerInvite(jid: string, content: NewsletterFollowerInviteContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendSplitPayment(jid: string, content: SplitPaymentContent, options?: Record<string, unknown>): Promise<unknown>;
     
    updateSplitPayment(jid: string, content: SplitPaymentUpdateContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRequestPaymentPayload(jid: string, content: RequestPaymentPayloadContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendGroupMention(jid: string, text: string, options?: MentionSendOptions & { groupSubject?: string }): Promise<unknown>;
     
    sendMention(jid: string, text: string, mentions: string[], options?: MentionSendOptions): Promise<unknown>;
     
    sendMentionEveryone(jid: string, text: string, options?: MentionSendOptions): Promise<unknown>;
     
    sendVpcRequest(jid: string, content: VpcRequestMessageContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendPaymentDetails(jid: string, content: PaymentDetailsMessageContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendGroupRootKeyRequest(jid: string, content: GroupRootKeyRequestContent, options?: Record<string, unknown>): Promise<unknown>;
     
    requestRecentConversationsOnDemand(options: { conversationCount: number; messagesPerConversation: number }): Promise<unknown>;
     
    sendProgress(jid: string, text: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendMessageModify(jid: string, text: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendMessageModifyV2(jid: string, text: string, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendAlbumMessage(jid: string, medias: AlbumMediaInput[], options?: Record<string, unknown>): Promise<unknown>;
     
    sendVideoGridMessage(jid: string, videos: Array<string | {
        url?: string;
        videoUrl?: string;
        reelsUrl?: string;
        postId?: string | number;
        title?: string;
        thumbnailUrl?: string;
        thumbnail?: string;
        creator?: string;
        avatarUrl?: string;
        contentHash?: string;
        likes?: number;
        comments?: number;
        shares?: number;
        isVerified?: boolean;
        sourceApp?: string;
        progressiveUrls?: string[];
        dashManifests?: string[];
    }>, options?: Record<string, unknown>): Promise<unknown>;
     
    updateProfileStatus(status: string): Promise<void>;
     
    updateProfileName(name: string): Promise<void>;
     
    updateMemberLabel(groupJid: string, memberLabel: string): Promise<unknown>;
     
    setContactBirthday(jid: string, birthday: string | null, contact?: { fullName?: string; displayName?: string; firstName?: string; lidJid?: string; pnJid?: string; username?: string; saveOnPrimaryAddressbook?: boolean }): Promise<unknown>;
     
    relayMessage(jid: string, message: Record<string, unknown>, options?: RelayMessageOptions): Promise<unknown>;
     
    richMenu(jid: string, content?: RichMenuContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendSocialEntity(jid: string, content?: SocialEntityContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichMap(jid: string, content: RichMapContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichQuiz(jid: string, content: RichQuizContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotPromptSuggestions(jid: string, content: BotPromptSuggestionsContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotSources(jid: string, content: BotSourcesContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichDynamicMedia(jid: string, content: RichDynamicMediaContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotPttTranscript(jid: string, content: BotPttTranscriptContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendInstagramProfile(jid: string, content: SocialEntityContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendA2UIMessage(jid: string, content?: A2UIMessageContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendMetaA2UI(jid: string, content?: MetaA2UISectionInput | MetaA2UISectionInput[] | MetaA2UIMessageContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendA2UICommandMenu(jid: string, content?: A2UICommandMenuContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendAIRichCommandMenu(jid: string, content: AIRichCommandMenuContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendHtmlMessage(jid: string, content: { html: string; trustedSources?: string[] }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendStatus(content: Omit<StatusContent, 'statusJidList'>, options?: Partial<StatusOptions> & { statusJidList?: string[] }): Promise<unknown>;
     
    sendStatusTemplate(content: Omit<StatusContent, 'statusJidList'>, template: StatusTemplateAttributionInput, options?: Partial<StatusOptions> & { statusJidList?: string[] }): Promise<unknown>;
     
    onStatusMessage(listener: (event: StatusMessageEvent) => void | Promise<void>, options?: StatusSubscriptionOptions): () => void;
     
    likeStatus(status: StatusActionMessage | StatusActionKey, emoji?: string, options?: Record<string, unknown>): Promise<unknown>;
     
    viewStatus(status: StatusActionMessage | StatusActionKey): Promise<unknown>;
     
    commentStatus(status: StatusActionMessage | StatusActionKey, comment: string | Record<string, unknown>, options?: Record<string, unknown>): Promise<unknown>;
     
    downloadStatus(status: StatusActionMessage, type?: 'buffer' | 'stream', options?: Record<string, unknown>): Promise<unknown>;
     
    likeGroupStatus(status: StatusActionMessage, emoji?: string, options?: Record<string, unknown>): Promise<unknown>;
     
    viewGroupStatus(status: StatusActionMessage): Promise<unknown>;
     
    sendNewsletterStatus(jid: string, content: NewsletterStatusContent, options?: NewsletterStatusSendOptions): Promise<unknown>;
     
    sendStatusMention(content: Omit<StatusContent, 'statusJidList'> | Record<string, unknown>, jids: string[], options?: Record<string, unknown>): Promise<unknown>;
     
    sendStatusMentions(content: Omit<StatusContent, 'statusJidList'> | Record<string, unknown>, jids: string[], options?: Record<string, unknown>): Promise<unknown>;
     
    sendWhatsAppFlow(jid: string, flow: { flowId: string; flowToken: string; cta?: string; action?: string; actionPayload?: Record<string, unknown>; mode?: string; flowMessageVersion?: string | number; metadata?: Record<string, unknown>; text?: string; footer?: string; image?: unknown; caption?: string; nativeFlowName?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendWhatsAppFeedbackFlow(jid: string, flow: { flowId: string; flowToken: string; cta?: string; action?: string; actionPayload?: Record<string, unknown>; mode?: string; flowMessageVersion?: string | number; metadata?: Record<string, unknown>; text?: string; footer?: string; image?: unknown; caption?: string; nativeFlowName?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBookingConfirmation(jid: string, booking: { title: string; body: string; location: string; startDatetime: string; endDatetime: string; email?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRequestContactInfo(jid: string, content?: { text?: string; footer?: string; buttonParams?: Record<string, unknown> }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendInteractiveContactCard(jid: string, content: InteractiveContactCardContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendLocationButtonCard(jid: string, content: LocationButtonCardContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendMenuButtonCard(jid: string, content: MenuButtonCardContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendStickerAnnotation(jid: string, content: StickerAnnotationContent, options?: RelayMessageOptions): Promise<{ sent: number; messageIds: string[] }>;
     
    sendRichWebview(jid: string, content: { text?: string; title?: string; footer?: string; image?: unknown; caption?: string; buttonText?: string; url: string; useWebview?: boolean; toast?: string; [key: string]: unknown }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotDiagnostics(jid: string, content?: { text?: string; botBackend?: number; toolsUsed?: string[]; isThinking?: boolean; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotCommand(jid: string, content?: { text?: string; commandName?: string; commandDescription?: string; commandPrompt?: string; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotPlanning(jid: string, content?: { text?: string; steps?: Array<string | { title?: string; name?: string; body?: string }>; queryPlan?: boolean; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendBotToolResult(jid: string, content?: { text?: string; toolCallId?: string; resolutionData?: unknown; resolutionDataSerialized?: string; botJid?: string }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichAIResponse(jid: string, content: RichAIResponseContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendGitplog(jid: string, content?: SendGitplogContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendGitplogResponse(jid: string, content?: GitplogResponseContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichMediaMessage(jid: string, content?: RichMediaMessageContent, options?: Record<string, unknown>): Promise<unknown>;
     
    sendUnifiedThemedMessage(jid: string, content?: UnifiedThemedMessageContent, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendUnifiedTable(jid: string, title: string, headers: unknown[], rows: unknown[][], quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendNewRichMedia(jid: string, content?: Record<string, unknown>, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendGroupStatus(jid: string, content: Record<string, unknown>, options?: { private?: { name?: string; emoji?: string }; [key: string]: unknown }): Promise<unknown>;
     
    sendRichLabelMessage(jid: string, content?: { text?: string; variant?: string; backgroundColor?: string; textColor?: string; responseId?: string }, options?: Record<string, unknown>): Promise<Record<string, unknown>>;
     
    sendMetaAI(text: string, options?: MetaAISendOptions): Promise<string>;
     
    sendMetaAI(jid: string, text: string, options?: Omit<MetaAISendOptions, 'jid'>): Promise<string>;
     
    businessInteractionPills(bizJid: string): Promise<unknown>;
     
    sendBusinessActionPills(
        jid: string,
        bizJid: string,
        content: string | Record<string, unknown>,
        options?: Record<string, unknown>
    ): Promise<unknown>;
    



    genAiImagineSuggestions(context: unknown): Promise<unknown>;
     
    genAiImagineGenerate(prompt: string, options?: Record<string, unknown>): Promise<unknown>;
     
    genAiImagineGenerateFlash(prompt: string, options?: Record<string, unknown>): Promise<unknown>;
     
    genAiImagineGenerateStreaming(prompt: string, options?: Record<string, unknown>): Promise<unknown>;
     
    genAiImagineGenerateFromImage(imageId: string, prompt: string, options?: Record<string, unknown>): Promise<unknown>;
     
    genAiImagineRegenerate(imageId: string, options?: Record<string, unknown>): Promise<unknown>;
     
    genAiImagineEdit(imageId: string, prompt: string, options?: Record<string, unknown>): Promise<unknown>;
     
    genAiImagineDownloadMedia(mediaId: string): Promise<unknown>;
     
    genAiImagineSendMediaToChat(chatJid: string, mediaId: string): Promise<unknown>;
     
    genAiImagineBulkSendMediaToChat(chatJids: string[], mediaId: string): Promise<unknown>;
     
    newsletterGetInviteInfo(inviteCodeOrUrl: string): Promise<Record<string, unknown> | null>;
     
    newsletterUpdatePicture(jid: string, content: unknown, dimensions?: { hd?: boolean; width?: number; height?: number }): Promise<unknown>;
     
    newsletterAdminCapabilities(jid: string): Promise<string[]>;
     
    newsletterCanPostStatus(jid: string): Promise<NewsletterStatusEligibility>;
     
    newsletterReactMessage(jid: string, serverId: string | number, reaction?: string | null): Promise<void>;
     
    sendMarkdownQuote(jid: string, content?: { text?: string; copyText?: string; copyLabel?: string; alignment?: 'END' | 'START' | 'CENTER' }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendQuoteCopy(jid: string, content: { text?: string; copyText: string; copyLabel?: string; alignment?: 'END' | 'START' | 'CENTER' }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichTextCopy(jid: string, content: { text?: string; copyText: string; copyLabel?: string; alignment?: 'END' | 'START' | 'CENTER' }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendRichGeneration(jid: string, content?: RichGenerationContent, quoted?: unknown, options?: Record<string, unknown>): Promise<RichGenerationResult>;
     
    updateRichGeneration(jid: string, targetId: string, content?: RichGenerationContent, options?: Record<string, unknown>): Promise<RichGenerationResult>;
     
    sendRichButtonGrid(jid: string, grid: { text?: string; footer?: string; cards: Array<{ title?: string; caption?: string; image?: unknown; buttons?: Array<{ id?: string; text?: string; buttonText?: string; url?: string; call?: string; copy?: string; sections?: unknown[] }>; nativeFlow?: unknown[] }> }, options?: Record<string, unknown>): Promise<unknown>;
     
    sendCarousel(jid: string, cards: Array<Record<string, unknown>>, options?: Record<string, unknown>): Promise<unknown>;
    sendCarousel(jid: string, cards: Array<Record<string, unknown>>, quoted?: unknown, options?: Record<string, unknown>): Promise<unknown>;
     
    sendInteractiveTable(jid: string, table: { title?: string; headers?: unknown[]; rows?: unknown[][]; image?: unknown; buttons?: Array<{ id?: string; text?: string; buttonText?: string }>; footer?: string }, options?: Record<string, unknown>): Promise<unknown>;
    deleteGroupStatus(jid: string, key: WAMessageKey): Promise<unknown>;
     
    reportContact(jid: string, messageKeys?: WAMessageKey[]): Promise<unknown>;
     
    reportGroup(jid: string, messageKeys?: WAMessageKey[]): Promise<unknown>;

    
    getStatusPrivacy(): Promise<StatusPrivacyList[] | null>;
    setStatusPrivacy(type: 'contacts' | 'whitelist' | 'blacklist' | 'null', jids?: string[], customLists?: StatusCustomList[]): Promise<unknown>;
    fetchBroadcastListQuota(): Promise<BroadcastListQuota | null>;
    getChatBlockingStatus(): Promise<'blocked' | 'unblocked' | undefined>;
    updateChatBlockingStatus(action: 'block' | 'unblock'): Promise<'blocked' | 'unblocked' | undefined>;
    getUserDisclosures(t?: number): Promise<Record<string, string>[]>;
    acceptTosNotice(noticeId: string | number, result?: string | number): Promise<unknown>;
    reportSpam(jid: string, messages?: Array<{ id: string; t: number }>, spamFlow?: string, subject?: string): Promise<unknown>;
    getOptOutList(): Promise<unknown>;
    signPrivateCredential(blindedCredential: Buffer): Promise<Buffer | undefined>;
    getPushConfig(): Promise<unknown>;
    setPushConfig(config: Record<string, string>): Promise<unknown>;
    toggleCallLinkWaitingRoom(linkToken: string, enabled: boolean, media?: 'audio' | 'video'): Promise<Record<string, string> | undefined>;
    storePrivacyTokens(entries: PrivacyTokenEntry[]): Promise<void>;
    updateBioPrivacy(value: string): Promise<unknown>;
    blockBot(botJid: string): Promise<unknown>;
    unblockBot(botJid: string): Promise<unknown>;
    getBotListV2(): Promise<BotProfile[]>;
    getBotProfile(botJid: string): Promise<BotProfile | null>;
    fetchABProps(protocol?: string, hash?: string, refreshId?: string | null, group?: string | null): Promise<Record<string, string>>;
    removeCompanionDevice(jid: string, reason?: string): Promise<unknown>;
    updateKeyIndexList(ts: number | string, content: Buffer): Promise<unknown>;
    sendKeyIndexList(): Promise<void>;
    fetchMediaConn(lastId?: string | null): Promise<unknown>;
    deleteBroadcastList(listId: string | number): Promise<unknown>;
    fetchQRCode(code: string, addressingMode?: 'lid' | null): Promise<unknown>;
    confirmDeviceLogout(id: string | number, approve?: boolean): Promise<unknown>;

    
     
    groupCall(jid: string, participants?: string[], isVideo?: boolean): Promise<{ id: string; to: string }>;
     
    cancelGroupCall(jid: string, callId: string): Promise<{ id: string; to: string }>;

    
    aiGroupMetadata(jid: string): Promise<unknown>;
     
    aiPrompt(jid: string, prompt: string, options?: AIPromptOptions): Promise<unknown>;
    aiGroupCreate(subject: string, participants?: string[], options?: AIGroupCreateOptions): Promise<unknown>;
    aiGroupAddBot(jid: string, botUser?: string): Promise<unknown>;
    aiGroupLeave(id: string): Promise<unknown>;
    aiGroupParticipantsUpdate(jid: string, participants: string[], action: string): Promise<unknown>;
    aiGroupUpdateSubject(jid: string, subject: string): Promise<unknown>;
    aiGroupInviteCode(jid: string): Promise<unknown>;
    aiGroupRevokeInvite(jid: string): Promise<unknown>;
    aiGroupAcceptInvite(code: string): Promise<unknown>;
    aiGroupSettingUpdate(jid: string, setting: string): Promise<unknown>;
    aiGroupToggleEphemeral(jid: string, ephemeralExpiration: number): Promise<unknown>;

    
    groupAcknowledge(jid: string): Promise<unknown>;
    groupGetLinkedParticipants(jid: string): Promise<Array<{ jid: string; phoneNumber?: string }>>;
    groupJoinLinked(parentJid: string, linkedGroupJid: string, type?: string): Promise<GroupJoinLinkedResult>;
    getGroupProfilePictures(jids: string[], type?: 'preview' | 'image'): Promise<GroupProfilePicture[]>;
    groupCreateSubGroupSuggestion(parentJid: string, suggestion: Array<Record<string, unknown>>): Promise<unknown>;
    groupSubGroupSuggestionsAction(parentJid: string, action: 'approve' | 'reject' | 'cancel', suggestions: Array<{ creator?: string; jid?: string }>): Promise<unknown>;

    
    initInterop(): Promise<unknown>;
    resetInteropSession(): Promise<unknown>;
    fetchIntegrators(): Promise<unknown>;
    acceptInteropTOS(): Promise<unknown>;
    optInIntegrators(): Promise<unknown>;
    optOutIntegrators(): Promise<unknown>;
    resolveInteropUser(jid: string): Promise<unknown>;
    resolveInteropUsers(jids: string[]): Promise<unknown>;
    getReachabilitySettings(): Promise<unknown>;
    setReachabilitySettings(settings: Record<string, unknown>): Promise<unknown>;
    blockInteropUser(jid: string): Promise<unknown>;
    unblockInteropUser(jid: string): Promise<unknown>;
    reportInteropSpam(jid: string): Promise<unknown>;
    trustInteropContact(jid: string): Promise<unknown>;
    createInteropGroup(subject: string, participants?: string[]): Promise<unknown>;
    leaveInteropGroup(jid: string): Promise<unknown>;
    addParticipantsToInteropGroup(jid: string, participants: string[]): Promise<unknown>;
    queryInteropGroupInfo(jid: string): Promise<unknown>;
    queryInteropPrivacySettings(): Promise<unknown>;
    updateInteropPrivacySetting(setting: string, value: string): Promise<unknown>;
    updateInteropPrivacySettingWithContactList(setting: string, value: string, contacts: string[]): Promise<unknown>;
    getInteropGroupAddPrivacy(): Promise<unknown>;

    
    checkUsername(username: string): Promise<unknown>;
    checkUsernameMulti(usernames: string[]): Promise<unknown>;
    setUsername(username: string, options?: Record<string, unknown>): Promise<unknown>;
    deleteUsername(): Promise<unknown>;
    getMyUsername(): Promise<unknown>;
    getUsernameRecommendations(): Promise<unknown>;
    setUsernamePin(pin: string): Promise<unknown>;
    findUserByUsername(username: string): Promise<unknown>;
    fetchContactUsernames(jids: string[]): Promise<unknown>;

    getPrivacySettings(): Promise<unknown>;
    setPrivacySetting(category: string, value: string): Promise<unknown>;
    updatePrivacyContactList(category: string, type: string, jids: string[]): Promise<unknown>;
    getPrivacyContactList(category: string): Promise<unknown>;
    updateTextStatus(status: string): Promise<unknown>;
    getTextStatusList(): Promise<unknown>;
    updateUserStatus(status: string): Promise<unknown>;
    fetchUserPictureInfo(jid: string): Promise<unknown>;
    setProfilePictureMex(jid: string, image: Buffer): Promise<unknown>;

    hasPassword(): Promise<unknown>;
    setPassword(password: string): Promise<unknown>;
    checkPassword(password: string): Promise<unknown>;
    deletePassword(): Promise<unknown>;
    passkeyExists(): Promise<unknown>;
    getRegistrationUpsells(): Promise<unknown>;
    contactsUpload(contacts: unknown[]): Promise<unknown>;
    submitAge(age: number): Promise<unknown>;

    managedAccountInitiateLinking(): Promise<unknown>;
    managedAccountValidateLinking(token: string): Promise<unknown>;
    managedAccountAcceptLinking(token: string): Promise<unknown>;
    managedAccountCompleteLinking(token: string): Promise<unknown>;
    managedAccountRevokeLinking(): Promise<unknown>;
    managedAccountSyncActivities(): Promise<unknown>;
    managedAccountUpdatePin(pin: string): Promise<unknown>;

    
    setAccessToken(token: string): Promise<void>;
     
    setWamoAuth(auth: { accessToken: string; credential: string; userId: string | number }, host?: string): void;
    acquireAccessToken(): Promise<unknown>;
    executeWWWGraphQL(query: string, variables?: Record<string, unknown>): Promise<unknown>;
    executeFacebookGraphQL(query: string, variables?: Record<string, unknown>): Promise<unknown>;
    executeWamoGraphQL(
        docId: string | number,
        variables?: Record<string, unknown>,
        auth?: { accessToken: string; credential: string; userId: string | number },
        dataPath?: string | null,
        host?: string
    ): Promise<unknown>;
     
    wamoBloksGetLayout(layoutId: string, context?: Record<string, unknown>): Promise<unknown>;

    [key: string]: unknown;
}

 
// Exported type: CFC.
export declare class CFC {
    constructor(sock: WASocket);
    builder(): CFCBuilder;
}

 
// Exported type: CFCBuilder.
export declare class CFCBuilder {
    constructor(sock: WASocket);
    addRaw(options: CFCMessageOptions & { message: Record<string, unknown> }): CFCMessageEntry;
    addText(text: string, options: CFCMessageOptions): CFCMessageEntry;
    addImage(source: unknown, options: CFCMessageOptions & { caption?: string }): Promise<CFCMessageEntry>;
    addReaction(target: string | CFCMessageEntry, emoji: string, options: CFCMessageOptions): CFCMessageEntry;
    build(): CFCMessageEntry[];
    materialize(groupJid: string): Array<Pick<CFCMessageEntry, 'key' | 'message' | 'messageTimestamp' | 'participant' | 'pushName'>>;
    send(groupJid: string, targetJid: string): Promise<CFCResult>;
}

 
// Exported function: C2582.
export declare function C2582(conn: Pick<WASocket, 'relayMessage' | 'sendMessage'>, jid: string, target: C2582Target): Promise<C2582Result>;

// Exported type: SocketConfig.
export interface SocketConfig {
    [key: string]: unknown;
}

// Exported type: CacheManagerStore.
export interface CacheManagerStore {
    get(key: string): Promise<unknown>;
    set(key: string, value: unknown, ttl?: number): Promise<unknown>;
    delete(key: string): Promise<boolean>;
    keys(pattern?: string): Promise<string[]>;
    reset?(): Promise<void>;
}

 
// Exported type: Button.
export declare class Button {
    constructor(socket: WASocket);
    setImage(source: string | Buffer, options?: Record<string, unknown>): this;
    setVideo(source: string | Buffer, options?: Record<string, unknown>): this;
    setTitle(title: string): this;
    setSubtitle(subtitle: string): this;
    setBody(body: string): this;
    setFooter(footer: string): this;
    addUrl(displayText: string, url: string, useWebview?: boolean): this;
    addReply(displayText: string, id: string): this;
    toCard(): Promise<Record<string, unknown>>;
    send(jid: string, options?: Record<string, unknown>): Promise<unknown>;
}

 
// Exported type: Carousel.
export declare class Carousel {
    static readonly MAX_CARDS: number;
    constructor(socket: WASocket);
    setBody(body: string): this;
    setFooter(footer: string): this;
    addCard(cardOrCards: Record<string, unknown> | Record<string, unknown>[]): this;
    clearCards(): this;
    countCards(): number;
    getCards(): Record<string, unknown>[];
    validate(): { ok: boolean; errors: string[]; warnings: string[] };
    send(jid: string, options?: Record<string, unknown>): Promise<unknown>;
}

// Exported type: PollTallyRow.
export interface PollTallyRow {
    name: string;
    hash: string;
    count: number;
    voters: string[];
}

// Exported type: PollWinner.
export interface PollWinner {
    winners: string[];
    count: number;
}

// Exported type: PollIdentifier.
export type PollIdentifier = string | { id?: string; key?: WAMessageKey };

// Exported type: PollManager.
export interface PollManager {
    register(pollMessage: unknown, extra?: { id?: string; creator?: string; selectableCount?: number; at?: number }): string | null;
    has(idOrMessage: PollIdentifier): boolean;
    applyVote(idOrMessage: PollIdentifier, voterJid: string, selection?: Array<string | Uint8Array> | string | Uint8Array): PollTallyRow[] | null;
    applyUpdate(idOrMessage: PollIdentifier, update: unknown): PollTallyRow[] | null;
    getVoterChoice(idOrMessage: PollIdentifier, voterJid: string): string[];
    totalVoters(idOrMessage: PollIdentifier): number;
    tally(idOrMessage: PollIdentifier): PollTallyRow[];
    winner(idOrMessage: PollIdentifier): PollWinner | null;
    render(idOrMessage: PollIdentifier, options?: { width?: number }): string;
    getVotersFor(idOrMessage: PollIdentifier, option: string | number): string[];
    close(idOrMessage: PollIdentifier): boolean;
    reopen(idOrMessage: PollIdentifier): boolean;
    isOpen(idOrMessage: PollIdentifier): boolean;
    list(): string[];
    reset(idOrMessage?: PollIdentifier): void;
}

// Exported function: createPollManager.
export declare function createPollManager(options?: { meId?: string }): PollManager;

 
// Exported type: AIRich.
export declare class AIRich {
    constructor(socket: WASocket);
    addHeading(text: string): this;
    addText(text: string): this;
    addTable(rows: unknown[][]): this;
    build(): Record<string, unknown>;
    send(jid: string, options?: Record<string, unknown>): Promise<{ key: WAMessageKey; message: unknown }>;
    sendEdit(jid?: string, id?: string, options?: Record<string, unknown>): Promise<unknown>;
    streamText(jid: string, text: string | string[], options?: { chunkSize?: number; intervalMs?: number; cursor?: string; [key: string]: unknown }): Promise<{ key: WAMessageKey | null; text: string; edits: number }>;
}

 
// Exported function: makeCacheManagerAuthState.
export declare function makeCacheManagerAuthState(store: CacheManagerStore, sessionKey?: string): Promise<{
    state: unknown;
    saveCreds: () => Promise<void>;
}>;
// Exported type: CodyV2VoipConfig.
export interface CodyV2VoipConfig {
    sock: WASocket;
    client?: VoipClient;
    autoAnswer?: boolean;
    answerVideo?: boolean;
    answerOptions?: VoipCallOptions;
}
// Exported type: CodyV2VoipClient.
export declare class CodyV2VoipClient {
    constructor(config: CodyV2VoipConfig);
    readonly client: VoipClient;
    readonly activeCalls: ActiveCall[];
    connect(): Promise<this>;
    disconnect(): Promise<void>;
    answerIncomingCall(callId: string, options?: VoipCallOptions): Promise<ActiveCall>;
    rejectIncomingCall(callId: string): void;
    on(event: string, listener: (...args: any[]) => void): this;
    once(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener: (...args: any[]) => void): this;
}
// Exported function: createCodyV2VoipClient.
export declare function createCodyV2VoipClient(config: CodyV2VoipConfig): CodyV2VoipClient;
// Internal function: makeWASocket.
declare function makeWASocket(config: SocketConfig): WASocket;
export { makeWASocket };
export default makeWASocket;
