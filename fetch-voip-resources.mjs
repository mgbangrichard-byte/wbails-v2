import {
  ensureVoipResources,
  inspectVoipResources,
} from './lib/Call/voip-resources.mjs';

const resourcesPath =
  process.env.GITPLOG_VOIP_RESOURCES || 'call-resources';

const debuggerUrl =
  process.env.CALL_CHROME_DEBUGGER_JSON_URL ||
  'http://127.0.0.1:9222/json/list';

const wasmId =
  process.env.CALL_BROWSER_WASM_ID || '32180';

console.log('VoIP resource directory:', resourcesPath);
console.log('Chrome debugger URL:', debuggerUrl);
console.log('WhatsApp Web WASM ID:', wasmId);

const before = inspectVoipResources(resourcesPath);

if (before.complete) {
  console.log('VoIP resources already exist:');
  console.log(before.files);
  process.exit(0);
}

try {
  const result = await ensureVoipResources({
    resourcesPath,
    debuggerUrl,
    wasmId,
    force: false,
  });

  console.log('VoIP resources downloaded successfully.');
  console.log(result);
} catch (error) {
  console.error('VoIP resource download failed.');
  console.error(error?.stack || error?.message || error);
  console.error('');
  console.error(
    'Make sure a logged-in WhatsApp Web page is open in a browser with'
  );
  console.error('Chrome DevTools remote debugging enabled on port 9222.');
  process.exit(1);
}
