import {guides} from './guides.ts'
import {transfers} from './transfers.ts'
import {Planner} from './Planner.tsx'
import {base,route,photo,type City,type Country} from './model.ts'
import {cities} from './cities.ts'
import {Card} from './Catalog.tsx'

function Crumbs({country,city}:{country:Country;city?:City}){
 return <nav className="crumbs" aria-label="Навигация по каталогу">
   <a href={base+'#destinations'}>Страны</a><span>/</span>
   {city?<><a href={route('countries',country.slug)}>{country.name}</a><span>/</span>{city.name}</>:country.name}
 </nav>
}
export function CountryPage({country}:{country:Country}){
 const choices=cities.filter(c=>c.country===country.slug)
 return <div className="shell inner"><Crumbs country={country}/>
  <div className="country-layout">
   <div><p className="eyebrow muted">ПОЕЗДКИ ПО ЕВРОПЕ</p><h1>{country.name}<em>.</em></h1>
   <p className="intro">{country.intro}</p>
   <h2>План на выходные</h2><p>{country.weekend}</p></div>
   <section><h2>Куда поехать</h2><div className="travel-grid pair">{choices.map(c=><Card key={c.slug} city={c}/>)}</div></section>
  </div>
  <div className="tips"><article><h2>Когда ехать</h2><p>{country.season}</p></article>
   <article><h2>Как передвигаться</h2><p>{country.travel}</p></article></div>
  <a className="back" href={base+'#destinations'}>← Все страны Европы</a>
 </div>
}

export function CityPage({city,country}:{city:City;country:Country}){
 const guide=guides[city.slug]
 const schedule=guide.days?.map(({title,stops})=>({title,stops}))
 const config=JSON.stringify({slug:city.slug,stops:schedule?undefined:guide.stops,days:schedule}).replaceAll('<','\\u003c')
 return <div className="shell inner"><Crumbs country={country} city={city}/>
  <section className="guide-head"><img src={photo(city.slug)} alt={city.alt}/>
   <div><p className="eyebrow muted">{country.name} · {schedule?'ДО ПЯТИ ДНЕЙ':'ОДИН ДЕНЬ'}</p><h1>{city.name}<em>.</em></h1>
    <p className="intro">{guide.lead}</p>
    <div className="quick"><a className="header-cta" href="#route">Собрать прогулку</a><a href="#airports">Как добраться</a></div></div>
  </section>
  <div className="tips"><article><h2>Где остановиться</h2><p>{guide.district}</p></article>
   <article><h2>Что попробовать</h2><p>{guide.food}</p></article></div>
  <section className="walk" id="route">
   <p className="eyebrow muted">{schedule?'ПРОГУЛКИ ПО ДНЯМ':'МАРШРУТ НА ДЕНЬ'}</p>
   <h2>{city.name} <em>в вашем ритме.</em></h2>
   <p>{schedule?'Смените день, чтобы увидеть другие места. Выбор сохраняется отдельно для каждого дня.':'Оставьте в списке интересные места. Выбор сохраняется в этом браузере.'}</p>
   <div id="planner"><Planner slug={city.slug} stops={guide.stops} days={schedule}/></div>
   <script id="walk-config" type="application/json" dangerouslySetInnerHTML={{__html:config}}/>
  </section>
  <aside className="hint"><h2>Перед прогулкой</h2><p>{guide.tip}</p></aside>
  <section id="airports"><p className="eyebrow muted">ИЗ АЭРОПОРТА В ГОРОД</p><h2>Как попасть в {city.to}</h2>
   <p>{city.airports.length>1?'Выберите аэропорт прилёта, чтобы заполнить форму поиска. ':''}Перед поездкой проверьте расписание у перевозчика.</p>
   <div className="transfers">{city.airports.map(code=>{
    const info=transfers[code]
    return <article key={code}><div><h3>{info.name} · {code}</h3><p>{info.note}</p>
     <a className="back" target="_blank" href={info.url} rel="noreferrer">Транспорт и расписание</a></div>
     <a className="header-cta" href={base+'?to='+code+'#flight-search'}>Найти рейс в {code}</a></article>
   })}</div>
  </section>
  <a className="back" href={route('countries',country.slug)}>← {country.name}</a>
 </div>
}
