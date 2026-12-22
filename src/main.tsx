import {createRoot} from 'react-dom/client'
import Boundary from './Boundary'
import App from './App'
import './index.css'
createRoot(document.getElementById('root')!).render(<Boundary><App/></Boundary>)
