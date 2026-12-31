#!/usr/bin/env node
/**
 * File: lib/Call/fetch-wasm-resources.mjs
 * Purpose: Gitplog module for fetch wasm resources.
 */




// Module imports.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { WebSocket } from "ws";

// Internal value: debuggerUrl.
const debuggerUrl = process.env.CALL_CHROME_DEBUGGER_JSON_URL || "http://127.0.0.1:9222/json/list";
// Internal value: wasmId.
const wasmId = process.env.CALL_BROWSER_WASM_ID || "32180";
// Internal value: resourceRoot.
const resourceRoot = resolve(process.env.GITPLOG_VOIP_RESOURCES || "call-resources");
// Internal value: outputDir.
const outputDir = join(resourceRoot, "assets", "wasm");

// Internal value: fetchChecked.
const fetchChecked = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status} fetching ${url}`);
    return response;
};

// Internal value: main.
const main = async () => {
    mkdirSync(outputDir, { recursive: true });
    const targets = await (await fetchChecked(debuggerUrl)).json();
    const page = targets.find((target) => target.type === "page" && target.url?.includes("web.whatsapp.com"));
    if (!page?.webSocketDebuggerUrl) {
        throw new Error("No WhatsApp Web page found. Open WhatsApp Web in Chrome with remote debugging enabled.");
    }

    const ws = new WebSocket(page.webSocketDebuggerUrl);
    let nextId = 1;
    const pending = new Map();
    ws.on("message", (raw) => {
        let message;
        try { message = JSON.parse(raw.toString()); }
        catch { return; }
        if (!message.id || !pending.has(message.id)) return;
        const { resolve: resolveResult, reject } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message));
        else resolveResult(message.result);
    });
    const send = (method, params = {}) => new Promise((resolveResult, reject) => {
        const id = nextId++;
        const timeout = setTimeout(() => {
            pending.delete(id);
            reject(new Error(`Timed out waiting for Chrome DevTools method ${method}`));
        }, 15_000);
        pending.set(id, {
            resolve: (value) => { clearTimeout(timeout); resolveResult(value); },
            reject: (error) => { clearTimeout(timeout); reject(error); },
        });
        ws.send(JSON.stringify({ id, method, params }));
    });

    try {
        await new Promise((resolveOpen, rejectOpen) => {
            ws.once("open", resolveOpen);
            ws.once("error", rejectOpen);
        });
        const expression = `(() => {
          try {
            const resource = require("WAWebVoipWebWasmWorkerResource");
            const id = ${JSON.stringify(wasmId)};
            return {
              workerUrl: resource?.url || null,
              wasmUrl: resource?.hsdp?.bxData?.[id]?.uri || null,
              availableIds: Object.keys(resource?.hsdp?.bxData || {}),
            };
          } catch (error) { return { error: error.message }; }
        })()`;
        const evaluation = await send("Runtime.evaluate", {
            expression,
            returnByValue: true,
            awaitPromise: true,
        });
        if (evaluation.exceptionDetails) {
            throw new Error(evaluation.exceptionDetails.text || "Could not inspect WhatsApp Web resources");
        }
        const info = evaluation.result?.value;
        if (info?.error) throw new Error(`Browser evaluation failed: ${info.error}`);
        if (!info?.workerUrl || !info?.wasmUrl) {
            throw new Error(`No resources found for WASM id ${wasmId}; available IDs: ${(info?.availableIds || []).join(", ")}`);
        }

        console.log(`Downloading worker bundle from ${info.workerUrl}`);
        const workerCode = await (await fetchChecked(info.workerUrl)).text();
        writeFileSync(join(outputDir, "worker-modules.js"), workerCode);
        console.log(`Saved worker-modules.js (${workerCode.length} characters)`);

        console.log(`Downloading WASM runtime from ${info.wasmUrl}`);
        const wasmBytes = Buffer.from(await (await fetchChecked(info.wasmUrl)).arrayBuffer());
        writeFileSync(join(outputDir, "whatsapp.wasm"), wasmBytes);
        console.log(`Saved whatsapp.wasm (${wasmBytes.length} bytes) to ${outputDir}`);
        console.log("These runtime resources are local-only; do not commit or redistribute them.");
    }
    finally {
        ws.close();
    }
};

main().catch((error) => {
    console.error(`VoIP resource download failed: ${error.message}`);
    process.exitCode = 1;
});
