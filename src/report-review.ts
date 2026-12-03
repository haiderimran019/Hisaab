/** Recognises our report shape, not its authenticity. Imported totals are never authority. */
import {receiptSchema,RULE_VERSION,type Workspace} from './core';
const receiptFields=['jurisdictions','id','date','client','description','currency','gross','fee','rate','bankFee','withheld','rail','category','evidence','banking','taxBase','baseConfirmed'] as const;
const pick=(record:Record<string,unknown>)=>Object.fromEntries(receiptFields.map(k=>[k,record[k]]));
export type ReportReview={year:number;generatedAt:string;ruleVersion:string;validRows:number;unread:string[];changedIds:string[];missingIds:string[];newIds:string[];ruleMismatch:boolean};
export function reviewOwnReport(raw:string,w:Workspace):ReportReview{
 if(new TextEncoder().encode(raw).length>10000000)throw Error('This report is too large. Choose a JSON report below 10 MB.');
 let report:Record<string,unknown>;try{const parsed=JSON.parse(raw);report=(parsed?.type==='json'?parsed.data:parsed) as Record<string,unknown>;}catch{throw Error('This is not readable JSON. Choose a Hisaab worksheet or Filing Pack JSON.');}
 if(!report||typeof report!=='object'||!Array.isArray(report.receipts)||report.receipts.length>2000||typeof report.ruleVersion!=='string'||report.ruleVersion.length>100||typeof report.generatedAt!=='string'||!Number.isFinite(Date.parse(report.generatedAt)))throw Error('This file does not have a recognised Hisaab report shape. Nothing was imported.');
 const year=Number(report.taxYear??report.year);if(year!==2026&&year!==2027)throw Error('This report uses an unsupported tax year. Nothing was imported.');
 const unread:string[]=[],valid:ReturnType<typeof receiptSchema.parse>[]=[];
 report.receipts.forEach((row,index)=>{const r=row&&typeof row==='object'?receiptSchema.safeParse(pick(row as Record<string,unknown>)):null;if(r?.success)valid.push(r.data);else unread.push(`Receipt row ${index+1} could not be validated. Check the original export.`);});
 const savedIds=new Set(valid.map(r=>r.id)),current=w.receipts.filter(r=>{const d=Date.parse(r.date);return d>=Date.parse(`${year-1}-07-01`)&&d<=Date.parse(`${year}-06-30`);}),currentById=new Map(current.map(r=>[r.id,r]));
 return {year,generatedAt:report.generatedAt,ruleVersion:report.ruleVersion,validRows:valid.length,unread,changedIds:valid.filter(r=>currentById.has(r.id)&&JSON.stringify(pick(r))!==JSON.stringify(pick(currentById.get(r.id)!))).map(r=>r.id),missingIds:valid.filter(r=>!currentById.has(r.id)).map(r=>r.id),newIds:current.filter(r=>!savedIds.has(r.id)).map(r=>r.id),ruleMismatch:report.ruleVersion!==RULE_VERSION};
}
