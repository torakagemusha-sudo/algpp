'use strict';
// Tokenizer and recursive-descent parser.
const keywords = new Set(['module','domain','object','frame','measure','function']);
function lex(source) {
  if(typeof source !== 'string'||Buffer.byteLength(source)>65536) throw Error('source size limit');
  let i=0,line=1,col=1;const tokens=[];
  function advance(){const c=source[i++];if(c==='\n'){line++;col=1;}else col++;return c;}
  function add(type,value,l,c){if(tokens.length>=12000)throw Error('token limit');tokens.push({type,value,span:{line:l,col:c}});}
  while(i<source.length){const ch=source[i];if(/\s/.test(ch)){advance();continue;}
    if(ch==='/'&&source[i+1]==='/'){while(i<source.length&&source[i]!=='\n')advance();continue;}
    const l=line,c=col;let s='';
    if(/[A-Za-z_]/.test(ch)){while(i<source.length&&/[A-Za-z0-9_]/.test(source[i]))s+=advance();add(keywords.has(s)?'keyword':'identifier',s,l,c);continue;}
    if(/[0-9]/.test(ch)||(ch==='-'&&i+1<source.length&&/[0-9]/.test(source[i+1]))){if(ch==='-')s+=advance();while(i<source.length&&/[0-9]/.test(source[i]))s+=advance();if(source[i]==='.') {s+=advance();if(i>=source.length||!/[0-9]/.test(source[i]))throw Error(`invalid decimal at ${l}:${c}`);while(i<source.length&&/[0-9]/.test(source[i]))s+=advance();}add('number',s,l,c);continue;}
    if('{}[]():,;='.includes(ch)){add('symbol',advance(),l,c);continue;}
    throw Error(`unknown character at ${l}:${c}`);
  }add('eof','<eof>',line,col);return tokens;
}
class Parser{
  constructor(tokens){this.tokens=tokens;this.i=0;}
  cur(){return this.tokens[this.i];} at(v){return this.cur().value===v;} atType(t){return this.cur().type===t;}
  fail(msg){const s=this.cur().span;throw Error(`${msg} at ${s.line}:${s.col}`);}
  consume(v){const t=this.cur();if(v!==undefined&&t.value!==v)this.fail(`expected ${v}, got ${t.value}`);this.i++;return t;}
  consumeType(t){if(!this.atType(t))this.fail(`expected ${t}`);return this.consume();}
  id(){return this.consumeType('identifier').value;}
  parseModule(){this.consume('module');const name=this.id(),body=[];while(!this.atType('eof')){body.push(this.parseDecl());if(this.at(';'))this.consume(';');}return {kind:'Module',name,body};}
  parseDecl(){const kind=this.consume().value;switch(kind){
    case 'domain': {const name=this.id();this.consume(':');return {kind:'DomainDecl',name,type:this.id()};}
    case 'object': {const name=this.id();this.consume(':');const type=this.id();this.consume('=');return {kind:'ObjectDecl',name,type,value:this.parseValue()};}
    case 'frame': case 'measure': case 'function': {const name=this.id();return {kind:{frame:'FrameDecl',measure:'MeasureDecl',function:'FunctionDecl'}[kind],name,fields:this.parseBlockFields()};}
    default:this.fail(`unsupported declaration ${kind}`);
  }}
  parseBlockFields(){const fields=Object.create(null);this.consume('{');while(!this.at('}')){if(!['identifier','keyword'].includes(this.cur().type))this.fail('expected field key');const key=this.consume().value;if(Object.hasOwn(fields,key))this.fail(`duplicate field ${key}`);this.consume(':');fields[key]=this.parseValue();if(this.at(','))this.consume(',');}this.consume('}');return fields;}
  parseValue(depth=0){if(depth>=64)this.fail('expression nesting limit');const t=this.cur();const list=(close)=>{const args=[];if(!this.at(close)){args.push(this.parseValue(depth+1));while(this.at(',')){this.consume(',');args.push(this.parseValue(depth+1));}}this.consume(close);return args;};
    if(t.type==='number'){this.consume();return {kind:t.value.includes('.')?'DecimalLiteral':'IntegerLiteral',value:t.value};}
    if(t.type==='identifier'){const name=this.consume().value;if(this.at('(')){this.consume('(');return {kind:'CallExpr',callee:name,args:list(')')};}return {kind:'Identifier',value:name};}
    if(this.at('[')){this.consume('[');return {kind:'ListLiteral',values:list(']')};}this.fail('expected expression');
  }
}
function parseSource(s){return new Parser(lex(s)).parseModule();}
function parseExpression(s){const p=new Parser(lex(s)),v=p.parseValue();if(!p.atType('eof'))p.fail('unexpected token');return v;}
module.exports={parseSource,parseExpression};
