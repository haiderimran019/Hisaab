/* Local-only PDF generation. Text is painted using the installed app font so
   Urdu names remain intact; no untrusted HTML is evaluated. Loaded on demand. */
import {RULE_VERSION} from './core';
import type {filingPack} from './pack';
import {fmt,dateLabel} from './format';
export type PackData=ReturnType<typeof filingPack>['data'];
export function packText(data:PackData,note=''){
 const e=data.estimate;
 return [`Hisaab · Filing Pack · TY ${data.taxYear}`,`01 Jul ${data.taxYear-1} – 30 Jun ${data.taxYear}`,`For: ${data.preparedFor}`,`${data.reviewed?'Reviewed':'Not reviewed'} · ${data.unresolvedLines.length} unresolved statement lines`,
 `Rule version: ${data.ruleVersion}`,`Generated: ${dateLabel(data.generatedAt.slice(0,10))}`,
 'A worksheet for your accountant or IRIS, not a filed return.',...(note?['Your note: '+note]:[]),'',
 'PRE-FILING CHECKS',data.prefile.verdict,...data.prefile.findings.flatMap(f=>[`${f.severity.toUpperCase()}: ${f.title}`,f.detail,`${f.law} · Review in ${f.page}`]),'',
 'FEDERAL WORKSHEET · estimate, not tax advice',
 `IT/ITeS export base: ${fmt(e.itBase)} · scenario rate: ${e.itRate}%`,
 `Other service export base: ${fmt(e.serviceBase)} · modeled export tax: ${fmt(e.exportTax)}`,
 `Domestic gross: ${fmt(e.localBase)} · processing fees: ${fmt(e.localFees)}`,
 `Claimed expenses: ${fmt(e.expenseDeduction)} · taxable-profit scenario: ${fmt(e.profit)}`,
 `Business tax: ${fmt(e.business.base)} · surcharge: ${fmt(e.business.surcharge)}`,
 `Modeled reserve: ${fmt(e.reserve)}`,`Withheld export: ${fmt(e.paidExport)} · domestic: ${fmt(e.paidLocal)}`,`Additional reserve: ${fmt(e.balance)}`,
 `Liability: ${e.liability===null?'Not finalized; review the eligibility gates':fmt(e.liability)}`,e.note,...e.reasons.map(r=>'Check: '+r),'',
 ...(data.irisReferences?.length?['TRACED FORM REFERENCES · not verified IRIS destinations','Confirm in IRIS before filing. No amounts assigned automatically. Wealth figures require complete personal records.',...data.irisReferences.flatMap(r=>[`${r.code} · ${r.description} | ${r.section} | SRO ${r.sro.number} · ${r.sro.date} · PDF page ${r.sro.page} | ${r.sro.url}#page=${r.sro.page}`,'']),'']:[]),
 'ACCOUNT RECONCILIATION · each account in its own currency',
 ...data.accounts.flatMap(a=>[`${a.label} · ${a.currency} · ${a.confirmed?'Balances confirmed':'Balances not confirmed'}`,`Opening ${fmt(a.opening,a.currency)} · computed closing ${fmt(a.computedClosing,a.currency)} · statement closing ${fmt(a.closing,a.currency)} · difference ${fmt(a.difference,a.currency)}`,`${a.lines} lines · ${a.pending} pending · ${a.duplicates} duplicates excluded`]),'',
 'INCOME RECORDS · received payments only',
 ...data.receipts.flatMap(r=>[`${dateLabel(r.date)} · ${r.client||r.rail} · ${r.description}`,`Gross ${fmt(Number(r.gross),r.currency)} · processor fee ${fmt(Number(r.fee),r.currency)} · actual rate ${r.rate} PKR/${r.currency}`,`Bank fee ${fmt(Number(r.bankFee))} · withheld ${fmt(r.withheldPkr)} · received ${fmt(r.netPkr)}`,`Tax base ${fmt(Number(r.taxBase))} · ${r.category} · banking ${r.banking?'declared':'not confirmed'} · base ${r.baseConfirmed?'confirmed':'not confirmed'}`,`Evidence: ${r.evidence||'Not recorded'} · ID ${r.id}`, ...r.gaps.map(g=>'Gap: '+g.label),...r.sources.map(source=>'Statement: '+source)]),'',
 'BUSINESS EXPENSES',...data.expenses.flatMap(x=>[`${dateLabel(x.date)} · ${x.vendor} · ${x.category}`,`${fmt(Number(x.amount),x.currency)} × rate ${x.rate} · ${x.businessPct}% business use · cost ${fmt(x.businessCostPkr)}`,`Domestic deduction claimed: ${x.deductible?'yes':'no'} · evidence ${x.evidence||x.attachment||'not recorded'} · ID ${x.id}`]),'',
 'OMITTED IMPORT ROWS',...data.statementSummary.flatMap(a=>a.batches.filter(b=>b.rejected>0).flatMap(b=>[`${a.account} · ${b.file} · ${b.rejected} omitted rows`,...(b.issues||[]).map(i=>`Row ${i.row}: ${i.reason} · ${i.raw}`),...(b.issueReview?[`User declaration: ${b.issueReview.note} · ${b.issueReview.reviewedAt}`]:['Resolution not declared'])])),'',
 'UNRESOLVED STATEMENT LINES',...data.unresolvedLines.map(l=>`${dateLabel(l.date)} · ${l.account} · row ${l.row} · ${l.amount} (account currency) · ${l.description}`),'',
 ...(data.jurisdictions?['PROVINCIAL / LOCAL RECORDS · no provincial liability calculated',...data.jurisdictions.profiles.map(p=>`TY${p.year} · ${p.jurisdiction} · services registration: ${p.servicesRegistered} · user declaration ${p.recordedOn}`),`${data.jurisdictions.assignments.length} record links declared. Reviewed deadlines only; absence of a deadline is not confirmation that nothing is due.`,'']:[]),
 'DECLARATIONS · supplied by the customer',...Object.entries(data.profile).map(([key,value])=>`${key}: ${value}`),'',
 'CHECKLIST',...data.checklist.map(c=>`${c.done?'Done':'Needs review'}: ${c.item}`),'',
 'BOUNDARIES',...data.boundaries,'',
 'RULE SOURCES',...data.sources.flatMap(source=>[source.title,source.detail,source.url]),
 ...(data.review?[`Reviewed by ${data.review.name} · ${data.review.registration} · ${dateLabel(data.review.reviewedOn)}`,data.review.note]:[]),`Pack fingerprint: ${data.digest||'Not available'}`];
}
export async function makePackPDF(data:PackData,note='',signal?:AbortSignal){return makeTextPDF(packText(data,note),`hisaab-filing-pack-TY${data.taxYear}.pdf`,`Hisaab Filing Pack TY ${data.taxYear}`,`${data.ruleVersion} · ${data.reviewed?'Reviewed':'Not reviewed'} · Not a filed return`,data.taxYear,signal,{ruleVersion:data.ruleVersion,computedAt:data.generatedAt});}
export async function makeTextPDF(lines:string[],filename:string,title:string,subject:string,taxYear:number,signal?:AbortSignal,provenance={ruleVersion:RULE_VERSION,computedAt:new Date().toISOString()}){
 signal?.throwIfAborted();const {jsPDF}=await import('jspdf');await document.fonts.ready;signal?.throwIfAborted();
 const doc=new jsPDF({unit:'pt',format:'a4',compress:true});
 doc.setProperties({title:title,subject:subject,creator:'Hisaab · local browser export'});
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1273;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('This browser cannot prepare a PDF. Use the print worksheet instead.');
 ctx.font='18px "Figtree Variable", sans-serif';
 const wrapped=paginateText(lines,text=>ctx.measureText(text).width);
 const perPage=46,pages=Math.max(1,Math.ceil(wrapped.length/perPage));
 if(pages>300)throw Error('This pack is too large for a phone PDF. Export the worksheet JSON from Records → Export.');
 const tokens=getComputedStyle(document.documentElement),paper=tokens.getPropertyValue('--paper').trim(),ink=tokens.getPropertyValue('--paper-ink').trim();
 for(let page=0;page<pages;page++){
  signal?.throwIfAborted();
  if(page)doc.addPage();ctx.fillStyle=paper;ctx.fillRect(0,0,900,1273);ctx.fillStyle=ink;ctx.font='18px "Figtree Variable", sans-serif';
  wrapped.slice(page*perPage,(page+1)*perPage).forEach((line,i)=>ctx.fillText(line,56,64+i*24));
  ctx.font='16px "Figtree Variable", sans-serif';ctx.fillText(`Hisaab · TY ${taxYear} · ${page+1} / ${pages}`,56,1204);
  ctx.font='12px "Figtree Variable", sans-serif';ctx.fillText(`${provenance.ruleVersion} · ${provenance.computedAt.slice(0,10)} · Estimate, not tax advice · Not a filed return`,56,1228);
  doc.addImage(canvas.toDataURL('image/jpeg',0.9),'JPEG',0,0,595.28,841.89,undefined,'FAST');
  await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
 }
 return {file:new File([doc.output('arraybuffer')],filename,{type:'application/pdf'}),pages};
}

/** Keep each source paragraph together where it fits on a page. */
export function paginateText(lines:string[],measure:(text:string)=>number,width=788,perPage=46){
 const output:string[]=[];
 for(const line of lines){
  const block:string[]=[];let pending='';
  for(const word of line.split(/\s+/)){
   if(pending&&measure(pending+' '+word)>width){block.push(pending);pending='';}
   if(measure(word)>width){for(const char of word){if(measure(pending+char)>width){block.push(pending);pending='';}pending+=char;}}
   else pending+=(pending?' ':'')+word;
  }block.push(pending);
  const remaining=perPage-output.length%perPage;
  if(block.length<=perPage&&block.length>remaining)output.push(...Array<string>(remaining).fill(''));
  output.push(...block);
 }return output;
}
