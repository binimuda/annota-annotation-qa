import {useState} from 'react'
import {LABELS,TASKS} from './data'
import {GUIDE} from './guidelines'
import {CKEY,REASONS,addComparison,agrees,applyFilters,checkEntry,loadComparisons,report,type Comparison,type Entry,type Filters} from './comparisons'
const labels=Object.keys(LABELS)
const blank:Entry={reviewer:'',label:'',explanation:'',confidence:''}
const none:Filters={status:'',label:'',reviewer:'',from:'',to:''}

function Analysis({c,onSave}:{c:Comparison;onSave:(p:Partial<Comparison>)=>boolean}){
 const [p,setP]=useState({reason:c.reason,clarification:c.clarification,guideline:c.guideline}); const [msg,setMsg]=useState('')
 const set=(x:Partial<typeof p>)=>{setP({...p,...x});setMsg('')}
 const save=()=>{
  if(!p.reason)return setMsg('Choose a disagreement reason.')
  if(p.clarification.trim()&&!p.guideline)return setMsg('Choose which guideline the suggestion is for.')
  setMsg(onSave(p)?'Analysis saved.':'Could not save.')}
 return <div className="mt-3 space-y-2">
  <select className="ctl w-full" aria-label="Disagreement reason" value={p.reason} onChange={e=>set({reason:e.target.value})}><option value="">Why do they disagree?</option>{REASONS.map(r=><option key={r}>{r}</option>)}</select>
  <select className="ctl w-full" aria-label="Guideline to clarify" value={p.guideline} onChange={e=>set({guideline:e.target.value as Comparison['guideline']})}><option value="">Guideline to clarify (optional)</option>{[...new Set([c.a.label,c.b.label])].map(l=><option key={l}>{l}</option>)}</select>
  {p.guideline&&<p className="text-xs text-(--mute)">Current distinction: {GUIDE[p.guideline].distinction}</p>}
  <textarea className="ctl w-full" aria-label="Suggested clarification" placeholder="Suggested clarification (optional)" maxLength={1000} value={p.clarification} onChange={e=>set({clarification:e.target.value})}/>
  <button className="ctl" onClick={save}>Save analysis</button> <span role="status">{msg}</span>
 </div>
}

export default function Lab(){
 const [init]=useState(loadComparisons); const [list,setList]=useState(init.list)
 const [taskId,setTaskId]=useState(TASKS[0].id); const [first,setFirst]=useState<Entry|null>(null)
 const [e,setE]=useState<Entry>(blank); const [msg,setMsg]=useState(''); const [f,setF]=useState(none)
 const task=TASKS.find(t=>t.id===taskId)!
 const set=(p:Partial<Entry>)=>{setE({...e,...p});setMsg('')}
 // Re-read before writing so another open tab's comparisons are not overwritten.
 const write=(next:Comparison[])=>{try{localStorage.setItem(CKEY,JSON.stringify(next));setList(next);return true}catch{return false}}
 const submit=()=>{
  if(!first){const err=checkEntry(e); if(err)return setMsg(err); setFirst(e);setE(blank);return setMsg('Reviewer A saved and hidden. Hand over to Reviewer B.')}
  const r=addComparison(loadComparisons().list,taskId,first,e)
  if(!r.list)return setMsg(r.error!)
  if(!write(r.list))return setMsg('Could not save. Browser storage is full or blocked.')
  setFirst(null);setE(blank);setMsg(first.label===e.label?'Compared: the reviewers agree.':'Compared: the reviewers disagree.')}
 const update=(id:string,p:Partial<Comparison>)=>write(loadComparisons().list.map(c=>c.id===id?{...c,...p,updatedAt:new Date().toISOString()}:c))
 const shown=applyFilters(list,f); const s=report(shown)
 const names=[...new Map(list.flatMap(c=>[c.a.reviewer,c.b.reviewer]).map(n=>[n.toLowerCase(),n])).values()].sort()
 const pick=(key:keyof Filters,name:string,all:string,opts:[string,string][])=><select className="ctl" aria-label={name} value={f[key]} onChange={x=>setF({...f,[key]:x.target.value})}><option value="">{all}</option>{opts.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 const pct=(n:number|null)=>n===null?'No data':`${n}%`
 return <div className="space-y-6">
  <h2 className="text-lg font-bold">Guideline Consistency Lab</h2>
  <p className="text-sm text-(--mute)">Two reviewers label the same text without seeing each other’s answer. A disagreement is not a confirmed error, and neither reviewer is assumed correct.</p>
  {init.error&&<p role="alert">{init.error}</p>}
  <section className="space-y-3">
   <select className="ctl w-full" aria-label="Task to compare" value={taskId} disabled={!!first} onChange={x=>{setTaskId(x.target.value);setMsg('')}}>{TASKS.map(t=><option key={t.id} value={t.id}>{t.id}: {t.text}</option>)}</select>
   <p className="border-l-4 border-(--blue) pl-4 text-xl">{task.text}</p>
   <h3 className="font-semibold">Reviewer {first?'B':'A'} decision</h3>
   <div className="grid gap-2 sm:grid-cols-3">
    <input className="ctl" aria-label="Reviewer name" placeholder="Reviewer name" value={e.reviewer} onChange={x=>set({reviewer:x.target.value})}/>
    <select className="ctl" aria-label="Reviewer label" value={e.label} onChange={x=>set({label:x.target.value as Entry['label']})}><option value="">Label</option>{labels.map(l=><option key={l}>{l}</option>)}</select>
    <select className="ctl" aria-label="Reviewer confidence" value={e.confidence} onChange={x=>set({confidence:x.target.value as Entry['confidence']})}><option value="">Confidence</option><option>Low</option><option>Medium</option><option>High</option></select>
   </div>
   {e.label&&<p className="text-sm text-(--mute)">{LABELS[e.label]} {GUIDE[e.label].distinction}</p>}
   <textarea className="ctl w-full" aria-label="Reviewer explanation" placeholder="Explain the decision" maxLength={1000} value={e.explanation} onChange={x=>set({explanation:x.target.value})}/>
   <div className="flex flex-wrap items-center gap-3"><button className="ctl font-semibold" onClick={submit}>{first?'Compare decisions':'Save Reviewer A and hide'}</button>
    {first&&<button className="ctl" onClick={()=>{setFirst(null);setE(blank);setMsg('Comparison cancelled.')}}>Cancel comparison</button>}<span role="status" className="text-sm">{msg}</span></div>
  </section>
  <section className="space-y-3 border-t border-(--line) pt-4">
   <h3 className="font-semibold">Disagreement report</h3>
   <div className="flex flex-wrap gap-2">
    {pick('status','Filter by agreement','All outcomes',[['agree','Agreements'],['disagree','Disagreements']])}
    {pick('label','Filter by category','All categories',labels.map(l=>[l,l]))}
    {pick('reviewer','Filter by reviewer','All reviewers',names.map(n=>[n,n]))}
    {(['from','to'] as const).map(k=><label key={k} className="text-sm">{k==='from'?'From':'To'} <input type="date" className="ctl" value={f[k]} onChange={x=>setF({...f,[k]:x.target.value})}/></label>)}
    <button className="ctl" onClick={()=>setF(none)}>Clear filters</button>
   </div>
   <p className="text-sm">{s.total} of {list.length} comparisons. Agreement: {pct(s.agreement)}. Disagreement: {pct(s.disagreement)} ({s.disagreements}).</p>
   <p className="text-xs text-(--mute)">Agreement is matching labels divided by comparisons shown. It is simple percent agreement, not a chance-corrected reliability score. Each disagreement counts once for both labels involved.</p>
   <div className="grid gap-4 text-sm sm:grid-cols-2">{([['Most contested categories',s.categories],['Conflicting label pairs',s.pairs]] as const).map(([title,rows])=><div key={title}><h4 className="font-semibold">{title}</h4>{!rows.length&&<p>No disagreements.</p>}<ul>{rows.map(([k,n])=><li key={k}>{k}: {n}{n>1?', recurring':''}</li>)}</ul></div>)}</div>
   <h3 className="font-semibold">Comparison history</h3>
   {!shown.length&&<p className="text-sm">{list.length?'No comparisons match these filters.':'No comparisons yet. Record two decisions above.'}</p>}
   {[...shown].reverse().map(c=><article key={c.id} className="border-t-2 border-(--line) py-3 text-sm">
    <h4 className="font-semibold">{c.taskId}: {agrees(c)?'Agreement':'Disagreement'}</h4>
    <p>{TASKS.find(t=>t.id===c.taskId)!.text}</p><p className="text-(--mute)">{new Date(c.createdAt).toLocaleString()}</p>
    <div className="mt-2 grid gap-3 sm:grid-cols-2">{([['A',c.a],['B',c.b]] as const).map(([k,x])=><div key={k} className="ctl break-words"><b>Reviewer {k}: {x.reviewer}</b><p>{x.label}, {x.confidence} confidence</p><p>{x.explanation}</p></div>)}</div>
    {!agrees(c)&&<Analysis c={c} onSave={p=>update(c.id,p)}/>}
   </article>)}
  </section>
 </div>
}
