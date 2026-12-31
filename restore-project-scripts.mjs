const path = 'package.json';
const pkg = await Bun.file(path).json();

pkg.scripts ??= {};

const candidates = {
  start: {
    test: 'start.js',
    command: 'bun start.js'
  },

  dev: {
    test: 'src/server.js',
    command: 'bun run src/server.js'
  },

  supervise: {
    test: 'start.js',
    command: 'bun start.js'
  },

  worker: {
    test: 'src/server.js',
    command: 'bun src/server.js'
  },

  bot: {
    test: 'index.js',
    command: 'NODE_ENV=production bun --import ./loader.js index.js'
  },

  test: {
    test: 'test',
    command: 'bun test test/*.test.js'
  },

  'schema:apply': {
    test: 'scripts/apply-schema.js',
    command: 'bun scripts/apply-schema.js'
  },

  stop: {
    test: 'stop.sh',
    command: 'sh stop.sh'
  },

  check: {
    test: 'src',
    command: 'bun run check:js'
  }
};

for (const [name, entry] of Object.entries(candidates)) {
  const exists = await Bun.file(entry.test).exists();

  if (!exists) {
    console.log(`skip ${name}: ${entry.test} not found`);
    continue;
  }

  if (pkg.scripts[name]) {
    console.log(`keep ${name}: ${pkg.scripts[name]}`);
    continue;
  }

  pkg.scripts[name] = entry.command;
  console.log(`add ${name}: ${entry.command}`);
}

if (await Bun.file('lib/index.js').exists()) {
  pkg.scripts['check:package'] ??=
    'bun --eval "import(\\\"./lib/index.js\\\").then(() => console.log(\\\"package OK\\\")).catch(e => { console.error(e); process.exit(1) })"';
}

if (await Bun.file('WAProto/index.js').exists()) {
  pkg.scripts['check:proto'] ??=
    'bun --eval "import(\\\"./WAProto/index.js\\\").then(() => console.log(\\\"WAProto OK\\\")).catch(e => { console.error(e); process.exit(1) })"';
}

if (await Bun.file('inspect-voip-resources.mjs').exists()) {
  pkg.scripts['voip:inspect'] ??= 'bun inspect-voip-resources.mjs';
}

if (await Bun.file('fetch-voip-resources.mjs').exists()) {
  pkg.scripts['voip:fetch'] ??= 'bun fetch-voip-resources.mjs';
}

await Bun.write(path, JSON.stringify(pkg, null, 2) + '\n');

console.log('');
console.log('Final scripts:');
console.log(JSON.stringify(pkg.scripts, null, 2));
