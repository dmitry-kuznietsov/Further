import {route,photo,english,type City} from '../shared/model.ts'
import {cities} from '../data/cities.ts'
import {countries} from '../data/countries.ts'
import {postcardStats} from './postcard.ts'
import {walks,type GuideCity} from '../data/walks.ts'
import {Stamp} from './Stamp.tsx'

// Keep the first appearance of each country and place its other cities next to it.
const order=[...new Set(cities.map(city=>city.country))]
const destinations=order.flatMap(country=>cities.filter(city=>city.country===country))
const initialCount=9

function CityCard({city}:{city:City}){
 const {slug}=city
 const country=countries.find(c=>c.slug===city.country)!
 const {firstWalk,dailyBudget}=postcardStats(slug)
 const timeHint='На осмотр мест в первый день — '+firstWalk+' без учёта переходов.'
 const budgetHint='Около '+dailyBudget+' € в день на человека при поездке вдвоём на 3 дня, без перелёта.'
 return <a className="travel-card postcard" href={route('cities',slug)} id={'city-'+slug} data-city={slug}
  aria-label={'Открыть гид — '+city.name} aria-describedby={'country-'+slug+' detail-'+slug+' meta-'+slug}>
  <div className="picture">
   <img loading="lazy" decoding="async" src={photo(slug)} alt=""/>
   <span className="tag" id={'country-'+slug}><i className={'flag flag-'+country.code} aria-hidden="true"/>{country.name}</span>
   <Stamp city={city}/>
   <div className="title">
    <h3>{city.name}<b aria-hidden="true">.</b></h3>
    <p id={'detail-'+slug}>{city.description}</p>
   </div>
  </div>
  <span className="sr-only" id={'meta-'+slug}>{timeHint+' '+budgetHint}</span>
  <div className="foot">
   <span className="meta" title={timeHint}>
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>
    </svg>
    <span><small>Первая прогулка</small>{firstWalk}</span>
   </span>
   <span className="meta" title={budgetHint}>
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <path d="M19 8V3.5H5.25a2.25 2.25 0 0 0 0 4.5H19a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H5.25A2.25 2.25 0 0 1 3 18.25V5.75"/>
     <path d="M21 12h-4a2.25 2.25 0 0 0 0 4.5h4"/>
    </svg>
    <span><small>На человека</small>{english?'≈ €'+dailyBudget+'/day':'≈ '+dailyBudget+' €/день'}</span>
   </span>
   <span className="go" aria-hidden="true">
    <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
     <path d="M4 12h16M13 5l7 7-7 7"/>
    </svg>
   </span>
  </div>
 </a>
}

export function Catalog(){
 return <>
  <div className="catalog-heading">
   <p className="eyebrow muted">{cities.length} городов · {order.length} стран</p>
   <h2 id="catalog-title">Города <em>Европы.</em></h2>
  </div>
  <ul className="travel-grid" id="catalog-cards">
   {destinations.map((city,i)=><li key={city.slug} data-extra-city={i>=initialCount?'':undefined}>
    <CityCard city={city}/>
    <div data-favourite={city.slug} data-walks={JSON.stringify(walks[city.slug as GuideCity].map(day=>day.title))}/>
   </li>)}
  </ul>
  {destinations.length>initialCount&&<button type="button" className="catalog-more" hidden
   aria-controls="catalog-cards" aria-expanded="false">
   Больше городов
   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6"/>
   </svg>
  </button>}
 </>
}
