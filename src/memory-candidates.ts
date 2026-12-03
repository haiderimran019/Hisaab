import {memoryItemSchema,type ChatMessage} from './conversation';import type {Workspace} from './core';
export function memoryValueAllowed(text:string){return text.length>0&&text.length<=160&&!/[\d@]|https?:|iban|account number|cnic|password|secret|token|api.key|rs\b|pkr|dollar|rupee|lakh|crore/i.test(text);}
/** Only facts explicitly typed by the user. Never reads statements or documents. */
export function memoryCandidates(turn:ChatMessage){if(turn.role!=='user')return [];const text=turn.text,found:{key:'preferred-language'|'business-fact';value:string;scope:'preference'|'business-fact'}[]=[];
 if(/(?:i prefer|reply in|mujhe.*jawab|meri.*zabaan).*roman urdu/i.test(text))found.push({key:'preferred-language',value:'Roman Urdu',scope:'preference'});
 const bank=text.match(/\b(?:i bank with|my bank is|mera bank)\s+(Meezan|HBL|UBL|MCB|Allied|Bank Alfalah|Standard Chartered|Faysal)\b/i);if(bank)found.push({key:'business-fact',value:`Banks with ${bank[1]}`,scope:'business-fact'});
 return found.slice(0,2).filter(f=>memoryValueAllowed(f.value)).map(f=>memoryItemSchema.parse({...f,id:crypto.randomUUID(),source:'You told me',givenOn:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),sourceTurnId:turn.id,verified:false}));
}
export function forgetAllMemory(w:Workspace){w.conversation.memory=[];w.conversation.irisMemory=[];for(const m of [...w.conversation.messages,...w.conversation.threads.flatMap(t=>t.messages)])delete m.memoryCandidates;}
