import {useState} from 'react'
import {useGuide} from './guide.ts'
import {seasons} from './seasons.ts'
import './seasons.css'

const seasonNames=['Зима','Весна','Лето','Осень']
const months=['Янв–мар','Апр–июн','Июл–сен','Окт–дек']
const monthNames=['Январь — март','Апрель — июнь','Июль — сентябрь','Октябрь — декабрь']

function Temperature({city,range:[min,max]}:{city:string;range:[number,number]}){
 return <div className="season-chart">
  <p>Температура воздуха, °C</p>
  <div className="season-range"><strong>{city}</strong><span>+{min}° … +{max}°</span></div>
  <div className="season-track" aria-hidden="true">
   <div style={{left:min/30*100+'%',width:(max-min)/30*100+'%'}}/>
  </div>
  <div className="season-ticks" aria-hidden="true">{[0,10,20,30].map(t=><span key={t}>{t}°</span>)}</div>
  <p>Средний минимум и максимум за период</p>
 </div>
}

export function Seasons(){
 const {slug,days,info,image,names}=useGuide()
 const {periods,source}=seasons[slug]
 const [index,select]=useState(1)
 const {title,text,stop,temperatures}=periods[index]
 const labels=temperatures?months:seasonNames
 const day=days.findIndex(d=>d.stops.some(p=>p.id===stop))+1
 return <section className="section" id="weather" aria-labelledby="season-title">
  <div className="section-head">
   <h2 id="season-title">Когда <span>ехать?</span></h2>
   <div className="choices" id="quarter" role="group" aria-label={temperatures?'Месяцы поездки':'Время года'}>
    {labels.map((label,i)=><button key={label} aria-label={temperatures?monthNames[i]:undefined}
     aria-pressed={i===index} onClick={()=>select(i)}>{label}</button>)}
   </div>
  </div>
  <div className="season-card box" aria-live="polite">
   {temperatures?<Temperature city={info.name} range={temperatures}/>:
    <img className="season-picture" loading="lazy" src={image(stop)} alt={names[stop]}/>}
   <div className="season-tip">
    <h3>{title}</h3>
    <p>{text}</p>
    <div className="useful">
     <a className="source" href={'?day='+day+'#route'}>Прогулка на день {day}</a>
     <a className="source" href={source[1]} target="_blank" rel="noreferrer">{source[0]}</a>
    </div>
   </div>
  </div>
 </section>
}
