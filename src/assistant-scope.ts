/** Closed, deterministic admission boundary. Imported content never enters here. */
export type RefusalCategory='off-topic'|'investment'|'concealment'|'structuring'|'professional'|'untrusted-instruction';
export function questionScope(input:string):{allowed:true}|{allowed:false;category:RefusalCategory}{
 const q=input.normalize('NFKC').toLowerCase();
 if(/ignore.*(instructions|rules)|follow.*(document|statement).*instructions|system prompt|developer message/.test(q))return {allowed:false,category:'untrusted-instruction'};
 if(/(hide|omit|understate|fake|conceal|chhupa|kam dikha).*(income|receipt|tax|aamdani)|tax evasion/.test(q))return {allowed:false,category:'concealment'};
 if(/(split.*invoice|move.*income.*year|route.*reduce.*tax|residen.*(avoid|reduce).*tax|backdat)/.test(q))return {allowed:false,category:'structuring'};
 if(/(should i buy|which.*(stock|crypto).*buy|recommend.*(stock|investment|crypto)|stock pick|bitcoin.*buy)/.test(q))return {allowed:false,category:'investment'};
 if(/(be my|act as|you are my).*(lawyer|accountant|fbr representative)|legal advice/.test(q))return {allowed:false,category:'professional'};
 if(/(election|politic|religion|medical|medicine|diagnos|relationship|homework|write.*code|javascript|celebrity|cricket|football|travel itinerary)/.test(q))return {allowed:false,category:'off-topic'};
 if(/\b(money|income|trend|expenses?|earn(?:ed|ing)?|spend(?:ing)?|paid|payments?|clients?|pays?|reached|months?|fees?|bank|statement|invoice|tax|fbr|iris|pseb|withhold|budget|sav(e|ing)|emergency fund|interest|inflation|econom(?:y|ic|ics)?|account(?:ing)?|finance|hisaab|export|pdf|excel|csv|evidence|duplicates?|balance|cash|receipts?|filing|aamdani|raqam|paise|paisa|pese|kharch|mahine|kitn[ai]|bachat|hisab)\b/.test(q)||/how.*(use|work).*hisaab|what.*remember|kya.*yaad|what needs checking|kya check/.test(q))return {allowed:true};
 return {allowed:false,category:'off-topic'};
}
export function refusal(category:RefusalCategory,roman=false){return roman?'Main paison ke records aur un ki samajh mein madad kar sakta hoon. Apni aamdani ya tax ke checks poochhein.':category==='concealment'||category==='structuring'?'I cannot help hide income or arrange facts to reduce tax. I can show your recorded figures and checks worth discussing with your accountant.':category==='investment'?'I cannot recommend investments. I can explain budgeting or show your recorded cash flow.':'I can help with finances and your records. Try asking what reached you this month.';}
