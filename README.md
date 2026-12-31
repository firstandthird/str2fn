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

`str2fn(expression, lookup, context)` calls a function from `lookup`, an object
containing the available functions. Use values from `context` as arguments in
the expression. In the example above, `users.greet` comes from `lookup`, and
`name` comes from `context`.

## Security

This library runs the JavaScript you pass to it. Only use code you trust;
never pass in code supplied by users.

## Development

```sh
npm ci --include=dev
npm run lint
npm test
npm run test:watch
npm run test:coverage
npm run test:build
npm run build
npm audit --include=dev
npm pack --dry-run
```
