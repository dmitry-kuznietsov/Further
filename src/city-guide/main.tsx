import {hydrateRoot} from 'react-dom/client'
import {CityGuide} from './CityGuide.tsx'
import type {Guide} from './guide.ts'
import '../styles/guide/city.css'

export function mountGuide(guide:Guide){
 hydrateRoot(document.getElementById(guide.slug+'-guide')!, <CityGuide guide={guide}/>)
}
