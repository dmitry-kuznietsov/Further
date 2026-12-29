import {hydrateRoot} from 'react-dom/client'
import {LanguageSwitch} from './LanguageSwitch.tsx'
import {Theme} from './Layout.tsx'
import {Spotlight} from './Spotlight.tsx'
import {initCatalog} from './catalogNavigation.ts'
import './catalog.css'
import './base.css'
import './design.css'

hydrateRoot(document.getElementById('language')!,<LanguageSwitch/>)
hydrateRoot(document.getElementById('theme')!,<Theme/>)
const catalog=document.getElementById('destinations')
if(catalog){
 initCatalog(catalog)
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
