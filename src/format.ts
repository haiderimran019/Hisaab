/* Shared presentation helpers. PKR is the base currency everywhere. */
export const icon=(name:string,cls='')=>`<i data-lucide="${name}" class="${cls}" aria-hidden="true"></i>`;
/** The shared display contract. Arithmetic remains in core; this only formats. */
export const fmt=(n:number,c='PKR')=>`${c}\u2009${new Intl.NumberFormat('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n).replace('-', '−')}`;
export const num=(n:number)=>new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n).replace('-', '−');
export const dateLabel=(d:string)=>new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d));
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const pkr=(n:number)=>fmt(n,'PKR');

export const timestampLabel=(iso:string)=>new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Karachi'}).format(new Date(iso));
