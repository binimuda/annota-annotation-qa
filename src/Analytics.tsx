import {lazy,Suspense,useState,type ComponentProps} from 'react'
import {LABELS} from './data'
import {loadComparisons,agrees} from './comparisons'
import {QA_NAMES,type Records} from './store'
import {NONE,analyse,exports,metrics,series,type AFilters} from './analytics'
const LazyChart=lazy(()=>import('./Chart'))
const Chart=(p:ComponentProps<typeof LazyChart>)=><Suspense fallback={<p role="status">Loading chart…</p>}><LazyChart {...p}/></Suspense>

export function Analytics({records}:{records:Records}){
 const [f,setF]=useState<AFilters>(NONE); const [g,setG]=useState<'day'|'week'>('day'); const [saved]=useState(loadComparisons)
 const a=analyse(records,saved.list,f)
 const pick=(k:keyof AFilters,name:string,all:string,opts:[string,string][])=><select className="ctl" aria-label={name} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}><option value="">{all}</option>{opts.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 const m=metrics(a)
 const group=(title:string,from:number,to:number)=><><h3 className="border-t border-(--line) pt-4 font-bold">{title}</h3><dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">{m.slice(from,to).map(([k,v,how])=><div key={k}><dt className="text-sm">{k}</dt><dd className="text-lg font-bold">{v}</dd><dd className="text-xs text-(--mute)">{how}</dd></div>)}</dl></>
 return <div className="mt-8 space-y-4"><h2 className="text-lg font-bold">Analytics</h2>
  <div className="flex flex-wrap gap-2">
   {(['from','to'] as const).map(k=><label key={k} className="text-sm">{k==='from'?'From':'To'} <input type="date" className="ctl" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>)}
   {pick('label','Analytics category','All categories',Object.keys(LABELS).map(l=>[l,l]))}
   {pick('status','Analytics status','All statuses',[['draft','Draft'],...Object.entries(QA_NAMES)])}
   {pick('outcome','Comparison outcome','All outcomes',[['agree','Agreements'],['disagree','Disagreements']])}
   <select className="ctl" aria-label="Time grouping" value={g} onChange={e=>setG(e.target.value as 'day'|'week')}><option value="day">Daily</option><option value="week">Weekly (from Monday)</option></select>
   <button className="ctl" onClick={()=>setF(NONE)}>Clear filters</button></div>
  <p className="text-xs text-(--mute)">Dates use your local time: annotations by last save, decisions by review time, comparisons by creation. Status applies to annotations and their decisions; outcome applies to comparisons. Periods without records are omitted.</p>
  {f.from&&f.to&&f.from>f.to&&<p role="alert">The From date is after the To date.</p>}
  {saved.error&&<p role="alert">{saved.error}</p>}
  {!a.annotations.length&&!a.decisions.length&&!a.comps.length&&<p>No records match. Clear the filters or record some work.</p>}
  {group('Annotations',0,2)}
  <div className="grid gap-6 xl:grid-cols-2"><Chart title="By category" data={a.categories}/><Chart title="By status" data={a.statuses}/></div>
  <Chart time title="Annotation volume (by last save)" data={series(a.annotations.map(x=>({at:x.updatedAt,key:'count'})),g)}/>
  {group('Quality assurance',2,8)}
  <Chart time title="QA decisions over time (full history)" keys={['approved','rejected','clarification']} data={series(a.decisions.map(r=>({at:r.at,key:r.decision})),g)}/>
  <Chart title="Most rejected categories (all rejection decisions)" data={a.rejectedCats}/>
  {group('Reviewer consistency',8,11)}
  <Chart time title="Comparisons over time" keys={['agreement','disagreement']} data={series(a.comps.map(c=>({at:c.createdAt,key:agrees(c)?'agreement':'disagreement'})),g)}/>
  <div className="grid gap-6 xl:grid-cols-2"><Chart title="Contested categories" data={a.contested}/><Chart title="Conflicting label pairs" data={a.pairs}/></div>
  <Chart title="Recorded disagreement reasons" data={a.reasons}/>
 </div>
}

export function ExportCenter({records}:{records:Records}){
 const [saved]=useState(loadComparisons); const [msg,setMsg]=useState('')
 const download=(name:string,data:string)=>{const url=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`annota-${name}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMsg(`Download started: ${a.download}`)}
 return <div className="space-y-3"><h2 className="text-lg font-bold">Export Center</h2>
  <p className="text-sm text-(--mute)">Exports include all saved records. Dashboard filters do not apply. Timestamps are UTC.</p>
  {saved.error&&<p role="alert">{saved.error}</p>}
  {exports(records,saved.list).map(x=><div key={x.name} className="flex flex-wrap items-center gap-3 border-b border-(--line) py-3"><span className="mr-auto">{x.title}<span className="block text-xs text-(--mute)">{x.count} {x.count===1?'row':'rows'}{x.count?'':', nothing to export yet'}</span></span><button className="ctl disabled:opacity-40" disabled={!x.count} onClick={()=>download(x.name,x.data)}>Download {x.name}</button></div>)}
  <p role="status" className="text-sm">{msg}</p></div>
}
