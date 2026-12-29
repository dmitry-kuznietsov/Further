import 'leaflet/dist/leaflet.css'
import {hydrateRoot} from 'react-dom/client'
import {Theme} from './Layout.tsx'
import {Catalog,Spotlight} from './Catalog.tsx'
import './base.css'
import './design.css'
import {Weather} from './Weather.tsx'

hydrateRoot(document.getElementById('theme')!,<Theme/>)
if(document.getElementById('destinations')){
 hydrateRoot(document.getElementById('destinations')!,<Catalog/>)
 hydrateRoot(document.getElementById('spotlight')!,<Spotlight/>)
 import('./Search.tsx').then(({Search})=>hydrateRoot(document.getElementById('search')!,<Search/>))
}
const bar = document.getElementById('home-reading-progress-bar')!
function progress(){
 const max = document.documentElement.scrollHeight-innerHeight
 bar.style.transform='scaleX('+ (max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')'
}
window.addEventListener('scroll',progress,{passive:true})
new ResizeObserver(progress).observe(document.body)
progress()
const walk=document.getElementById('walk-config')
if(walk){
 const {weather,...config}=JSON.parse(walk.textContent!)
 hydrateRoot(document.getElementById('weather-guide')!,<Weather data={weather}/>)
 import('./Planner.tsx').then(({Planner})=>hydrateRoot(document.getElementById('planner')!,<Planner {...config}/>))
}
