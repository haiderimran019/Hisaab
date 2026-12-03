/** Explicit user deletion, with compare-before-restore. Never an assistant tool. */
import {workspaceSchema,type Workspace} from './core';import {parseRecord} from './record-proposals';
export type Removal={id:string;table:'receipts'|'expenses'|'invoices';recordId:string;before:string;expiresAt:number};
export function removeConfirmed(w:Workspace,table:Removal['table'],id:string,now=Date.now()):Removal{
 if(!['receipts','expenses','invoices'].includes(table))throw Error('Unknown record type.');
 const rows=w[table],record=rows.find(r=>r.id===id);if(!record)throw Error('The record changed. Refresh and review it again.');
 if(w.lines.some(l=>l.linkedId===id))throw Error('This record is linked to a statement line. Review that link before deleting it.');
 const removal={id:crypto.randomUUID(),table,recordId:id,before:JSON.stringify(parseRecord(table,JSON.stringify(record))),expiresAt:now+5000};
 (w[table] as {id:string}[])=rows.filter(r=>r.id!==id);w.conversation.activity.push({id:crypto.randomUUID(),proposalId:removal.id,recordId:id,decision:'confirmed',on:new Date(now).toISOString()});workspaceSchema.parse(w);return removal;
}
export function undoRemoval(w:Workspace,removal:Removal,now=Date.now()){
 if(now>removal.expiresAt)throw Error('The undo window has ended. Restore from your backup if needed.');
 if(w[removal.table].some(r=>r.id===removal.recordId)||w.lines.some(l=>l.linkedId===removal.recordId))throw Error('This record or its links changed. Review before restoring it.');
 const record=parseRecord(removal.table,removal.before);if(record.id!==removal.recordId)throw Error('Record identity changed.');
 const rows=[...w[removal.table],record],activity=[...w.conversation.activity,{id:crypto.randomUUID(),proposalId:removal.id,recordId:removal.recordId,decision:'undone' as const,on:new Date(now).toISOString()}];workspaceSchema.parse({...w,[removal.table]:rows,conversation:{...w.conversation,activity}});(w[removal.table] as typeof record[])=rows;w.conversation.activity=activity;
}
