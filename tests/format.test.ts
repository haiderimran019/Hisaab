import test from 'node:test';
import assert from 'node:assert/strict';
import {fmt,num,dateLabel} from '../src/format.ts';

test('PKR display uses PKR, thin space and consistent decimals',()=>{
 assert.equal(fmt(150000),'PKR\u20091,50,000.00');
 assert.equal(fmt(10750.98),'PKR\u200910,750.98');
 assert.equal(fmt(20000000),'PKR\u20092,00,00,000.00');
 assert.equal(num(150000.25),'1,50,000.25');
});

test('display dates are unambiguous day month year with UTC calendar boundaries preserved',()=>{
 assert.equal(dateLabel('2026-07-01'),'01 Jul 2026');
 assert.equal(dateLabel('2027-06-30'),'30 Jun 2027');
});

test('negative and large amounts retain sign, decimals and all digits',()=>{assert.equal(fmt(-0.5),'PKR\u2009−0.50');assert.equal(fmt(1234567890123.45),'PKR\u200912,34,56,78,90,123.45');assert.equal(fmt(12,'USD'),'USD\u200912.00');});

test('computed timestamps use the Pakistan calendar date across midnight',async()=>{const {timestampLabel}=await import('../src/format.ts');assert.match(timestampLabel('2026-10-31T20:00:00Z'),/01 Nov 2026/);});
