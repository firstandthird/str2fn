const assert = require('node:assert/strict');

// Run the same public API contract against source and both library bundles.
module.exports = function behavior(test, str2fn) {
  test('executes methods with literals, identifiers and nested properties', () => {
    const users = {
      prefix: 'user',
      findOne(name, age, firstName) {
        assert.equal(name, 'test1');
        assert.equal(firstName, 'mister');
        return `${this.prefix}${age}`;
      }
    };
    assert.equal(str2fn('users.findOne("test1", age, user.firstName)', { users }, {
      age: 50, user: { firstName: 'mister' }
    }), 'user50');
  });

  test('supports template literals', () => {
    assert.equal(str2fn('getName(`${firstName} ${lastName}`, age)', {
      getName: (name, age) => `${name} ${age}`
    }, { firstName: 'James', lastName: 'Smith', age: 12 }), 'James Smith 12');
  });

  test('supports deeply nested methods and properties', () => {
    assert.deepEqual(str2fn("method.name.run('blah', 1, myVal, obj1.obj2.obj3)", {
      method: { name: { run: (...args) => args } }
    }, { myVal: 1, obj1: { obj2: { obj3: 22 } } }), ['blah', 1, 1, 22]);
  });

  test('context overrides lookup data without mutating either input', () => {
    const obj = Object.freeze({ value: 1 });
    const context = Object.freeze({ value: 2 });
    assert.equal(str2fn('value', obj, context), 2);
    assert.deepEqual(obj, { value: 1 });
    assert.deepEqual(context, { value: 2 });
  });

  test('handles omitted optional data and literal results', () => {
    assert.equal(str2fn('42'), 42);
    assert.equal(str2fn('null'), null);
    assert.equal(str2fn('value', { value: false }), false);
  });

  test('returns promises unchanged', async () => {
    const promise = Promise.resolve('result');
    assert.equal(str2fn('run()', { run: () => promise }), promise);
    assert.equal(await promise, 'result');
  });

  test('propagates asynchronous rejection', async () => {
    const error = new Error('rejected');
    await assert.rejects(str2fn('run()', { run: () => Promise.reject(error) }), error);
  });

  test('throws for missing context variables and methods', () => {
    assert.throws(() => str2fn('users.findOne(user.firstName)', {
      users: { findOne: () => null }
    }), ReferenceError);
    assert.throws(() => str2fn('users.findOne()', {}), ReferenceError);
    assert.throws(() => str2fn('missing', {}, { context: 1 }), ReferenceError);
    assert.throws(() => str2fn('run()', { run: 1 }), TypeError);
  });

  test('propagates syntax errors and synchronous callback errors', () => {
    assert.throws(() => str2fn('run('), SyntaxError);
    const error = new Error('callback failed');
    assert.throws(() => str2fn('run()', { run() { throw error; } }), error);
  });
};
