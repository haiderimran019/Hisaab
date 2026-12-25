/* The pre-filing check, on screen. src/prefile.ts decides what is a stop and
   what is a look; this only lists them and says where to go. Pure string
   builder, wired in main.ts through the shared data-page and data-action
   attributes. */
import {escapeHTML as h} from './core';
import {icon} from './format';
import type {Finding,PrefileReport} from './prefile';

/** Where each finding is fixed. Statement problems and expense problems live in
    their own Money tab, so the plain "Money" page would be one tap short. */
const STATEMENT_FINDINGS=['pending-lines','balance-breaks'];
export function findingTarget(f:Finding):{label:string;attribute:string}|null{
 if(STATEMENT_FINDINGS.includes(f.id))return {label:'Open statements',attribute:'data-page="Statements"'};
 if(f.id==='full-business-no-evidence')return {label:'Open expenses',attribute:'data-page="Expenses"'};
 if(f.page==='Money')return {label:'Open income',attribute:'data-page="Income"'};
 if(f.page==='Settings')return {label:'Open tax profile',attribute:'data-action="tax-profile"'};
 if(f.page==='Tax')return {label:'Open tax estimate',attribute:'data-page="Tax"'};
 return null;
}
function findingItem(f:Finding){
 const target=findingTarget(f);
 return `<li>${icon(f.severity==='stop'?'octagon-alert':'circle-help')}<div><b>${h(f.title)}${f.count?` · ${f.count}`:''}</b><p>${h(f.detail)}</p>${f.law?`<small>${h(f.law)}</small>`:''}${target?`<button class="text-link" ${target.attribute}>${target.label}</button>`:''}</div></li>`;
}
const section=(title:string,findings:Finding[])=>findings.length
 ?`<section class="review-section"><h3>${title} · ${findings.length}</h3><ul class="review-list">${findings.map(findingItem).join('')}</ul></section>`:'';

export function prefileView(report:PrefileReport){
 return `<p class="drawer-intro">Tax year ${report.year}. ${h(report.verdict)}</p>
 ${section('Fix before filing',report.stops)}${section('Worth a second look',report.looks)}
 <p class="note">This check reads only the records in this workspace. It does not contact FBR and it is not tax advice.</p>`;
}
