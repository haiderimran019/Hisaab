/* Phase 1 has one assistant path: deterministic, read-only local routing.
   Kept options are compatibility inputs, never permission to call a model. */
import type {AssistantRoute} from './assistant-contract';
import {analysisIntent} from './conversation';
import {requiresHuman} from './guided-help';
import {detectTerm} from './tax-help';
export async function classifyLocally(message:string,options:{offlineOnly:boolean;signal?:AbortSignal;enabled?:boolean;history?:{role:'user'|'assistant';content:string}[];fetchImpl?:typeof fetch}):Promise<{route:AssistantRoute;engine:'guided'}>{
 return {route:{intent:requiresHuman(message)?'text':analysisIntent(message) as AssistantRoute['intent'],term:requiresHuman(message)?'none':detectTerm(message)},engine:'guided'};
}
