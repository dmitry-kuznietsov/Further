import {useEffect,useRef,useState} from 'react'
import {base,route,photo,type City,type Country} from './model.ts'
import {cities} from './cities.ts'
import {countries} from './countries.ts'

export function Card({city,country}:{city?:City;country?:Country}) {
 const choices=country?cities.filter(c=>c.country===country.slug):[]
 const cover=city||choices[0], place=country||cover
 const detail=country?choices.map(c=>c.name).join(' · '):countries.find(c=>c.slug===cover.country)!.name+' · 1 день'
 return <a className={'travel-card tone-'+cover.tone} href={route(country?'countries':'cities',place.slug)}
  aria-label={(country?'Открыть страну — ':'Открыть гид — ')+place.name}>
   <img loading="lazy" src={photo(cover.slug)} alt={cover.alt}/>
   <div><h3>{place.name}<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></h3>
   <p>{country?country.intro:cover.description}</p><small>{detail}</small></div>
 </a>
}

export function Catalog(){
 const [mode,choose]=useState('countries')
 useEffect(()=>{
  const restore=()=>{
   const p=new URLSearchParams(location.search)
   choose(p.get('view')==='cities'?'cities':'countries')
   const saved=history.state?.catalog
   if(saved&&location.hash==='#destinations'){
    requestAnimationFrame(()=>{const card=document.querySelector<HTMLAnchorElement>('a.travel-card[href="'+saved.path+'"]')
      card?.focus({preventScroll:true});window.scrollTo({top:saved.y,behavior:'instant'})})
   }
  }
  restore();window.addEventListener('popstate',restore)
  return ()=>window.removeEventListener('popstate',restore)
 },[])
 function filter(next:string){
  choose(next)
  history.replaceState(null,'',base+(next==='cities'?'?view=cities':'')+'#destinations')
 }
 return <><div className="catalog-heading"><div><p className="eyebrow muted">КОЛЛЕКЦИЯ НАПРАВЛЕНИЙ</p>
  <h2>Европа <em>на выходные.</em></h2>
  <p>{mode==='countries'?'Выберите страну, чтобы сравнить города и найти маршрут для прогулки.':'Откройте город, чтобы собрать маршрут на день и выбрать аэропорт.'}</p>
 </div>
 <div role="group" aria-label="Что посмотреть" className="region-filters">{['countries','cities'].map(key=>
  <button type="button" className={'filter'+(key===mode?' is-active':'')} aria-pressed={key===mode}
   key={key} onClick={()=>filter(key)}>{key==='countries'?'Страны':'Города'} <span>{key==='countries'?countries.length:cities.length}</span></button>)}</div></div>
 <div className="travel-grid" onClick={e=>{
  const card=(e.target as Element).closest('a')
  if(!card||e.metaKey||e.ctrlKey||e.shiftKey)return
  history.replaceState({catalog:{y:window.scrollY,path:card.getAttribute('href')}},'',base+(mode==='cities'?'?view=cities':'')+'#destinations')
 }}>{mode==='countries'?countries.map(c=><Card key={c.slug} country={c}/>):cities.map(c=><Card key={c.slug} city={c}/>)}</div></>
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
