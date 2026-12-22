import {LABELS,TASKS,type Label} from './data'
export type Confidence='Low'|'Medium'|'High'
export interface Draft{label:Label|'';explanation:string;confidence:Confidence|''}
export interface Annotation extends Draft{taskId:string;status:'draft'|'submitted';updatedAt:string;rev?:number;reviews?:Review[]}
export type Decision='approved'|'rejected'|'clarification'
export interface Review{decision:Decision;feedback:string;reviewer:string;at:string;rev:number;label:Label|''}
export const QA_NAMES={pending:'Pending review',approved:'Approved',rejected:'Rejected',clarification:'Clarification requested'}
export const latestReview=(a:Annotation)=>a.reviews?.at(-1)
// A decision only applies to the revision it reviewed; editing returns the record to pending.
export const qaStatus=(a:Annotation)=>{const r=latestReview(a);return r&&r.rev===(a.rev??0)?r.decision:'pending'}
export function addReview(records:Records,taskId:string,decision:Decision,feedback:string,reviewer:string):{records?:Records;error?:string}{
 const a=records[taskId]
 if(!a||a.status!=='submitted')return{error:'Only submitted annotations can be reviewed.'}
 if(!reviewer.trim())return{error:'Enter a reviewer name.'}
 if(decision!=='approved'&&feedback.trim().length<5)return{error:'Add feedback of at least 5 characters.'}
 if(qaStatus(a)===decision)return{error:'That decision is already recorded.'}
 const review:Review={decision,feedback:feedback.trim(),reviewer:reviewer.trim(),at:new Date().toISOString(),rev:a.rev??0,label:a.label}
 return{records:{...records,[taskId]:{...a,reviews:[...(a.reviews??[]),review]}}}
}
export type Records=Record<string,Annotation>
export const KEY='annota:annotations'
export const validate=(d:Draft)=>!d.label?'Choose a label.':d.explanation.trim().length<10?'Explain your decision in at least 10 characters.':!d.confidence?'Choose a confidence level.':''
export function load():{records:Records;error:string}{
 try{
  const raw=localStorage.getItem(KEY); if(!raw)return{records:{},error:''}
  const all=Object.values(JSON.parse(raw) as Records)
  const ok=all.filter(r=>r&&TASKS.some(t=>t.id===r.taskId)&&(r.label===''||r.label in LABELS)&&typeof r.explanation==='string'&&!isNaN(Date.parse(r.updatedAt))&&(r.status==='draft'||r.status==='submitted')&&(r.reviews===undefined||Array.isArray(r.reviews)&&r.reviews.every(v=>v&&v.decision in QA_NAMES&&typeof v.at==='string')))
  if(ok.length<all.length)localStorage.setItem(KEY+':backup',raw)
  return{records:Object.fromEntries(ok.map(r=>[r.taskId,r])),error:ok.length<all.length?'Some invalid saved records were skipped.':''}
 }catch{
  try{localStorage.setItem(KEY+':backup',localStorage.getItem(KEY)??'')}catch{/* storage blocked */}
  return{records:{},error:'Saved data could not be read. A backup was kept where storage allows.'}}
}
