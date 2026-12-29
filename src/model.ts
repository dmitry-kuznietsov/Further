export type Country = {
  slug:string; name:string; code:string
}
export type City = {
  slug:string; country:string; name:string; to:string; code:string; alt:string
  description:string; idea:string; airports:string[]; dayCount:number
}
export type Stop = {id:string; name:string; note:string; minutes:number; lat:number; lng:number}
const postcards=new Set(['athens','amsterdam','vienna','prague','budapest','berlin'])
export const squareCover=(slug:string)=>postcards.has(slug)
export const coverPath=(slug:string)=>squareCover(slug)?'postcards/'+slug:slug+'/cover'
export const base='/Further/'
export const site='https://dmitry-kuznietsov.github.io'+base
export const photo=(slug:string)=>base+'assets/'+slug+'.webp'
export const route=(kind:'cities',slug:string)=>base+kind+'/'+slug+'/'
export const catalogUrl=()=>base+'#destinations'
