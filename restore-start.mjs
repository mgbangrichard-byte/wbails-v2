const path = 'package.json';
const pkg = await Bun.file(path).json();

pkg.scripts ??= {};

if (await Bun.file('start.js').exists()) {
  pkg.scripts.start = 'bun start.js';
  console.log('Added start: bun start.js');
} else if (
  await Bun.file('index.js').exists() &&
  await Bun.file('loader.js').exists()
) {
  pkg.scripts.start =
    'NODE_ENV=production bun --import ./loader.js index.js';
  console.log(
    'Added start: NODE_ENV=production bun --import ./loader.js index.js'
  );
} else if (await Bun.file('lib/index.js').exists()) {
  console.log(
    'This is a library package. No bot start entrypoint was found.'
  );
  console.log(
    'Use the parent bot project package.json for the actual start command.'
  );
} else {
  console.log('No recognized start entrypoint found.');
}

pkg.scripts['check-imports'] ??= 'bun check-imports.mjs';
pkg.scripts['voip-inspect'] ??= 'bun inspect-voip-resources.mjs';
pkg.scripts['voip-fetch'] ??= 'bun fetch-voip-resources.mjs';

await Bun.write(path, JSON.stringify(pkg, null, 2) + '\n');
console.log('package.json saved successfully.');
