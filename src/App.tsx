import {useEffect,useState} from 'react'
import {Moon,Sun,RotateCcw,LayoutDashboard,PenLine,BookOpen,ShieldCheck,FlaskConical,Download,Info} from 'lucide-react'
import {TASKS} from './data'
import {KEY,load,type Records} from './store'
import {Analytics,ExportCenter} from './Analytics'
import About from './About'
import Lab from './Lab'
import {CKEY} from './comparisons'
import Workspace from './Workspace'
import {Dashboard,Guidelines,Quality} from './pages'
const NAV=[['dashboard','Dashboard',LayoutDashboard],['workspace','Annotation Workspace',PenLine],['guidelines','Guidelines',BookOpen],['qa','Quality Assurance',ShieldCheck],['lab','Consistency Lab',FlaskConical],['export','Export Center',Download],['about','About',Info]] as const
const route=()=>NAV.find(n=>'#'+n[0]===location.hash)?.[0]??'dashboard'
export default function App(){
 const [init]=useState(load)
 const [records,setRecords]=useState<Records>(init.records)
 const [page,setPage]=useState(route); const [version,setVersion]=useState(0)
 const [notice,setNotice]=useState('')
 const [dark,setDark]=useState(()=>{try{return localStorage.getItem('annota:theme')==='dark'}catch{return false}})
 useEffect(()=>{const f=()=>setPage(route());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{document.title=`${NAV.find(n=>n[0]===page)![1]} · Annota`;setNotice('')},[page])
 document.documentElement.classList.toggle('dark',dark)
 const persist=(next:Records)=>{try{localStorage.setItem(KEY,JSON.stringify(next));setRecords(next);return true}catch{return false}}
 const theme=()=>{setDark(!dark);try{localStorage.setItem('annota:theme',dark?'light':'dark')}catch{}}
 const all=Object.values(records); const drafts=all.filter(a=>a.status==='draft').length
 return <div className="mx-auto max-w-7xl p-4 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-6">
  <aside className="border-(--line) md:border-r md:pr-3">
   <h1 className="mb-3 flex items-center gap-2 text-xl font-bold"><img src="/favicon.svg" alt="" width="28" height="28"/>Annota</h1>
   <nav aria-label="Sections" className="flex flex-wrap gap-1 pb-2 md:flex-col">{NAV.map(([k,name,Icon])=><a key={k} href={'#'+k} aria-current={page===k?'page':undefined} className={`flex shrink-0 items-center gap-2 rounded-md border border-transparent p-2 text-sm ${page===k?'on':''}`}><Icon size={16}/>{name}</a>)}</nav>
  </aside>
  <main className="min-w-0">
   <header className="flex flex-wrap items-center gap-3 border-b border-(--line) pb-3">
    <p className="mr-auto text-sm">{all.length-drafts} of {TASKS.length} submitted, {drafts} drafts</p>
    <button className="ctl" aria-label="Toggle theme" onClick={theme}>{dark?<Sun size={16}/>:<Moon size={16}/>}</button>
    <button className="ctl flex items-center gap-2" onClick={()=>{if(confirm('Delete all your annotations, drafts, QA history and comparisons?')&&persist({})){for(const k of [CKEY,CKEY+':backup',KEY+':backup'])localStorage.removeItem(k);setVersion(version+1);setNotice('Demo data reset.')}}}><RotateCcw size={16}/>Reset demo</button>
   </header>
   <p className="py-2 text-xs text-(--mute)">Fictional demonstration content. Independent project, not affiliated with any company or annotation platform.</p>
   <p role="status" className="text-sm">{notice}</p>
   {init.error&&<p role="alert">{init.error}</p>}
   {/* Workspace stays mounted so unsaved input survives section changes */}
   <div hidden={page!=='workspace'}><Workspace key={version} records={records} persist={persist}/></div>
   <div hidden={page!=='lab'}><Lab key={version}/></div>
   {page==='dashboard'&&<><Dashboard records={records}/><Analytics records={records}/></>}
   {page==='about'&&<About/>}
   {page==='export'&&<ExportCenter records={records}/>}
   {page==='guidelines'&&<Guidelines/>}
   {page==='qa'&&<Quality key={version} records={records} persist={persist}/>}
  </main>
 </div>
}
