import {useEffect,useState} from 'react'
import {favouriteKey,isFavourite} from './trips.ts'
import '../styles/favourite.css'

export function Heart(){
 return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
  <path d="M12 20.8 3.9 13A5.95 5.95 0 0 1 12 4.3 5.95 5.95 0 0 1 20.1 13Z"/>
 </svg>
}

export function useTripChanges(){
 const [revision,update]=useState(0)
 useEffect(()=>{
  const refresh=()=>update(n=>n+1)
  window.addEventListener('storage',refresh)
  window.addEventListener('pageshow',refresh)
  refresh()
  return ()=>{
   window.removeEventListener('storage',refresh)
   window.removeEventListener('pageshow',refresh)
  }
 },[])
 return {revision,refresh:()=>update(n=>n+1)}
}

type Props={slug:string;name:string}
export function Favourite({slug,name,active,refresh}:{active:boolean;refresh:()=>void}&Props){
 const [failed,fail]=useState(false)
 const label=(active?'Убрать из избранного':'Добавить в избранное')+' · '+name
 function toggle(){
  try{
   if(active)localStorage.removeItem(favouriteKey(slug))
   else localStorage.setItem(favouriteKey(slug),'1')
   fail(false)
   refresh()
  }catch{fail(true)}
 }
 return <>
  <button type="button" className="favourite" aria-pressed={active} aria-label={label} title={label} onClick={toggle}>
   <Heart/>
  </button>
  {failed&&<span className="favourite-error" role="alert">Браузер не разрешил сохранить изменения.</span>}
 </>
}

export function GuideFavourite({slug,name}:Props){
 const {revision,refresh}=useTripChanges()
 return <div className="guide-favourite">
  <Favourite slug={slug} name={name} active={revision>0&&isFavourite(slug)} refresh={refresh}/>
 </div>
}
