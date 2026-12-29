import {useState} from 'react'
import {base,photo,route} from './model.ts'
import {AirportOptions,FlightButton} from './AirportOptions.tsx'
import {Brand,ThemeControl,countPlaces} from './GuideUI.tsx'
import {Budget} from './Budget.tsx'
import {lengths} from './budget.ts'
import {useSavedTrip} from './useSavedTrip.ts'
import {duration} from './itinerary.ts'
import {rome} from './rome/guide.ts'
import {GuideContext} from './city-guide/guide.ts'
import {Credits} from './city-guide/Details.tsx'
import {Symbols} from './city-guide/Icon.tsx'

const guideUrl=route('cities','rome')
const dayUrl=(day:number)=>guideUrl+'?day='+day+'#route'
const highlights=[
 ['Что посмотреть','Две тысячи лет за одну прогулку','От арок Колизея пройдите через Форум к Капитолию. У Пантеона найдите столик на площади, а к ужину перейдите реку и загляните в Трастевере.','rome','Колизей на закате',''],
 ['Где жить','Монти, Прати или Трастевере','Для ранних прогулок к Колизею выбирайте Монти. Для визита в Ватикан присмотритесь к Прати, а для ужинов на шумных площадях — к Трастевере.','alleys','Площадь Санта-Мария в Трастевере','#districts'],
 ['Что попробовать','Рис с моцареллой и паста с перцем','На прогулке возьмите горячий суппли. За ужином попробуйте качо-э-пепе, а на десерт возьмите пару шариков джелато.','pasta','Римская паста качо-э-пепе','#food']
]

function Header(){
 return <>
  <a className="skip" href="#cities">Перейти к гиду по Риму</a>
  <header className="wrap top" id="top">
   <Brand/>
   <nav aria-label="Разделы путеводителя">
    <a href={base+'#destinations'}><span className="long">Все страны</span><span className="short">Страны</span></a>
    <a href="#cities">Рим</a><a href="#plan">Маршруты</a><a href="#budget">Бюджет</a>
    <a href="#weather"><span className="long">Когда ехать</span><span className="short">Сезон</span></a><a href="#airports">Транспорт</a>
   </nav>
   <div className="top-tools"><ThemeControl/><FlightButton codes={rome.airports}/></div>
  </header>
 </>
}

function Hero(){
 return <section className="hero" aria-labelledby="name">
  <img src={photo('italy')} className="cover" width="2172" height="724" alt="Виноградники, ферма и дорога между кипарисами в холмах Италии" fetchPriority="high"/>
  <div className="hero-copy">
   <div className="region"><span className="flag IT" aria-hidden="true"/>Южная Европа</div>
   <h1 id="name">Италия<span>.</span></h1>
   <p>Начните с Рима. Выберите прогулки на два, три или пять дней и рассчитайте бюджет поездки.</p>
  </div>
  <a className="pill hero-link" href="#plan"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/></svg>Выбрать маршрут</a>
 </section>
}

function Highlights(){
 const [tab,select]=useState(0)
 const [,title,copy,scene,alt,hash]=highlights[tab]
 return <section className="section" id="cities" aria-labelledby="highlight-title">
  <div className="section-head">
   <h2 id="highlight-title">Первый раз <span>в Риме?</span></h2>
   <div className="choices" id="topics" role="group" aria-label="О Риме">
    {highlights.map(([name],i)=><button key={name} onClick={()=>select(i)} aria-pressed={i===tab}>{name}</button>)}
   </div>
  </div>
  <a className="city rom" href={guideUrl+hash} aria-label={'Открыть гид по Риму — '+highlights[tab][0]}>
   <div className="scene"><img src={rome.image(scene)} alt={alt}/><h3>Рим</h3></div>
   <div className="intro" aria-live="polite">
    <div className="story"><h4>{title}</h4><p>{copy}</p></div>
    <div className="guide-meta"><span>Гид по городу</span><span>{countPlaces(rome.all.length)}</span><span>5 прогулок с картой</span></div>
   </div>
  </a>
 </section>
}

function PlanAndBudget(){
 const {plan,change,saved,active,error,save,remove}=useSavedTrip('rome')
 const days=rome.days.slice(0,plan.days)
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
       <a className="source" href={dayUrl(i+1)} aria-label={'Карта и места на день '+(i+1)}>Карта и места</a>
       {day.link&&<a className="source" href={day.link[1]} target="_blank" rel="noreferrer">{day.link[0]}</a>}
      </div>
     </li>)}
    </ol>
    <aside className="journey">
     <div className="map">
      <svg viewBox="0 0 480 320" role="img" aria-label="Рим на карте Италии">
       <image href={base+'assets/italy-map.svg'} width="480" height="320"/>
       <g className="pin start" transform="translate(237 147.6)"><circle r="10"/><text y="34">Рим</text></g>
      </svg>
     </div>
     <div className="route-info" aria-live="polite">
      <h3>Рим · {countPlaces(days.flatMap(d=>d.stops).length)}</h3>
      <p>Начните с бронирования Колизея и музеев Ватикана.{plan.days>2?' Для галереи Боргезе тоже нужна предварительная запись.':''} Время на переходы и очереди в расчёт не входит.</p>
      <div id="routeLinks"><a className="source" href="#budget">Рассчитать бюджет</a><a className="source" href="#airports">Выбрать аэропорт</a></div>
     </div>
     <button className="pill primary" id="savePlan" aria-pressed={active} onClick={active?remove:save}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4-6 4z"/></svg>
      {active?'Маршрут сохранён':'Сохранить маршрут'}
     </button>
     <small id="saveHint" role="status">{error?'Браузер блокирует сохранение.':active?'Маршрут и бюджет сохранены в этом браузере. Нажмите ещё раз, чтобы удалить.':
      saved?<button className="source" onClick={()=>change(saved)}>Вернуть сохранённый план и бюджет</button>:
      'Расчёт будет доступен и в гиде по Риму в этом браузере.'}</small>
    </aside>
   </div>
  </section>
  <Budget slug="rome" name="Рим" plan={plan} change={change} active={active} save={save} error={error}/>
 </>
}

const seasons=[
 ['Зима','Под сводами музеев','Проведите утро в музеях Ватикана. Пока светло, пройдите от площади Святого Петра к мосту Ангелов. Если пойдёт дождь, задержитесь в соборе.','vatican',2],
 ['Весна','Сады и панорамы','Поднимитесь на Пинчо и пройдите по аллеям виллы Боргезе. Для остановки на траве захватите с собой панини. К вечеру спускайтесь к Испанской лестнице.','pincio',3],
 ['Лето','Раннее утро у Колизея','В июле и августе оставьте открытые участки Форума на утро. Жаркие часы проведите в тени или в музее, а за Тибр отправляйтесь ближе к закату.','forum',1],
 ['Осень','Кофе на площади и прогулка у воды','Начните с фонтанов Навоны. Переждите короткий дождь в кафе у Кампо-деи-Фьори, затем через портик Октавии выйдите к мосту Фабричо.','tiber',4]
] as const
function Seasons(){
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
   <img className="season-picture" loading="lazy" src={rome.image(photoId)} alt={rome.names[photoId]}/>
   <div className="tip"><h3>{title}</h3><p>{note}</p>
    <div className="useful"><a className="source" href={dayUrl(day)}>Прогулка на день {day}</a>
     <a className="source" href="https://www.turismoroma.it/en/node/18640" target="_blank" rel="noreferrer">Климат Рима</a></div>
   </div>
  </div>
 </section>
}

export function Italy(){
 return <GuideContext.Provider value={rome}>
  <Symbols/><Header/>
  <main className="wrap"><Hero/><Highlights/><PlanAndBudget/><Seasons/><AirportOptions codes={rome.airports}/></main>
  <footer className="wrap"><Brand/><a href={guideUrl}>Гид по Риму</a><Credits/><a href="#top">Наверх</a></footer>
 </GuideContext.Provider>
}
