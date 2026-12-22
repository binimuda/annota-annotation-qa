// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import {test,expect,afterEach} from 'vitest'
import App from './App'
import {CKEY,addComparison,applyFilters,report,loadComparisons,type Entry} from './comparisons'
import {KEY} from './store'
afterEach(()=>{cleanup();localStorage.clear()})
const e=(reviewer:string,label:Entry['label']):Entry=>({reviewer,label,explanation:'A clear enough reason.',confidence:'High'})
const all={status:'',label:'',reviewer:'',from:'',to:''}
test('validation and duplicates',()=>{
 expect(addComparison([],'AN-001',e('Ana','Safe'),e(' ana ','Spam')).error).toMatch(/different/)
 expect(addComparison([],'AN-001',e('Ana',''),e('Ben','Spam')).error).toBeTruthy()
 const l=addComparison([],'AN-001',e('Ana','Safe'),e('Ben','Spam')).list!
 expect(addComparison(l,'AN-001',e('Ben','Safe'),e('Ana','Safe')).error).toMatch(/already/)
})
test('report and filters',()=>{
 expect(report([]).agreement).toBeNull()
 let l=addComparison([],'AN-001',e('Ana','Safe'),e('Ben','Safe')).list!
 l=addComparison(l,'AN-002',e('Ana','Safe'),e('Ben','Spam')).list!
 l=addComparison(l,'AN-003',e('Cy','Threat'),e('Ben','Spam')).list!
 const r=report(l)
 expect([r.total,r.disagreements,r.agreement,r.disagreement]).toEqual([3,2,33,67])
 expect(r.categories[0]).toEqual(['Spam',2])
 const n=(f:Partial<typeof all>)=>applyFilters(l,{...all,...f}).length
 expect([n({status:'agree'}),n({status:'disagree'}),n({label:'Threat'}),n({reviewer:'ana'}),n({from:'2999-01-01'}),n({to:'2999-01-01'})]).toEqual([1,2,1,2,0,3])
})
test('UI flow hides A, persists, saves analysis, leaves annotations alone, resets',()=>{
 const original='{"AN-001":{"taskId":"AN-001","label":"Safe","explanation":"Ordinary update.","confidence":"High","status":"submitted","updatedAt":"2026-01-01T00:00:00Z"}}'
 localStorage.setItem(KEY,original); location.hash='#lab'; render(<App/>)
 const put=(name:string,value:string)=>fireEvent.change(screen.getByRole(name.endsWith('label')||name.endsWith('confidence')||name.startsWith('Dis')||name.startsWith('Guide')?'combobox':'textbox',{name}),{target:{value}})
 const fill=(who:string,label:string)=>{put('Reviewer name',who);put('Reviewer label',label);put('Reviewer confidence','Low');put('Reviewer explanation',`${who} explains the choice.`)}
 const click=(name:string)=>fireEvent.click(screen.getByRole('button',{name}))
 fill('Ana','Safe'); click('Save Reviewer A and hide')
 expect(screen.queryByText(/Ana explains/)).toBeNull(); expect(localStorage.getItem(CKEY)).toBeNull()
 fill('Ben','Spam'); click('Compare decisions'); screen.getByText('AN-001: Disagreement')
 put('Disagreement reason','Unclear guideline'); put('Guideline to clarify','Spam'); put('Suggested clarification','Define promotion.'); click('Save analysis')
 cleanup(); render(<App/>)
 expect(loadComparisons().list[0]).toMatchObject({reason:'Unclear guideline',guideline:'Spam',clarification:'Define promotion.'})
 screen.getByText('AN-001: Disagreement'); expect(localStorage.getItem(KEY)).toBe(original)
 window.confirm=()=>true; click('Reset demo'); expect(localStorage.getItem(CKEY)).toBeNull()
})
test('corrupt comparisons are backed up',()=>{localStorage.setItem(CKEY,'{bad');expect(loadComparisons().error).toBeTruthy();expect(localStorage.getItem(CKEY+':backup')).toBe('{bad')})
