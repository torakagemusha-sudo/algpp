module MatrixExample
domain Z : ExactInteger
object A : Z = [[1,2],[3,4]]
object B : Z = [[2,0],[0,2]]
object C : Z = matmul(A,B)
frame Output { domain: Z, observables: [C] }
measure Result { frame: Output }
