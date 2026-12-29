import {base,photo,type Stop} from '../model.ts'
import {walks} from '../spain.ts'

export const days = walks.barcelona
export const image = (id:string) => photo(id==='barcelona'?id:'barcelona/'+id)
export const mapTiles = base+'assets/barcelona/map/{x}-{y}.webp'
export const walkKey = (i:number) => 'further-walk-barcelona'+(i?'-day-'+(i+1):'')
export function dayIndex(search:string){
 const n=Number(new URLSearchParams(search).get('day'))
 return Number.isInteger(n)&&n>=1&&n<=days.length?n-1:0
}

export function selection(stops:Stop[],value:unknown):string[]{
 const ids=stops.map(p=>p.id)
 if(!Array.isArray(value)||!value.every(id=>ids.includes(id)))return ids
 return ids.filter(id=>value.includes(id))
}

export function directions(stops:Stop[]){
 if(!stops.length)return undefined
 const pos=(p:Stop)=>p.lat+','+p.lng
 if(stops.length===1)return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pos(stops[0]))
 const query=new URLSearchParams({
  api:'1', origin:pos(stops[0]), destination:pos(stops[stops.length-1]), travelmode:'walking'
 })
 if(stops.length>2)query.set('waypoints',stops.slice(1,-1).map(pos).join('|'))
 return 'https://www.google.com/maps/dir/?'+query
}
