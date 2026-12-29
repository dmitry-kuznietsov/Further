import type {Stop} from './model.ts'

export type DayPlan = {
  title: string
  overview: string
  stops: Stop[]
  link?: [label: string, url: string]
}
export function stop(id:string,name:string,lat:number,lng:number,minutes:number,note:string):Stop{
  return {id,name,lat,lng,minutes,note}
}
