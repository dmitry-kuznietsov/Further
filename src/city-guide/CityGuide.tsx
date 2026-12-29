import {useEffect,useRef,useState} from 'react'
import {base,route} from '../model.ts'
import {Brand,ThemeControl} from '../GuideUI.tsx'
import {Budget} from '../Budget.tsx'
import {lastCity,newPlan,storageKey,validPlan,type TripPlan} from '../budget.ts'
import {transfers} from '../transfers.ts'
import {GuideContext,useGuide,type Guide} from './guide.ts'
import {Icon,Symbols} from './Icon.tsx'
import {Walks} from './Walks.tsx'
import {Credits} from './Details.tsx'

const spain=route('countries','spain')
function Header(){
 const {info}=useGuide()
 const [open,menu]=useState(false)
 const header=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(!open)return
  const outside=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))menu(false)}
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){menu(false);document.getElementById('burger')?.focus()}}
  document.addEventListener('pointerdown',outside)
  document.addEventListener('keydown',escape)
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 return <header ref={header} className="wrap top" id="top">
  <Brand/>
  <nav aria-label="Разделы путеводителя" id="menu" className={open?'open':''} onClick={()=>menu(false)}>
   <a href={spain}>Испания</a><a href="#route">Маршруты</a><a href="#districts">Где жить</a>
   <a href="#food">Что попробовать</a><a href="#budget">Бюджет</a><a href="#airports">Транспорт</a>
  </nav>
  <div className="top-tools"><ThemeControl/>
   <a className="pill primary" href={base+'?to='+info.airport.code+'#flight-search'}>Найти рейс</a>
   <button id="burger" aria-controls="menu" aria-expanded={open} aria-label="Меню" onClick={()=>menu(!open)}>
    <svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
   </button>
  </div>
 </header>
}

function Cover(){
 const {info,image}=useGuide()
 return <section className="hero" aria-labelledby="name">
  <img className="cover" src={image('cover')} alt={info.alt} fetchPriority="high" width="2172" height="724"/>
  <div className="hero-copy">
   <a className="region" href={spain}><span className="flag"/>Испания · {info.region}</a>
   <h1 id="name">{info.name}<span>.</span></h1>
   <p>{info.intro}</p>
   <a className="pill hero-link" href="#route"><Icon id="map-icon"/>Собрать маршрут</a>
  </div>
 </section>
}

function Story({id}:{id:keyof Guide['stories']}){
 const {image,stories}=useGuide()
 const [index,show]=useState(0)
 const items=stories[id], [name,title,copy,photo]=items[index]
 const food=id==='food'
 return <section id={id} aria-labelledby={id+'-title'}>
  <h2 id={id+'-title'}>{food?'Что ':'Где '}<span>{food?'попробовать?':'жить?'}</span></h2>
  <div className="local">
   <div className="pict"><img loading="lazy" src={image(photo)} alt={food?title:name}/></div>
   <div className="local-body">
    <div className="choices" role="group" aria-labelledby={id+'-title'}>
     {items.map(([label],i)=><button key={label} onClick={()=>show(i)} aria-pressed={i===index}>{label}</button>)}
    </div>
    <div aria-live="polite"><h3>{title}</h3><p>{copy}</p></div>
   </div>
  </div>
 </section>
}

function CityBudget(){
 const {slug,info}=useGuide()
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
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify(plan))
   localStorage.setItem(lastCity,slug)
   remember(plan);fail(false)
  }catch{fail(true)}
 }
 return <Budget cityGuide name={info.name} slug={slug} plan={plan}
  change={change=>{set(p=>({...p,...change}));fail(false)}}
  active={JSON.stringify(saved)===JSON.stringify(plan)} save={save} error={error}/>
}

function Airport(){
 const {airport}=useGuide().info
 return <section className="section" id="airports" aria-labelledby="airport-title">
  <div className="section-head"><h2 id="airport-title">Из аэропорта <span>в город</span></h2></div>
  <div className="airport">
   <div><div className="smalltitle">{airport.name} · {airport.code}</div>
    <h3>{airport.title}</h3>
    <p>{airport.route}</p>
    <p>{airport.ticket}</p>
   </div>
   <div className="airlinks">
    <a className="pill primary" href={transfers[airport.code].url} target="_blank" rel="noreferrer">Метро и билеты</a>
    <a href={airport.trainUrl} className="link" target="_blank" rel="noreferrer">{airport.train}</a>
   </div>
  </div>
 </section>
}

export function CityGuide({guide}:{guide:Guide}){
 return <GuideContext.Provider value={guide}>
  <Symbols/><a href="#route" className="skip">Перейти к прогулкам</a><Header/>
  <main className="wrap" id="main">
   <Cover/><Walks/>
   <div className="section guide-pair"><Story id="districts"/><Story id="food"/></div>
   <CityBudget/><Airport/>
  </main>
  <footer className="wrap">
   <a className="brand" href="#top"><img src={base+'assets/further-mark.svg'} width="34" height="34" alt=""/><span>Further<b>.</b></span></a>
   <a href={spain}>Гид по Испании</a><Credits/><a href="#top">Наверх</a>
  </footer>
 </GuideContext.Provider>
}
