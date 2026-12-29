import type {Stop} from '../shared/model.ts'

export function selectedStops(stops:Stop[],ids:string[]){
 return stops.filter(stop=>ids.includes(stop.id))
}
export function duration(stops:Stop[]){
 const minutes=stops.reduce((sum,s)=>sum+s.minutes,0)
 const hours=Math.floor(minutes/60), rest=minutes%60
 return [hours?hours+' ч':'',rest?rest+' мин':''].filter(Boolean).join(' ')||'—'
}
export function pointLink(s:Stop){
 return 'https://www.openstreetmap.org/?mlat='+s.lat+'&mlon='+s.lng+'#map=17/'+s.lat+'/'+s.lng
}
