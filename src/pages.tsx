import {useState} from 'react'
import {LABELS,TASKS,type Label} from './data'
import {loadComparisons,report} from './comparisons'
import {GUIDE} from './guidelines'
import {addReview,qaStatus,QA_NAMES,type Decision,type Records} from './store'
const labels=Object.keys(LABELS) as Label[]
const when=(s:string)=>new Date(s).toLocaleString()

export function Guidelines(){
 return <div><h2 className="text-lg font-bold">Annotation guidelines</h2>
  {labels.map(l=><section key={l} className="border-b border-(--line) py-4"><h3 className="font-semibold">{l}</h3><p>{LABELS[l]}</p>
   <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">{([['Example',GUIDE[l].example],['Non-example',GUIDE[l].non],['Important distinction',GUIDE[l].distinction],['Use Needs Review when',GUIDE[l].review]]).map(([k,v])=><div key={k} className="contents"><dt className="text-(--mute)">{k}</dt><dd>{v}</dd></div>)}</dl></section>)}</div>
}

export function Quality({records,persist}:{records:Records;persist:(r:Records)=>boolean}){
 const [filter,setFilter]=useState('pending'); const [sel,setSel]=useState('')
 const [feedback,setFeedback]=useState(''); const [reviewer,setReviewer]=useState('QA Reviewer'); const [msg,setMsg]=useState('')
 const subs=Object.values(records).filter(a=>a.status==='submitted')
 const list=subs.filter(a=>filter==='all'||qaStatus(a)===filter).sort((a,b)=>a.taskId.localeCompare(b.taskId))
 const a=subs.find(x=>x.taskId===sel); const task=TASKS.find(t=>t.id===sel)
 const decide=(d:Decision)=>{const r=addReview(records,sel,d,feedback,reviewer)
  if(!r.records)return setMsg(r.error!)
  if(!persist(r.records))return setMsg('Could not save. Browser storage is full or blocked.')
  setFeedback('');setMsg(`${sel}: ${QA_NAMES[d]}.`)}
 return <div className="space-y-4"><h2 className="text-lg font-bold">Quality assurance</h2>
  <select className="ctl" aria-label="Filter by QA status" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All submitted</option>{Object.entries(QA_NAMES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
  {!list.length&&<p>Nothing here. Submit annotations in the workspace or change the filter.</p>}
  <ul>{list.map(x=><li key={x.taskId}><button className={`w-full border-b border-(--line) p-2 text-left text-sm ${sel===x.taskId?'on':''}`} onClick={()=>{setSel(x.taskId);setFeedback('');setMsg('')}}><b>{x.taskId}</b> {x.label}, {QA_NAMES[qaStatus(x)]}</button></li>)}</ul>
  <p role="status" className="text-sm">{msg}</p>
  {a&&task&&<article className="space-y-3 border-t-2 border-(--blue) pt-3">
   <p className="text-xl">{task.text}</p>
   <p className="text-sm"><b>{a.label}</b>, {a.confidence} confidence, {QA_NAMES[qaStatus(a)]}</p><p>{a.explanation}</p>
   <label className="block text-sm">Reviewer name<input className="ctl ml-2" value={reviewer} onChange={e=>setReviewer(e.target.value)}/></label>
   <label className="block text-sm">QA feedback (required to reject or request clarification)<textarea className="ctl mt-1 block w-full" maxLength={1000} value={feedback} onChange={e=>setFeedback(e.target.value)}/></label>
   <div className="flex flex-wrap gap-2">{([['approved','Approve'],['rejected','Reject'],['clarification','Request clarification']] as const).map(([d,n])=><button key={d} className="ctl disabled:opacity-40" disabled={qaStatus(a)===d} onClick={()=>decide(d)}>{n}</button>)}</div>
   <h3 className="font-semibold">Review history</h3>
   {!a.reviews?.length&&<p className="text-sm">No decisions yet.</p>}
   <ol className="text-sm">{[...(a.reviews??[])].reverse().map((r,i)=><li key={i} className="border-b border-(--line) py-2"><b>{QA_NAMES[r.decision]}</b> by {r.reviewer}, {when(r.at)}. Label reviewed: {r.label}. {r.feedback}</li>)}</ol>
  </article>}
 </div>
}

export function Dashboard({records}:{records:Records}){
 const all=Object.values(records); const subs=all.filter(a=>a.status==='submitted')
 const n=(s:string)=>subs.filter(a=>qaStatus(a)===s).length
 const reviewed=subs.length-n('pending')
 const comps=report(loadComparisons().list)
 const stats:[string,string|number,string][]=[['Total tasks',TASKS.length,'Seeded demonstration tasks'],['Submitted',subs.length,'Submitted annotations'],['Drafts',all.length-subs.length,'Saved, not submitted'],['Not started',TASKS.length-all.length,'Total minus saved records'],['Pending QA',n('pending'),'Submitted, current version not reviewed'],['QA approval rate',reviewed?`${Math.round(n('approved')/reviewed*100)}%`:'No reviews yet','Approved ÷ reviewed current versions'],['Approved',n('approved'),'Current versions approved'],['Comparisons',comps.total,'All saved reviewer comparisons'],['Agreement rate',comps.agreement===null?'No comparisons':`${comps.agreement}%`,'Matching labels ÷ all comparisons'],['Disagreement rate',comps.disagreement===null?'No comparisons':`${comps.disagreement}%`,'Conflicting labels ÷ all comparisons'],['Rejected',n('rejected'),'Current versions rejected'],['Need clarification',n('clarification'),'Current versions returned with a question']]
 const activity=all.flatMap(a=>[{at:a.updatedAt,text:`${a.taskId} ${a.status==='draft'?'draft saved':'annotation saved'}`},...(a.reviews??[]).map(r=>({at:r.at,text:`${a.taskId}: ${QA_NAMES[r.decision]} by ${r.reviewer}`}))]).sort((x,y)=>y.at.localeCompare(x.at)).slice(0,8)
 return <div className="space-y-6"><h2 className="text-lg font-bold">Dashboard</h2>
  <p className="text-sm text-(--mute)">Task texts are seeded demonstration data. Every count comes from what you saved in this browser.</p>
  <dl className="grid grid-cols-2 border-t border-(--line) lg:grid-cols-4">{stats.map(([k,v,how])=><div key={k} className="border-b border-(--line) py-3 pr-3"><dt className="text-sm">{k}</dt><dd className="text-2xl font-bold">{v}</dd><dd className="text-xs text-(--mute)">{how}</dd></div>)}</dl>
  <section><h3 className="font-semibold">Submitted labels by category</h3>
   {!subs.length?<p className="text-sm">No submissions yet. <a className="underline" href="#workspace">Annotate a task.</a></p>:labels.map(l=>{const c=subs.filter(a=>a.label===l).length;return <div key={l} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-2 text-sm"><span>{l}</span><span className="h-2 bg-(--blue)" style={{width:`${c/subs.length*100}%`}}/><span>{c}</span></div>})}</section>
  <section><h3 className="font-semibold">Recent activity</h3>{!activity.length&&<p className="text-sm">No activity yet.</p>}<ul className="text-sm">{activity.map((x,i)=><li key={i}>{x.text}, {when(x.at)}</li>)}</ul></section>
 </div>
}
