import {useEffect,useRef,useState} from 'react'
import {route,photo} from '../shared/model.ts'
import {cities} from '../data/cities.ts'

const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

export function Spotlight(){
 const [target,select]=useState(0),[paused,pause]=useState(false),[visible,show]=useState(false)
 const [{pos,previous},display]=useState<{pos:number;previous:number|null}>({pos:0,previous:null})
 const container=useRef<HTMLElement>(null),rail=useRef<HTMLDivElement>(null)
 const standby=useRef<HTMLImageElement>(null)
 const item=cities[pos],playing=visible&&!paused
 // Keep each photo paired with its own crop. The second layer holds either
 // the outgoing frame during a fade or the next image to decode.
 const preload=playing?(pos+1)%cities.length:null
 const other=previous??(target!==pos?target:preload)
 useEffect(()=>{
   pause(reducedMotion())
   const observer=new IntersectionObserver(([e])=>show(e.isIntersecting),{threshold:.35})
   observer.observe(container.current!)
   return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  if(!playing)return
  const timer=setInterval(()=>{if(!document.hidden)select(p=>(p+1)%cities.length)},7000)
  return ()=>clearInterval(timer)
 },[playing])
 useEffect(()=>{
   if(target===pos||previous!==null)return
   let cancelled=false
   const image=standby.current!
   image.decode().then(()=>{
    if(!cancelled)display({pos:target,previous:reducedMotion()?null:pos})
   },()=>{
    if(!cancelled)select(pos)
   })
   return ()=>{cancelled=true}
 },[target,pos,previous])
 useEffect(()=>{
   const row=rail.current!,option=row.children[target] as HTMLElement
   function reveal(smooth:boolean){
    const bounds=row.getBoundingClientRect(),button=option.getBoundingClientRect()
    const left=button.left<bounds.left-1?button.left-bounds.left:
     button.right>bounds.right+1?button.right-bounds.right:0
    if(left)row.scrollBy({left,behavior:smooth?'smooth':'instant'})
   }
   reveal(!reducedMotion())
   // A narrower rail can lose its last visible thumbnail at a breakpoint.
   let width=row.clientWidth
   const resize=new ResizeObserver(()=>{
    if(width===row.clientWidth)return
    width=row.clientWidth
    reveal(false)
   })
   resize.observe(row)
   return ()=>resize.disconnect()
 },[target])
 return <section className="spotlight shell" aria-label="Идеи для поездки" ref={container}>
  {[pos,other].map(index=>{
   if(index===null)return null
   const city=cities[index],current=index===pos,entering=current&&previous!==null
   const state=entering?' is-entering':current?'':index===previous?' is-previous':' is-pending'
   return <picture key={city.slug} data-city={city.slug} aria-hidden={!current}
    className={'spotlight-image'+state}
    onAnimationEnd={entering?()=>display({pos,previous:null}):undefined}>
    <source media="(min-width: 761px)" srcSet={photo('banners/'+city.slug)}/>
    <img ref={current?null:standby} src={photo(city.slug)} alt={current?city.alt:''} loading={current?'lazy':'eager'}/>
   </picture>
  })}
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
