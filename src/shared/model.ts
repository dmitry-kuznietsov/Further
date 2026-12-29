export type Country = {
  slug:string; name:string; code:string
}
export type City = {
  slug:string; country:string; name:string; to:string; code:string; alt:string
  description:string; idea:string; airports:string[]; dayCount:number
}
export type Stop = {id:string; name:string; note:string; minutes:number; lat:number; lng:number}
export const language=import.meta.env?.MODE==='en'?'en':'ru'
export const english=language==='en'
export const coverPath=(slug:string)=>slug+'/cover'
export const base='/Further/'
export const home=english?base+'en/':base
export const site='https://dmitry-kuznietsov.github.io'+base
export const photo=(slug:string)=>base+'assets/'+slug+'.webp'
export const route=(kind:'cities',slug:string)=>home+kind+'/'+slug+'/'
export const catalogUrl=()=>home+'#destinations'
