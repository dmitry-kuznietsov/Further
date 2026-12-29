import {isoDate} from './flightDates.ts'
import raw from "../../airport-catalog.json" with {type:"json"}
import {english,language} from '../shared/model.ts'
const allowed=new Set('AL AT BY BE BA BG HR CZ DK EE FI FR DE GR HU IS IE IT XK LV LT LU MT MD ME NL MK NO PL PT RO RS SK SI ES SE CH UA GB'.split(' '))
const excluded=new Set('FUE LPA ACE TFN TFS VDE MLN SPC GMZ FNC PXO'.split(' '))
const ru=new Intl.DisplayNames(['ru'],{type:'region'})
const en=new Intl.DisplayNames(['en'],{type:'region'})
export const normal=(s:string)=>s.toLowerCase().replaceAll('ё','е').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
const labels:Record<string,string>={
 SOF:'София',FCO:'Рим — Фьюмичино',CIA:'Рим — Чампино',BCN:'Барселона',MAD:'Мадрид',LIS:'Лиссабон',
 CDG:'Париж — Шарль-де-Голль',ORY:'Париж — Орли',BVA:'Париж — Бове',ATH:'Афины',AMS:'Амстердам',
 VIE:'Вена',PRG:'Прага',BUD:'Будапешт',BER:'Берлин',MUC:'Мюнхен',WAW:'Варшава',OTP:'Бухарест — Отопени',
 BBU:'Бухарест — Бэняса',LHR:'Лондон — Хитроу',LGW:'Лондон — Гатвик',STN:'Лондон — Станстед',
 LTN:'Лондон — Лутон',LCY:'Лондон — Сити',SEN:'Лондон — Саутенд',MXP:'Милан — Мальпенса',LIN:'Милан — Линате',
 BGY:'Милан — Бергамо',VAR:'Варна',BOJ:'Бургас',PDV:'Пловдив',OPO:'Порту',BRU:'Брюссель',CRL:'Брюссель — Шарлеруа',
 CPH:'Копенгаген',NCE:'Ницца',DUB:'Дублин',GVA:'Женева',ZRH:'Цюрих',FRA:'Франкфурт',HAM:'Гамбург',CGN:'Кёльн',
 SKG:'Салоники',VCE:'Венеция — Марко Поло',TSF:'Венеция — Тревизо',NAP:'Неаполь',AGP:'Малага',VLC:'Валенсия',SVQ:'Севилья',KRK:'Краков',
 ARN:'Стокгольм — Арланда',NYO:'Стокгольм — Скавста',VST:'Стокгольм — Вестерос',BMA:'Стокгольм — Бромма',
 FLR:'Флоренция',PSA:'Пиза',KTW:'Катовице',FMM:'Мемминген',
 OSL:'Осло',HEL:'Хельсинки',BEG:'Белград',RIX:'Рига',TLL:'Таллин',VNO:'Вильнюс',ZAG:'Загреб'
}
const names:Record<string,string>={
 FCO:'Rome — Fiumicino',CIA:'Rome — Ciampino',CDG:'Paris — Charles de Gaulle',ORY:'Paris — Orly',BVA:'Paris — Beauvais',
 ATH:'Athens',VIE:'Vienna',PRG:'Prague',BUD:'Budapest',BER:'Berlin',MUC:'Munich',WAW:'Warsaw',OTP:'Bucharest — Otopeni',
 BBU:'Bucharest — Băneasa',LHR:'London — Heathrow',LGW:'London — Gatwick',STN:'London — Stansted',LTN:'London — Luton',
 LCY:'London City',SEN:'London — Southend',MXP:'Milan — Malpensa',LIN:'Milan — Linate',BGY:'Milan — Bergamo',
 SOF:'Sofia',LIS:'Lisbon',BCN:'Barcelona',MAD:'Madrid',AMS:'Amsterdam',VAR:'Varna',BOJ:'Burgas',PDV:'Plovdiv',OPO:'Porto',
 BRU:'Brussels',CRL:'Brussels — Charleroi',CPH:'Copenhagen',NCE:'Nice',DUB:'Dublin',GVA:'Geneva',ZRH:'Zurich',FRA:'Frankfurt',
 HAM:'Hamburg',CGN:'Cologne',SKG:'Thessaloniki',VCE:'Venice — Marco Polo',TSF:'Venice — Treviso',NAP:'Naples',AGP:'Málaga',VLC:'Valencia',SVQ:'Seville',KRK:'Kraków',
 ARN:'Stockholm — Arlanda',NYO:'Stockholm — Skavsta',VST:'Stockholm — Västerås',BMA:'Stockholm — Bromma',
 FLR:'Florence',PSA:'Pisa',KTW:'Katowice',FMM:'Memmingen',
 OSL:'Oslo',HEL:'Helsinki',BEG:'Belgrade',RIX:'Riga',TLL:'Tallinn',VNO:'Vilnius',ZAG:'Zagreb'
}
const aliases:Record<string,string>={BVA:'Paris',MUC:'München',FLR:'Firenze'}
const groups:Record<string,string[]>={
 ROM:['FCO','CIA'],PAR:['CDG','ORY','BVA'],LON:['LHR','LGW','STN','LTN','LCY','SEN'],
 VCE:['VCE','TSF'],MIL:['MXP','BGY','LIN'],BUH:['OTP','BBU'],
 OPO:['OPO'],STO:['ARN','NYO','VST','BMA'],KRK:['KRK','KTW'],FLR:['FLR','PSA'],MUC:['MUC','FMM']
}
// A full city name should list its main airport first, even in the other language.
const cityAirports=new Map<string,string[]>()
for(const codes of Object.values(groups)){
 const primary=codes[0]
 for(const name of [names[primary],labels[primary],aliases[primary]]){
  if(name)cityAirports.set(normal(name.split(' — ')[0]),codes)
 }
}
export const airports=(raw as [string,string,string,string,number][])
 .filter(([,iata,cc])=>allowed.has(cc)&&!excluded.has(iata))
 .map(([city,code,cc,title,rank])=>{
  const name=(english?names:labels)[code]||city, country=(english?en:ru).of(cc)||cc
  return {code,name,country,cc,title,rank,match:normal([name,city,title,ru.of(cc),en.of(cc),names[code],labels[code],aliases[code]].join(' '))}
 })
export function airport(code:string){return airports.find(a=>a.code===code)}
export const label=(code:string)=>airport(code)?airport(code)!.name+' ('+code+')':''
export function lookup(value:string){
 const key=normal(value), group=groups[key.toUpperCase()]??cityAirports.get(key)
 if(group)return group.map(airport).filter(a=>!!a)
 return airports.filter(a=>a.code.toLowerCase().startsWith(key)||a.match.includes(key))
   .sort((a,b)=>Number(b.code.toLowerCase()===key)-Number(a.code.toLowerCase()===key)||Number(normal(b.name).startsWith(key))-Number(normal(a.name).startsWith(key))||b.rank-a.rank||a.name.localeCompare(b.name,language))
}
export const day=(delta=0)=>{const d=new Date();d.setDate(d.getDate()+delta);return isoDate(d)}
export type Trip={from:string;to:string;out:string;back:string;round:boolean;adults:number}
export const dateOK=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export function validate(t:Trip){
 if(!airport(t.from))return 'Выберите аэропорт вылета в Европе.'
 if(!airport(t.to))return 'Выберите аэропорт прилёта в Европе.'
 if(t.from===t.to)return 'Аэропорты вылета и прилёта должны отличаться.'
 if(!dateOK(t.out)||t.out<day())return 'Проверьте дату вылета.'
 if(t.round&&(!dateOK(t.back)||t.back<t.out))return 'Проверьте дату возвращения.'
 if(!Number.isInteger(t.adults)||t.adults<1||t.adults>8)return 'Выберите от 1 до 8 пассажиров.'
 return ''
}
export function airlineUrl(airline:'wizz'|'ryanair',t:Trip){
 if(validate(t))return null
 const {from,to,out,round,back,adults}=t
 if(airline==='wizz')return ['https://www.wizzair.com/en-gb/booking/select-flight',from,to,out,round?back:'null',adults,0,0,'null'].join('/')
 const q=new URLSearchParams({adults:String(adults),teens:'0',children:'0',infants:'0',dateOut:out,isReturn:String(round),originIata:from,destinationIata:to})
 if(round)q.set('dateIn',back)
 return 'https://www.ryanair.com/gb/en/trip/flights/select?'+q
}
