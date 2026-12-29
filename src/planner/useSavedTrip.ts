import {useEffect,useMemo,useState} from 'react'
import {newPlan,storageKey,updatePlan,type TripPlan} from './budget.ts'
import {savedPlan} from './trips.ts'
import {routeData,selection} from '../city-guide/routes.ts'
import type {GuideCity} from '../data/walks.ts'

export function useSavedTrip(slug:GuideCity){
 const key=storageKey(slug)
 const [plan,set]=useState(()=>newPlan(slug))
 const [saved,remember]=useState<TripPlan>()
 const [error,fail]=useState(false)
 const {days,walkKey,allIds}=useMemo(()=>routeData(slug),[slug])
 const [selected,setSelected]=useState(allIds)
 const [stopError,failStops]=useState(false)
 useEffect(()=>{
  const previous=savedPlan(slug)
  set(previous??newPlan(slug))
  remember(previous)
  fail(false)
  failStops(false)
  setSelected(days.map(({stops},i)=>{
   try{return selection(stops,JSON.parse(localStorage.getItem(walkKey(i))||'null'))}
   catch{return allIds[i]}
  }))
 },[key,slug,allIds,days,walkKey])

 // Other tabs may edit or remove a saved trip. Keep any unsaved edits here.
 useEffect(()=>{
  function sync(){
   const latest=savedPlan(slug)
   if(JSON.stringify(saved)===JSON.stringify(latest))return
   set(p=>JSON.stringify(p)===JSON.stringify(saved??newPlan(slug))?latest??newPlan(slug):p)
   remember(latest)
  }
  const changed=(e:StorageEvent)=>{if(!e.key||e.key===key)sync()}
  const restored=(e:PageTransitionEvent)=>{if(e.persisted)sync()}
  window.addEventListener('storage',changed)
  window.addEventListener('pageshow',restored)
  return ()=>{
   window.removeEventListener('storage',changed)
   window.removeEventListener('pageshow',restored)
  }
 },[slug,key,saved])

 // Walk selections persist independently of trip length and the saved budget.
 function changeStops(i:number,ids:string[]){
  setSelected(old=>old.map((prev,index)=>index===i?ids:prev))
  try{localStorage.setItem(walkKey(i),JSON.stringify(ids));failStops(false)}
  catch{failStops(true)}
 }
 function change(patch:Partial<TripPlan>){
  set(p=>updatePlan(p,patch))
  fail(false)
 }
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify(plan))
   remember(plan);fail(false)
  }catch{fail(true)}
 }
 function remove(){
  try{localStorage.removeItem(key);remember(undefined);fail(false)}
  catch{fail(true)}
 }
 return {plan,change,save,remove,saved,error,active:JSON.stringify(saved)===JSON.stringify(plan),
  selected,changeStops,stopError}
}

export type SavedTrip=ReturnType<typeof useSavedTrip>
