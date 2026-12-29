import {test} from 'node:test'
import assert from 'node:assert/strict'
import {defaultOrder,moveDay,replaceWalk} from '../src/planner/schedule.ts'
import {estimate,newPlan,restorePlan,storageKey,updatePlan} from '../src/planner/budget.ts'
import {routeData} from '../src/city-guide/routes.ts'

test('a replacement swaps the requested walk into the slot, including from outside the trip',()=>{
 const order=Object.freeze([3,0,4,1,2])
 assert.deepEqual(replaceWalk(order,0,2),[2,0,4,1,3])
 assert.deepEqual(replaceWalk(order,1,3),[0,3,4,1,2])
 assert.deepEqual(replaceWalk(order,4,2),order)
})

test('moving a day shifts intervening walks and leaves the original order untouched',()=>{
 const order=Object.freeze([3,0,4,1,2])
 assert.deepEqual(moveDay(order,0,3),[0,4,1,3,2])
 assert.deepEqual(moveDay(order,4,1),[3,2,0,4,1])
 assert.deepEqual(moveDay(order,2,2),order)
 for(const bad of [-1,5,1.5,NaN,'2']){
  for(const change of [replaceWalk,moveDay]){
   assert.deepEqual(change(order,bad,2),order)
   assert.deepEqual(change(order,2,bad),order)
  }
 }
})

test('shortening a trip preserves hidden days, expenses and the explicitly saved snapshot',()=>{
 const original=newPlan('paris')
 assert.deepEqual(original.order,[0,1,2,3,4])
 assert.notEqual(original.order,defaultOrder())
 const five=updatePlan(original,{days:5,order:moveDay(original.order,4,0)})
 const two=updatePlan(five,{days:2})
 assert.deepEqual(two.order.slice(0,two.days),[4,0])
 const edited=updatePlan(two,{order:replaceWalk(two.order,1,2)})
 assert.deepEqual(estimate(two),estimate(edited))
 const saved=restorePlan(JSON.parse(JSON.stringify(edited)))
 assert.deepEqual(saved,edited)
 const draft=updatePlan(saved,{days:5,people:4,prices:{...saved.prices,flight:76}})
 assert.deepEqual(draft.order,[4,2,1,0,3])
 const changed=updatePlan(draft,{order:moveDay(draft.order,0,2)})
 assert.deepEqual(changed.order,[2,1,4,0,3])
 assert.deepEqual(updatePlan(changed,saved),edited)
 assert.deepEqual(original,newPlan('paris'))
})

test('legacy plans and malformed orders keep the full valid budget',()=>{
 const budget={days:2,people:6,prices:{room:0,food:25,transit:9,sights:42,flight:121}}
 const expected={...budget,order:[0,1,2,3,4]}
 assert.deepEqual(restorePlan(budget),expected)
 for(const order of [null,{},'43210',[],[4,1],[0,1,2,3,4,5],[0,1,2,4,4],
  [0,1,2,3,-1],[0,1,2,3,5],[0,1,2,3,'4'],[0,1,2,3,3.5],[0,1,,3,4]]){
  assert.deepEqual(restorePlan({...budget,order}),expected)
  assert.deepEqual(updatePlan(expected,{order}),expected)
 }
 for(const invalid of [null,{...expected,days:4},{...expected,people:0},
  {...expected,prices:{...budget.prices,flight:-1}}])assert.equal(restorePlan(invalid),undefined)
})

test('reordered slots still reference the original walk and its own saved places',()=>{
 const {walkKey,allIds}=routeData('paris')
 const order=replaceWalk(defaultOrder(),0,4)
 assert.equal(storageKey('paris'),'further-france-trip-paris')
 assert.equal(walkKey(order[0]),'further-walk-paris-day-5')
 assert.equal(walkKey(order[4]),'further-walk-paris')
 assert.equal(allIds[order[4]][0],'notre-dame')
})
