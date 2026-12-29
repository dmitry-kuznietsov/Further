import type {GuideCity} from '../data/walks.ts'
import {quarterRanges,type WeatherInfo} from './weather.ts'
import {centralWeather} from '../data/weather-central.ts'
import {westWeather} from '../data/weather-west.ts'

type Period={
 title:string
 text:string
 stop:string
 temperatures?:[number,number]
}
type SeasonsData={
 source:[string,string]
 periods:[Period,Period,Period,Period]
}

const spainWeather:[string,string]=['Данные Spain.info','https://www.spain.info/en/weather/']

const climate={...centralWeather,...westWeather}
function fromClimate(city:GuideCity,stops:[string,string,string,string]):SeasonsData{
 const {source,tips}=climate[city]
 if(tips?.length!==4)throw new Error('Four seasonal tips required for '+city)
 const period=(i:number)=>({...tips[i],stop:stops[i]})
 return {source,periods:[period(0),period(1),period(2),period(3)]}
}

const guides:Record<GuideCity,SeasonsData>={
 porto:fromClimate('porto',['bento','cristal','morro','bolsa']),
 florence:fromClimate('florence',['uffizi','boboli','michelangelo','accademia']),
 munich:fromClimate('munich',['alte','hofgarten','monopteros','museum']),
 stockholm:fromClimate('stockholm',['vasa','garden','montelius','modern']),
 krakow:fromClimate('krakow',['cloth','castle','blonia','schindler']),
 london:fromClimate('london',['tate','james','primrose','leadenhall']),
 venice:fromClimate('venice',['doge','giardini','market','peggy']),
 milan:fromClimate('milan',['galleria','arco','naviglio','brera']),
 copenhagen:fromClimate('copenhagen',['glyptotek','garden','nyhavn','library']),
 athens:fromClimate('athens',['museum','garden','parthenon','winds']),
 amsterdam:fromClimate('amsterdam',['nine','brouwers','magere','rijks']),
 vienna:fromClimate('vienna',['stephansdom','belvedere','mq','graben']),
 prague:fromClimate('prague',['old-town','petrin','charles','castle']),
 budapest:fromClimate('budapest',['basilica','bridge','bastion','baths']),
 berlin:fromClimate('berlin',['insel','monbijou','bebel','gate']),
 barcelona:{
  source:spainWeather,
  periods:[
   {stop:'port',temperatures:[6,15],title:'Зимнее солнце в Старом порту',
    text:'В ясный день пройдите вдоль мачт и посмотрите на Монжуик с набережной. Если с моря дует сильный ветер, сверните в узкие переулки Эль-Борна.'},
   {stop:'beach',temperatures:[13,21],title:'Из старого города к морю',
    text:'Начните у собора в Готическом квартале. Через Эль-Борн выйдите к Старому порту и дойдите до пляжа Барселонета. Для вечерней прогулки у воды возьмите лёгкую куртку.'},
   {stop:'beach',temperatures:[19,28],title:'На пляж с утра',
    text:'Пока на променаде прохладно, прогуляйтесь вдоль пляжа Барселонета. К полудню вернитесь через Старый порт на тенистые улицы Готического квартала.'},
   {stop:'picasso',temperatures:[9,18],title:'От набережной к музею Пикассо',
    text:'Пока светло, прогуляйтесь по набережной и загляните в парк Сьютаделья. Если начнётся дождь, отправляйтесь в музей Пикассо на улице Монкада.'}
  ]
 },
 madrid:{
  source:spainWeather,
  periods:[
   {stop:'prado',temperatures:[4,12],title:'Солнечное утро в Ретиро',
    text:'Пока светло, пройдите вдоль пруда до колоннады и вернитесь по аллеям парка. После обеда загляните в музей Прадо.'},
   {stop:'retiro',temperatures:[12,23],title:'Пикник у пруда',
    text:'От ворот Алькала пройдите в парк Ретиро. Возьмите с собой бутерброды и выберите скамейку с видом на лодки. Для вечерней прогулки по центру пригодится лёгкая куртка.'},
   {stop:'reina',temperatures:[18,30],title:'Музеи в жаркие часы',
    text:'Утром загляните в Ботанический сад. К полудню перейдите в прохладные залы Центра искусств королевы Софии, а прогулку по бульвару оставьте на вечер.'},
   {stop:'thyssen',temperatures:[7,14],title:'Галереи и горячий шоколад',
    text:'Чередуйте прогулки по Пасео-дель-Прадо с визитами в музеи. После музея Тиссена-Борнемисы остановитесь в кафе и закажите горячий шоколад с чуррос.'}
  ]
 },
 rome:{
  source:['Климат Рима','https://www.turismoroma.it/en/node/18640'],
  periods:[
   {stop:'vatican',title:'Под сводами музеев',
    text:'Проведите утро в музеях Ватикана. Пока светло, пройдите от площади Святого Петра к мосту Ангелов. Если пойдёт дождь, задержитесь в соборе.'},
   {stop:'pincio',title:'Сады и панорамы',
    text:'Поднимитесь на Пинчо и пройдите по аллеям виллы Боргезе. Для остановки на траве захватите с собой панини. К вечеру спускайтесь к Испанской лестнице.'},
   {stop:'forum',title:'Раннее утро у Колизея',
    text:'В июле и августе оставьте открытые участки Форума на утро. Жаркие часы проведите в тени или в музее, а за Тибр отправляйтесь ближе к закату.'},
   {stop:'tiber',title:'Кофе на площади и прогулка у воды',
    text:'Начните с фонтанов Навоны. Переждите короткий дождь в кафе у Кампо-деи-Фьори, затем через портик Октавии выйдите к мосту Фабричо.'}
  ]
 },
 lisbon:{
  source:['Праздники Лиссабона','https://www.visitlisboa.com/en/events/lisbon-festivities-1'],
  periods:[
   {stop:'maat',title:'Под крышей у реки',
    text:'В дождливое утро начните день с выставок MAAT. Как только распогодится, выйдите на набережную и пройдите вдоль реки к памятнику Первооткрывателям.'},
   {stop:'eduardo',title:'Сады на склоне холма',
    text:'В апреле и мае загляните в оранжерею Эштуфа-Фрия. Оттуда поднимитесь на верхнюю террасу парка Эдуарда VII. Отсюда видно, как зелёная полоса проспекта тянется к реке.'},
   {stop:'luzia',title:'Июньские вечера в Алфаме',
    text:'Придите на смотровые площадки пораньше, пока лестницы ещё в тени. В июне возвращайтесь в Алфаму к вечеру, когда на улицах звучит музыка и жарят сардины.'},
   {stop:'graca',title:'Вечерний свет над Грасой',
    text:'В ясный день поднимитесь к замку после обеда. Захватите лёгкую куртку для ветреного вечера. Перед закатом перейдите на смотровую площадку Граса, чтобы увидеть его стены на фоне реки.'}
  ]
 },
 paris:{
  source:['Погода в Париже по месяцам','https://parisjetaime.com/eng/article/climate-a098'],
  periods:[
   {stop:'louvre',title:'Утро под стеклянной пирамидой',
    text:'В холодный день оставьте утро для Лувра. Заранее выберите несколько залов, чтобы до наступления сумерек успеть пройти через сад Тюильри к площади Согласия.'},
   {stop:'luxembourg',title:'Зелёные стулья у пруда',
    text:'В мае спуститесь от Пантеона по улице Суффло в Люксембургский сад. Возьмите свободный стул у большого пруда и понаблюдайте за парусниками. В тени деревьев поищите фонтан Медичи.'},
   {stop:'abreuvoir',title:'Монмартр до полудня',
    text:'Поднимитесь к Сакре-Кёр, пока на лестницах прохладно. После панорамы с холма сверните на площадь Тертр, а дальше идите в тени деревьев вдоль улицы Абревуар.'},
   {stop:'vosges',title:'Под аркадами площади Вогезов',
    text:'В сентябре пройдите по набережным Сены и загляните в Маре. В солнечный день устройтесь на скамейке под деревьями в сквере на площади Вогезов. Если пойдёт дождь, обойдите площадь под аркадами.'}
  ]
 }
}

type GuideWeather=Omit<WeatherInfo,'name'|'periods'>&{
 periods:(Period&{temperatures:[number,number]})[]
}

function guideWeather(slug:GuideCity):GuideWeather{
 const {source,periods}=guides[slug]
 const data=climate[slug]
 const ranges=data?quarterRanges(data.months):[]
 return {
  source:data?.source??source,
  more:data&&source[1]!==data.source[1]?source:undefined,
  periods:periods.map((tip,i)=>({...tip,temperatures:tip.temperatures??ranges[i]}))
 }
}

export const seasons=Object.fromEntries((Object.keys(guides) as GuideCity[]).map(slug=>[slug,guideWeather(slug)])) as Record<GuideCity,GuideWeather>
