import {walks} from './walks.ts'

export const guides=Object.fromEntries(
 Object.entries(walks).map(([slug,days])=>[slug,{days,stops:days[0].stops}])
)
