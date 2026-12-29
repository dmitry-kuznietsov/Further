import {useEffect,useRef,useState} from 'react'
import {base,catalogUrl} from '../shared/model.ts'
import {LanguageSwitch} from '../shared/LanguageSwitch.tsx'
import {Brand,ThemeControl} from '../shared/GuideUI.tsx'
import {TripPlan,CityBudget,type PickerTarget} from '../planner/TripPlan.tsx'
import {Seasons} from './Seasons.tsx'
import {Location} from './Location.tsx'
import {GuideFavourite} from '../planner/Favourite.tsx'
import {useSavedTrip} from '../planner/useSavedTrip.ts'
import {AirportOptions,FlightButton} from '../flights/AirportOptions.tsx'
import {transfers} from '../data/transfers.ts'
import {GuideContext,useGuide,type Guide} from './guide.ts'
import {Icon,Symbols} from './Icon.tsx'
import {Walks} from './Walks.tsx'
import {Credits} from './Details.tsx'

function Header(){
 const {airports,slug}=useGuide()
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
   <a href={catalogUrl()}>Все города</a><a href="#route">Маршруты</a><a href="#districts">Районы</a>
   <a href="#food">Еда</a><a href="#budget">Бюджет</a><a href="#weather">Когда ехать</a><a href="#airports">Транспорт</a>
  </nav>
  <div className="top-tools"><LanguageSwitch slug={slug}/><ThemeControl/>
   <FlightButton codes={airports}/>
   <button id="burger" aria-controls="menu" aria-expanded={open} aria-label="Меню" onClick={()=>menu(!open)}>
    <svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
   </button>
  </div>
 </header>
}

function Cover(){
 const {info,image,country,slug}=useGuide()
 return <section className="hero" aria-labelledby="name">
  <img className="cover" src={image('cover')} alt={info.alt} fetchPriority="high" width="2172" height="724"/>
  <GuideFavourite slug={slug} name={info.name}/>
  <div className="hero-copy">
   <div className="region"><span className={'flag '+country.code}/>{country.name} · {info.region}</div>
   <h1 id="name">{info.name}<span>.</span></h1>
   <p>{info.intro}</p>
   <a className="pill hero-link" href="#plan" onClick={()=>{document.querySelector<HTMLDetailsElement>('#plan details')!.open=true}}><Icon id="map-icon"/>Собрать маршрут</a>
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

function Airport(){
 const {info:{airport},airports}=useGuide()
 if(!airport)return <AirportOptions codes={airports}/>
 return <section className="section" id="airports" aria-labelledby="airport-title">
  <div className="section-head"><h2 id="airport-title">Из аэропорта <span>в город</span></h2></div>
  <div className="airport">
   <div><div className="smalltitle">{airport.name} · {airport.code}</div>
    <h3>{airport.title}</h3>
    <p>{airport.route}</p>
    <p>{airport.ticket}</p>
   </div>
   <div className="airlinks">
    <a className="pill primary" href={transfers[airport.code].url} target="_blank" rel="noreferrer">{transfers[airport.code].linkLabel||'Как добраться'}</a>
    <a href={airport.trainUrl} className="link" target="_blank" rel="noreferrer">{airport.train}</a>
   </div>
  </div>
 </section>
}

export function CityGuide({guide}:{guide:Guide}){
 const trip=useSavedTrip(guide.slug)
 const [picker,setPicker]=useState<PickerTarget|null>(null)
 return <GuideContext.Provider value={guide}>
  <Symbols/><a href="#route" className="skip">Перейти к прогулкам</a><Header/>
  <main className="wrap" id="main">
   <Cover/>
   <TripPlan trip={trip} picker={picker} setPicker={setPicker}/>
   <Walks trip={trip} onAdd={walk=>setPicker({walk})}/>
   <div className="section guide-pair"><Story id="districts"/><Story id="food"/></div>
   <CityBudget trip={trip}/><Seasons plan={trip.plan}/><div id="transport"><Airport/></div><Location/>
  </main>
  <footer className="wrap">
   <a className="brand" href="#main"><img src={base+'assets/further-mark.svg'} width="34" height="34" alt=""/><span>Further<b>.</b></span></a>
   <a href={catalogUrl()}>Все города</a><Credits/><a href="#main">Наверх</a>
  </footer>
 </GuideContext.Provider>
}
