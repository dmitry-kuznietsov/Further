import {useEffect,useRef,useState} from 'react'
import {catalogUrl,route,photo,type City} from './model.ts'
import {cities} from './cities.ts'
import {countries} from './countries.ts'
import './catalog.css'

// Keep the first appearance of each country and place its other cities next to it.
const order=[...new Set(cities.map(city=>city.country))]
const destinations=order.flatMap(country=>cities.filter(city=>city.country===country))

function CityCard({city}:{city:City}){
 const country=countries.find(c=>c.slug===city.country)!
 return <a className={'travel-card tone-'+city.tone} href={route('cities',city.slug)} id={'city-'+city.slug}
  aria-label={'Открыть гид — '+city.name} aria-describedby={'detail-'+city.slug+' meta-'+city.slug}>
   <img loading="lazy" src={photo(city.slug)} alt={city.alt}/>
   <div><h3>{city.name}</h3>
    <p id={'detail-'+city.slug}>{city.description}</p>
    <small id={'meta-'+city.slug}>{country.name} · {city.dayCount?'1–'+city.dayCount+' дней':'1 день'}</small>
   </div>
 </a>
}

export function Catalog(){
 useEffect(()=>{
  let frame=0
  function restore(){
   cancelAnimationFrame(frame)
   const url=new URL(location.href)
   if(url.searchParams.has('country')||url.searchParams.has('view')){
    url.searchParams.delete('country')
    url.searchParams.delete('view')
    history.replaceState(history.state,'',url)
   }
   const saved=history.state?.catalog
   if(saved?.card&&location.hash==='#destinations'){
    frame=requestAnimationFrame(()=>{
     const card=document.getElementById(saved.card)
     if(!card)return
     card.focus({preventScroll:true})
     window.scrollTo({top:saved.y,behavior:'instant'})
    })
   }
  }
  restore()
  window.addEventListener('popstate',restore)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('popstate',restore)}
 },[])
 return <>
  <div className="catalog-heading">
   <p className="eyebrow muted">{cities.length} городов · {order.length} стран</p>
   <h2 id="catalog-title">Города <em>Европы.</em></h2>
  </div>
  <div className="travel-grid" onClick={e=>{
   const card=(e.target as Element).closest('a')
   if(!card||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
   history.replaceState({...history.state,catalog:{y:window.scrollY,card:card.id}},'',catalogUrl())
  }}>
   {destinations.map(city=><CityCard key={city.slug} city={city}/>)}
  </div>
 </>
}

export function Spotlight(){
 const [pos,select]=useState(0),[paused,pause]=useState(false),[visible,show]=useState(false)
 const container=useRef<HTMLElement>(null),rail=useRef<HTMLDivElement>(null)
 const item=cities[pos]
 useEffect(()=>{
   pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
   const observer=new IntersectionObserver(([e])=>show(e.isIntersecting),{threshold:.35})
   observer.observe(container.current!)
   return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  if(!visible||paused)return
  const timer=setInterval(()=>{if(!document.hidden)select(p=>(p+1)%cities.length)},7000)
  return ()=>clearInterval(timer)
 },[paused,visible])
 useEffect(()=>{
   const row=rail.current!,active=row.children[pos] as HTMLElement
   row.scrollTo({left:active.getBoundingClientRect().left-row.getBoundingClientRect().left+row.scrollLeft-(row.clientWidth-active.offsetWidth)/2,behavior:paused?'instant':'smooth'})
 },[pos,paused])
 return <section className="spotlight shell" aria-label="Идеи для поездки" ref={container}>
  <div className="spotlight-image"><img src={photo(item.slug)} alt={item.alt} loading="lazy"/></div>
  <div className="spotlight-shade"></div><div className="spotlight-inner">
   <div className="spotlight-top"><span className="spotlight-kicker"><i/>ИДЕЯ ДЛЯ ПОЕЗДКИ</span><span className="spotlight-meta">
    <button type="button" onClick={()=>pause(!paused)}>{paused?'Продолжить':'Пауза'}</button>
    <span id="idea-counter">{String(pos+1).padStart(2,'0')} / {cities.length}</span></span></div>
   <div className="spotlight-main"><h2>{item.name}</h2><div className="spotlight-place"><strong>{item.idea}</strong></div>
    <div className="spotlight-actions"><a className="idea-pick" href={route('cities',item.slug)}>Открыть маршрут</a></div></div>
   <div className="spotlight-rail" ref={rail}>{cities.map((city,i)=><button type="button" key={city.slug} aria-pressed={i===pos}
    className={'spotlight-option'+(i===pos?' is-active':'')} onClick={()=>{pause(true);select(i)}}>
    <img src={photo(city.slug)} loading="lazy" alt=""/>{city.name}</button>)}</div>
  </div></section>
}
