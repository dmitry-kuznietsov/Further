import {estimate,newPlan} from './budget.ts'
import {duration} from './itinerary.ts'
import {walks,type GuideCity} from './walks.ts'

function hasGuide(slug:string):slug is GuideCity{
 return Object.hasOwn(walks,slug)
}

export function postcardStats(slug:string){
 if(!hasGuide(slug))throw new Error('Missing guide for '+slug)
 const plan=newPlan(slug)
 const {each}=estimate(plan)
 return {
  firstWalk:duration(walks[slug][0].stops),
  dailyBudget:Math.round(each/plan.days)
 }
}
