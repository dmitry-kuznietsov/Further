export type Country = {
  slug:string; name:string; guideName:string; code:string; intro:string; season:string; travel:string; weekend:string
}
export type City = {
  slug:string; country:string; name:string; to:string; code:string; tone:string; alt:string
  description:string; idea:string; airports:string[]; dayCount?:number
}
export type Stop = {id:string; name:string; note:string; minutes:number; lat:number; lng:number}
export type Guide = {
  days?:{title:string; stops:Stop[]}[]
  lead:string; district:string; food:string; tip:string; stops:Stop[]
}
export const base='/Further/'
export const site='https://dmitry-kuznietsov.github.io'+base
export const photo=(slug:string)=>base+'assets/'+slug+'.webp'
export const route=(kind:'countries'|'cities',slug:string)=>base+kind+'/'+slug+'/'
