/* Release gate: the application graph has one guided assistant, no model route. */
import {readdirSync,readFileSync} from 'node:fs';
const files=readdirSync('dist/assets').filter(f=>f.endsWith('.js'));
const forbidden=['CreateWebWorkerMLCEngine','WebWorkerMLCEngineHandler','functions/v1/finance-chat','/hisaab-ai/route','qa-fixture'];
for(const file of files){const text=readFileSync('dist/assets/'+file,'utf8');for(const value of forbidden)if(text.includes(value))throw Error(`Unreachable-path gate failed: ${value} in ${file}`);}
console.log('Release graph: guided tools only; model routes and development fixtures excluded.');
