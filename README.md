# QBAILEYS

WhatsApp multi-device library — Baileys fork base with HEX/wbails/whiskey ports.

A complete socket-method provider for WhatsApp bot development. Every method imaginable, exposed through a single, consistent socket interface. Your bot just uses it as a stool to display what it can do.

## Features

- **27+ compat/bot-facing socket methods** — wired via `makeCompatMethodsSocket(sock)`
- **Full WASocket coverage** — all 175+ declared methods present at runtime
- **Auth migration** — `migrateAuthState` for legacy JSON → SQLite auth state migration
- **Games & utilities** — slot machine, website preview, business tools, make-mutex
- **Interactive routing** — `sendInteractiveContent`, `sendRichLink`, `sendCopyButton` with GenAI fallbacks
- **Thin consumer pattern** — Baileys provides every method; your bot just displays it

## Installation

```bash
npm install qbaileys
```

## Quick Start

```js
import { makeWASocket } from 'qbaileys';
import { useMultiFileAuthState } from 'qbaileys';

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('baileys_auth_info');

  const sock = await makeWASocket({
    auth: state,
    printQRInTerminal: true,
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'open') {
      console.log('✅ Connected');
    }
  });

  // Send a message
  await sock.sendMessage('1234567890@s.whatsapp.net', {
    text: 'Hello from QBAILEYS!',
  });
}

start();
```

## Architecture

**QBAILEYS** is the complete socket-method provider. Your bot is a thin consumer:

- `qbaileys` defines every Baileys method — interactive messages, rich links, copy buttons, view-once, group metadata, participant operations, and more.
- Your bot just calls `sock.methodName(...)` and displays the results.

No duplicate Baileys implementations in your bot code. No re-implementing socket methods. One source of truth: `qbaileys`.

## Methods

The fork declares and implements all `WASocket` methods including:

- `sendMessage`, `sendStealth`, `relayMessage`
- `sendInteractiveContent`, `sendRichLink`, `sendCopyButton`
- `sendViewOnce`, `sendStealthMessage`
- `groupSettingUpdate`, `groupLeave`, `groupAdd`, `groupRemove`
- `presenceUpdate`, `typing`, `recording`
- `sendSeen`, `readMessages`
- `query`, `queryProfile`, `queryStatus`
- And 170+ more declared `WASocket` methods

## License

MIT

---

Built on the Baileys multi-device library foundation. Optimized for WhatsApp bot developers who want every socket method available without reimplementing the wheel.
