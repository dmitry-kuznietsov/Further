import {useEffect,useState} from 'react'
import {base,english,home} from './model.ts'

const placeForms={one:'место',few:'места',many:'мест',other:'мест',zero:'мест',two:'места'}
const plural=new Intl.PluralRules('ru')
export const countPlaces=(count:number)=>english?count+(count===1?' place':' places'):count+' '+placeForms[plural.select(count)]

export function ThemeControl(){
 const [dark,setDark]=useState(false)
 useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark')},[])
 return <button className="theme" type="button" aria-label="Тёмная тема" aria-pressed={dark}
   title={dark?'Светлая тема':'Тёмная тема'} onClick={()=>{
    const next=dark?'light':'dark'
    document.documentElement.dataset.theme=next
    setDark(!dark)
    try{localStorage.setItem('dalshe-theme',next)}catch{}
   }}>
   <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 13.7A9 9 0 0 1 10.3 3.2a9 9 0 1 0 10.5 10.5Z"/></svg>
   <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/></svg>
 </button>
}
export function Brand(){
 return <a className="brand" href={home} aria-label="Further, главная"><img src={base+'assets/further-mark.svg'} width="40" height="40" alt=""/><span>Further<b>.</b></span></a>
}
