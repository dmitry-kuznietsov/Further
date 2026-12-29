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
 return <div className="shell inner"><Crumbs country={country} city={city}/>
  <section className="guide-head"><img src={photo(city.slug)} alt={city.alt}/>
   <div><p className="eyebrow muted">{country.name} · ОДИН ДЕНЬ</p><h1>{city.name}<em>.</em></h1>
    <p className="intro">{city.description}. {city.idea}.</p>
    <a className="header-cta" href="#airports">Найти рейс в {city.to}</a></div>
  </section>
  <section id="airports"><h2>Аэропорты</h2>{city.airports.map(code=><a key={code} className="header-cta" href={base+'?to='+code+'#flight-search'}>{code} ↗</a>)}</section>
 </div>
}
