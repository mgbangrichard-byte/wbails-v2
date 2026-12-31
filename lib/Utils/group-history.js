/**
 * File: lib/Utils/group-history.js
 * Purpose: Utility module for group history inside Gitplog.
 */












// Module imports.
import { inflateSync } from 'zlib';
import { proto } from '../../WAProto/index.js';








// Exported value: decodeGroupHistory.
export const decodeGroupHistory = (buffer, options = {}) => {
    const { inflate = true, withMessageBytes = false } = options;
    if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) {
        throw new TypeError('decodeGroupHistory: buffer must be Buffer or Uint8Array');
    }
    let data = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    if (inflate) {
        try {
            data = inflateSync(data);
        }
        catch {
            
        }
    }
    if (withMessageBytes) {
        const decoded = proto.GroupHistoryWithMessageBytes.decode(data);
        const expand = list =>
            (list || []).map(entry =>
                entry?.messageBytes ? proto.WebMessageInfo.decode(entry.messageBytes) : { key: entry?.key }
            );
        return {
            messages: expand(decoded.messages),
            commentMessages: expand(decoded.commentMessages),
            outOfWindowPinnedMessages: expand(decoded.outOfWindowPinnedMessages),
            uncountedAssociatedMessageLists: (decoded.uncountedAssociatedMessageLists || []).map(l => ({
                parentMessage: l.parentMessage,
                messages: expand(l.messages)
            }))
        };
    }
    return proto.GroupHistory.decode(data);
};





// Exported value: processGroupHistory.
export const processGroupHistory = (groupHistory) => {
    const gh = groupHistory || {};
    return {
        messages: gh.messages || [],
        commentMessages: gh.commentMessages || [],
        outOfWindowPinnedMessages: gh.outOfWindowPinnedMessages || [],
        uncountedAssociatedMessageLists: gh.uncountedAssociatedMessageLists || []
    };
};
