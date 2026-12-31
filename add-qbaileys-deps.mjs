const path = 'package.json';
const pkg = await Bun.file(path).json();

pkg.type ??= 'module';
pkg.dependencies ??= {};

const deps = {
  '@adiwajshing/keyed-db': '^0.2.4',
  '@babel/parser': '^8.1.9',
  '@cacheable/node-cache': '^1.4.0',
  '@hapi/boom': '^9.1.3',
  'async-mutex': '^0.5.0',
  'cache-manager': '^7.2.8',
  'fflate': '^0.8.2',
  'libsignal': '^6.0.0',
  'link-preview-js': '^3.0.0',
  'long': '^5.2.3',
  'lru-cache': '^11.2.6',
  'music-metadata': '^11.12.3',
  'p-queue': '^9.1.0',
  'pino': '^9.6.0',
  'protobufjs': '^7.5.6',
  'qrcode-terminal': '^0.12.0',
  'sharp': '^0.35.0',
  'whatsapp-rust-bridge': '0.5.5',
  'ws': '^8.19.0'
};

for (const [name, version] of Object.entries(deps)) {
  if (pkg.dependencies[name] !== version) {
    pkg.dependencies[name] = version;
    console.log(`added ${name}@${version}`);
  }
}

pkg.peerDependencies ??= {};
pkg.peerDependencies['@napi-rs/image'] ??= '^1.12.0';
pkg.peerDependencies['@roamhq/wrtc'] ??= '^0.10.0';
pkg.peerDependencies['better-sqlite3'] ??= '^11.0.0';
pkg.peerDependencies['jimp'] ??= '^1.6.1';

pkg.peerDependenciesMeta ??= {};
for (const name of [
  '@napi-rs/image',
  '@roamhq/wrtc',
  'better-sqlite3',
  'jimp'
]) {
  pkg.peerDependenciesMeta[name] ??= { optional: true };
}

pkg.packageManager = 'bun@1.4.5';

pkg.scripts ??= {};
pkg.scripts['check:imports'] =
  'bun --eval "import(\\\"./lib/index.js\\\").then(() => console.log(\\\"imports OK\\\")).catch(e => { console.error(e); process.exit(1) })"';
pkg.scripts['voip:inspect'] = 'bun inspect-voip-resources.mjs';
pkg.scripts['voip:fetch'] = 'bun fetch-voip-resources.mjs';

await Bun.write(path, JSON.stringify(pkg, null, 2) + '\n');
console.log('package.json updated.');
