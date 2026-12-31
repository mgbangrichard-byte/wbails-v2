const path = 'package.json';
const pkg = await Bun.file(path).json();

pkg.scripts = {
  check: 'bun --check lib/index.js',
  'check:package':
    `bun --eval 'import("./lib/index.js").then(() => console.log("package OK")).catch(e => { console.error(e); process.exit(1) })'`,
  'check:proto':
    `bun --eval 'import("./WAProto/index.js").then(() => console.log("WAProto OK")).catch(e => { console.error(e); process.exit(1) })'`,
  'voip:inspect': 'bun inspect-voip-resources.mjs',
  'voip:fetch': 'bun fetch-voip-resources.mjs'
};

await Bun.write(path, JSON.stringify(pkg, null, 2) + '\n');

console.log(JSON.stringify(pkg.scripts, null, 2));
