/** Editorial definitions, not generated tax rules. First-use official terms stay visible. */
export const termBank={
 realisation:'Money received through your bank (realisation)',
 apportionment:'Splitting business and personal use (apportionment)',
 regime:'The tax rules that apply (regime)',
 provenance:'Where the figure came from (provenance)',
 reconciliation:'Matching records to the bank statement (reconciliation)',
 ledger:'Your income and expense records (ledger)',
 accrual:'Recording income when earned, before payment (accrual)',
 attestation:'Confirmation by an authorised person (attestation)',
 'final tax':'Tax treated as settling that income, subject to conditions (final tax)',
 'minimum tax':'A tax floor that may apply under the rules (minimum tax)',
 withholding:'Tax already deducted by the payer (withholding tax)'
} as const;

/** Applied only to generated rule explanations, never client names or imported text. */
export function plainRuleText(text:string){const seen=new Set<string>();return text.replace(/\b(realisation|apportionment|regime|provenance|reconciliation|ledger|accrual|attestation|final tax|minimum tax)\b/gi,(word:string,offset:number)=>{const key=word.toLowerCase() as keyof typeof termBank;if(seen.has(key))return word;seen.add(key);const phrase=termBank[key];return offset===0?phrase:phrase.charAt(0).toLowerCase()+phrase.slice(1);});}
