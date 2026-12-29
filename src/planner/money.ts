import {english} from '../shared/model.ts'

const format=new Intl.NumberFormat(english?'en-IE':'ru-RU',{maximumFractionDigits:2})
export const euros=(v:number)=>english?'€'+format.format(v):format.format(v)+' €'
