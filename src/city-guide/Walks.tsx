import {useCallback,useEffect,useMemo,useRef,useState} from 'react'
import {duration,selectedStops} from '../planner/itinerary.ts'
import {countPlaces} from '../shared/GuideUI.tsx'
import type {Stop} from '../shared/model.ts'
import type {SavedTrip} from '../planner/useSavedTrip.ts'
import {directions} from './routes.ts'
import {useGuide,type Guide} from './guide.ts'
import {plannedDay,walkLabel} from './walkLabel.ts'
import {Icon} from './Icon.tsx'
import {Details} from './Details.tsx'

type Place=Guide['all'][number]
type MapHandle=ReturnType<typeof import('./map.ts').createMap>
type MapProps={list:Stop[];focus:string;select:(id:string)=>void}

function MapBoard({list,focus,select}:MapProps){
 const {mapData,mapTiles,info}=useGuide()
 const node=useRef<HTMLDivElement>(null)
 const [map,ready]=useState<MapHandle>()
 const [error,fail]=useState(false)
 const current=list.find(p=>p.id===focus)
 useEffect(()=>{
  let handle:MapHandle|undefined,disposed=false
  const el=node.current!
  async function load(){
   try{
    const [{createMap},streets]=await Promise.all([import('./map.ts'),mapData.loadStreets()])
    if(!disposed){
     handle=createMap(el,select,()=>fail(true),mapData,mapTiles,streets.default)
     ready(handle)
    }
   }catch{if(!disposed)fail(true)}
  }
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){observer.disconnect();void load()}
  },{rootMargin:'500px'})
  observer.observe(el)
  return ()=>{disposed=true;observer.disconnect();handle?.remove()}
 },[select,mapData,mapTiles])
 useEffect(()=>{map?.update(list)},[map,list])
 useEffect(()=>{map?.focus(focus)},[map,focus,list])
 return <div className="board">
  <div className="mapstage">
   <div id="map" ref={node} aria-label={info.mapLabel} inert={!list.length}/>
   <button id="fit" hidden={!list.length} onClick={()=>{select('');map?.focus('')}} title="Весь маршрут" aria-label="Показать весь маршрут"><Icon id="focus"/></button>
  </div>
  {!!list.length&&<div className="maptools">
   <div><strong>{current?.name||'Карта прогулки'}</strong>
    <p className="caption">{current?duration([current])+' на осмотр':list.length>1?'Пунктир показывает порядок остановок.':'Одно место в прогулке.'}</p>
   </div>
   <a id="directions" href={directions(list)} target="_blank" rel="noopener noreferrer" className="pill primary">Открыть в Google Картах</a>
  </div>}
  {error&&<p role="status" className="caption">Не удалось загрузить карту целиком. Список мест и ссылка на маршрут остаются доступны.</p>}
 </div>
}

function Catalog({open,plan}:{open:(p:Place)=>void;plan:SavedTrip['plan']}){
 const {all,image,categories,category}=useGuide()
 const [filter,set]=useState(categories[0])
 const results=all.filter(({stop})=>filter===categories[0]||category[stop.id]===filter)
  .sort((a,b)=>plan.order.indexOf(a.day)-plan.order.indexOf(b.day))
 return <div id="all">
  <div className="filterrow">
   <div id="filters" role="group" aria-label="Категории мест">
    {categories.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>set(c)}>{c}</button>)}
   </div>
   <span id="found" aria-live="polite">{countPlaces(results.length)}</span>
  </div>
  <div id="results">{results.map(({stop,day})=>
   <button className="spot" key={stop.id} onClick={()=>open({stop,day})} aria-haspopup="dialog">
    <img src={image(stop.id)} alt="" loading="lazy"/><span>{walkLabel(plannedDay(plan,day))} · {duration([stop])}</span><strong>{stop.name}</strong>
   </button>)}</div>
 </div>
}

export function Walks({trip,onAdd}:{trip:SavedTrip;onAdd:(walk:number)=>void}){
 const {days,cards,allIds,dayIndex,image}=useGuide()
 const {plan,selected,changeStops,stopError}=trip
 const [requested,setRequested]=useState<number|null>(null)
 // Follow the first planned walk until a specific walk is requested by name or URL.
 const index=requested??plan.order[0]
 const slot=plan.order.indexOf(index)
 const day=plannedDay(plan,index)
 const [catalog,show]=useState(false)
 const [focus,select]=useState('')
 const [detail,open]=useState<Place|null>(null)
 const row=useRef<HTMLDivElement>(null)
 const walk=days[index], tip=cards[index].tip
 const itineraries=useMemo(()=>days.map((walk,i)=>selectedStops(walk.stops,selected[i])),[days,selected])
 const list=itineraries[index]
 const choose=useCallback((i:number)=>{
  setRequested(i);select('');show(false)
  const url=new URL(location.href)
  url.searchParams.set('day',String(i+1));url.hash='route'
  if(url.href!==location.href)history.pushState(history.state,'',url)
 },[])
 useEffect(()=>{
  const read=()=>{
   setRequested(new URLSearchParams(location.search).has('day')?dayIndex(location.search):null)
   select('');show(false);open(null)
  }
  read()
  // Keep the draft budget and place selections when opening a day from the plan or season tips.
  function followDay(event:MouseEvent){
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
   const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href$="#route"]'):null
   if(!link||link.target||link.hasAttribute('download'))return
   const url=new URL(link.href)
   if(url.origin!==location.origin||url.pathname!==location.pathname)return
   if(link.getAttribute('href')==='#route'||!url.searchParams.has('day')){show(false);return}
   event.preventDefault()
   choose(dayIndex(url.search))
   requestAnimationFrame(()=>{
    document.getElementById('routes-title')?.focus({preventScroll:true})
    document.getElementById('route')?.scrollIntoView()
   })
  }
  document.addEventListener('click',followDay)
  window.addEventListener('popstate',read)
  return ()=>{
   document.removeEventListener('click',followDay)
   window.removeEventListener('popstate',read)
  }
 },[choose,dayIndex])
 useEffect(()=>{
  if(requested===null)select('')
 },[requested,index])
 useEffect(()=>{
  const el=row.current
  if(!el||catalog||el.scrollWidth<=el.clientWidth)return
  const card=el.children[slot] as HTMLElement
  const left=card.getBoundingClientRect().left-el.getBoundingClientRect().left+el.scrollLeft
  el.scrollTo({left:left-(el.clientWidth-card.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 },[slot,index,catalog])
 function update(i:number,ids:string[]){
  changeStops(i,ids)
  select('')
 }
 function toggle(i:number,id:string){
  const ids=selected[i]
  update(i,ids.includes(id)?ids.filter(p=>p!==id):[...ids,id])
 }
 function locate(stop:Stop){
  if(!selected[index].includes(stop.id))toggle(index,stop.id)
  select(stop.id)
  requestAnimationFrame(()=>{
   const el=document.getElementById('map')!
   const rect=el.getBoundingClientRect()
   const headerBottom=document.getElementById('top')!.getBoundingClientRect().bottom
   if(rect.top<headerBottom||rect.bottom>window.innerHeight)
    el.scrollIntoView({block:rect.height>window.innerHeight-headerBottom?'start':'center'})
  })
 }
 function go({day:i,stop}:Place){
  open(null);choose(i)
  if(selected[i].includes(stop.id))select(stop.id)
  requestAnimationFrame(()=>{
   const el=document.getElementById('place-'+stop.id)
   el?.querySelector<HTMLButtonElement>('button.name')?.focus({preventScroll:true})
   el?.scrollIntoView({block:'center'})
  })
 }
 const full=list.length===walk.stops.length
 return <section className="section" id="route" aria-labelledby="routes-title">
  <div className="section-head">
   <h2 id="routes-title" tabIndex={-1}>Что <span>посмотреть?</span></h2>
   <div className="choices" id="views" role="group" aria-label="Вид путеводителя">
    <button aria-pressed={!catalog} onClick={()=>show(false)}><Icon id="cal"/>По дням</button>
    <button aria-pressed={catalog} onClick={()=>show(true)}><Icon id="tiles"/>Все места</button>
   </div>
  </div>
  {catalog&&<Catalog open={open} plan={plan}/>}
  <div id="days" hidden={catalog} ref={row} role="group" aria-label="Выберите прогулку">
   {plan.order.map(i=><button key={i} data-walk={i+1} className="day" aria-controls="itinerary" aria-pressed={index===i}
    onClick={()=>{
     choose(i)
     if(document.getElementById('itinerary')!.getBoundingClientRect().top>window.innerHeight*.64)
      document.getElementById('route')?.scrollIntoView()
    }}>
    <img src={image(cards[i].photo)} alt=""/>
    <span className="badge">{walkLabel(plannedDay(plan,i))}</span>
    <span className="day-bottom"><strong>{cards[i].title}</strong>
     <span className="meta">{countPlaces(itineraries[i].length)}<span>·</span>{itineraries[i].length?duration(itineraries[i]):'0 мин'}</span>
    </span>
   </button>)}
  </div>
  {!catalog&&<div id="itinerary">
   <div id="list">
    <div className="day-head" aria-live="polite">
     <div className="day-status">
      <div className="smalltitle">{walkLabel(day)}</div>
      {day===null&&<button type="button" className="add-walk" aria-haspopup="dialog" onClick={()=>onAdd(index)}>
       <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>Добавить в план
      </button>}
     </div>
     <h3>{walk.title}</h3><p>{walk.overview}</p>
    </div>
    <div className="list-tools">
     <strong role="status">{countPlaces(list.length)} · {list.length?duration(list):'0 мин'} на осмотр</strong>
     <button className="link" onClick={()=>update(index,full?[]:allIds[index])}>{full?'Снять всё':'Выбрать всё'}</button>
    </div>
    <ol id="stops">{walk.stops.map(p=>{
     const n=list.indexOf(p),checked=n>=0
     const details=()=>open({stop:p,day:index})
     return <li id={'place-'+p.id} key={p.id} className={!checked?'off':p.id===focus?'highlight':''}>
      <button className="thumbnail" aria-haspopup="dialog" aria-label={'Подробнее о месте — '+p.name} data-number={checked?n+1:''} onClick={details}>
       <img src={image(p.id)} alt="" loading="lazy"/>
      </button>
      <div className="stop-text">
       <button className="name" aria-haspopup="dialog" onClick={details}>{p.name}</button><p>{p.note}</p>
       <div className="stop-buttons"><span><Icon id="clock"/>{duration([p])}</span>
        <button className="locate link" aria-label={(checked?'Показать на карте — ':'Добавить на карту — ')+p.name} onClick={()=>locate(p)}>
         <Icon id="pin"/><span>{checked?'На карте':'Добавить на карту'}</span>
        </button>
       </div>
      </div>
      <button className="toggle" aria-pressed={checked} aria-label={'Включить в прогулку — '+p.name} onClick={()=>toggle(index,p.id)}><Icon id="check"/></button>
     </li>
    })}</ol>
    <p id="time-note" className="caption">Указано время на осмотр без дороги и очередей. Выбор мест сохраняется в этом браузере для каждой прогулки отдельно.</p>
   </div>
   <div id="mapcol">
    {list.length?<MapBoard list={list} focus={focus} select={select}/>:<div className="board"><div className="mapstage">
     <div id="empty" style={{position:'relative'}}><h4>Карта пока пуста</h4>
      <p>Выберите места для прогулки из списка.</p><button className="pill primary" onClick={()=>update(index,allIds[index])}>Вернуть все места</button>
     </div></div></div>}
    <div className="walktip">
     <h4>{tip[0]}</h4><p>{tip[1]}</p>
     {walk.link&&<a className="source" href={walk.link[1]} target="_blank" rel="noreferrer">{walk.link[0]}</a>}
    </div>
   </div>
  </div>}
  {detail&&<Details stop={detail.stop} day={plannedDay(plan,detail.day)} included={selected[detail.day].includes(detail.stop.id)}
   close={()=>open(null)} go={()=>go(detail)} toggle={()=>toggle(detail.day,detail.stop.id)}/>}
  {stopError&&<div id="notice" role="status">Браузер блокирует сохранение. Выбор действует до перезагрузки.</div>}
 </section>
}
