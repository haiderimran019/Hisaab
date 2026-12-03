import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
const origin='https://haiderimran019.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const answer=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async req=>{
 if(req.headers.get('origin')&&req.headers.get('origin')!==origin)return answer(403,{error:'Origin not allowed'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return answer(405,{error:'POST required'});
 try{
  const raw=await req.text();if(raw.length>128||JSON.parse(raw).confirmation!=='DELETE MY ACCOUNT')return answer(400,{error:'Type DELETE MY ACCOUNT to confirm'});
  const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];if(!token)return answer(401,{error:'Sign in required'});
  const scoped=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{auth:{persistSession:false},global:{headers:{Authorization:'Bearer '+token}}});
  const {data:{user},error}=await scoped.auth.getUser(token);if(error||!user||user.is_anonymous)return answer(401,{error:'Sign in required'});
  const {error:guardError}=await scoped.rpc('hisaab_begin_account_deletion');if(guardError)return answer(409,{error:guardError.message});
  const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
  const {error:signOutError}=await admin.auth.admin.signOut(token,'global');if(signOutError)return answer(503,{error:'Cloud access is paused for deletion. Sign in again and retry Delete account.'});
  const {error:deleteError}=await admin.auth.admin.deleteUser(user.id);if(deleteError)return answer(503,{error:'Cloud access is paused for deletion. Sign in again and retry Delete account.'});
  return answer(200,{deleted:true});
 }catch{return answer(400,{error:'Could not complete the deletion request'});}
});
