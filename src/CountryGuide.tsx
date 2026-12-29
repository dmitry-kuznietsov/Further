import {useState} from 'react'
import {base,photo,route} from './model.ts'
import {AirportOptions,FlightButton} from './AirportOptions.tsx'
import {Brand,ThemeControl,countPlaces} from './GuideUI.tsx'
import {Budget} from './Budget.tsx'
import {lengths} from './budget.ts'
import {useSavedTrip} from './useSavedTrip.ts'
import {duration} from './itinerary.ts'
import {GuideContext,useGuide,type Guide} from './city-guide/guide.ts'
import {Credits} from './city-guide/Details.tsx'
import {Symbols} from './city-guide/Icon.tsx'

type Details={
 region:string
 heroAlt:string
 intro:string
 inCity:string
 aroundCity:string
 mapLabel:string
 pin:[number,number]
 advice:(days:number)=>string
 highlights:readonly (readonly [string,string,string,string,string,string])[]
 seasons:readonly (readonly [string,string,string,string,number])[]
 more:[string,string]
}
type Props={details:Details}
const guideUrl=(guide:Guide)=>route('cities',guide.slug)
const dayUrl=(guide:Guide,day:number)=>guideUrl(guide)+'?day='+day+'#route'

function Header({details}:Props){
 const guide=useGuide()
 return <>
  <a className="skip" href="#cities">Перейти к гиду по {details.aroundCity}</a>
  <header className="wrap top" id="top">
   <Brand/>
   <nav aria-label="Разделы путеводителя">
    <a href={base+'#destinations'}><span className="long">Все страны</span><span className="short">Страны</span></a>
    <a href="#cities">{guide.info.name}</a><a href="#plan">Маршруты</a><a href="#budget">Бюджет</a>
    <a href="#weather"><span className="long">Когда ехать</span><span className="short">Сезон</span></a><a href="#airports">Транспорт</a>
   </nav>
   <div className="top-tools"><ThemeControl/><FlightButton codes={guide.airports}/></div>
  </header>
 </>
}

function Hero({details}:Props){
 const {country}=useGuide()
 return <section className="hero" aria-labelledby="name">
  <img src={photo(country.slug)} className="cover" width="2172" height="724" alt={details.heroAlt} fetchPriority="high"/>
  <div className="hero-copy">
   <div className="region"><span className={'flag '+country.code} aria-hidden="true"/>{details.region}</div>
   <h1 id="name">{country.name}<span>.</span></h1>
   <p>{details.intro}</p>
  </div>
  <a className="pill hero-link" href="#plan"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/></svg>Выбрать маршрут</a>
 </section>
}

function Highlights({details}:Props){
 const guide=useGuide()
 const {highlights}=details
 const [tab,select]=useState(0)
 const [,title,copy,scene,alt,hash]=highlights[tab]
 return <section className="section" id="cities" aria-labelledby="highlight-title">
  <div className="section-head">
   <h2 id="highlight-title">Первый раз <span>в {details.inCity}?</span></h2>
   <div className="choices" id="topics" role="group" aria-label={'О городе '+guide.info.name}>
    {highlights.map(([name],i)=><button key={name} onClick={()=>select(i)} aria-pressed={i===tab}>{name}</button>)}
   </div>
  </div>
  <a className="city single-city" href={guideUrl(guide)+hash} aria-label={'Открыть гид по '+details.aroundCity+' — '+highlights[tab][0]}>
   <div className="scene"><img src={guide.image(scene)} alt={alt}/><h3>{guide.info.name}</h3></div>
   <div className="intro" aria-live="polite">
    <div className="story"><h4>{title}</h4><p>{copy}</p></div>
    <div className="guide-meta"><span>Гид по городу</span><span>{countPlaces(guide.all.length)}</span><span>5 прогулок с картой</span></div>
   </div>
  </a>
 </section>
}

function PlanAndBudget({details}:Props){
 const guide=useGuide()
 const {plan,change,saved,active,error,save,remove}=useSavedTrip(guide.slug)
 const days=guide.days.slice(0,plan.days)
 return <>
  <section className="section" id="plan" aria-labelledby="planTitle">
   <div className="section-head">
    <h2 id="planTitle">Маршрут <span>по дням</span></h2>
    <div className="choices" id="days" role="group" aria-label="Длительность поездки">
     {lengths.map(d=><button key={d} aria-pressed={d===plan.days} onClick={()=>change({days:d})}>{d} {d===5?'дней':'дня'}</button>)}
    </div>
   </div>
   <div className="itinerary box">
    <ol id="timeline" className="schedule" aria-live="polite">{days.map((day,i)=>
     <li key={day.title}>
      <div className="day-tag">День {i+1} · {countPlaces(day.stops.length)} · {duration(day.stops)} на осмотр</div>
      <h3>{day.title}</h3><p>{day.overview}</p>
      <div className="useful">
       <a className="source" href={dayUrl(guide,i+1)} aria-label={'Карта и места на день '+(i+1)}>Карта и места</a>
       {day.link&&<a className="source" href={day.link[1]} target="_blank" rel="noreferrer">{day.link[0]}</a>}
      </div>
     </li>)}
    </ol>
    <aside className="journey">
     <div className="map">
      <svg viewBox="0 0 480 320" role="img" aria-label={details.mapLabel}>
       <image href={base+'assets/'+guide.country.slug+'-map.svg'} width="480" height="320"/>
       <g className="pin start" transform={'translate('+details.pin.join(' ')+')'}><circle r="10"/><text y="34">{guide.info.name}</text></g>
      </svg>
     </div>
     <div className="route-info" aria-live="polite">
      <h3>{guide.info.name} · {countPlaces(days.flatMap(d=>d.stops).length)}</h3>
      <p>{details.advice(plan.days)} Время на переходы и очереди в расчёт не входит.</p>
      <div id="routeLinks"><a className="source" href="#budget">Рассчитать бюджет</a><a className="source" href="#airports">{guide.airports.length===1?'Из аэропорта в город':'Выбрать аэропорт'}</a></div>
     </div>
     <button className="pill primary" id="savePlan" aria-pressed={active} onClick={active?remove:save}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg>
      {active?'Маршрут сохранён':'Сохранить маршрут'}
     </button>
     <small id="saveHint" role="status">{error?'Браузер блокирует сохранение.':active?'Маршрут и бюджет сохранены в этом браузере. Нажмите ещё раз, чтобы удалить.':
      saved?<button className="source" onClick={()=>change(saved)}>Вернуть сохранённый план и бюджет</button>:
      'Расчёт будет доступен и в гиде по '+details.aroundCity+' в этом браузере.'}</small>
    </aside>
   </div>
  </section>
  <Budget slug={guide.slug} name={guide.info.name} plan={plan} change={change} active={active} save={save} error={error}/>
 </>
}

function Seasons({details:{seasons,more}}:Props){
 const guide=useGuide()
 const [tab,select]=useState(1)
 const [,title,note,photoId,day]=seasons[tab]
 return <section className="section" id="weather" aria-labelledby="season-title">
  <div className="section-head">
   <h2 id="season-title">Когда <span>ехать?</span></h2>
   <div className="choices" id="quarter" role="group" aria-label="Время года">
    {seasons.map(([label],i)=><button key={label} aria-pressed={tab===i} onClick={()=>select(i)}>{label}</button>)}
   </div>
  </div>
  <div className="climate box" aria-live="polite">
   <img className="season-picture" loading="lazy" src={guide.image(photoId)} alt={guide.names[photoId]}/>
   <div className="tip"><h3>{title}</h3><p>{note}</p>
    <div className="useful"><a className="source" href={dayUrl(guide,day)}>Прогулка на день {day}</a>
     <a className="source" href={more[1]} target="_blank" rel="noreferrer">{more[0]}</a></div>
   </div>
  </div>
 </section>
}

export function CountryGuide({guide,details}:Props&{guide:Guide}){
 return <GuideContext.Provider value={guide}>
  <Symbols/><Header details={details}/>
  <main className="wrap">
   <Hero details={details}/><Highlights details={details}/><PlanAndBudget details={details}/><Seasons details={details}/>
   <AirportOptions codes={guide.airports}/>
  </main>
  <footer className="wrap"><Brand/><a href={guideUrl(guide)}>Гид по {details.aroundCity}</a><Credits/><a href="#top">Наверх</a></footer>
 </GuideContext.Provider>
}
