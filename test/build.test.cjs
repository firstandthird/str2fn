const { test } = require('node:test');
const behavior = require('./behavior.cjs');

for (const [name, path] of [
  ['CommonJS bundle', '../dist/str2fn.cjs'],
  ['ES module bundle', '../dist/str2fn.mjs']
]) {
  test(name, async t => {
    const { default: str2fn } = await import(path);
    const subtests = [];
    behavior((...args) => subtests.push(t.test(...args)), str2fn);
    await Promise.all(subtests);
  });
}
