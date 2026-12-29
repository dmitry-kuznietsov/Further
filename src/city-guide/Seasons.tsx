import {useGuide} from './guide.ts'
import {seasons} from './seasons.ts'
import {Weather} from './Weather.tsx'
import type {TripPlan} from '../planner/budget.ts'
import {plannedDay} from './walkLabel.ts'

export function Seasons({plan}:{plan:TripPlan}){
 const {slug,days,info,cards}=useGuide()
 const {periods,source,more}=seasons[slug]
 function walkLabel(originalDay:number){
  const walk=originalDay-1
  const day=plannedDay(plan,walk)
  return day===null?cards[walk].title:'Прогулка на день '+day
 }
 return <Weather walkLabel={walkLabel} data={{name:info.name,source,more,periods:periods.map(({stop,...tip})=>({
  ...tip,day:days.findIndex(d=>d.stops.some(p=>p.id===stop))+1
 }))}}/>
}
