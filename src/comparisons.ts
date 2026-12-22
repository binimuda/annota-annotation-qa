import {LABELS,TASKS,type Label} from './data'
import {validate,type Confidence} from './store'
export const CKEY='annota:comparisons'
export const REASONS=['Ambiguous wording','Unclear guideline','Contextual interpretation','Inconsistent application of rules','Other'] as const
export interface Entry{reviewer:string;label:Label|'';explanation:string;confidence:Confidence|''}
export interface Comparison{id:string;taskId:string;a:Entry;b:Entry;createdAt:string;updatedAt:string;reason:string;clarification:string;guideline:Label|''}
export const agrees=(c:Comparison)=>c.a.label===c.b.label
const norm=(s:string)=>s.trim().toLowerCase()
export const checkEntry=(e:Entry)=>!e.reviewer.trim()?'Enter a reviewer name.':validate(e)
const good=(e:Entry)=>!!e&&typeof e.reviewer==='string'&&typeof e.explanation==='string'&&!!e.label&&e.label in LABELS
export function loadComparisons():{list:Comparison[];error:string}{
 const raw=localStorage.getItem(CKEY); if(!raw)return{list:[],error:''}
 try{
  const all=JSON.parse(raw) as Comparison[]
  const list=all.filter(c=>c&&TASKS.some(t=>t.id===c.taskId)&&good(c.a)&&good(c.b)&&!isNaN(Date.parse(c.createdAt)))
  if(list.length===all.length)return{list,error:''}
  localStorage.setItem(CKEY+':backup',raw); return{list,error:'Some invalid comparisons were skipped. A backup of the saved data was kept.'}
 }catch{localStorage.setItem(CKEY+':backup',raw);return{list:[],error:'Saved comparisons could not be read. A backup was kept.'}}
}
export function addComparison(list:Comparison[],taskId:string,a:Entry,b:Entry):{list?:Comparison[];error?:string}{
 const err=checkEntry(a)||checkEntry(b); if(err)return{error:err}
 if(norm(a.reviewer)===norm(b.reviewer))return{error:'Reviewer B must be a different person from Reviewer A.'}
 const pair=(x:string,y:string)=>[norm(x),norm(y)].sort().join('|')
 if(list.some(c=>c.taskId===taskId&&pair(c.a.reviewer,c.b.reviewer)===pair(a.reviewer,b.reviewer)))return{error:'These two reviewers already compared this task.'}
 const at=new Date().toISOString()
 const tidy=(e:Entry)=>({...e,reviewer:e.reviewer.trim(),explanation:e.explanation.trim()})
 return{list:[...list,{id:`${taskId}-${Date.now()}-${list.length}`,taskId,a:tidy(a),b:tidy(b),createdAt:at,updatedAt:at,reason:'',clarification:'',guideline:''}]}
}
export const day=(iso:string)=>{const d=new Date(iso);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export interface Filters{status:string;label:string;reviewer:string;from:string;to:string}
export const applyFilters=(list:Comparison[],f:Filters)=>list.filter(c=>
 (!f.status||(f.status==='agree')===agrees(c))&&(!f.label||c.a.label===f.label||c.b.label===f.label)&&
 (!f.reviewer||[c.a,c.b].some(e=>norm(e.reviewer)===norm(f.reviewer)))&&(!f.from||day(c.createdAt)>=f.from)&&(!f.to||day(c.createdAt)<=f.to))
const tally=(keys:string[])=>Object.entries(keys.reduce<Record<string,number>>((m,k)=>({...m,[k]:(m[k]??0)+1}),{})).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]))
export function report(list:Comparison[]){
 const conflicts=list.filter(c=>!agrees(c))
 const agreement=list.length?Math.round((list.length-conflicts.length)/list.length*100):null
 return{total:list.length,disagreements:conflicts.length,agreement,disagreement:agreement===null?null:100-agreement,
  categories:tally(conflicts.flatMap(c=>[c.a.label,c.b.label])),pairs:tally(conflicts.map(c=>[c.a.label,c.b.label].sort().join(' and ')))}
}
