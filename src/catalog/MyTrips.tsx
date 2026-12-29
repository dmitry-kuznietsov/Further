import {useLayoutEffect,useMemo,useState} from 'react'
import {createPortal} from 'react-dom'
import {cities} from '../data/cities.ts'
import type {GuideCity} from '../data/walks.ts'
import {photo,route,english} from '../shared/model.ts'
import {estimate,storageKey,type TripPlan} from '../planner/budget.ts'
import {euros} from '../planner/money.ts'
import {isFavourite,savedPlan} from '../planner/trips.ts'
import {Favourite,useTripChanges} from '../planner/Favourite.tsx'

function destinations(catalog:HTMLElement){
 return cities.map(({slug,name})=>{
  const slot=catalog.querySelector<HTMLElement>('[data-favourite="'+slug+'"]')!
  const walks:string[]=JSON.parse(slot.dataset.walks!)
  return {slug:slug as GuideCity,name,slot,walks}
 })
}
type Destination=ReturnType<typeof destinations>[number]

function Saved({city,plan,refresh}:{city:Destination;plan:TripPlan;refresh:()=>void}){
 const {name,slug,walks}=city
 const url=route('cities',slug)
 const [failed,fail]=useState(false)
 const {days,people,order}=plan
 const count=english?(people===1?'1 traveller':people+' travellers'):people+' чел.'
 function remove(){
  if(!window.confirm(name+' · '+'Удалить план и бюджет? Отмеченные места и избранное сохранятся.'))return
  try{localStorage.removeItem(storageKey(slug));refresh()}
  catch{fail(true)}
 }
 return <li className="saved-trip">
  <img src={photo(slug)} alt="" loading="lazy"/>
  <div className="saved-copy">
   <h4>{name}</h4>
   <span>{days} {days===5?'дней':'дня'} · {count}</span>
   <a className="saved-total" href={url+'#budget'}>{'Бюджет'} · {euros(estimate(plan).total)}</a>
   <p>{'День 1'} · {walks[order[0]]}</p>
   <a className="resume" href={url+'#plan'} aria-label={'Продолжить планирование'+' · '+name}>Продолжить <span aria-hidden="true">→</span></a>
  </div>
  <button type="button" className="remove-trip" onClick={remove} aria-label={'Удалить план и бюджет'+' · '+name} title="Удалить план и бюджет">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>
   </svg>
  </button>
  {failed&&<span role="alert">Браузер не разрешил сохранить изменения.</span>}
 </li>
}

export function MyTrips({catalog}:{catalog:HTMLElement}){
 const {refresh}=useTripChanges()
 // The static catalogue above this section collapses from all cities to nine on startup.
 useLayoutEffect(()=>{
  if(location.hash!=='#trips')return
  const frame=requestAnimationFrame(()=>{
   if(location.hash==='#trips')document.getElementById('trips')?.scrollIntoView({behavior:'instant'})
  })
  return ()=>cancelAnimationFrame(frame)
 },[])
 const all=useMemo(()=>destinations(catalog),[catalog])
 const favourites=all.filter(city=>isFavourite(city.slug))
 const plans=all.flatMap(city=>{
  const plan=savedPlan(city.slug)
  return plan?[{city,plan}]:[]
 })
 const empty=!plans.length&&!favourites.length
 const sideBySide=plans.length>0&&favourites.length>0&&favourites.length<=plans.length*3
 function heart(city:Destination){
  return <Favourite slug={city.slug} name={city.name} active={favourites.includes(city)} refresh={refresh}/>
 }
 return <>
  {all.map(city=>createPortal(heart(city),city.slot,city.slug))}
  <div className="trips-head">
   <div><h2 id="trips-title">Мои поездки<span>.</span></h2>
    <p>{empty?'Нажмите на сердце у города или сохраните маршрут в гиде.':'Планы и избранное хранятся только в этом браузере.'}</p>
   </div>
   <a href="#destinations">Выбрать город <span aria-hidden="true">↑</span></a>
  </div>
  <div className={sideBySide?'trip-columns':undefined}>
   {plans.length>0&&<div>
    <h3>Сохранённые маршруты <span>{plans.length}</span></h3>
    <ul className="saved-list">
     {plans.map(({city,plan})=><Saved key={city.slug} city={city} plan={plan} refresh={refresh}/>)}
    </ul>
   </div>}
   {favourites.length>0&&<div>
    <h3>Избранные города <span>{favourites.length}</span></h3>
    <ul className="favourite-list">
     {favourites.map(city=><li key={city.slug}>
      <a href={route('cities',city.slug)}><img loading="lazy" src={photo(city.slug)} alt=""/>{city.name}</a>
      {heart(city)}
     </li>)}
    </ul>
   </div>}
  </div>
 </>
}
