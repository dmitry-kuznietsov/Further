import {useEffect,useState} from 'react'
import {lastCity,newPlan,storageKey,validPlan,type TripPlan} from './budget.ts'
import type {GuideCity} from './walks.ts'

export function useSavedTrip(slug:GuideCity){
 const [plan,set]=useState(()=>newPlan(slug))
 const [saved,remember]=useState<TripPlan>()
 const [error,fail]=useState(false)
 const key=storageKey(slug)
 useEffect(()=>{
  try{
   const previous:unknown=JSON.parse(localStorage.getItem(key)||'null')
   if(validPlan(previous)){set(previous);remember(previous)}
  }catch{}
 },[key])
 function change(patch:Partial<TripPlan>){
  set(p=>({...p,...patch}))
  fail(false)
 }
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify(plan))
   if(slug==='madrid'||slug==='barcelona')localStorage.setItem(lastCity,slug)
   remember(plan);fail(false)
  }catch{fail(true)}
 }
 function remove(){
  try{localStorage.removeItem(key);remember(undefined);fail(false)}
  catch{fail(true)}
 }
 return {plan,change,save,remove,saved,error,active:JSON.stringify(saved)===JSON.stringify(plan)}
}
