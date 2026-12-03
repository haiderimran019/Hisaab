import test from 'node:test';
import assert from 'node:assert/strict';
import {IRIS_FIELDS,IRIS_TRACED_ROWS,TY2026_RETURN_SRO,irisDestination,irisWorksheetReferences,isTracedIrisField,isVerifiedIrisField,validateIrisMap,irisStatus} from '../src/iris.ts';
import {verifiedIrisAnswers} from '../src/iris-assistant.ts';
import {filingPack} from '../src/pack.ts';
import {packText,paginateText} from '../src/pack-pdf.ts';
import {reportTable} from '../src/exports.ts';
import {demo} from '../src/demo.ts';
test('final TY2026 SRO traces have complete provenance, stay year-specific and never become verified destinations',()=>{
 validateIrisMap();assert.equal(TY2026_RETURN_SRO.number,'1495(I)/2026');assert.equal(TY2026_RETURN_SRO.date,'2026-09-02');assert.equal(IRIS_TRACED_ROWS.length,25);
 for(const f of IRIS_TRACED_ROWS){assert.equal(f.state,'traced');assert.equal(f.verified,false);assert.equal(isTracedIrisField(f),true);assert.equal(isVerifiedIrisField(f),false);assert.equal(irisDestination(f.id,2026)!.known,false);assert.equal(irisDestination(f.id,2027),null);assert.ok(f.relatedFields?.every(id=>IRIS_FIELDS.some(x=>x.id===id&&x.taxYear===2026)));}
 assert.deepEqual(verifiedIrisAnswers(demo(),2026),[]);assert.deepEqual(irisWorksheetReferences(2027),[]);assert.equal(irisStatus(2026).ready,false);
});
test('traced provenance cannot omit SRO or page or use a third-party URL; a flipped verified flag is rejected',()=>{
 const f=IRIS_TRACED_ROWS[0];
 for(const bad of [{...f,sro:undefined},{...f,sro:{...f.sro!,page:0}},{...f,sro:{...f.sro!,page:1.5}},{...f,sro:{...f.sro!,number:''}},{...f,sro:{...f.sro!,url:'https://example.com/guide.pdf'}},{...f,formSection:''},{...f,verified:true},{...f,state:'verified' as const,verified:true}])assert.throws(()=>validateIrisMap([bad]));
 const checked={...f,state:'verified' as const,verified:true,checkedBy:'HI',checkedOn:'2026-11-01'};assert.equal(isVerifiedIrisField(checked),true);
 for(const key of ['checkedBy','checkedOn'] as const)assert.throws(()=>validateIrisMap([{...checked,[key]:''}]));
});
test('worksheet print/JSON/PDF-text/CSV table share cited traces without assigning ledger amounts',()=>{
 const w=demo(),pack=filingPack(w,2026,'Free');assert.equal(pack.data.irisReferences.length,25);assert.match(pack.html,/traced, not verified/);assert.match(pack.html,/Confirm in IRIS before filing/);
 const text=packText(pack.data).join('\n');assert.match(text,/64060290/);assert.match(text,/SRO 1495\(I\)\/2026/);assert.match(text,/PDF page 15/);assert.match(text,/Confirm in IRIS before filing/);
 const refs=reportTable(w,2026,'tax-worksheet').rows.filter(r=>String(r[0]).startsWith('Traced form reference'));assert.equal(refs.length,25);assert.ok(refs.every(r=>r[1]===null&&String(r[2]).includes('Confirm in IRIS before filing')));
 assert.equal(filingPack(w,2027,'Free').data.irisReferences.length,0);
});

test('PDF source paragraphs move together to the next page instead of detaching their citation',()=>{const lines=[...Array(45).fill('short'),'Code and description with its SRO page citation'];const wrapped=paginateText(lines,t=>t.length,24,46);assert.equal(wrapped[45],'');assert.match(wrapped[46],/^Code/);assert.ok(wrapped.slice(46).join(' ').includes('SRO page citation'));});
