import {Heart} from '../planner/Favourite.tsx'
import {LanguageSwitch} from './LanguageSwitch.tsx'
import {useEffect,useState} from 'react'
import {base,catalogUrl,home} from './model.ts'

export function Theme(){
 const [dark,setDark]=useState(false)
 useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark')},[])
 return <button className="theme-toggle" type="button" aria-label={dark?'Светлая тема':'Тёмная тема'} aria-pressed={dark}
  onClick={()=>{
   const t=dark?'light':'dark'
   document.documentElement.dataset.theme=t
   try{localStorage.setItem('dalshe-theme',t)}catch{}
   setDark(!dark)
  }}><span className="theme-toggle-icon"/><span className="theme-toggle-text">{dark?'Светлая тема':'Тёмная тема'}</span></button>
}
export function Brand(){return <a className="brand" href={home} aria-label="Further — на главную"><img className="brand-mark" alt="" src={base+'assets/further-mark.svg'}/><span>Further<span className="brand-dot">.</span></span></a>}
export function Header({href}:{href:string}){
 return <><div className="home-reading-progress" aria-hidden="true"><span id="home-reading-progress-bar"/></div>
 <a className="skip-link" href="#main">К содержимому</a>
 <header className="site-header shell" id="top"><Brand/>
 <div className="header-actions">
  <a className="trips-link" href="#trips" aria-label="Мои поездки" title="Мои поездки"><Heart/><span>Мои поездки</span></a>
  <div id="language"><LanguageSwitch/></div><div id="theme"><Theme/></div><a className="header-cta" href={href}>Найти рейс</a></div></header></>
}
export function Footer(){
 return <footer className="shell bottom"><Brand/><a href={catalogUrl()}>Все города</a>
 <a href="https://www.wizzair.com/" rel="noopener noreferrer" target="_blank">Wizz Air</a>
 <a href="https://www.ryanair.com/" rel="noopener noreferrer" target="_blank">Ryanair</a>
 <a href="#top">Наверх ↑</a></footer>
}
