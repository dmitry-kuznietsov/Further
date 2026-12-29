import {test} from 'node:test'
import assert from 'node:assert/strict'
import {addDays,monthGrid,withDeparture} from '../src/flights/flightDates.ts'

test('flight calendar starts on Monday and has a correct leap day',()=>{
 const monday=monthGrid(2026,5)
 assert.equal(monday.offset,0)
 const sunday=monthGrid(2026,1)
 assert.equal(sunday.offset,6)
 assert.equal(sunday.days.length,28)
 assert.equal(monthGrid(2028,1).days.at(-1),'2028-02-29')
 assert.equal(addDays('2028-02-29',1),'2028-03-01')
})

test('calendar navigation crosses the new year in both directions',()=>{
 assert.deepEqual(monthGrid(2027,-1),monthGrid(2026,11))
 assert.deepEqual(monthGrid(2026,12),monthGrid(2027,0))
 assert.equal(addDays('2027-01-01',-1),'2026-12-31')
})

test('departure retains a valid return or moves it one week forward',()=>{
 for(const back of ['2026-12-29','2027-01-20']){
  assert.deepEqual(withDeparture('2026-12-29',back),{out:'2026-12-29',back})
 }
 for(const back of ['','2026-12-28']){
  assert.deepEqual(withDeparture('2026-12-29',back),{out:'2026-12-29',back:'2027-01-05'})
 }
 assert.equal(withDeparture('2027-03-25','').back,'2027-04-01')
 assert.equal(withDeparture('2027-10-28','').back,'2027-11-04')
})
