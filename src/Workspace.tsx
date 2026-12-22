import {useState} from 'react'
import {GUIDE} from './guidelines'
import {LABELS,TASKS,type Label} from './data'
import {validate,latestReview,QA_NAMES,qaStatus,type Annotation,type Confidence,type Draft,type Records} from './store'

type Task=typeof TASKS[number]
function Editor({task,saved,onSave,onDirty}:{task:Task;saved?:Annotation;onSave:(d:Draft,s:Annotation['status'])=>boolean;onDirty:(v:boolean)=>void}){
 const [d,setD]=useState<Draft>({label:saved?.label??'',explanation:saved?.explanation??'',confidence:saved?.confidence??''})
 const [msg,setMsg]=useState('')
 const done=saved?.status==='submitted'
 const set=(p:Partial<Draft>)=>{setD({...d,...p});setMsg('');onDirty(true)}
 const save=(s:Annotation['status'])=>{
  if(done&&d.label===saved.label&&d.explanation===saved.explanation&&d.confidence===saved.confidence)return setMsg('No changes to save.')
  const err=s==='submitted'?validate(d):''
  if(err)return setMsg(err)
  if(onSave(d,s)){onDirty(false);setMsg(s==='draft'?'Draft saved.':done?'Annotation updated.':'Annotation submitted.')}
  else setMsg('Could not save. Browser storage is full or blocked.')
 }
 return <article className="min-w-0 space-y-5">
  <header><h2 className="text-sm text-(--mute)">{task.id}, {saved?.status??'not started'}</h2>
   <p className="mt-2 border-l-4 border-(--blue) pl-4 text-2xl leading-relaxed">{task.text}</p></header>
  {saved&&latestReview(saved)&&<p className="ctl text-sm"><b>QA: {QA_NAMES[qaStatus(saved)]}.</b> {latestReview(saved)!.feedback||'No feedback given.'}</p>}
  <p className="text-sm text-(--mute)">Pick the one label that best fits the text as written. Use Needs Review when context is missing.</p>
  <fieldset><legend className="mb-2 font-semibold">Label</legend>
   <div className="grid gap-2 sm:grid-cols-2">{(Object.keys(LABELS) as Label[]).map(l=>
    <label key={l} className={`ctl flex gap-2 ${d.label===l?'on':''}`}><input type="radio" name="label" aria-label={l} checked={d.label===l} onChange={()=>set({label:l})}/>
     <span><b>{l}</b><span className="block text-xs text-(--mute)">{LABELS[l]}</span></span></label>)}</div></fieldset>
  {d.label&&<details className="text-sm"><summary className="cursor-pointer">Guideline for {d.label}</summary><p className="mt-2"><b>Distinction:</b> {GUIDE[d.label].distinction}</p><p><b>Needs Review when:</b> {GUIDE[d.label].review}</p></details>}
  <label className="block font-semibold">Explanation<textarea className="ctl mt-2 block w-full font-normal" rows={3} maxLength={1000} value={d.explanation} onChange={e=>set({explanation:e.target.value})}/></label>
  <label className="block font-semibold">Confidence<select className="ctl ml-3 font-normal" value={d.confidence} onChange={e=>set({confidence:e.target.value as Confidence|''})}>
   <option value="">Choose</option><option>Low</option><option>Medium</option><option>High</option></select></label>
  <div className="flex flex-wrap items-center gap-3">
   <button className="ctl !bg-(--blue) font-semibold text-(--panel)" onClick={()=>save('submitted')}>{done?'Update annotation':'Submit annotation'}</button>
   {!done&&<button className="ctl" onClick={()=>save('draft')}>Save for later</button>}
   <span role="status" className="text-sm">{msg}</span></div>
  {done&&<details className="border-t border-(--line) pt-3 text-sm"><summary className="cursor-pointer">Show reference label (demonstration data)</summary><p className="mt-2"><b>{task.reference}.</b> {task.why}</p></details>}
 </article>
}

export default function Workspace({records,persist}:{records:Records;persist:(r:Records)=>boolean}){
 const [id,setId]=useState(TASKS[0].id)
 const [q,setQ]=useState(''); const [filter,setFilter]=useState('all')
 const [dirty,setDirty]=useState(false)
 const open=(next:string)=>{if(next===id||(dirty&&!confirm('Discard unsaved changes?')))return;setDirty(false);setId(next)}
 const status=(t:Task)=>records[t.id]?.status??'new'
 const list=TASKS.filter(t=>(filter==='all'||status(t)===filter)&&`${t.id} ${t.text}`.toLowerCase().includes(q.toLowerCase()))
 const count=(s:string)=>TASKS.filter(t=>status(t)===s).length
 const i=TASKS.findIndex(t=>t.id===id)
 return <>
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
   <aside className="space-y-2">
    <input className="ctl w-full" aria-label="Search tasks" placeholder="Search text or ID" value={q} onChange={e=>setQ(e.target.value)}/>
    <select className="ctl w-full" aria-label="Filter by status" value={filter} onChange={e=>setFilter(e.target.value)}>
     <option value="all">All tasks</option><option value="new">Not started</option><option value="draft">Drafts</option><option value="submitted">Submitted</option></select>
    <ul className="max-h-48 overflow-auto border-y border-(--line) lg:max-h-[70vh]">
     {list.map(t=><li key={t.id}><button className={`w-full border-b border-(--line) p-2 text-left text-sm ${t.id===id?'on':''}`} onClick={()=>open(t.id)}><b>{t.id}</b> <span className="text-(--mute)">{status(t)}</span><span className="block truncate">{t.text}</span></button></li>)}
     {!list.length&&<li className="p-3 text-sm">No tasks match. Clear the search or filter.</li>}</ul>
   </aside>
   <div className="min-w-0">
    <Editor key={id} task={TASKS[i]} saved={records[id]} onDirty={setDirty}
     onSave={(d,s)=>persist({...records,[id]:{...records[id],...d,taskId:id,status:s,rev:(records[id]?.rev??0)+1,updatedAt:new Date().toISOString()}})}/>
    <nav className="mt-6 flex justify-between"><button className="ctl disabled:opacity-40" disabled={i===0} onClick={()=>open(TASKS[i-1].id)}>Previous task</button>
     <button className="ctl disabled:opacity-40" disabled={i===TASKS.length-1} onClick={()=>open(TASKS[i+1].id)}>Next task</button></nav>
   </div>
  </div>
 </>
}
