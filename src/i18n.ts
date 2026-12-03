import {store} from './store';
import en from './locales/en-PK';
export type Locale='en-PK'|'ur-Latn-PK';export type MessageKey=keyof typeof en;
const localeState=store<Locale>('en-PK');
let roman:Partial<Record<MessageKey,string>>={};
const KEY='hisaab-locale';
export const locale=()=>localeState.get();
export async function setLocale(next:Locale,persist=true){if(next==='ur-Latn-PK')roman=(await import('./locales/ur-Latn-PK')).default;localeState.set(next);if(persist)try{localStorage.setItem(KEY,next);}catch{/* Offline/private storage may be unavailable. */}if(typeof document!=='undefined')document.documentElement.lang=next==='ur-Latn-PK'?'ur-Latn-PK':'en-PK';}
export async function initLocale(){let value;try{value=localStorage.getItem(KEY);}catch{}await setLocale(value==='ur-Latn-PK'?'ur-Latn-PK':'en-PK',false);}
export function t(key:MessageKey,values:Record<string,string|number>={}){const text=localeState.get()==='ur-Latn-PK'?roman[key]??en[key]:en[key];return text.replace(/\{([a-zA-Z]+)\}/g,(_,key:string)=>{if(!(key in values))throw Error(`Missing translation value: ${key}`);return String(values[key]);});}
