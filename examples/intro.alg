module Intro
// Exact rational arithmetic and explicit observation.
domain R : ExactRational
object a : R = rat(1, 3)
object b : R = add(a, 0.2)
function step { params: [x], body: add(mul(2, x), 1) }
object recurrence : R = iterate(10, 0, step)
frame Output { domain: R, observables: [b, recurrence, dot([1,2,3],[4,5,6]), roundbits(a,1024)] }
measure Readout { frame: Output }
