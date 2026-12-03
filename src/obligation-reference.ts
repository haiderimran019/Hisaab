/** Published law only. No customer/company identifiers are accepted by this catalogue. */
import {z} from 'zod';import {jurisdictionSchema,obligationSchema} from './jurisdictions';
export const OBLIGATION_REFERENCE_VERSION='PK-OBLIGATIONS.unreviewed';
export const publicObligationReferenceSchema=z.object({id:z.string().uuid(),rule_version:z.string().min(1).max(100),jurisdiction:jurisdictionSchema,authority:z.string().min(1).max(160),obligation_kind:z.string().min(1).max(160),period:z.string().min(1).max(80),due_date:z.string().date(),source_url:z.string().url().refine(v=>v.startsWith('https://')),verified:z.literal(true),checked_on:z.string().date(),checked_by:z.string().trim().min(1).max(100)}).strict();
export type PublicObligationReference=z.infer<typeof publicObligationReferenceSchema>;
/** Empty until an actual reviewer supplies approved provincial dates. Never invent a seed. */
export const BUNDLED_OBLIGATION_REFERENCES:readonly PublicObligationReference[]=[];
export function obligationCandidate(reference:unknown){const r=publicObligationReferenceSchema.parse(reference);return obligationSchema.parse({id:crypto.randomUUID(),jurisdiction:r.jurisdiction,authority:r.authority,kind:r.obligation_kind,period:r.period,due:r.due_date,status:'open',source:r.source_url,ruleVersion:r.rule_version,reviewed:true,checkedBy:r.checked_by,checkedOn:r.checked_on});}
