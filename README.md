# ALG++ — Developer Preview 0.1.0-dev.1

A development preview of the ALG++ reference implementation.

ALG++ is a mathematical programming language for declaring domains, composing operators, computing exact results and specifying observable outputs. This preview is a dependency-free reference implementation for ordinary exact mathematics. This version provides reference execution rather than native code generation.

## Run locally

Requires Node.js 20 or newer; no package installation or network connection needed. Windows launcher (Command Prompt or PowerShell):

```powershell
.\algpp.cmd --help
.\algpp.cmd run examples\intro.alg
.\algpp.cmd eval "add(rat(1,3),0.2)"
.\algpp.cmd repl
```

Cross-platform: `node bin/algpp.js run examples/intro.alg` or `./algpp run examples/intro.alg` on POSIX.

```alg
module Demo
domain R : ExactRational
object a : R = rat(1,3)
function step { params: [x], body: add(mul(2,x),1) }
object b : R = iterate(10,0,step)
frame Output { domain: R, observables: [a,b] }
measure Result { frame: Output }
```

Results are exact tagged rationals: `a=1/3`, `b=1023`. `roundbits(a,1024)` computes a dyadic rounding with 1024 binary fractional places, ties to even. It is not a general 1024-bit floating-point or complex arithmetic package.

## Workflow

```sh
node bin/algpp.js check examples/intro.alg
node bin/algpp.js compile examples/intro.alg intro.ir.json
node bin/algpp.js save examples/intro.alg intro.model.json
node bin/algpp.js load intro.model.json
node bin/algpp.js certify examples/intro.alg intro.cert.json
node bin/algpp.js verify examples/intro.alg intro.cert.json
npm test
```

Output files must not already exist. `check` parses and evaluates the declared program; `compile` emits the parsed domain-annotated IR after successful reference evaluation. It does not emit machine code. Model loading verifies the source digest and recompiles it. A replay certificate checks the source digest and reference result by recomputation; it is not a general mathematical proof, signature or independently implemented verifier.

Read [language reference](docs/language.md) and [SDK](docs/sdk.md). The terminal REPL is the expression workspace; a graphical editor is not included. Platform testing for this candidate is Linux/Node 22; the Windows launcher is supplied but not executed on Windows.

Copyright Torafirma Systems. All rights reserved. See [LICENSE](LICENSE).
