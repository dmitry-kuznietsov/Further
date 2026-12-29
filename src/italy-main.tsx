import {hydrateRoot} from 'react-dom/client'
import {Italy} from './Italy.tsx'
import './country-guide.css'

hydrateRoot(document.getElementById('italy-guide')!,<Italy/>)
