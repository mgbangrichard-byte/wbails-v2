/**
 * File: lib/Signal/Group/keyhelper.js
 * Purpose: Gitplog module for keyhelper.
 */












// Module imports.
import * as nodeCrypto from 'crypto';
import { generateKeyPair } from 'libsignal/src/curve.js';
// Exported function: generateSenderKey.
export function generateSenderKey() {
    return nodeCrypto.randomBytes(32);
}
// Exported function: generateSenderKeyId.
export function generateSenderKeyId() {
    return nodeCrypto.randomInt(2147483647);
}
// Exported function: generateSenderSigningKey.
export function generateSenderSigningKey(key) {
    if (!key) {
        key = generateKeyPair();
    }
    return {
        public: Buffer.from(key.pubKey),
        private: Buffer.from(key.privKey)
    };
}