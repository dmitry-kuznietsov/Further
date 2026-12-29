import type {ReactNode} from 'react'
import type {City} from './model.ts'

// The 21 scallops of the Barcelona postcard, drawn with two smooth curves per wave
// in tenths of a unit instead of repeating a 360-point outline on every card.
const edge='M936 480c0 25-33 38-37 63s24 48 17 71-43 27-54 50 9 52-5 73-49 13-66 31-7 53-27 69-50-2-72 10-22 48-45 57-48-16-73-11-35 40-60 42-41-30-66-32-45 27-69 22-31-41-54-50-51 12-73 0-17-48-36-64-53-3-70-21-2-50-16-71-50-19-61-41 13-49 6-73-42-32-46-57 27-43 27-68-31-43-27-68 38-33 46-57-17-50-6-73 47-20 61-41-1-53 16-71 50-6 70-21 14-51 36-64 50 9 73 0 29-44 54-50 44 24 69 22 41-34 66-32 36 36 60 42 49-21 73-11 23 44 45 57 53-5 72 10 10 50 27 69 52 10 66 31-6 51 5 73 46 26 54 50-20 46-17 71 37 38 37 63z'

const icons:Record<string,ReactNode>={
 barcelona:<>
  <path d="M27 43q5-4 10 0t10 0t10 0t10 0M30 50q4.25-3.5 8.5 0t8.5 0t8.5 0t8.5 0"/>
  <path d="M36 37a12 12 0 0 1 24 0M48 20v-5m-8 7-2.5-4m-3.5 10-5-3m2 11-5-1m30-13 2.5-4m3.5 10 5-3m-2 11 5-1"/>
 </>,
 rome:<path d="M28 49V26q8-6 20-7v6h6v4l14 3v17q-20 6-40 0ZM28 37q19-7 40 0M34 50v-6a3 3 0 0 1 6 0v7m5 1v-9a3 3 0 0 1 6 0v9m5-1v-7a3 3 0 0 1 6 0v6M33 31v-1a2.4 2.4 0 0 1 4.8 0v1M42 29v-1a2.4 2.4 0 0 1 4.8 0v1"/>,
 lisbon:<>
  <path d="m48 24-7-5 7-4 7 4-7 5M33 35h30M43 25v10m10-10v10M38 47l-4 5m24-5 4 5M29 30v6m38-6v6"/>
  <rect x="33" y="24" width="30" height="23" rx="5"/>
  <circle cx="48" cy="41" r="2.3"/>
 </>,
 paris:<path d="M48 14v5m-3 0h6M46 19c-1 14-4 23-14 32h8a8 8 0 0 1 16 0h8C54 42 51 33 50 19M41 32h14M37 40h22m-14-1 6-7m0 7-6-7"/>,
 madrid:<>
  <path d="m29 29 5 16h28l5-16-11 7-8-13-8 13-11-7ZM35 51h26M48 35v4"/>
  <circle cx="48" cy="19" r="2.6"/><circle cx="27" cy="25" r="2"/><circle cx="69" cy="25" r="2"/>
 </>,
 athens:<path d="m28 28 20-10 20 10H28Zm3 5h34M34 33v13m9-13v13m10-13v13m9-13v13M31 46h34m-38 5h42M47 24h2"/>,
 amsterdam:<>
  <circle cx="32" cy="43" r="9"/><circle cx="64" cy="43" r="9"/>
  <path d="M64 43 54 20h8M32 43l9-13h17L46 43H32Zm14 0-7-19m-4 0h8"/>
 </>,
 vienna:<>
  <path d="M42 45V23l19-5v22M42 29l19-5M28 26h6m-3-3v6"/>
  <ellipse cx="36.5" cy="46" rx="5.5" ry="4.3" transform="rotate(-20 36.5 46)" fill="currentColor"/>
  <ellipse cx="55.5" cy="41" rx="5.5" ry="4.3" transform="rotate(-20 55.5 41)" fill="currentColor"/>
 </>,
 prague:<path d="M27 34h42m-42 5h42M29 46a9.5 7 0 0 1 19 0 9.5 7 0 0 1 19 0M32 34v-9l5-8 5 8v9M31 25h12m-6 4v1M55 34v-4h5v4M28 51q5-3 10 0t10 0t10 0t10 0"/>,
 budapest:<path d="M37 32c-7-6 5-9 0-14m11 14c-8-7 6-11 0-17m11 17c-7-6 5-9 0-14M28 40q5-4 10 0t10 0t10 0t10 0M28 49q5-4 10 0t10 0t10 0t10 0"/>,
 berlin:<path d="M27 26h42l-3 6H30ZM32 22h32M40 22v-5l4 2h8l4-2v5M48 19v-5M31 32v18m6-18v18m7-18v18m8-18v18m7-18v18m6-18v18M27 51h42"/>
}

export function Stamp({city}:{city:City}){
 return <svg className="stamp" viewBox="0 0 96 96" aria-hidden="true">
  <path fill="var(--stamp)" stroke="#fff9dc" strokeWidth="26" transform="scale(.1)" d={edge}/>
  <g color="#183e58" stroke="currentColor" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
   {icons[city.slug]}
  </g>
  <text x="49" y="71" textAnchor="middle" fill="#183e58" fontFamily="Onest, sans-serif" fontWeight="850" fontSize="18" letterSpacing="1.7">{city.code}</text>
 </svg>
}
