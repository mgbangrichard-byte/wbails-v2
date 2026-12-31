import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';

const resourcesPath =
  process.env.GITPLOG_VOIP_RESOURCES || 'call-resources';

if (existsSync(resourcesPath)) {
  console.log(`Using VoIP resources from ${resourcesPath}`);
} else {
  console.log(
    `VoIP resources not found at ${resourcesPath}; messaging can still start.`
  );
  console.log(
    'Run "bun run voip:fetch" after opening WhatsApp Web with debugging enabled.'
  );
}

const child = spawn(
  process.execPath,
  ['bot/index.js'],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: process.env.NODE_ENV || 'production',
      GITPLOG_VOIP_RESOURCES: resourcesPath,
    },
  }
);

child.on('error', (error) => {
  console.error('Bot process failed:', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    console.error(`Bot stopped by signal ${signal}`);
    process.exit(1);
  }

  process.exit(code ?? 0);
});
