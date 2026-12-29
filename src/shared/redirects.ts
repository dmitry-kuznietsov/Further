import {base,catalogUrl,route,site} from './model.ts'
import {cities} from '../data/cities.ts'

// Do not create country URLs for new guides. Keep existing bookmarks working.
const legacyCountries=['spain','italy','portugal','france','greece','netherlands','austria','czechia','hungary','germany']

// GitHub Pages serves static files. Keep old bookmarks out of the catalog and sitemap.
function countryRedirect(slug:string){
 const choices=cities.filter(c=>c.country===slug)
 const city=choices.length===1?choices[0]:undefined
 const target=city?route('cities',city.slug):catalogUrl()
 const url=new URL(target,site)
 url.hash=''
 const sections=['plan','route','weather','districts','food','airports','budget']
 const script=city?`
const day=new URLSearchParams(location.search).get('day')
const part=location.hash==='#transport'?'airports':location.hash.slice(1)
const query=/^[1-${city.dayCount}]$/.test(day)?'?day='+day:''
const hash=${JSON.stringify(sections)}.includes(part)?'#'+part:query?'#route':''
location.replace('${target}'+query+hash)`:`location.replace('${target}')`
 return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<link rel="canonical" href="${url}"><title>Further</title>
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
</head><body><a href="${target}">${city?'Открыть гид · '+city.name:'Выбрать город'}</a>
<script>${script}</script></body></html>`
}
export const countryRedirects=Object.fromEntries(legacyCountries.map(slug=>['countries/'+slug+'/index.html',countryRedirect(slug)]))

const aliases=Object.fromEntries(cities.map(c=>[c.code,route('cities',c.slug)]))
const legacy=`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Further</title>
<a href="${catalogUrl()}">К каталогу городов</a>
<script>const routes=${JSON.stringify(aliases)};const q=new URLSearchParams(location.search),key=q.get('city')||'ROM',day=q.get('day');location.replace(Object.hasOwn(routes,key)?routes[key]+(/^[1-5]$/.test(day)?'?day='+day:'')+location.hash:'${catalogUrl()}')</script></html>`
export const redirects={...countryRedirects,'guide.html':legacy,'city.html':legacy}
