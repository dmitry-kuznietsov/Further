// Slots are days of the trip. Their values are stable indices in the city guide.
export function defaultOrder():number[]{
 return [0,1,2,3,4]
}

export function normalizeOrder(value:unknown):number[]{
 const ids=defaultOrder()
 return Array.isArray(value)&&value.length===ids.length&&ids.every(id=>value.includes(id))
  ?[...value]:ids
}

export function replaceWalk(order:number[],slot:number,walk:number):number[]{
 const next=normalizeOrder(order)
 if(!next.includes(slot)||!next.includes(walk))return next
 next[next.indexOf(walk)]=next[slot]
 next[slot]=walk
 return next
}

export function moveDay(order:number[],from:number,to:number):number[]{
 const next=normalizeOrder(order)
 if(!next.includes(from)||!next.includes(to))return next
 const [walk]=next.splice(from,1)
 next.splice(to,0,walk)
 return next
}
