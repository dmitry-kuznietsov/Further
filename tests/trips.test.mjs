import assert from 'node:assert/strict'
import {test} from 'node:test'
import {favouriteKey,isFavourite,savedPlan} from '../src/planner/trips.ts'
import {newPlan,storageKey,estimate} from '../src/planner/budget.ts'

test('My trips keeps favourites and itineraries independent, including old and damaged saves',t=>{
 const items=new Map()
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 t.after(()=>{
  if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor)
  else delete globalThis.localStorage
 })
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>items.get(key)??null}})
 const plan={...newPlan('porto'),days:5,people:3,order:[4,3,2,1,0]}
 const key=storageKey('porto'),heart=favouriteKey('porto')
 items.set(key,JSON.stringify(plan))
 items.set(heart,'1')
 items.set(storageKey('lisbon'),'{broken')
 assert.equal(isFavourite('porto'),true)
 assert.equal(isFavourite('lisbon'),false)
 assert.equal(savedPlan('lisbon'),undefined)
 assert.deepEqual(savedPlan('porto'),plan)
 items.delete(heart)
 assert.equal(isFavourite('porto'),false)
 assert.equal(estimate(savedPlan('porto')).total,estimate(plan).total)
 items.set(key,JSON.stringify({...plan,order:undefined}))
 assert.deepEqual(savedPlan('porto').order,[0,1,2,3,4])
 items.set(key,JSON.stringify({...plan,people:15}))
 assert.equal(savedPlan('porto'),undefined)
 items.set(heart,'1')
 items.delete(key)
 assert.equal(isFavourite('porto'),true)
 assert.equal(savedPlan('porto'),undefined)
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Storage disabled')}})
 assert.equal(isFavourite('porto'),false)
 assert.equal(savedPlan('porto'),undefined)
})
