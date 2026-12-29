import {useState} from 'react'
import {degrees,temperatureScale,type WeatherInfo} from './weather.ts'
import '../styles/guide/seasons.css'

const months=['Янв–мар','Апр–июн','Июл–сен','Окт–дек']
const monthNames=['Январь — март','Апрель — июнь','Июль — сентябрь','Октябрь — декабрь']

export function Weather({data,walkLabel}:{data:WeatherInfo;walkLabel:(day:number)=>string}){
 const {name,periods,source,more}=data
 const [index,select]=useState(1)
 const {title,text,day,temperatures:[min,max]}=periods[index]
 const {ticks,offset}=temperatureScale(data)
 return <section className="section" id="weather" aria-labelledby="season-title">
  <div className="section-head">
   <h2 id="season-title">Когда <span>ехать?</span></h2>
   <div className="choices" id="quarter" role="group" aria-label="Месяцы поездки">
    {months.map((label,i)=><button type="button" key={label} aria-label={monthNames[i]}
     aria-pressed={i===index} onClick={()=>select(i)}>{label}</button>)}
   </div>
  </div>
  <div className="season-card box" aria-live="polite">
   <div className="season-chart">
    <p>Температура воздуха, °C</p>
    <div className="season-range"><strong>{name}</strong><span>{degrees(min)} … {degrees(max)}</span></div>
    <div className="season-track" aria-hidden="true">
     <div style={{left:offset(min)+'%',width:offset(max)-offset(min)+'%'}}/>
    </div>
    <div className="season-ticks" aria-hidden="true">{ticks.map(t=><span key={t}>{degrees(t,false)}</span>)}</div>
    <p>Средний минимум и максимум за период</p>
   </div>
   <div className="season-tip">
    <h3>{title}</h3>
    <p>{text}</p>
    <div className="useful">
     <a className="source" href={day?'?day='+day+'#route':'#route'}>{day?walkLabel(day):'Маршрут на день'}</a>
     <a className="source" href={source[1]} target="_blank" rel="noreferrer">{source[0]}</a>
     {more&&<a className="source" href={more[1]} target="_blank" rel="noreferrer">{more[0]}</a>}
    </div>
   </div>
  </div>
 </section>
}
