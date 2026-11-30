'use strict';
const readline=require('node:readline');const {evaluateExpression}=require('./runtime');
function repl(input=process.stdin,output=process.stdout){const rl=readline.createInterface({input,output,terminal:!!output.isTTY});output.write('ALG++ expression workspace. Enter a call expression; :quit exits.\n');rl.setPrompt('algpp> ');rl.prompt();rl.on('line',line=>{const s=line.trim();if(s===':quit'||s===':exit'){rl.close();return;}if(s){try{output.write(JSON.stringify(evaluateExpression(s))+'\n');}catch(e){output.write('ALG++: '+e.message+'\n');}}rl.prompt();});}
module.exports={repl};
