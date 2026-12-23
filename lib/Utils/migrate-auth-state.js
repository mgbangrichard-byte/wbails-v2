// Additive: migrate a legacy multi-file JSON auth state into a target state.
// Uses the source state's own `keys.get` interface so decoded values (including
// app-state-sync-key protos) stay byte-compatible with Baileys readers.
import { readdirSync } from 'fs';

const LEGACY_KEY_TYPES = [
    'app-state-sync-version',
    'app-state-sync-key',
    'sender-key-memory',
    'identity-key',
    'privacy-token',
    'message-secret',
    'lid-mapping',
    'device-list',
    'pre-key',
    'sender-key',
    'session',
    'tctoken'
].sort((a, b) => b.length - a.length);

export const migrateAuthState = async ({
    from,
    to,
    dir,
    batchSize = 250,
    skipExisting = true,
    verify = true,
    logger: log
} = {}) => {
    const counts = {};
    if (!from?.keys || !to?.keys || !dir) {
        return { counts, verified: false };
    }

    const entries = new Map();
    for (const file of readdirSync(dir)) {
        if (!file.endsWith('.json') || file === 'creds.json') continue;
        const base = file.slice(0, -5);
        const type = LEGACY_KEY_TYPES.find(t => base.startsWith(`${t}-`));
        if (!type) continue;
        const id = base.slice(type.length + 1);
        const decoded = await from.keys.get(type, [id]);
        if (decoded?.[id] == null) continue;
        entries.set(`${type}\0${id}`, { type, id, value: decoded[id] });
    }

    const all = [...entries.values()];
    for (let i = 0; i < all.length; i += batchSize) {
        const batch = {};
        for (const entry of all.slice(i, i + batchSize)) {
            if (skipExisting) {
                const existing = await to.keys.get(entry.type, [entry.id]);
                if (existing?.[entry.id] != null) continue;
            }
            (batch[entry.type] ||= {})[entry.id] = entry.value;
        }
        if (Object.keys(batch).length) {
            await to.keys.set(batch);
            for (const [type, bucket] of Object.entries(batch)) {
                counts[type] = (counts[type] || 0) + Object.keys(bucket).length;
            }
        }
    }

    let verified = true;
    if (verify) {
        for (const entry of all) {
            const got = await to.keys.get(entry.type, [entry.id]);
            if (got?.[entry.id] == null) {
                verified = false;
                break;
            }
        }
    }
    log?.info?.(`Scanned ${all.length} legacy key file(s)`);
    return { counts, verified };
};

export default migrateAuthState;
