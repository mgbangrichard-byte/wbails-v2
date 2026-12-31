import { inspectVoipResources } from './lib/Call/voip-resources.mjs';

const resourcesPath =
  process.env.GITPLOG_VOIP_RESOURCES || 'call-resources';

console.log(
  JSON.stringify(inspectVoipResources(resourcesPath), null, 2)
);
