/* The interface is built from strings, so TypeScript cannot see a button whose
   handler is gone, or a handler no button reaches. Both have happened here. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {demo} from '../src/demo.ts';
import {blankWorkspace} from '../src/core.ts';
import {prefile} from '../src/prefile.ts';
import {prefileView,findingTarget} from '../src/ui-prefile.ts';

const src=new URL('../src/',import.meta.url);
const all=readdirSync(src).filter(name=>name.endsWith('.ts')).map(name=>readFileSync(new URL(name,src),'utf8')).join('\n');
const main=readFileSync(new URL('main.ts',src),'utf8');
const actions=main.slice(main.indexOf('async function doAction'),main.indexOf('function updateIncomePreview'));
const handled=new Set([...actions.matchAll(/case '([a-z0-9-]+)':/g)].map(m=>m[1]));
// Bound outside doAction, by their own listeners.
const bound=['unlock-passkey','print-now','close-print'];

test('every action button has a handler', () => {
 const emitted=[...all.matchAll(/data-action="([a-z0-9-]+)"/g),...all.matchAll(/button\('[^']*','([a-z0-9-]+)'/g)].map(m=>m[1]);
 assert.ok(emitted.length>30);
 assert.deepEqual([...new Set(emitted)].filter(a=>!handled.has(a)&&!bound.includes(a)),[]);
});

test('every handler can be reached from something on screen', () => {
 const mentioned=(action:string)=>{
  const quoted=all.split(new RegExp(`['"]${action}['"]`)).length-1;
  const internal=all.split(new RegExp(`(?:case |openDrawer\\(|drawer===|drawer!==)'${action}'`)).length-1;
  return quoted>internal;
 };
 assert.deepEqual([...handled].filter(a=>!mentioned(a)),[]);
});

test('pages are opened through go(), which knows the old names', () => {
 const real=['Today','Money','Tax','Pack','Settings','Privacy'];
 const set=[...main.matchAll(/(?<![\w.])page='([^']+)'/g)].map(m=>m[1]);
 assert.deepEqual([...new Set(set)].filter(name=>!real.includes(name)),[],'an unknown page name renders Settings');
});

test('the pre-filing check lists every finding with a way to fix it', () => {
 const report=prefile(blankWorkspace(),2027),html=prefileView(report);
 assert.ok(report.stops.length>0);
 for(const f of report.findings)assert.ok(html.includes(f.id==='iris-draft'?'IRIS field codes':f.title.slice(0,20)),f.id);
 for(const f of report.stops)assert.ok(findingTarget(f),`${f.id} has nowhere to go`);
 assert.match(html,/not tax advice/);
});

test('text from an imported statement is escaped in the pre-filing check', () => {
 const report=prefile(demo(),2027);
 report.stops=[{id:'balance-breaks',severity:'stop',title:'<b>x</b>',detail:'<img src=x onerror=alert(1)>',page:'Money',count:1,law:''}];
 const html=prefileView(report);
 assert.ok(!html.includes('<img'));
 assert.match(html,/data-page="Statements"/);
});
