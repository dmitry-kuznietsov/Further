import {useEffect,useRef,useState,type ReactNode} from 'react'
import {base,type Stop} from '../shared/model.ts'
import {duration} from '../planner/itinerary.ts'
import {directions} from './routes.ts'
import {Icon} from './Icon.tsx'
import {useGuide} from './guide.ts'
import photos from './photos.json'
import {walkLabel} from './walkLabel.ts'

function Dialog({close,children,authors=false}:{close:()=>void;children:ReactNode;authors?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const dialog=ref.current!
  dialog.showModal()
  return ()=>dialog.close()
 },[])
 return <dialog id="detail" className={authors?'authors':''} aria-labelledby="detail-title" ref={ref}
    onCancel={close} onClick={e=>{
     if(e.target!==e.currentTarget)return
     const {left,right,top,bottom}=e.currentTarget.getBoundingClientRect()
     if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)close()
    }}>
  <button className="close" aria-label="Закрыть" onClick={close}><Icon id="cross"/></button>
  <div id="detail-body">{children}</div>
 </dialog>
}

type DetailProps={stop:Stop;day:number|null;included:boolean;toggle:()=>void;go:()=>void;close:()=>void}
export function Details({stop,day,included,toggle,go,close}:DetailProps){
 const {image}=useGuide()
 return <Dialog close={close}>
  <img className="large" src={image(stop.id)} alt={stop.name}/>
  <div className="modal-text">
   <div className="smalltitle">{walkLabel(day)} · {duration([stop])}</div>
   <h3 id="detail-title">{stop.name}</h3>
   <p>{stop.note}</p>
   <div className="modal-actions">
    <button className="pill primary" onClick={go}>{day===null?'К прогулке':'К маршруту дня'}</button>
    <button className="link" onClick={toggle}>{included?'Убрать из прогулки':'Добавить в прогулку'}</button>
   </div>
   <a className="source" href={directions([stop])} rel="noreferrer" target="_blank">Открыть в Google Картах</a>
  </div>
 </Dialog>
}

export function Credits(){
 const {slug,info,names,credits}=useGuide()
 const catalogPhotos=(photos as Record<string,string[][]>)[slug]??[]
 const entries:[string,string[]][]=[
  ...catalogPhotos.map((credit,i):[string,string[]]=>[
   catalogPhotos.length===1?'Фото в каталоге и карусели':i?'Фото в карусели':'Фото в каталоге',credit
  ]),
  ...Object.entries(credits).map(([id,c]):[string,string[]]=>[names[id],c])
 ]
 const [open,show]=useState(false)
 return <><button onClick={()=>show(true)}>Фотографии и карта</button>
  {open&&<Dialog authors close={()=>show(false)}>
   <div className="modal-text">
    <h3 id="detail-title">Фотографии и карта</h3>
    <p>{info.creditIntro} Фотографии ниже взяты с Wikimedia Commons, переведены в WebP и кадрируются при показе. Для каждой действует указанная лицензия.</p>
    <ul>{entries.map(([name,[author,license,url]])=>
     <li key={url+name}><a href={url} target="_blank" rel="noreferrer">{name}</a> · {author} · <a href={'https://creativecommons.org/'+license+'/'} rel="noreferrer" target="_blank">{license.startsWith('publicdomain/mark')?'Общественное достояние':license.startsWith('publicdomain')?'CC0':'CC '+license.slice(9).replace('/',' ').toUpperCase()}</a></li>)}</ul>
    <p>Карта © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">участники OpenStreetMap</a> (ODbL).
     Данные <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> в формате <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a>. Оформление Further.</p>
    <p>Контуры на обзорной карте взяты из Natural Earth через <a href={base+'assets/World-Atlas-LICENSE.txt'} target="_blank" rel="noreferrer">World Atlas</a>.</p>
   </div>
  </Dialog>}
 </>
}
