/**
 * File: lib/Utils/bot-planning-replay.js
 * Purpose: Utility module for bot planning replay inside Gitplog.
 */






























// Module imports.
import { proto } from '../../WAProto/index.js';
import {
    buildCompositingPlaceholder,
    buildProgressIndicator,
    buildPlainPlaceholder,
    PlanningStepStatus
} from './meta-compositing.js';
import { BOT_RENDERING_CONFIG_METADATA } from '../Defaults/index.js';
import { delay } from './generics.js';


// Internal value: buildReplayFrame.
const buildReplayFrame = (description, steps, placeholderText = '') => {
    return buildCompositingPlaceholder({ description, steps, placeholderText });
};


// Internal value: editPlanningBubble.
const editPlanningBubble = async (sock, jid, key, description, steps, placeholderText) => {
    const updated = buildReplayFrame(description, steps, placeholderText);
    await sock.sendMessage(jid, { raw: true, edit: key, ...updated });
};


// Internal value: editPlainBubble.
const editPlainBubble = async (sock, jid, key, description, steps, placeholderText) => {
    const updated = buildPlainPlaceholder(description, steps, placeholderText);
    await sock.sendMessage(jid, { edit: key, ...updated });
};




// Exported value: replayPlanning.
export const replayPlanning = async (sock, jid, steps, finalContent, {
    description = 'Thinking…',
    placeholderText = '',
    stepDelayMs = 900,
    finalPauseMs = 600,
    abortOnDisconnect = true,
    sendOptions = {},
    useNativeMeta = false
} = {}) => {
    if (!steps?.length) {
        throw new Error('replayPlanning: steps array must have at least one entry');
    }

    let aborted = false;
    const onClose = () => { aborted = true; };
    if (abortOnDisconnect) {
        sock.ev?.once?.('connection.update', ({ connection }) => {
            if (connection === 'close') onClose();
        });
    }

    
    await sock.sendPresenceUpdate('composing', jid);

    
    const initialSteps = steps.map(step => ({
        ...step,
        status: PlanningStepStatus.IN_PROGRESS
    }));

    
    const isNative = useNativeMeta && false; 

    
    let placeholder;
    if (isNative) {
        placeholder = await sock.sendMessage(jid, {
            raw: true,
            ...buildReplayFrame(description, initialSteps, placeholderText)
        });
    } else {
        placeholder = await sock.sendMessage(jid,
            buildPlainPlaceholder(description, initialSteps, placeholderText)
        );
    }

    const key = placeholder?.key;

    
    try {
        const currentSteps = [...initialSteps];

        for (let i = 0; i < currentSteps.length; i++) {
            if (aborted) break;
            await delay(stepDelayMs);
            if (aborted) break;

            currentSteps[i] = { ...currentSteps[i], status: PlanningStepStatus.DONE };

            if (key) {
                if (isNative) {
                    await editPlanningBubble(sock, jid, key, description, currentSteps, placeholderText);
                } else {
                    await editPlainBubble(sock, jid, key, description, currentSteps, placeholderText);
                }
            }
        }

        if (!aborted && finalPauseMs > 0) {
            await delay(finalPauseMs);
        }

    } catch (err) {
        
    }

    await sock.sendPresenceUpdate('paused', jid);

    
    if (sendOptions._skipFinalSend || !key || aborted) return placeholder;

    const { _skipFinalSend: _ignored, ...finalSendOptions } = sendOptions;
    return sock.sendMessage(jid, { ...finalContent, edit: key }, finalSendOptions);
};




// Exported value: replayPlanningOnly.
export const replayPlanningOnly = async (sock, jid, steps, options = {}) => {
    return replayPlanning(sock, jid, steps, null, {
        ...options,
        sendOptions: { ...options.sendOptions, _skipFinalSend: true }
    });
};




// Exported value: buildReasoningSteps.
export const buildReasoningSteps = (titles) =>
    titles.map(title => ({ title, isReasoning: true }));




// Exported value: buildSearchSteps.
export const buildSearchSteps = (titles) =>
    titles.map(title => ({ title, isEnhancedSearch: true }));




// Exported value: mixedSteps.
export const mixedSteps = (defs) =>
    defs.map(({ title, body, type }) => ({
        title,
        ...(body ? { body } : {}),
        ...(type === 'reasoning' ? { isReasoning: true } : {}),
        ...(type === 'search' ? { isEnhancedSearch: true } : {})
    }));
