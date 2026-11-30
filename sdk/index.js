'use strict';
// Trusted host extensions only. ALG++ source cannot load arbitrary JS.
const {compile,Q}=require('../src/runtime');
module.exports={compile,Q};
