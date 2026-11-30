# Reference SDK

Use Node.js from the extracted package:

```js
const {compile,Q} = require('./sdk');
const extensions = {
  twice: {arity: 1, fn: x => x.mul(new Q(2n))}
};
const result = compile('module M domain R:ExactRational object y:R=twice(5)', extensions);
console.log(result.result.objects.y);
```

The extension contract is a host-supplied mapping from names to fixed arity functions, consuming and returning exact `Q` values or bounded nested lists. Host code is trusted; ALG++ source cannot load a module or request network/filesystem access. Extensions must be deterministic and side-effect-free if the caller needs repeatable results. Extension-backed compilation is available via the SDK only: portable CLI model/certificate APIs intentionally use the standard library. The SDK is an extensibility seam, not a committed native ABI or a native backend implementation.
