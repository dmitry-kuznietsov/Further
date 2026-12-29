import {useEffect,useRef,useState} from 'react'
import {duration,pointLink,selectedStops} from './itinerary.ts'
import type {Stop} from './model.ts'
import type {Map as LeafletMap} from 'leaflet'

function WalkMap({chosen,active,focusStop}:{chosen:Stop[];active:string;focusStop:(s:string)=>void}){
 const ref=useRef<HTMLDivElement>(null)
 const [failed,fail]=useState(false)
 useEffect(()=>{
  let disposed=false, map:LeafletMap|undefined
  if(!chosen.length)return
  let loaded=false
  const mount=async()=>{
   const L=await import('leaflet')
   if(disposed||!ref.current)return
   map=L.map(ref.current,{scrollWheelZoom:false,attributionControl:true})
   const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
   })
   tiles.on('tileload',()=>{if(!disposed){loaded=true;fail(false)}})
   tiles.on('tileerror',()=>{if(!disposed&&!loaded)fail(true)})
   tiles.addTo(map)
   const coords=chosen.map(s=>[s.lat,s.lng] as [number,number])
   if(coords.length>1){
    L.polyline(coords,{color:'#106d99',weight:3,dashArray:'6 9',interactive:false}).addTo(map)
    map.fitBounds(coords,{padding:[35,35],maxZoom:16,animate:false})
   }else map.setView(coords[0],16)
   chosen.forEach((s,i)=>{
    const icon=L.divIcon({className:'place-pin'+(s.id===active?' active':''),html:String(i+1),iconSize:[32,32],iconAnchor:[16,16]})
    const marker=L.marker(coords[i],{icon,title:s.name,keyboard:true,alt:s.name}).addTo(map!)
    const label=document.createElement('strong');label.textContent=s.name
    marker.bindPopup(label,{offset:[0,-12],autoPan:false})
    marker.on('click',()=>focusStop(s.id))
    if(s.id===active){
     map!.setView(coords[i],16,{animate:false})
     marker.openPopup()
    }
   })
   map.on('click',()=>focusStop(''))
  }
  fail(false)
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){
    observer.disconnect()
    mount().catch(()=>{if(!disposed)fail(true)})
   }
  },{rootMargin:'350px'})
  observer.observe(ref.current!)
  return ()=>{disposed=true;observer.disconnect();map?.remove()}
 },[chosen,active,focusStop])
 return <div id="walk-map">
  {chosen.length>0?<><div ref={ref} className="map" aria-label="Карта выбранных остановок"/>
  {failed?<p role="status">Карта недоступна. Адреса выбранных мест открываются по ссылкам в списке.</p>:
   <p>Пунктир показывает порядок остановок. Уличный маршрут уточняйте на карте.</p>}</>:
   <div className="map-empty">Отметьте хотя бы одно место, чтобы увидеть его на карте.</div>}
 </div>
}

type PlannerProps={stops?:Stop[];slug:string;days?:{title:string;stops:Stop[]}[]}
export function Planner({stops,slug,days}:PlannerProps){
 const [index,select]=useState(0)
 useEffect(()=>{
  if(!days)return
  const read=()=>{
   const value=Number(new URLSearchParams(location.search).get('day'))
   select(Number.isInteger(value)&&value>0&&value<=days.length?value-1:0)
  }
  read()
  window.addEventListener('popstate',read)
  return ()=>window.removeEventListener('popstate',read)
 },[days])
 function change(i:number){
  select(i)
  const url=new URL(location.href)
  url.searchParams.set('day',String(i+1))
  url.hash='route'
  history.replaceState(history.state,'',url)
 }
 const day=days?.[index]
 const storageKey=index===0?slug:slug+'-day-'+(index+1)
 return <>
  {days&&day&&<div className="daily-walk">
   <div role="group" aria-label="День прогулки">{days.map((d,i)=>
    <button type="button" key={d.title} aria-pressed={i===index} onClick={()=>change(i)}>День {i+1}</button>
   )}</div>
   <h3 aria-live="polite">{day.title}</h3>
  </div>}
  <DayPlanner key={storageKey} stops={day?.stops??stops??[]} slug={storageKey}/>
 </>
}

function DayPlanner({stops,slug}:{stops:Stop[];slug:string}){
 const all=stops.map(s=>s.id)
 const key='further-walk-'+slug
 const [ids,set]=useState(all),[active,focusStop]=useState('')
 const chosen=selectedStops(stops,ids)
 useEffect(()=>{
  try{
   const saved:unknown=JSON.parse(localStorage.getItem(key)||'null')
   if(Array.isArray(saved)&&saved.every(i=>stops.some(s=>s.id===i)))set(saved)
  }catch{}
 },[key,stops])
 function update(next:string[]){
  set(next);focusStop('')
  try{localStorage.setItem(key,JSON.stringify(next))}catch{}
 }
 function locate(stop:Stop){
  if(!ids.includes(stop.id))update([...ids,stop.id])
  focusStop(stop.id)
  document.getElementById('walk-map')?.scrollIntoView({block:'center'})
 }
 return <div className="plan-layout">
   <div className="stop-list">{stops.map(stop=>{
    const checked=ids.includes(stop.id)
    return <article className={'stop'+(active===stop.id?' active':'')} key={stop.id}>
     <label><input type="checkbox" checked={checked} onChange={()=>update(checked?ids.filter(id=>id!==stop.id):[...ids,stop.id])}/>
      <strong>{stop.name}</strong></label>
     <p>{stop.note}</p>
     <div><span>{duration([stop])}</span>
      <button type="button" onClick={()=>locate(stop)} aria-label={'Показать на карте — '+stop.name}>{checked?'На карте':'Добавить на карту'}</button>
      <a target="_blank" rel="noopener noreferrer" href={pointLink(stop)} aria-label={'Открыть в OpenStreetMap — '+stop.name}>OSM</a></div>
    </article>
   })}</div>
   <div className="summary">
    <div className="plan-tools"><h3>Ваша прогулка</h3><button type="button" onClick={()=>update(ids.length===all.length?[]:all)}>{ids.length===all.length?'Снять всё':'Выбрать всё'}</button></div>
    <div className="time" role="status"><strong>{chosen.length} из {all.length}</strong> мест <span>·</span> <strong>{duration(chosen)}</strong> на осмотр</div>
    <p>Примерное время без дороги и очередей.</p>
    <WalkMap chosen={chosen} active={active} focusStop={focusStop}/>
    {active&&<button className="reset-map" onClick={()=>focusStop('')}>Показать весь маршрут</button>}
   </div>
 </div>
}
