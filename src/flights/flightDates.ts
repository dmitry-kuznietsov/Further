// Date-only values are local calendar dates, including across daylight saving changes.
export const localDate=(value:string)=>new Date(value+'T12:00:00')
export function isoDate(date:Date){
 return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
export function addDays(value:string,days:number){
 const d=localDate(value)
 d.setDate(d.getDate()+days)
 return isoDate(d)
}
export function monthGrid(year:number,month:number){
 const first=new Date(year,month,1,12)
 const offset=(first.getDay()+6)%7
 const count=new Date(year,month+1,0).getDate()
 const days=Array.from({length:count},(_,i)=>isoDate(new Date(year,month,i+1,12)))
 return {offset,days}
}
export const withDeparture=(out:string,back:string)=>({out,back:back>=out?back:addDays(out,7)})
