import {cities} from '../data/cities.ts'
import {defaultOrder,normalizeOrder} from './schedule.ts'
import type {GuideCity} from '../data/walks.ts'

export const lengths = [2,3,5] as const
export type Stay = typeof lengths[number]
export const categories = ['room','food','transit','sights','flight'] as const
export type Prices = Record<typeof categories[number],number>
type Budget = {days:Stay; people:number; prices:Prices}
export type TripPlan = Budget & {order:number[]}

// Rounded mid-range daily spending from Budget Your Trip (December 2026).
// The source gives half the price of a double room. Flights are optional.
const initial: Record<GuideCity,Prices> = {
 // Rounded to EUR at ECB reference rates (29 December 2026), 0.83415 GBP and 7.4758 DKK.
 porto:{room:144,food:63,transit:21,sights:25,flight:0},
 florence:{room:174,food:62,transit:22,sights:30,flight:0},
 munich:{room:178,food:47,transit:19,sights:29,flight:0},
 // 11.2380 SEK and 4.4350 PLN per euro.
 stockholm:{room:185,food:60,transit:20,sights:24,flight:0},
 krakow:{room:76,food:21,transit:6,sights:18,flight:0},
 london:{room:300,food:71,transit:31,sights:40,flight:0},
 copenhagen:{room:168,food:99,transit:67,sights:29,flight:0},
 milan:{room:193,food:67,transit:35,sights:31,flight:0},
 venice:{room:240,food:112,transit:27,sights:101,flight:0},
 athens:{room:126,food:64,transit:27,sights:36,flight:0},
 amsterdam:{room:204,food:80,transit:20,sights:36,flight:0},
 vienna:{room:187,food:57,transit:19,sights:38,flight:0},
 berlin:{room:128,food:90,transit:18,sights:22,flight:0},
 // Rounded to EUR at ECB reference rates (December 2026), 24.544 CZK and 365.58 HUF.
 prague:{room:130,food:43,transit:8,sights:16,flight:0},
 budapest:{room:106,food:40,transit:11,sights:22,flight:0},
 paris:{room:306,food:72,transit:21,sights:76,flight:0},
 lisbon:{room:126,food:73,transit:25,sights:24,flight:0},
 rome:{room:180,food:84,transit:21,sights:36,flight:0},
 barcelona:{room:184,food:58,transit:19,sights:33,flight:0},
 madrid:{room:156,food:59,transit:18,sights:33,flight:0}
}
export const newPlan=(city:GuideCity):TripPlan=>({days:3,people:2,prices:{...initial[city]},order:defaultOrder()})

// Older plans only contain the budget. A damaged order can be recovered separately.
export function validPlan(value:unknown):value is Budget{
 if(!value||typeof value!=='object')return false
 const p=value as Budget
 return lengths.includes(p.days)&&Number.isInteger(p.people)&&p.people>=1&&p.people<=8&&
  categories.every(key=>{
   const price=p.prices?.[key]
   return Number.isInteger(price)&&price>=0&&price<=99999
  })
}

export function restorePlan(value:unknown):TripPlan|undefined{
 if(!validPlan(value))return
 const {days,people,prices}=value
 return {days,people,prices,order:normalizeOrder('order' in value?value.order:undefined)}
}

export function updatePlan(plan:TripPlan,patch:Partial<TripPlan>):TripPlan{
 return {...plan,...patch,order:'order' in patch?normalizeOrder(patch.order):plan.order}
}

export function estimate({prices,people,days}:Budget){
 const nights=days-1
 const rooms=Math.ceil(people/2)
 const costs={
  room:prices.room*nights*rooms,
  food:prices.food*people*days,
  transit:prices.transit*people*days,
  sights:prices.sights*people*days,
  flight:prices.flight*people
 }
 const total=Object.values(costs).reduce((a,b)=>a+b,0)
 return {costs,nights,rooms,total,each:total/people}
}

export const tripCountry=(slug:GuideCity)=>cities.find(city=>city.slug===slug)!.country
export const storageKey=(slug:GuideCity)=>'further-'+tripCountry(slug)+'-trip-'+slug
