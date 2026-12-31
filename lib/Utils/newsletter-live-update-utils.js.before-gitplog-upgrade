/**
 * File: lib/Utils/newsletter-live-update-utils.js
 * Purpose: Utility module for newsletter live update utils inside Gitplog.
 */

// Module imports.
import { getBinaryNodeChild, getBinaryNodeChildren } from '../WABinary/index.js';






// Exported value: parseNewsletterLiveUpdate.
export const parseNewsletterLiveUpdate = node => {
    const newsletter = node?.attrs?.from;
    if (!newsletter) {
        return undefined;
    }

    const liveUpdatesNode = getBinaryNodeChild(node, 'live_updates');
    const messagesNode = getBinaryNodeChild(liveUpdatesNode, 'messages');
    const messages = getBinaryNodeChildren(messagesNode, 'message')
        .map(messageNode => {
            const serverId = Number(messageNode.attrs?.server_id);
            if (!serverId) {
                return undefined;
            }

            const reactionsNode = getBinaryNodeChild(messageNode, 'reactions');
            const votesNode = getBinaryNodeChild(messageNode, 'votes');
            const forwardsNode = getBinaryNodeChild(messageNode, 'forwards_count');
            const forwardsCount = forwardsNode?.attrs?.count;

            return {
                serverId,
                ...(forwardsCount !== undefined ? { forwardsCount: Number(forwardsCount) } : {}),
                ...(Array.isArray(reactionsNode?.content)
                    ? {
                        reactions: getBinaryNodeChildren(reactionsNode, 'reaction')
                            .filter(reaction => reaction.attrs?.code)
                            .map(reaction => ({
                                code: reaction.attrs.code,
                                count: Number(reaction.attrs.count ?? 0)
                            }))
                    }
                    : {}),
                ...(Array.isArray(votesNode?.content)
                    ? {
                        votes: getBinaryNodeChildren(votesNode, 'vote')
                            .filter(vote =>
                                (Buffer.isBuffer(vote.content) || vote.content instanceof Uint8Array) &&
                                vote.attrs?.count !== undefined
                            )
                            .map(vote => ({
                                optionHash: Buffer.from(vote.content).toString('hex'),
                                count: Number(vote.attrs.count)
                            }))
                    }
                    : {})
            };
        })
        .filter(message => message !== undefined);

    if (!messages.length) {
        return undefined;
    }

    return { newsletter, messages };
};

// Exported value: emitNewsletterLiveUpdate.
export const emitNewsletterLiveUpdate = (ev, node) => {
    const update = parseNewsletterLiveUpdate(node);
    if (!update) {
        return undefined;
    }

    ev.emit('newsletter.live-update', update);
    return update;
};
