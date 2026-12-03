/** Public rule sources only. No rate, threshold, code or customer row is writable here. */
import {SOURCES,RULE_VERSION} from '../../../src/core';
export type SourceSnapshot={url:string;hash:string|null;etag:string|null;lastModified:string|null;checkedAt:string;changedAt:string|null;httpStatus:number;ruleVersion:string};
export type WatchStore={read(url:string):Promise<SourceSnapshot|null>;save(snapshot:SourceSnapshot):Promise<void>;review(item:{url:string;previousHash:string;currentHash:string;detectedAt:string;sourceTitle:string;sectionsToReview:string;ruleVersion:string}):Promise<void>};
export async function watchRuleSources(store:WatchStore,send:typeof fetch=fetch,now=new Date().toISOString()){
 for(const source of SOURCES){const previous=await store.read(source.url);let snapshot:SourceSnapshot={url:source.url,hash:previous?.hash??null,etag:previous?.etag??null,lastModified:previous?.lastModified??null,checkedAt:now,changedAt:previous?.changedAt??null,httpStatus:0,ruleVersion:RULE_VERSION};
  try{const response=await send(source.url,{redirect:'error',headers:previous?.etag?{'if-none-match':previous.etag}:{},signal:AbortSignal.timeout(20000)});snapshot.httpStatus=response.status;
   if(response.status===304&&previous?.hash){await store.save(snapshot);continue;}
   if(!response.ok||Number(response.headers.get('content-length')||0)>12000000){await store.save(snapshot);continue;}
   const reader=response.body?.getReader();if(!reader){await store.save(snapshot);continue;}const chunks:Uint8Array[]=[];let size=0;for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>12000000){await reader.cancel();throw Error('Source too large');}chunks.push(part.value);}const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}const digest=await crypto.subtle.digest('SHA-256',bytes);snapshot.hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');snapshot.etag=response.headers.get('etag');snapshot.lastModified=response.headers.get('last-modified');
   if(previous?.hash&&snapshot.hash!==previous.hash){snapshot.changedAt=now;await store.review({url:source.url,previousHash:previous.hash,currentHash:snapshot.hash,detectedAt:now,sourceTitle:source.title,sectionsToReview:source.detail,ruleVersion:RULE_VERSION});}
  }catch{snapshot={...snapshot,hash:previous?.hash??null,etag:previous?.etag??null,lastModified:previous?.lastModified??null,changedAt:previous?.changedAt??null,httpStatus:0};}
  await store.save(snapshot);
 }
}
