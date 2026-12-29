import type {Stop} from './model.ts'

const plural=new Intl.PluralRules('ru')
const walkForms={one:'прогулка',few:'прогулки',many:'прогулок',other:'прогулок',zero:'прогулок',two:'прогулки'}

export function postcardStats(guide:{days:{stops:Stop[]}[]}){
 const walks=guide.days
 const places=new Set(walks.flatMap(day=>day.stops.map(stop=>stop.id)))
 return {walks:walks.length+' '+walkForms[plural.select(walks.length)],places:places.size}
}
