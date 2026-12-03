/** Read-only tools execute in the unlocked browser. No network and no write API. */
import {analyzeWorkspace} from './analysis';
import {estimate,receiptMath,expenseMath,invoiceTotal,inYear,sum,RULE_VERSION,SOURCES,type Workspace} from './core';
import {prefile} from './prefile';
import {irisStatus} from './iris';
export type ToolMeta={ruleVersion:string;sources:typeof SOURCES;computedAt:string;period:string;recordIds:string[]};
export type ValueRow={id:string;label:string;value:number;currency:string;status?:string;recordIds:string[]};
export type AnswerCard=({type:'figure';label:string;value:number;currency:string;delta:number|null}|{type:'comparison'|'breakdown'|'trend'|'list';label:string;rows:ValueRow[];totalRows:number}|{type:'finding';label:string;detail:string;severity:'stop'|'look';page:string}|{type:'note';label:string;detail:string})&{meta:ToolMeta;labelKey?:'card.reached'|'card.expenses'|'card.net'|'card.clients'|'card.sources'|'card.spending'|'card.trend'};
export type Answer={cards:AnswerCard[]};
export const READ_TOOLS=['read_summary','list_records','record_detail','record_gaps','prefile_report','reconcile_status','deadlines','jurisdiction_obligations','iris_destinations','breakdown','trend','analyse_document','feed_items','bank_offers','term_explain','memory_read'] as const;
export function assertReadTool(name:string){if(!(READ_TOOLS as readonly string[]).includes(name))throw Error('That tool is not allowed. Open the relevant screen to make a change.');}
export function answerCards(w:Workspace,kind:string,year:number,month:string):Answer{
 const analysis=analyzeWorkspace(w,{year,month});
 const meta=(period:string,ids:string[]=[]):ToolMeta=>({ruleVersion:RULE_VERSION,sources:SOURCES,computedAt:new Date().toISOString(),period,recordIds:ids});
 if(kind==='clients'||kind==='sources'||kind==='spending'){
  let groups=kind==='clients'?analysis.byClient:kind==='sources'?analysis.bySource:analysis.spendingByCategory;
  const count=groups.length;if(kind==='spending'&&groups.length>5){const tail=groups.slice(4);groups=[...groups.slice(0,4),{label:'Other',amountPKR:sum(tail.map(g=>g.amountPKR)),sourceRecordIds:tail.flatMap(g=>g.sourceRecordIds),action:{kind:'review-records',recordIds:tail.flatMap(g=>g.sourceRecordIds)}}];}
  return {cards:[{type:kind==='spending'?'breakdown':'comparison',label:kind==='clients'?'Income by client':kind==='sources'?'Income by source':'Spending by category',labelKey:kind==='clients'?'card.clients':kind==='sources'?'card.sources':'card.spending',rows:groups.slice(0,kind==='spending'?5:4).map((g,i)=>({id:String(i),label:g.label,value:g.amountPKR,currency:'PKR',recordIds:g.sourceRecordIds})),totalRows:count,meta:meta(`TY ${year}`,groups.flatMap(g=>g.sourceRecordIds))}]};
 }
 if(kind==='problems')return {cards:prefile(w,year).findings.slice(0,3).map(f=>({type:'finding',label:f.title,detail:f.detail,severity:f.severity,page:f.page,meta:meta(`TY ${year}`)}))};
 if(kind==='readiness'){const tax=estimate(w,year);return {cards:[{type:'figure',label:'Estimated tax still to set aside',value:tax.balance,currency:'PKR',delta:null,meta:meta(`TY ${year}`,w.receipts.filter(r=>inYear(r.date,year)).map(r=>r.id))},...prefile(w,year).findings.slice(0,2).map(f=>({type:'finding' as const,label:f.title,detail:f.detail,severity:f.severity,page:f.page,meta:meta(`TY ${year}`)}))]};}
 if(kind==='iris'){const status=irisStatus(year);return {cards:[{type:'note',label:'IRIS fields',detail:status.ready?'Open Tax to review verified destinations.':"I don't have the verified IRIS code for this yet. Worth checking with your accountant.",meta:meta(`TY ${year}`)}]};}
 if(kind==='tax'){const e=estimate(w,year);return {cards:[{type:'figure',label:'Estimated tax still to set aside',value:e.balance,currency:'PKR',delta:null,meta:meta(`TY ${year}`,w.receipts.filter(r=>inYear(r.date,year)).map(r=>r.id))}]};}
 if(kind==='records')return {cards:[{type:'list',label:'Recent payments',rows:w.receipts.filter(r=>inYear(r.date,year)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(r=>({id:r.id,label:r.client||r.rail,value:receiptMath(r).net,currency:'PKR',status:'Recorded',recordIds:[r.id]})),totalRows:w.receipts.filter(r=>inYear(r.date,year)).length,meta:meta(`TY ${year}`)}]};
 if(kind==='cashflow')return {cards:analysis.cashFlow.slice(0,3).map(account=>({type:'trend',label:account.label,rows:account.trend.map(point=>({id:point.recordId,label:point.date,value:point.balance,currency:account.currency,recordIds:[point.recordId]})),totalRows:account.trend.length,meta:meta(`${account.period.from}–${account.period.to}`,[account.accountId,...account.trend.map(p=>p.recordId)])}))};
 if(kind==='trend')return {cards:[{type:'trend',label:'Money received by month',labelKey:'card.trend',rows:analysis.byMonth.map(m=>({id:m.period,label:m.period,value:m.receivedPKR,currency:'PKR',recordIds:m.sourceRecordIds})),totalRows:12,meta:meta(`TY ${year}`,analysis.byMonth.flatMap(m=>m.sourceRecordIds))}]};
 const m=analysis.monthly;return {cards:[{type:'figure',label:'Reached you',labelKey:'card.reached',value:m.receivedPKR,currency:'PKR',delta:sum([m.receivedPKR,-m.previous.receivedPKR]),meta:meta(month,m.sourceRecordIds)},{type:'figure',label:'Business expenses',labelKey:'card.expenses',value:m.outPKR,currency:'PKR',delta:m.change.outPKR,meta:meta(month,m.sourceRecordIds)},{type:'figure',label:'After recorded expenses',labelKey:'card.net',value:m.netPKR,currency:'PKR',delta:m.change.netPKR,meta:meta(month,m.sourceRecordIds)}]};
}
/** Model plans select existing tool output by index; no figure/text/markup field. */
export function selectCards(answer:Answer,plan:unknown):Answer{
 if(!plan||typeof plan!=='object'||Array.isArray(plan))throw Error('Invalid answer plan');
 const object=plan as Record<string,unknown>;if(Object.keys(object).some(k=>k!=='cards')||!Array.isArray(object.cards)||object.cards.length>3)throw Error('Invalid answer plan');
 if(object.cards.some(i=>!Number.isInteger(i)||i<0||i>=answer.cards.length))throw Error('Unknown tool card');
 return {cards:(object.cards as number[]).map(i=>answer.cards[i])};
}

export function recordAnswer(w:Workspace,id:string,year:number):Answer{const r=w.receipts.find(r=>r.id===id),e=w.expenses.find(e=>e.id===id),i=w.invoices.find(i=>i.id===id),meta={ruleVersion:RULE_VERSION,sources:SOURCES,computedAt:new Date().toISOString(),period:r?.date||e?.date||i?.date||`TY ${year}`,recordIds:[id]};if(r)return {cards:[{type:'figure',label:r.client||r.rail,value:receiptMath(r).net,currency:'PKR',delta:null,meta}]};if(e)return {cards:[{type:'figure',label:e.vendor,value:expenseMath(e),currency:'PKR',delta:null,meta}]};if(i)return {cards:[{type:'figure',label:i.number,value:invoiceTotal(i),currency:i.currency,delta:null,meta}]};return {cards:[{type:'note',label:'Selected record',detail:'Open the record details to review this source. No amount is inferred.',meta}]};}
