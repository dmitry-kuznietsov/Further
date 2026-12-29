import {useGuide} from './guide.ts'
import {seasons} from './seasons.ts'
import {Weather} from '../Weather.tsx'

export function Seasons(){
 const {slug,days,info}=useGuide()
 const {periods,source,more}=seasons[slug]
 return <Weather data={{name:info.name,source,more,periods:periods.map(({stop,...tip})=>({
  ...tip,day:days.findIndex(d=>d.stops.some(p=>p.id===stop))+1
 }))}}/>
}
