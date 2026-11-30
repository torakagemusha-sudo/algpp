# Supported preview profile

## Grammar (EBNF-style)

```
module       = "module" identifier { declaration [";"] } ;
declaration  = "domain" identifier ":" identifier
             | "object" identifier ":" identifier "=" expression
             | ("function" | "frame" | "measure") identifier fields ;
fields       = "{" { field [","] } "}" ;
field        = identifier ":" expression ;
expression   = number | identifier | identifier "(" [expression {"," expression}] ")"
             | "[" [expression {"," expression}] "]" ;
number       = ["-"] digit {digit} ["." digit {digit}] ;
```

Whitespace and `//` line comments are ignored. Identifiers use ASCII letters, digits and underscores, beginning with a letter or underscore. Keywords are reserved as declaration/value names; field keys may use keywords. Lists are comma-separated. Declarations execute in order; references must already exist. Duplicate declarations and fields are errors. Unsupported declarations are rejected.

Domains: `ExactInteger` (denominator must be 1) and `ExactRational`. Integers and finite decimal literals are exact, not binary floats. Lists recursively contain domain-compatible rationals. Functions have exactly `params` (unique identifiers) and `body` fields. Functions compose prior functions and capture prior immutable objects. Self/mutual recursion, conditionals, effects, strings, import, IO, arbitrary code execution, floating/complex arithmetic and automatic algebraic reductions are outside the profile. `iterate` provides explicit bounded recurrence. Frames have `domain` and `observables`; measures have `frame` and evaluate those observables. Function bodies are checked for known names and arities before registration; value and domain checks occur during execution, not a full static type system.

| Operator | Semantics |
|---|---|
| add, sub, mul, div | Exact scalar rational arithmetic |
| neg | Scalar negation |
| rat(n,d) | Integer numerator and nonzero integer denominator |
| pow(x,k) | Integer exponent (negative allowed except zero base) |
| roundbits(x,b) | nearest multiple of 2^-b, ties to even; b=1..4096 |
| dot(a,b) | equal-length vector inner product |
| matmul(a,b) | rectangular matrix multiplication |
| sum(a) | vector sum |
| at(a,i) | zero-based list lookup |
| iterate(k,x,f) | apply declared unary f exactly k times |

Numerical results serialize as `{ "type":"rational", "numerator":"-1", "denominator":"3" }` with reduced fractions and positive denominator. Lists are JSON arrays of tagged values. The IR includes schema, module, source SHA-256 and domain-annotated syntax declarations. The model format includes source and source SHA-256 only; no unsafe executable AST import. The certificate stores reference outputs and digest; the verifier recomputes from source. Schema versions are preview versions and not a frozen compatibility promise.

Limits: 64 KiB source, 12,000 tokens, expression/call depth 64, 64 list items per dimension, four nested list levels, 16 function parameters, 10,000 recurrence steps, 8192-bit reduced numerator/denominator, bounded exponent and fractional rounding, and a finite evaluation budget. Large matrix products and complex expressions can exhaust the evaluation budget. The CLI reads at most 1 MiB per input file. These are defensive limits, not a sandbox guarantee for adversarial workloads. Host SDK extensions are trusted code.
