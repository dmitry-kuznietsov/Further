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
import {France} from './France.tsx'
import {Portugal} from './Portugal.tsx'
import {Italy} from './Italy.tsx'
import {Spain} from './Spain.tsx'
import {Home} from './Home.tsx'
import {CityPage,CountryPage} from './Pages.tsx'

export const paths=[base,...countries.map(c=>route('countries',c.slug)),...cities.map(c=>route('cities',c.slug))]
export const images=[...cities.map(c=>c.slug+'.webp'),'spain.webp','iberia.svg','italy.webp','italy-map.svg','portugal.webp','portugal-map.svg','france.webp','france-map.svg','World-Atlas-LICENSE.txt','Onest-LICENSE.txt']
const guides=new Map([barcelona,madrid,rome,lisbon,paris].map(guide=>[route('cities',guide.slug),guide]))
const countryGuides=new Map([
 {slug:'spain',View:Spain,title:'Испания · Маршруты и бюджет для Барселоны или Мадрида — Further',
  description:'Сравните Барселону и Мадрид. Выберите город, составьте маршрут на 2, 3 или 5 дней и рассчитайте бюджет поездки.'},
 {slug:'italy',View:Italy,title:'Италия · Рим на 2, 3 или 5 дней и бюджет поездки — Further',
  description:'Составьте маршрут по Риму на 2, 3 или 5 дней. Рассчитайте бюджет, выберите аэропорт и узнайте, как добраться до центра.'},
 {slug:'france',View:France,title:'Франция · Париж на 2, 3 или 5 дней и бюджет поездки — Further',
  description:'Спланируйте поездку в Париж на 2, 3 или 5 дней. Выберите прогулки, рассчитайте бюджет и сравните дорогу из Шарль-де-Голля, Орли и Бове.'},
 {slug:'portugal',View:Portugal,title:'Португалия · Лиссабон на 2, 3 или 5 дней и бюджет поездки — Further',
  description:'Выберите прогулки по Лиссабону на 2, 3 или 5 дней. Посмотрите карты, рассчитайте расходы и узнайте, как доехать из аэропорта в центр.'}
].map(page=>[route('countries',page.slug),page]))
export function entryFor(path:string){
 const guide=guides.get(path)
 const page=countryGuides.get(path)
 return guide?'src/'+guide.slug+'/main.tsx':page?'src/'+page.slug+'-main.tsx':'src/main.tsx'
}

export function render(path:string,js:string,styles:string[]=[]) {
 const city=cities.find(c=>route('cities',c.slug)===path)
 const country=countries.find(c=>city?city.country===c.slug:route('countries',c.slug)===path)
 if(!paths.includes(path))throw new Error('Unknown route '+path)
 const guide=guides.get(path)
 const page=countryGuides.get(path)
 const title=page?page.title:
  city?.dayCount?city.name+' на 1–5 дней · '+country!.name+' — Further':city?city.name+' за один день · '+country!.name+' — Further':country?country.name+' на выходные — Further':'Further — путешествия по Европе'
 const description=page?page.description:
  city?.dayCount?city.name+' за 1–5 дней. Пять прогулок с картами, 21 место, местная кухня и путь из аэропорта.':city?city.idea+'. Маршрут на день, карта, советы и рейсы в '+city.to+'.':country?.intro||'Выберите страну в Европе, составьте план прогулки и найдите рейс на сайте авиакомпании.'
 const href=city?(city.airports.length===1?base+'?to='+city.airports[0]+'#flight-search':'#airports'):country?base+'#flight-search':'#flight-search'
 const body=guide?renderToString(<div id={guide.slug+'-guide'}><CityGuide guide={guide}/></div>):page?renderToString(<div id={page.slug+'-guide'}><page.View/></div>):renderToString(<StaticRouter location={path} basename={base}>
   <Header href={href}/><main id="main"><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/countries/:slug/" element={country&&<CountryPage country={country}/>}/>
    <Route path="/cities/:slug/" element={city&&country&&<CityPage city={city} country={country}/>}/>
   </Routes></main><Footer/>
 </StaticRouter>)
 const canonical=site+path.slice(base.length)
 const picture=city||cities.find(c=>c.country===country?.slug)
 return `<!doctype html>
<html lang="ru" data-theme="light"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${new URL(photo(guide?guide.slug+'/cover':page?page.slug:picture?.slug||'hero-mountains-green'),site)}">
<link rel="icon" href="${base}favicon-further.svg">
${page||guide?'':`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap">`}
${styles.map(css=>'<link rel="stylesheet" href="'+css+'">').join('')}
<script>try{document.documentElement.dataset.theme=localStorage.getItem('dalshe-theme')==='dark'?'dark':'light'}catch{}</script>
<script type="module" src="${js}"></script></head><body>${body}</body></html>`
}
const aliases=Object.fromEntries(cities.map(c=>[c.code,route('cities',c.slug)]))
const legacy=`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Further</title>
<a href="${base}#destinations">К каталогу направлений</a>
<script>const routes=${JSON.stringify(aliases)};const q=new URLSearchParams(location.search),key=q.get('city')||'ROM',day=q.get('day');location.replace(Object.hasOwn(routes,key)?routes[key]+(/^[1-5]$/.test(day)?'?day='+day:'')+location.hash:'${base}#destinations')</script></html>`
export const redirects={'guide.html':legacy,'city.html':legacy}
