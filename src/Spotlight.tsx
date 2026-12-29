import {useEffect,useRef,useState} from 'react'
import {route,photo} from './model.ts'
import {cities} from './cities.ts'

const panoramas:Record<string,string>={
 rome:'Колизей в вечернем свете',
 lisbon:'Жёлтый трамвай на улице Лиссабона',
 paris:'Эйфелева башня в лучах закатного солнца',
 barcelona:'Вид на Барселону из парка Гуэль'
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
  <picture className="spotlight-image" data-city={item.slug}>
   {panoramas[item.slug]&&<source media="(min-width: 761px)" srcSet={photo('banners/'+item.slug)}/>}
   <img src={photo(item.slug)} alt={panoramas[item.slug]??item.alt} loading="lazy"/>
  </picture>
  <div className="spotlight-shade"></div><div className="spotlight-inner">
   <div className="spotlight-top"><span className="spotlight-kicker"><i/>ИДЕЯ ДЛЯ ПОЕЗДКИ</span><span className="spotlight-meta">
    <button type="button" onClick={()=>pause(!paused)}>{paused?'Продолжить':'Пауза'}</button>
    <span id="idea-counter">{String(pos+1).padStart(2,'0')} / {cities.length}</span></span></div>
   <div className="spotlight-main"><h2>{item.name}</h2><div className="spotlight-place"><strong>{item.idea}</strong></div>
    <div className="spotlight-actions"><a className="idea-pick" href={route('cities',item.slug)}>Открыть маршрут</a></div></div>
   <div className="spotlight-rail" ref={rail}>{cities.map((city,i)=><button type="button" key={city.slug} data-city={city.slug} aria-pressed={i===pos}
    className={'spotlight-option'+(i===pos?' is-active':'')} onClick={()=>{pause(true);select(i)}}>
    <img src={photo(city.slug)} loading="lazy" alt=""/>{city.name}</button>)}</div>
  </div></section>
}
