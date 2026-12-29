import {createContext,useContext} from 'react'
import type {GuideCity} from '../walks.ts'
import {cities} from '../cities.ts'
import {countries} from '../countries.ts'
import {route} from '../model.ts'
import {routeData} from './routes.ts'

export type MapData={
 left:number
 top:number
 columns?:number
 rows?:number
 areas:[number,number,string][]
 loadStreets:()=>Promise<{default:(string|number)[][]}>
}
type Content={
 categories:readonly string[]
 category:Record<string,string>
 days:{photo:string;title:string;tip:string[]}[]
 stories:{districts:string[][];food:string[][]}
 info:{
  name:string;mapLabel:string;region:string;alt:string;intro:string;creditIntro:string
  extraNames:Record<string,string>
  airport?:{code:string;name:string;title:string;route:string;ticket:string;train:string;trainUrl:string}
 }
 mapData:MapData
}
export function defineGuide(slug:GuideCity,content:Content,credits:Record<string,string[]>){
 const {days:cards,...details}=content
 const routes=routeData(slug)
 const city=cities.find(c=>c.slug===slug)!
 const country=countries.find(c=>c.slug===city.country)!
 const countryUrl=route('countries',country.slug)
 const all=routes.days.flatMap((d,i)=>d.stops.map(stop=>({stop,day:i})))
 const names:Record<string,string>={...Object.fromEntries(all.map(({stop})=>[stop.id,stop.name])),...details.info.extraNames}
 return {...details,...routes,cards,all,names,credits,country,countryUrl,airports:city.airports}
}
export type Guide=ReturnType<typeof defineGuide>
export const GuideContext=createContext<Guide|null>(null)
export function useGuide(){
 const guide=useContext(GuideContext)
 if(!guide)throw new Error('Missing city guide')
 return guide
}
