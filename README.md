# str2fn

Invoke functions in a lookup table using a JavaScript expression.

```js
const str2fn = require('str2fn');

const result = str2fn('users.greet(name)', {
  users: { greet: name => `Hello, ${name}!` }
}, { name: 'James' });
// result === 'Hello, James!'
```

## API

`str2fn(expression, lookup, context)` evaluates an expression using properties
from `lookup` and `context`. Context properties override lookup properties;
neither input object is mutated by merging them (the merge is shallow).
The data objects are optional. Expressions can use literals, template literals,
and nested properties or methods. Methods retain their owning object as `this`;
calling `str2fn.call(...)` does not bind the expression to that caller.

The return value is passed through unchanged, including promises. Syntax errors,
missing references, and errors thrown by invoked functions propagate to the
caller; rejected promises remain rejected.

CommonJS consumers continue to use the original `index.js` entry point. Vite
builds additional ES module (`dist/str2fn.mjs`) and CommonJS (`dist/str2fn.cjs`)
bundles; bundlers can select the ES module via the package's `module` field.
There are no runtime dependencies.

## Security

**Only evaluate trusted expression strings.** This library uses `new Function`
and `with` to evaluate JavaScript, not a restricted function-name parser. The
lookup table is not a sandbox: expressions can access globals and execute code
with the application's privileges. Never pass user-controlled expressions.
Invoked functions and referenced objects can also have side effects.

Environments with Content Security Policy that forbids dynamic evaluation
(without `unsafe-eval`) cannot use this library. Do not weaken your CSP to
accommodate untrusted expressions.

## Development

Use Node.js 22.13+ (22.x) or 24+ supported by the development tools. CI tests Node
22 and 24; this is a tooling requirement, not a new runtime engine restriction.

```sh
npm ci --include=dev
npm run lint
npm test
npm run test:coverage
npm run test:build
npm audit --include=dev
npm pack --dry-run
```

`npm run test:watch` starts watch mode. Coverage enforces 100% statements,
branches, functions, and lines for the source entry point; generated bundles
also run the same public behavior tests. Dynamic expression bodies are not
instrumented by source coverage. `npm run build` generates both bundles in
`dist/`, and `prepack` builds them before packaging. Generated bundles and
coverage reports are not committed.
