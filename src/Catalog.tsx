import {route,photo,type City} from './model.ts'
import {cities} from './cities.ts'
import {countries} from './countries.ts'
import {guides} from './guides.ts'
import {countPlaces} from './GuideUI.tsx'
import {postcardStats} from './postcard.ts'
import {Stamp} from './Stamp.tsx'

// Keep the first appearance of each country and place its other cities next to it.
const order=[...new Set(cities.map(city=>city.country))]
const destinations=order.flatMap(country=>cities.filter(city=>city.country===country))

function CityCard({city}:{city:City}){
 const {slug}=city
 const country=countries.find(c=>c.slug===city.country)!
 const guide=guides[slug]
 const stats=postcardStats(guide)
 const cover=photo(guide.days?slug+'/cover':'postcards/'+slug)
 return <a className="travel-card postcard" href={route('cities',slug)} id={'city-'+slug}
  aria-label={'Открыть гид — '+city.name} aria-describedby={'country-'+slug+' detail-'+slug+' meta-'+slug}>
  <div className="picture">
   <img loading="lazy" decoding="async" src={cover} alt=""/>
   <span className="tag" id={'country-'+slug}><i className={'flag flag-'+country.code} aria-hidden="true"/>{country.name}</span>
   <Stamp city={city}/>
   <div className="title">
    <h3>{city.name}<b aria-hidden="true">.</b></h3>
    <p id={'detail-'+slug}>{city.description}</p>
   </div>
  </div>
  <div className="foot" id={'meta-'+slug}>
   <span className="meta">
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <circle cx="5" cy="18.5" r="2.6"/><circle cx="19" cy="5.5" r="2.6"/>
     <path d="M7.6 18.5h9a3.25 3.25 0 0 0 0-6.5H7.4a3.25 3.25 0 1 1 0-6.5h9"/>
    </svg>{stats.walks}
   </span>
   <span className="meta">
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <path d="M20 10c0 5-5.3 10.1-7.3 11.6a1.2 1.2 0 0 1-1.4 0C9.3 20.1 4 15 4 10a8 8 0 1 1 16 0Z"/>
     <circle cx="12" cy="10" r="2.9"/>
    </svg>{countPlaces(stats.places)}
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
  <ul className="travel-grid">
   {destinations.map(city=><li key={city.slug}><CityCard city={city}/></li>)}
  </ul>
 </>
}
