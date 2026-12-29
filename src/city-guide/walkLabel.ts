import type {TripPlan} from '../planner/budget.ts'

// Links, photos and saved stops use the original walk index. Only the displayed day moves.
export function plannedDay(plan:TripPlan,walk:number){
 const slot=plan.order.indexOf(walk)
 return slot>=0&&slot<plan.days?slot+1:null
}

export function walkLabel(day:number|null){
 return day===null?'Вне плана':'День '+day
}
