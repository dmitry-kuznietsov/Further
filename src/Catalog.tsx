import {useEffect,useRef,useState} from 'react'
import {catalogUrl,route,photo,type City} from './model.ts'
import {cities} from './cities.ts'
import {countries} from './countries.ts'
import './catalog.css'

const filters=[...countries].sort((a,b)=>a.name.localeCompare(b.name,'ru'))
const topics=['Прогулки','Районы','Еда']
const comparison:Record<string,string[]>={
 barcelona:[
  'Осмотрите Саграда Фамилия и Готический квартал. Закат встретьте на пляже Барселонета.',
  'Из Эль-Борна легко дойти до порта и старого города. К домам Гауди ближе Эшампле.',
  'Хлеб с помидорами и оливковым маслом, а к кофе — крема каталана с карамельной корочкой.'
 ],
 madrid:[
  'Посмотрите картины Гойи в Прадо, обойдите пруд в Ретиро и поужинайте в Ла-Латине.',
  'В Лас-Летрас удобно жить рядом с музеями. Для поздних ужинов в тапас-барах выбирайте Ла-Латину.',
  'Чуррос с горячим шоколадом на завтрак, а у Пласа-Майор — багет с жареными кольцами кальмара.'
 ]
}

function CityCard({city,detail}:{city:City;detail:string}){
 const country=countries.find(c=>c.slug===city.country)!
 return <a className={'travel-card tone-'+city.tone} href={route('cities',city.slug)} id={'city-'+city.slug}
  aria-label={'Открыть гид — '+city.name} aria-describedby={'detail-'+city.slug+' meta-'+city.slug}>
   <img loading="lazy" src={photo(city.slug)} alt={city.alt}/>
   <div><h3>{city.name}</h3>
    <p id={'detail-'+city.slug}>{detail}</p>
    <small id={'meta-'+city.slug}>{country.name} · {city.dayCount?'1–'+city.dayCount+' дней':'1 день'}</small>
   </div>
 </a>
}

function countryFromUrl(){
 const url=new URL(location.href)
 const country=url.searchParams.get('country')
 const current=filters.find(c=>c.slug===country)
 if(url.searchParams.has('view')||country!==null&&!current){
  url.searchParams.delete('view')
  if(!current)url.searchParams.delete('country')
  history.replaceState(history.state,'',url)
 }
 return current?.slug??''
}

export function Catalog(){
 const [country,select]=useState('')
 const [topic,choose]=useState(0)
 const picker=useRef<HTMLSelectElement>(null)
 const results=country?cities.filter(c=>c.country===country):cities
 const compare=country==='spain'
 const single=results.length===1
 const count=results.length
 useEffect(()=>{
  let frame=0
  function restore(){
   cancelAnimationFrame(frame)
   select(countryFromUrl())
   const saved=history.state?.catalog
   choose(saved?.topic??0)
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
 function filter(next:string){
  if(next===country)return
  history.pushState(null,'',catalogUrl(next||undefined))
  select(next)
  choose(0)
 }
 return <>
  <div className="catalog-heading">
   <div>
    <p className="eyebrow muted" role="status">{country
      ?(single?'1 город':count+' города')+' из '+cities.length
      :cities.length+' городов · '+filters.length+' стран'}</p>
    <h2 id="catalog-title">Города <em>Европы.</em></h2>
   </div>
   <div className="catalog-filters">
    <label className="country-picker">
     <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>
     </svg>
     <select ref={picker} aria-label="Страна" value={country} onChange={e=>filter(e.target.value)}>
      <option value="">Все страны</option>
      {filters.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}
     </select>
    </label>
    {country&&<button type="button" className="catalog-reset" onClick={()=>{filter('');picker.current?.focus()}}>Все страны</button>}
   </div>
  </div>
  {compare&&<div className="compare-topics" role="group" aria-label="Сравнить Барселону и Мадрид">
   {topics.map((name,i)=><button type="button" key={name} aria-pressed={i===topic}
    onClick={()=>{choose(i);history.replaceState({...history.state,catalog:{topic:i}},'')}}>{name}</button>)}
  </div>}
  <div className={'travel-grid'+(compare?' compare-cities':single?' one-city':'')} aria-live={compare?'polite':undefined} onClick={e=>{
   const card=(e.target as Element).closest('a')
   if(!card||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
   history.replaceState({...history.state,catalog:{y:window.scrollY,card:card.id,topic}},'',catalogUrl(country||undefined))
  }}>
   {results.map(city=><CityCard key={city.slug} city={city}
    detail={compare?comparison[city.slug]?.[topic]??city.description:single?city.idea:city.description}/>)}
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
