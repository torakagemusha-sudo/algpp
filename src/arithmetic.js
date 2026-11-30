'use strict';
const MAX_BITS=8192;
function bounded(x){if((x<0n?-x:x).toString(2).length>MAX_BITS)throw Error('integer bit limit');return x;}
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;}
class Q {
  constructor(n,d=1n){if(typeof n!=='bigint'||typeof d!=='bigint'||!d)throw Error('invalid rational or division by zero');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);this.n=bounded(n/g);this.d=bounded(d/g);Object.freeze(this);}
  static parse(s){if(!/^-?\d+(\.\d+)?$/.test(s)||s.length>2450)throw Error('numeric literal limit');const [a,b]=s.split('.');if(b===undefined)return new Q(BigInt(a));return new Q(BigInt(a+b),10n**BigInt(b.length));}
  add(q){return new Q(this.n*q.d+q.n*this.d,this.d*q.d);} sub(q){return this.add(q.neg());} neg(){return new Q(-this.n,this.d);} mul(q){return new Q(this.n*q.n,this.d*q.d);} div(q){return new Q(this.n*q.d,this.d*q.n);}
  pow(k){if(k< -8192n||k>8192n)throw Error('exponent limit');if(k<0n)return new Q(this.d,this.n).pow(-k);let a=this,r=new Q(1n);while(k){if(k&1n)r=r.mul(a);k>>=1n;if(k)a=a.mul(a);}return r;}
  roundbits(bits){if(bits<1n||bits>4096n)throw Error('precision must be 1..4096 binary fractional bits');const s=1n<<bits,n=this.n<0n?-this.n:this.n;let v=n*s/this.d;const rem=n*s%this.d;if(rem*2n>this.d||(rem*2n===this.d&&(v&1n)))v++;return new Q(this.n<0n?-v:v,s);}
  toJSON(){return {type:'rational',numerator:String(this.n),denominator:String(this.d)};}
}
function scalar(x){if(!(x instanceof Q))throw Error('scalar required');return x;}
function integer(x){x=scalar(x);if(x.d!==1n)throw Error('integer required');return x.n;}
function vector(x){if(!Array.isArray(x)||x.length>64)throw Error('vector required, max 64');return x.map(scalar);}
function matrix(x){if(!Array.isArray(x)||!x.length||x.length>64)throw Error('matrix required');const a=x.map(vector);if(!a[0].length||!a.every(r=>r.length===a[0].length))throw Error('rectangular matrix required');return a;}
function dot(a,b){a=vector(a);b=vector(b);if(a.length!==b.length)throw Error('dimension mismatch');return a.reduce((s,x,i)=>s.add(x.mul(b[i])),new Q(0n));}
function matmul(a,b){a=matrix(a);b=matrix(b);if(a[0].length!==b.length)throw Error('dimension mismatch');return a.map(r=>b[0].map((_,j)=>dot(r,b.map(row=>row[j]))));}
function validateValue(x,depth=0){if(x instanceof Q)return x;if(depth>=4||!Array.isArray(x)||x.length>64)throw Error('invalid operator result');return Object.freeze(x.map(v=>validateValue(v,depth+1)));}
module.exports={Q,scalar,integer,vector,matrix,dot,matmul,validateValue};
