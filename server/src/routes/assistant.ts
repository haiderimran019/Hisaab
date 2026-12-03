/** Hard disabled pilot relay. Checking configuration never reads a request body. */
import {aiConfig} from '../assistant/config';import {json} from '../http';import type {Route} from '../routes';
export const assistantRoutes:Route[]=[{method:'POST',path:'/v1/assistant',auth:'session',limit:{bucket:'ai',perDay:30},async handle({env,origin}){const config=aiConfig(env);return json({state:'offline',error:config.reason,provider:'Google Gemini (paid API)',allowance:config.userMessages},503,origin);}}];
