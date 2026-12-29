import {base,route} from '../model.ts'
import {useGuide,type Guide} from './guide.ts'

const locations:Record<Guide['slug'],{pin:[number,number];label:string;tip:string}>={
 barcelona:{pin:[362,107.6],label:'Барселона на карте Испании',tip:'Для прогулки у моря спускайтесь от Готического квартала через Старый порт к Барселонете. На другой день оставьте архитектуру Гауди.'},
 madrid:{pin:[197.6,142.7],label:'Мадрид на карте Испании',tip:'Прадо и Ретиро удобно посмотреть за один день. В воскресенье утром загляните на рынок Эль-Растро в Ла-Латине.'},
 rome:{pin:[237,147.6],label:'Рим на карте Италии',tip:'Сравните дорогу из обоих аэропортов до своего района. Если едете дальше по Италии с пересадкой в Риме, проверьте, на какой вокзал прибывает первый поезд и с какого отправляется следующий.'},
 lisbon:{pin:[183.9,207.9],label:'Лиссабон на карте Португалии',tip:'В Белен удобно ехать на поезде от Кайш-ду-Содре. Если собираетесь дальше в Порту, сравните отправления с вокзалов Ориенте и Санта-Аполония.'},
 paris:{pin:[239.6,80.7],label:'Париж на карте Франции',tip:'Если после прилёта собираетесь ехать на поезде в другой регион, сначала найдите в билете название вокзала. Поезда разных направлений отправляются с разных вокзалов Парижа.'}
}

export function Location(){
 const {slug,country,info}=useGuide()
 const {pin,label,tip}=locations[slug]
 const spain=country.slug==='spain'
 const map=spain?'iberia':country.slug+'-map'
 return <details className="city-location">
  <summary>{label}</summary>
  <div>
   <svg viewBox="0 0 480 320" role="img" aria-label={label}>
    <image href={base+'assets/'+map+'.svg'} width="480" height="320"/>
    <g transform={'translate('+pin.join(' ')+')'}>
     <circle r="10"/><text y="36">{info.name}</text>
    </g>
   </svg>
   <div><p>{tip}</p>
   {spain&&(slug==='barcelona'
     ?<a className="source" href={route('cities','madrid')}>Гид по Мадриду</a>
     :<a className="source" href={route('cities','barcelona')}>Гид по Барселоне</a>)}
   </div>
  </div>
 </details>
}
