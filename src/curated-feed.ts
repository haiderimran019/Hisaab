/** Public editorial data, never mixed with a user's records or used as tax rules. */
import {z} from 'zod';
const web=z.string().url().refine(value=>{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password;});
export const feedItemSchema=z.object({id:z.string().min(1).max(100),kind:z.enum(['news','bank-offer']),title:z.string().min(1).max(200),publisher:z.string().min(1).max(160),publishedOn:z.string().date(),url:web,summary:z.string().max(800),asOf:z.string().date(),freshnessDays:z.number().int().min(1).max(30),reviewedBy:z.string().min(1).max(100),reviewedOn:z.string().date()}).strict();
export const feedSchema=z.object({updatedAt:z.string().datetime(),items:z.array(feedItemSchema).max(100),state:z.enum(['ready','refresh-failed','unavailable'])}).strict();
export function datedFeed(input:unknown,now=new Date()){const feed=feedSchema.parse(input);return {...feed,items:feed.items.map(item=>({...item,stale:now.getTime()-Date.parse(item.asOf)>item.freshnessDays*86400000}))};}
export const EMPTY_FEED={updatedAt:'2026-11-01T00:00:00Z',items:[],state:'unavailable' as const};
