export type Range=[number,number]
type Source=[string,string]
type Tip={title:string;text:string}
export type WeatherCity={
 source:Source
 months:Range[]
 tips?:Tip[]
}
export type WeatherInfo={
 name:string
 source:Source
 more?:Source
 periods:(Tip&{temperatures:Range;day?:number})[]
}

// Use the mean of the monthly normal lows and highs, never the record extremes.
export function quarterRanges(months:Range[]):Range[]{
 if(months.length!==12||months.some(([lo,hi])=>!Number.isFinite(lo)||!Number.isFinite(hi)||lo>=hi))
  throw new Error('Expected 12 pairs of monthly normal temperatures')
 return [0,3,6,9].map(start=>{
  const three=months.slice(start,start+3)
  const average=(k:0|1)=>Math.round(three.reduce((sum,t)=>sum+t[k],0)/3)||0
  return [average(0),average(1)]
 })
}

export function shortWeather(name:string,{source,months,tips}:WeatherCity):WeatherInfo{
 if(tips?.length!==4)throw new Error('Expected four weather tips for '+name)
 const ranges=quarterRanges(months)
 return {name,source,periods:tips.map((tip,i)=>({...tip,temperatures:ranges[i]}))}
}

// One axis for all four quarters of a city. Madrid and Barcelona retain the 0–30 scale.
export function temperatureScale({periods}:WeatherInfo){
 const first=Math.min(0,...periods.map(p=>Math.floor(p.temperatures[0]/10)*10))
 const last=Math.max(30,...periods.map(p=>Math.ceil(p.temperatures[1]/10)*10))
 return {
  ticks:Array.from({length:1+(last-first)/10},(_,i)=>first+10*i),
  offset:(value:number)=>(value-first)*100/(last-first)
 }
}

export const degrees=(n:number,signed=true)=>(n<0?'−':signed&&n>0?'+':'')+Math.abs(n)+'°'
