import {renderToString} from 'react-dom/server'
import {StaticRouter,Route,Routes} from 'react-router'
import {base,photo,site,route} from './model.ts'
import {cities} from './cities.ts'
import {countries} from './countries.ts'
import {Header,Footer} from './Layout.tsx'
import {CityGuide} from './city-guide/CityGuide.tsx'
import {barcelona} from './barcelona/guide.ts'
import {madrid} from './madrid/guide.ts'
import {rome} from './rome/guide.ts'
import {lisbon} from './lisbon/guide.ts'
import {paris} from './paris/guide.ts'
export {redirects} from './redirects.ts'
import {Home} from './Home.tsx'
import {CityPage} from './Pages.tsx'

export const paths=[base,...cities.map(c=>route('cities',c.slug))]
export const images=[...cities.map(c=>c.slug+'.webp'),'iberia.svg','italy-map.svg','portugal-map.svg','france-map.svg','World-Atlas-LICENSE.txt','Onest-LICENSE.txt']
const guides=new Map([barcelona,madrid,rome,lisbon,paris].map(guide=>[route('cities',guide.slug),guide]))
export function entryFor(path:string){
 const guide=guides.get(path)
 return guide?'src/'+guide.slug+'/main.tsx':'src/main.tsx'
}

export function render(path:string,js:string,styles:string[]=[]) {
 if(!paths.includes(path))throw new Error('Unknown route '+path)
 const city=cities.find(c=>route('cities',c.slug)===path)
 const country=countries.find(c=>city?.country===c.slug)
 const guide=guides.get(path)
 const title=city?city.name+(guide?' на 1–5 дней':' за один день')+' · '+country!.name+' — Further':'Further — города Европы и прогулки с картой'
 const description=guide?guide.info.name+' за 1–5 дней. Пять прогулок с картами, 21 место, районы, кухня, погода, бюджет и дорога из аэропорта.':
  city?city.idea+'. Маршрут на день, план на выходные, лучшие сезоны и рейсы в '+city.to+'.':'Выберите город в Европе, составьте план прогулки и найдите рейс на сайте авиакомпании.'
 const href=city?(city.airports.length===1?base+'?to='+city.airports[0]+'#flight-search':'#airports'):'#flight-search'
 const body=guide?renderToString(<div id={guide.slug+'-guide'}><CityGuide guide={guide}/></div>):renderToString(<StaticRouter location={path} basename={base}>
   <Header href={href}/><main id="main"><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/cities/:slug/" element={city&&country&&<CityPage city={city} country={country}/>}/>
   </Routes></main><Footer/>
 </StaticRouter>)
 const canonical=site+path.slice(base.length)
 return `<!doctype html>
<html lang="ru" data-theme="light"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${new URL(photo(guide?guide.slug+'/cover':city?.slug||'hero-mountains-green'),site)}">
<link rel="icon" href="${base}favicon-further.svg">
${guide?'':`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap">`}
${styles.map(css=>'<link rel="stylesheet" href="'+css+'">').join('')}
<script>try{document.documentElement.dataset.theme=localStorage.getItem('dalshe-theme')==='dark'?'dark':'light'}catch{}</script>
<script type="module" src="${js}"></script></head><body>${body}</body></html>`
}
