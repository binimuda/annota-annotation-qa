import {TASKS} from './data'
import {qaStatus,type Records} from './store'
import {agrees,applyFilters,day,type Comparison} from './comparisons'
export interface AFilters{from:string;to:string;label:string;status:string;outcome:string}
export const NONE:AFilters={from:'',to:'',label:'',status:'',outcome:''}
const within=(iso:string,f:AFilters)=>(!f.from||day(iso)>=f.from)&&(!f.to||day(iso)<=f.to)
export const pct=(n:number,d:number)=>d?`${Math.round(n/d*100)}% (${n} of ${d})`:'No data'
export const tally=(keys:string[])=>[...keys.reduce((m,k)=>m.set(k,(m.get(k)??0)+1),new Map<string,number>())].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name))
export function period(iso:string,g:'day'|'week'){const d=new Date(iso);if(g==='week')d.setDate(d.getDate()-(d.getDay()+6)%7);return day(d.toISOString())}
export function series(items:{at:string;key:string}[],g:'day'|'week'){
 const m=new Map<string,Record<string,number>>()
 for(const x of items){const p=period(x.at,g),row=m.get(p)??{};row[x.key]=(row[x.key]??0)+1;m.set(p,row)}
 return [...m].sort(([a],[b])=>a.localeCompare(b)).map(([name,v])=>({name,...v}))
}
export function analyse(records:Records,comparisons:Comparison[],f:AFilters){
 const status=(a:Records[string])=>a.status==='draft'?'draft':qaStatus(a)
 const scoped=Object.values(records).filter(a=>(!f.label||a.label===f.label)&&(!f.status||status(a)===f.status))
 const annotations=scoped.filter(a=>within(a.updatedAt,f))
 // Decisions are dated by review time, independently of the annotation's last save.
 const decisions=Object.values(records).filter(a=>!f.status||status(a)===f.status).flatMap(a=>a.reviews??[]).filter(r=>within(r.at,f)&&(!f.label||r.label===f.label))
 const comps=applyFilters(comparisons,{status:f.outcome,label:f.label,reviewer:'',from:f.from,to:f.to})
 const n=(s:string)=>annotations.filter(a=>status(a)===s).length
 const submitted=annotations.filter(a=>a.status==='submitted').length
 const c={submitted,drafts:n('draft'),pending:n('pending'),approved:n('approved'),rejected:n('rejected'),clarification:n('clarification')}
 const conflicts=comps.filter(x=>!agrees(x))
 return{annotations,decisions,comps,conflicts,...c,reviewed:c.approved+c.rejected+c.clarification,
  categories:tally(annotations.filter(a=>a.label).map(a=>a.label)),statuses:tally(annotations.map(status)),
  contested:tally(conflicts.flatMap(x=>[x.a.label,x.b.label])),pairs:tally(conflicts.map(x=>[x.a.label,x.b.label].sort().join(' / '))),
  reasons:tally(conflicts.map(x=>x.reason).filter(Boolean)),rejectedCats:tally(decisions.filter(r=>r.decision==='rejected').map(r=>r.label))}
}
export function metrics(a:ReturnType<typeof analyse>):[string,string|number,string][]{
 const agree=a.comps.length-a.conflicts.length
 return[['Annotations completed',a.submitted,'Submitted annotations, including reviewed ones'],['Drafts',a.drafts,'Saved but not submitted'],['Review backlog',a.pending,'Submitted versions awaiting QA'],['Approved',a.approved,'Current versions approved'],['Rejected',a.rejected,'Current versions rejected'],
 ['Approval rate',pct(a.approved,a.reviewed),'Approved ÷ current versions with a QA decision'],['Rejection rate',pct(a.rejected,a.reviewed),'Rejected ÷ current versions with a QA decision'],['Clarification rate',pct(a.clarification,a.reviewed),'Clarification requests ÷ current versions with a QA decision'],
 ['Comparisons',a.comps.length,'Completed two-reviewer comparisons'],['Agreement',pct(agree,a.comps.length),'Matching labels ÷ comparisons. Simple percent agreement, not chance-corrected'],['Disagreement',pct(a.conflicts.length,a.comps.length),'Conflicting labels ÷ comparisons. Not a confirmed error']]
}
// Cells starting with a formula character are prefixed so spreadsheets do not execute them.
const cell=(v:unknown)=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`}
export const csv=(head:string[],rows:unknown[][])=>[head,...rows].map(r=>r.map(cell).join(',')).join('\r\n')
const text=(id:string)=>TASKS.find(t=>t.id===id)?.text
export function exports(records:Records,comparisons:Comparison[]){
 const all=Object.values(records).sort((a,b)=>a.taskId.localeCompare(b.taskId))
 const side=(e:Comparison['a'])=>[e.reviewer,e.label,e.explanation,e.confidence]
 return[
  {name:'annotations',title:'Annotation records',count:all.length,data:csv(['task_id','content','category','explanation','confidence','status','qa_status','revision','updated_at'],all.map(a=>[a.taskId,text(a.taskId),a.label,a.explanation,a.confidence,a.status,a.status==='draft'?'':qaStatus(a),a.rev??0,a.updatedAt]))},
  {name:'qa-history',title:'QA review history',count:all.reduce((s,a)=>s+(a.reviews?.length??0),0),data:csv(['task_id','reviewer','outcome','feedback','category_reviewed','revision','reviewed_at','current_explanation','current_confidence'],all.flatMap(a=>(a.reviews??[]).map(r=>[a.taskId,r.reviewer,r.decision,r.feedback,r.label,r.rev,r.at,a.explanation,a.confidence])))},
  {name:'comparisons',title:'Reviewer comparisons',count:comparisons.length,data:csv(['comparison_id','task_id','content','reviewer_a','a_category','a_explanation','a_confidence','reviewer_b','b_category','b_explanation','b_confidence','outcome','reason','guideline','suggested_clarification','created_at','updated_at'],comparisons.map(c=>[c.id,c.taskId,text(c.taskId),...side(c.a),...side(c.b),agrees(c)?'agreement':'disagreement',c.reason,c.guideline,c.clarification,c.createdAt,c.updatedAt]))},
  {name:'analytics-summary',title:'Analytics summary (all records)',count:11,data:csv(['metric','value','definition'],metrics(analyse(records,comparisons,NONE)))}]
}
