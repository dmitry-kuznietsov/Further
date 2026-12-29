import {restorePlan,storageKey} from './budget.ts'
import type {GuideCity} from '../data/walks.ts'

export const favouriteKey=(slug:string)=>'further-favourite-'+slug

export function isFavourite(slug:string){
 try{return localStorage.getItem(favouriteKey(slug))==='1'}
 catch{return false}
}

export function savedPlan(slug:GuideCity){
 try{return restorePlan(JSON.parse(localStorage.getItem(storageKey(slug))||'null'))}
 catch{return undefined}
}
