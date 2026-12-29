import {renderToString} from 'react-dom/server'
import {StaticRouter,Route,Routes} from 'react-router'
import {base,home,language,photo,site,route,coverPath} from './shared/model.ts'
import {cities} from './data/cities.ts'
import {countries} from './data/countries.ts'
import {Header,Footer} from './shared/Layout.tsx'
import {CityGuide} from './city-guide/CityGuide.tsx'
import {barcelona} from './cities/barcelona/guide.ts'
import {madrid} from './cities/madrid/guide.ts'
import {rome} from './cities/rome/guide.ts'
import {lisbon} from './cities/lisbon/guide.ts'
import {paris} from './cities/paris/guide.ts'
export {redirects} from './shared/redirects.ts'
import {Home} from './catalog/Home.tsx'
import {athens} from './cities/athens/guide.ts'
import {amsterdam} from './cities/amsterdam/guide.ts'
import {vienna} from './cities/vienna/guide.ts'
import {prague} from './cities/prague/guide.ts'
import {budapest} from './cities/budapest/guide.ts'
import {berlin} from './cities/berlin/guide.ts'
import {london} from './cities/london/guide.ts'
import {venice} from './cities/venice/guide.ts'
import {milan} from './cities/milan/guide.ts'
import {copenhagen} from './cities/copenhagen/guide.ts'
import {porto} from './cities/porto/guide.ts'
import {stockholm} from './cities/stockholm/guide.ts'
import {krakow} from './cities/krakow/guide.ts'
import {florence} from './cities/florence/guide.ts'
import {munich} from './cities/munich/guide.ts'
export {coverPath}

export const paths=[home,...cities.map(c=>route('cities',c.slug))]
export const images=[...cities.map(c=>c.slug+'.webp'),...countries.map(c=>c.slug==='spain'?'iberia.svg':c.slug+'-map.svg'),'World-Atlas-LICENSE.txt','Inter-LICENSE.txt','Montserrat-LICENSE.txt','Onest-LICENSE.txt']
const guides=new Map([barcelona,madrid,rome,lisbon,paris,athens,amsterdam,vienna,prague,budapest,berlin,london,venice,milan,copenhagen,porto,stockholm,krakow,florence,munich].map(guide=>[route('cities',guide.slug),guide]))
export function entryFor(path:string){
 const guide=guides.get(path)
 return guide?'src/cities/'+guide.slug+'/main.tsx':'src/main.tsx'
}

export function render(path:string,js:string,styles:string[]=[base+'src/styles/fonts.css']) {
 if(!paths.includes(path))throw new Error('Unknown route '+path)
 const guide=guides.get(path)
 if(path!==home&&!guide)throw new Error('Missing guide '+path)
 const title=guide?guide.info.name+' на 1–5 дней · '+guide.country.name+' — Further':'Further — города Европы и прогулки с картой'
 const description=guide?guide.info.name+' за 1–5 дней. Пять прогулок с картами, 21 место, районы, кухня, погода, бюджет и дорога из аэропорта.':
  'Выберите город в Европе, составьте план прогулки и найдите рейс на сайте авиакомпании.'
 const body=guide?renderToString(<div id={guide.slug+'-guide'}><CityGuide guide={guide}/></div>):renderToString(<StaticRouter location={path} basename={home}>
   <Header href="#flight-search"/><main id="main"><Routes>
    <Route path="/" element={<Home/>}/>
   </Routes></main><Footer/>
 </StaticRouter>)
 const canonical=site+path.slice(base.length)
 const suffix=path.slice(home.length)
 const cover=guide?coverPath(guide.slug):'hero-mountains-green'
 return `<!doctype html>
<html lang="${language}" data-theme="light"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="alternate" hreflang="ru" href="${site+suffix}">
<link rel="alternate" hreflang="en" href="${site+'en/'+suffix}">
<link rel="alternate" hreflang="x-default" href="${site+suffix}">
<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${new URL(photo(cover),site)}">
<link rel="icon" href="${base}favicon-further.svg">
${styles.map(css=>'<link rel="stylesheet" href="'+css+'">').join('')}
<script>try{document.documentElement.dataset.theme=localStorage.getItem('dalshe-theme')==='dark'?'dark':'light'}catch{}</script>
<script type="module" src="${js}"></script></head><body>${body}</body></html>`
}
