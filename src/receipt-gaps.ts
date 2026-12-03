/* Evidence flags, never classification or tax arithmetic. */
import type {Receipt} from './core';
export function receiptGaps(r:Receipt){if(!['it-export','service-export'].includes(r.category))return [];
 return [...(!r.banking?[{id:'realisation',label:'needs bank realisation'}]:[]),...(!r.baseConfirmed?[{id:'base',label:'base unconfirmed'}]:[]),...(!r.evidence.trim()?[{id:'evidence',label:'needs bank evidence'}]:[])];
}
