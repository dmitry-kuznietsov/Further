import {hydrateRoot} from 'react-dom/client'
import {Italy} from './Italy.tsx'
import './italy.css'

hydrateRoot(document.getElementById('italy-guide')!,<Italy/>)
