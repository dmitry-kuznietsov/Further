import {useRef} from 'react'
import {home} from '../shared/model.ts'
import {transfers} from '../data/transfers.ts'

export const flightLink=(code:string)=>home+'?to='+encodeURIComponent(code)+'#flight-search'

type Props={codes:string[]}
export function FlightButton({codes}:Props){
 const ref=useRef<HTMLDialogElement>(null)
 if(codes.length===1)return <a className="pill primary" href={flightLink(codes[0])}>Найти рейс</a>
 return <>
  <button className="pill primary" aria-haspopup="dialog" onClick={()=>ref.current?.showModal()}>Найти рейс</button>
  <dialog ref={ref} aria-labelledby="flight-title" className="flight-choice"
   onClick={e=>{if(e.target===e.currentTarget)ref.current?.close()}}>
   <div>
    <button className="dismiss" aria-label="Закрыть" onClick={()=>ref.current?.close()}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
    </button>
    <h3 id="flight-title">Куда прилететь?</h3>
    {codes.map(code=><a key={code} href={flightLink(code)} onClick={()=>ref.current?.close()}>
     <span>{code}</span><div><strong>{transfers[code].name}</strong><p>{transfers[code].note}</p></div>
    </a>)}
   </div>
  </dialog>
 </>
}

export function AirportOptions({codes}:Props){
 return <section className="section transfer-options" id="airports" aria-labelledby="airport-title">
  <div className="section-head"><h2 id="airport-title">Из аэропорта <span>в город</span></h2></div>
  <div className="transfer-grid" data-count={codes.length}>
   {codes.map(code=>{
    const transfer=transfers[code]
    return <article key={code}>
     <h3><span>{code}</span>{transfer.name}</h3>
     <p>{transfer.note}</p>
     <div><a className="pill primary" href={flightLink(code)}>Рейсы в {code}</a>
      <a className="source" href={transfer.url} rel="noreferrer" target="_blank">{transfer.linkLabel||'Как добраться'}</a></div>
    </article>
   })}
  </div>
 </section>
}
