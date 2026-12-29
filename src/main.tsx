import {MyTrips} from './catalog/MyTrips.tsx'
import {createRoot,hydrateRoot} from 'react-dom/client'
import {LanguageSwitch} from './shared/LanguageSwitch.tsx'
import {Theme} from './shared/Layout.tsx'
import {Spotlight} from './catalog/Spotlight.tsx'
import {initCatalog} from './catalog/catalogNavigation.ts'
import './styles/catalog.css'
import './styles/base.css'
import './styles/design.css'
import './styles/trips.css'

hydrateRoot(document.getElementById('language')!,<LanguageSwitch/>)
hydrateRoot(document.getElementById('theme')!,<Theme/>)
const catalog=document.getElementById('destinations')
if(catalog){
 initCatalog(catalog)
 createRoot(document.getElementById('trips')!).render(<MyTrips catalog={catalog}/>)
 hydrateRoot(document.getElementById('spotlight')!,<Spotlight/>)
 import('./flights/Search.tsx').then(({Search})=>hydrateRoot(document.getElementById('search')!,<Search/>))
}
const bar = document.getElementById('home-reading-progress-bar')!
function progress(){
 const max = document.documentElement.scrollHeight-innerHeight
 bar.style.transform='scaleX('+ (max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')'
}
window.addEventListener('scroll',progress,{passive:true})
new ResizeObserver(progress).observe(document.body)
progress()
