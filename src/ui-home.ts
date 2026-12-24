/* Home answers three questions: what reached you this month, what to keep aside
   for tax, and what still needs a decision. Each card opens the detail in chat. */
import {reconcile,receiptMath,sum,escapeHTML as h} from './core';
import {icon,pkr} from './format';
import type {Ctx} from './ui-statements';

export function homeView(ctx:Ctx,estimated:{reserve:number;balance:number;reasons:string[];itBase:number;itRate:number}){
 const {workspace:w}=ctx,month=ctx.today.slice(0,7),rows=w.receipts.filter(r=>r.date.startsWith(month));
 const net=sum(rows.map(r=>receiptMath(r).net)),fees=sum(rows.map(r=>receiptMath(r).fees));
 const pending=w.lines.filter(l=>l.status==='pending').length,gaps=w.accounts.map(a=>reconcile(w,a.id)).filter(r=>!r.confirmed||!r.balanced).length;
 const label=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
 const amount=(v:number)=>`<strong class="${w.security.blurAmounts?'figure blurred':'figure'}">${h(pkr(v))}</strong>`;
 return `<section class="home-messenger"><div class="home-greeting"><span class="brand-mark" lang="ur" aria-hidden="true">ح</span><h1>Let’s sort out your finances.</h1><p>${h(label)}</p></div><div class="home-cards">
 <button class="home-card money-arrived" data-chat-prompt="Reached you this month"><span>Reached you this month</span>${amount(net)}<small>after ${h(pkr(fees))} lost to fees</small>${icon('arrow-up-right')}</button>
 <button class="home-card" data-chat-prompt="What do I owe in tax?"><span>Keep aside for tax</span>${amount(estimated.balance)}<small>TY ${ctx.year} · ${estimated.itRate}% IT export scenario · estimate</small>${icon('arrow-up-right')}</button>
 <button class="home-card" data-chat-prompt="Show problems needing attention"><span>Needs your attention</span><strong>${pending} unclassified lines</strong><small>${gaps?`${gaps} account balances to check`:'Account balances reconcile'}</small>${icon('arrow-up-right')}</button>
 </div>${ctx.demo?'<button class="btn primary wide" data-action="create-vault">Start my private workspace</button><p class="note">Free preview. Demo records are not copied. Account and encrypted sync are in Settings.</p>':''}</section>`;
}
