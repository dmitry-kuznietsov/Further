import {Weather} from './Weather.tsx'
import {shortWeather} from './weather.ts'
import {centralWeather} from './weather-central.ts'
import {westWeather} from './weather-west.ts'
import {guides} from './guides.ts'
import {transfers} from './transfers.ts'
import {Planner} from './Planner.tsx'
import {base,catalogUrl,photo,type City,type Country} from './model.ts'

function Crumbs({country,city}:{country:Country;city:City}){
 return <nav className="crumbs" aria-label="Навигация по каталогу">
   <a href={catalogUrl()}>Все города</a><span>/</span>
   {country.name}<span>/</span>{city.name}
 </nav>
}

export function CityPage({city,country}:{city:City;country:Country}){
 const guide=guides[city.slug]
 const visit=guide.visit
 if(!visit)throw new Error('Missing local travel tips for '+city.slug)
 const weather=shortWeather(city.name,centralWeather[city.slug]??westWeather[city.slug])
 const config=JSON.stringify({slug:city.slug,stops:guide.stops,weather}).replaceAll('<','\\u003c')
 return <div className="shell inner"><Crumbs country={country} city={city}/>
  <section className="guide-head"><img src={photo('postcards/'+city.slug)} alt="" fetchPriority="high"/>
   <div><p className="eyebrow muted">{country.name} · ОДИН ДЕНЬ</p><h1>{city.name}<em>.</em></h1>
    <p className="intro">{guide.lead}</p>
    <div className="quick"><a className="header-cta" href="#route">Собрать прогулку</a><a href="#weather">Когда ехать</a><a href="#airports">Как добраться</a></div></div>
  </section>
  <div className="tips">
   <article id="plan"><h2>План на выходные</h2><p>{visit.weekend}</p></article>
   <article><h2>Перед прогулкой</h2><p>{guide.tip}</p></article>
  </div>
  <section className="walk" id="route">
   <p className="eyebrow muted">МАРШРУТ НА ДЕНЬ</p>
   <h2>{city.name} <em>в вашем ритме.</em></h2>
   <p>Оставьте в списке интересные места. Выбор сохраняется в этом браузере.</p>
   <div id="planner"><Planner slug={city.slug} stops={guide.stops}/></div>
   <script id="walk-config" type="application/json" dangerouslySetInnerHTML={{__html:config}}/>
  </section>
  <div className="tips"><article id="districts"><h2>Где остановиться</h2><p>{guide.district}</p></article>
   <article id="food"><h2>Что попробовать</h2><p>{guide.food}</p></article></div>
  <div id="weather-guide"><Weather data={weather}/></div>
  <section id="airports"><p className="eyebrow muted">ИЗ АЭРОПОРТА В ГОРОД</p><h2>Как попасть в {city.to}</h2>
   <p>{city.airports.length>1?'Выберите аэропорт прилёта, чтобы заполнить форму поиска. ':''}Перед поездкой проверьте расписание у перевозчика.</p>
   <div className="transfers">{city.airports.map(code=>{
    const info=transfers[code]
    return <article key={code}><div><h3>{info.name} · {code}</h3><p>{info.note}</p>
     <a className="back" target="_blank" href={info.url} rel="noreferrer">Транспорт и расписание</a></div>
     <a className="header-cta" href={base+'?to='+code+'#flight-search'}>Найти рейс в {code}</a></article>
   })}</div>
   <aside className="hint" id="transport"><h2>Как передвигаться</h2><p>{visit.travel}</p></aside>
  </section>
  <a className="back" href={catalogUrl()}>← Все города</a>
 </div>
}
