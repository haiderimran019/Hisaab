import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import webpush from 'npm:web-push@3.6.7';
import {safePushEndpoint,reminderFor} from './push-policy.ts';
const cors={'Access-Control-Allow-Origin':'https://haiderimran019.github.io','Cache-Control':'no-store','Content-Type':'application/json','Access-Control-Allow-Headers':'apikey,authorization,content-type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
 const {data:config,error}=await db.rpc('get_push_config');if(error||!config)return Response.json({available:false},{headers:cors});
 if(req.method==='GET')return Response.json({available:true,publicKey:config.public_key},{headers:cors});
 if(req.method!=='POST'||req.headers.get('X-Hisaab-Dispatch')!==config.dispatch_token)return Response.json({error:'Not authorized'},{status:401,headers:cors});
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const {data:subscriptions,error:listError}=await db.rpc('hisaab_claim_reminders',{target_day:today,batch_size:20});
 if(listError)return Response.json({error:'Reminder queue unavailable'},{status:503,headers:cors});
 webpush.setVapidDetails('https://haiderimran019.github.io/Hisaab/',config.public_key,config.private_key);
 let sent=0,expired=0,retry=0;
 async function deliver(sub:any){
  const {data:member}=await db.from('company_memberships').select('role').eq('company_id',sub.company_id).eq('user_id',sub.user_id).maybeSingle();if(!member){await db.from('push_subscriptions').delete().eq('id',sub.id);return;}
  const notice=reminderFor(today,sub.tax_year,sub.monthly_statement,sub.filing_reminders);if(!notice)return;
  if(!safePushEndpoint(sub.endpoint)){await db.from('push_subscriptions').delete().eq('id',sub.id);expired++;return;}
  try{await webpush.sendNotification({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},JSON.stringify({...notice,url:'./',tag:'hisaab-check-in-'+today}),{TTL:86400,urgency:'normal',timeout:8000});await db.from('push_subscriptions').update({last_sent_date:today,next_attempt_at:null}).eq('id',sub.id).eq('attempt_date',today).eq('attempt_count',sub.attempt_count);sent++;}
  catch(e){const code=(e as {statusCode?:number}).statusCode;if(code===404||code===410){await db.from('push_subscriptions').delete().eq('id',sub.id);expired++;}else retry++;}
 }
 for(let i=0;i<(subscriptions||[]).length;i+=5)await Promise.all(subscriptions.slice(i,i+5).map(deliver));
 return Response.json({sent,expired,retry,date:today},{headers:cors});
});
