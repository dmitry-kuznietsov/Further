import {useEffect,useRef,useState} from 'react'
import {base,route,photo} from './model.ts'
import {cities} from './cities.ts'
import {transfers} from './transfers.ts'
import {walks,type SpainCity} from './spain.ts'
import {duration} from './itinerary.ts'
import {lengths,newPlan,validPlan,type TripPlan} from './budget.ts'
import {Budget} from './Budget.tsx'

const slugs:SpainCity[]=['barcelona','madrid']
const cityInfo=(slug:SpainCity)=>cities.find(c=>c.slug===slug)!
const placeForms={one:'место',few:'места',many:'мест',other:'мест',zero:'мест',two:'места'}
const plural=new Intl.PluralRules('ru')
const countPlaces=(count:number)=>count+' '+placeForms[plural.select(count)]
const storageKey=(slug:SpainCity)=>'further-spain-trip-'+slug
const lastCity='further-spain-last'
const topics=['Что посмотреть','Где жить','Что попробовать']
const stories={
 barcelona:[
  ['Архитектура Гауди и море','Проведите утро у Саграда Фамилия, загляните в дворики Готического квартала и встретьте закат на пляже Барселонета.'],
  ['Эль-Борн или Эшампле','Из Эль-Борна легко дойти до порта и Готического квартала. Если в планах дома Гауди, ищите жильё в Эшампле у Пасео-де-Грасия.'],
  ['Хлеб с помидорами и крема каталана','Попросите pa amb tomàquet — поджаренный хлеб, натёртый спелым помидором, с оливковым маслом. К кофе возьмите крем с карамельной корочкой.']
 ],
 madrid:[
  ['Музеи, парки и вечерние тапас','Проведите пару часов перед картинами Гойи в Прадо, обойдите пруд в Ретиро и закончите день в тавернах Ла-Латины.'],
  ['Лас-Летрас или Ла-Латина','В Лас-Летрас удобно жить рядом с музеями. Если собираетесь допоздна ходить по тапас-барам, присмотритесь к переулкам Ла-Латины.'],
  ['Чуррос и бутерброд с кальмарами','На завтрак закажите чуррос с густым горячим шоколадом. У Пласа-Майор поищите bocadillo de calamares — багет с жареными кольцами кальмара.']
 ]
}
function Compare(){
 const [topic,select]=useState(0)
 return <section className="section" id="cities" aria-labelledby="compare">
  <div className="section-head">
   <h2 id="compare">Куда <span>поехать?</span></h2>
   <div className="choices" role="group" aria-label="Сравнить города" id="topics">
    {topics.map((item,i)=><button key={item} aria-pressed={topic===i} onClick={()=>select(i)}>{item}</button>)}
   </div>
  </div>
  <div className="cities" aria-live="polite">
   {slugs.map(slug=>{
    const city=cityInfo(slug)
    const [title,text]=stories[slug][topic]
    const count=walks[slug].flatMap(d=>d.stops).length
    return <a key={slug} className={'city '+city.code.toLowerCase()} href={route('cities',slug)}
      aria-label={'Открыть гид — '+city.name} aria-describedby={slug+'Copy'}>
     <div className="scene"><img src={photo(slug)} alt={city.alt}/><h3>{city.name}</h3></div>
     <div className="story" id={slug+'Copy'}><h4>{title}</h4><p>{text}</p></div>
     <div className="guide-meta"><span>Гид по городу</span><span>{countPlaces(count)}</span><span>5 прогулок с картой</span></div>
    </a>
   })}
  </div>
 </section>
}

function ThemeControl(){
 const [dark,setDark]=useState(false)
 useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark')},[])
 return <button className="theme" type="button" aria-label="Тёмная тема" aria-pressed={dark}
   title={dark?'Светлая тема':'Тёмная тема'} onClick={()=>{
    const next=dark?'light':'dark'
    document.documentElement.dataset.theme=next
    setDark(!dark)
    try{localStorage.setItem('dalshe-theme',next)}catch{}
   }}>
   <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 13.7A9 9 0 0 1 10.3 3.2a9 9 0 1 0 10.5 10.5Z"/></svg>
   <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/></svg>
 </button>
}
function Brand(){
 return <a className="brand" href={base} aria-label="Further, главная"><img src={base+'assets/further-mark.svg'} width="40" height="40" alt=""/><span>Further<b>.</b></span></a>
}
function Header(){
 return <>
  <a className="skip" href="#cities">Перейти к сравнению городов</a>
  <header className="wrap top" id="top">
   <Brand/>
   <nav aria-label="Разделы путеводителя">
    <a href={base+'#destinations'}><span className="long">Все страны</span><span className="short">Страны</span></a>
    <a href="#cities">Города</a><a href="#plan">Маршруты</a><a href="#budget">Бюджет</a>
    <a href="#weather"><span className="long">Когда ехать</span><span className="short">Сезон</span></a><a href="#transport">Транспорт</a>
   </nav>
   <div className="top-tools"><ThemeControl/><a href="#transport" className="pill primary">Найти рейс</a></div>
  </header>
 </>
}

function Hero(){
 return <section className="hero" aria-labelledby="name">
  <img src={photo('spain')} className="cover" width="2172" height="724" alt="Испанское побережье с парусником, белыми домами и апельсиновыми деревьями" fetchPriority="high"/>
  <div className="hero-copy">
   <div className="region"><span className="flag" aria-hidden="true"/>Южная Европа</div>
   <h1 id="name">Испания<span>.</span></h1>
   <p>Пляжи Барселоны или музеи Мадрида? Выберите город и спланируйте поездку на&nbsp;два, три или пять дней.</p>
  </div>
  <a className="pill hero-link" href="#plan"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/></svg>Выбрать маршрут</a>
 </section>
}

// Average minima and maxima from the Spain.info climate tables.
const climate=[
 [[6,15],[4,12],'За зимним солнцем к морю','У моря в Барселоне обычно мягче. В Мадриде оставьте солнечные часы для Ретиро, а после обеда отправляйтесь в музей.'],
 [[13,21],[12,23],'Для долгих прогулок','В Барселоне пройдите от старого города до пляжа. В Мадриде устройте пикник у пруда в Ретиро. На вечер захватите лёгкую куртку.'],
 [[19,28],[18,30],'Море утром, музеи в полдень','В Барселоне пораньше отправляйтесь на пляж. В Мадриде запланируйте музей на жаркие часы и выходите на прогулку ближе к закату.'],
 [[9,18],[7,14],'Для кафе и галерей','В Барселоне начните день с набережной, пока светло. В Мадриде чередуйте прогулки с визитами в музеи и остановками на горячий шоколад.']
] as const
function Weather(){
 const [quarter,set]=useState(1)
 const [bar,mad,title,advice]=climate[quarter]
 return <section className="section" id="weather" aria-labelledby="seasonTitle">
  <div className="section-head">
   <h2 id="seasonTitle">Когда <span>ехать?</span></h2>
   <div className="choices" id="quarter" role="group" aria-label="Месяцы поездки">
    {['Янв – мар','Апр – июн','Июл – сен','Окт – дек'].map((text,i)=>
     <button key={text} aria-pressed={quarter===i} onClick={()=>set(i)}>{text}</button>)}
   </div>
  </div>
  <div className="climate box" aria-live="polite">
   <div className="graph">
    <p>Температура воздуха, °C · средние минимум и максимум</p>
    {[bar,mad].map(([min,max],i)=><div className="range" key={slugs[i]}>
     <div><strong>{cityInfo(slugs[i]).name}</strong><span>+{min}° … +{max}°</span></div>
     <div className="track" aria-hidden="true"><div style={{left:min/30*100+'%',width:(max-min)/30*100+'%'}}/></div>
    </div>)}
    <div className="ticks" aria-hidden="true"><span>0°</span><span>10°</span><span>20°</span><span>30°</span></div>
   </div>
   <div className="tip"><h3>{title}</h3><p>{advice}</p>
    <a className="source" href="https://www.spain.info/en/weather" target="_blank" rel="noreferrer">Данные Spain.info</a>
   </div>
  </div>
 </section>
}

function Airports(){
 return <section className="section transport" id="transport" aria-labelledby="air">
  <div className="section-head"><h2 id="air">Из аэропорта <span>в город</span></h2></div>
  <p className="lead">Выберите аэропорт прилёта. Further подставит его в форму поиска рейсов.</p>
  <div className="airports box">
   {slugs.map(slug=>{
    const city=cityInfo(slug)
    const code=city.airports[0],info=transfers[code]
    return <article key={slug}><span className="code">{code}</span>
     <div><h3>{info.name}</h3><p>{info.note}</p>
      <a className="source" href={info.url} rel="noreferrer" target="_blank">{slug==='barcelona'?'Схема и билеты TMB':'Станции и тарифы Aena'}</a></div>
     <a className="pill primary" href={base+'?to='+code+'#flight-search'}>Рейсы в {city.to}</a>
    </article>
   })}
  </div>
 </section>
}

function PlanAndBudget(){
 const [slug,choose]=useState<SpainCity>('barcelona')
 const [plans,setPlans]=useState(()=>({barcelona:newPlan('barcelona'),madrid:newPlan('madrid')}))
 const [saved,setSaved]=useState<Partial<Record<SpainCity,TripPlan>>>({})
 const edited=useRef(new Set<SpainCity>())
 const [error,setError]=useState(false)
 useEffect(()=>{
  const previous:Partial<Record<SpainCity,TripPlan>>={}
  try{
   for(const slug of slugs){
    try{
     const plan=JSON.parse(localStorage.getItem(storageKey(slug))||'null')
     if(validPlan(plan))previous[slug]=plan
    }catch{}
   }
   const last=localStorage.getItem(lastCity)
   if(last==='madrid'&&previous.madrid)choose('madrid')
   setPlans(p=>({...p,...previous}))
   setSaved(previous)
  }catch{}
  // Restoring a longer walk changes the offset of sections below it.
  const hash=location.hash
  if(['#budget','#weather','#transport'].includes(hash)){
   const section=document.getElementById(hash.slice(1))
   let cancelled=false
   document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(!cancelled&&location.hash===hash)section?.scrollIntoView({behavior:'instant'})
   }))
   return ()=>{cancelled=true}
  }
 },[])
 const city=cityInfo(slug)
 const plan=plans[slug]
 const dayList=walks[slug].slice(0,plan.days)
 const count=dayList.reduce((n,day)=>n+day.stops.length,0)
 const code=city.airports[0]
 const previous=saved[slug]
 const active=!!previous&&JSON.stringify(plan)===JSON.stringify(previous)
 function selectCity(next:SpainCity){
  if(!saved[next]&&!edited.current.has(next)){
   setPlans(p=>({...p,[next]:{...p[next],days:plan.days,people:plan.people}}))
  }
  choose(next)
  setError(false)
 }
 function change(data:Partial<TripPlan>){
  edited.current.add(slug)
  setPlans(p=>({...p,[slug]:{...p[slug],...data}}))
  setError(false)
 }
 function save(){
  try{
   if(active){
    localStorage.removeItem(storageKey(slug))
    localStorage.setItem(lastCity,slug==='madrid'?'barcelona':'madrid')
   }else{
    localStorage.setItem(storageKey(slug),JSON.stringify(plan))
    localStorage.setItem(lastCity,slug)
   }
   setSaved(old=>({...old,[slug]:active?undefined:plan}))
   setError(false)
  }catch{setError(true)}
 }
 return <>
  <section className="section" id="plan" aria-labelledby="planTitle">
   <div className="section-head">
    <h2 id="planTitle">Маршрут <span>по дням</span></h2>
    <div className="choices" role="group" id="days" aria-label="Длительность поездки">
     {lengths.map(d=><button key={d} aria-pressed={d===plan.days} onClick={()=>change({days:d})}>{d} {d===5?'дней':'дня'}</button>)}
    </div>
   </div>
   <div className="itinerary box">
    <div className="schedule">
     <div className="choose-city"><span id="chooseLabel">Куда едем</span>
      <div className="city-switch" role="group" aria-labelledby="chooseLabel">
       {slugs.map(s=><button key={s} onClick={()=>selectCity(s)} aria-pressed={slug===s}>{cityInfo(s).name}</button>)}
      </div>
     </div>
     <ol id="timeline" aria-live="polite">{dayList.map((day,i)=>
      <li key={day.title}>
       <div className="day-tag">День {i+1} · {countPlaces(day.stops.length)} · {duration(day.stops)} на осмотр</div>
       <h3>{day.title}</h3><p>{day.overview}</p>
       <div className="useful">
        <a className="source" href={route('cities',slug)+'?day='+(i+1)+'#route'} aria-label={'Карта и места на день '+(i+1)}>Карта и места</a>
        {day.link&&<a className="source" href={day.link[1]} target="_blank" rel="noreferrer">{day.link[0]}</a>}
       </div>
      </li>)}
     </ol>
    </div>
    <aside className="journey">
     <div className="map">
      <svg viewBox="0 0 480 320" role="img" aria-label={city.name+' на карте Испании'}>
       <image href={base+'assets/iberia.svg'} width="480" height="320"/>
       <g className="pin start" transform={slug==='barcelona'?'translate(362 107.6)':'translate(197.6 142.7)'}>
        <circle r="10"/><text y="34">{city.name}</text>
       </g>
      </svg>
     </div>
     <div className="route-info" aria-live="polite">
      <h3>{city.name} · {countPlaces(count)}</h3>
      <p>{slug==='barcelona'?'Выбирайте время входа в Саграда Фамилия заранее.':'Проверьте часы работы Прадо и Королевского дворца на выбранные даты.'} Время на дорогу и очереди в план не входит.</p>
      <div id="routeLinks"><a className="source" href="#budget">Рассчитать бюджет</a>
       <a className="source" href={base+'?to='+code+'#flight-search'}>Рейсы в {code}</a></div>
     </div>
     <button className="pill primary" id="savePlan" aria-pressed={active} onClick={save}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg>
      {active?'Маршрут сохранён':'Сохранить маршрут'}
     </button>
     <small id="saveHint" role="status">{error?'Браузер блокирует сохранение.':active?'Маршрут и бюджет сохранены в этом браузере. Нажмите ещё раз, чтобы удалить.':
       previous?<button className="source" onClick={()=>change(previous)}>Вернуть сохранённый план и бюджет</button>:
       'Маршрут и бюджет сохраняются отдельно для каждого города в этом браузере.'}</small>
    </aside>
   </div>
  </section>
  <Budget slug={slug} name={city.name} plan={plan} change={change} active={active} save={save} error={error}/>
 </>
}

export function Spain(){
 return <>
  <Header/>
  <main className="wrap">
   <Hero/><Compare/><PlanAndBudget/><Weather/><Airports/>
  </main>
  <footer className="wrap"><Brand/><a href={base+'#destinations'}>Все страны Европы</a><a href="#top">Наверх</a></footer>
 </>
}
