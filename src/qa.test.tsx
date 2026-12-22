// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react'
import {test,expect,afterEach} from 'vitest'
import App from './App'
import {LABELS} from './data'
import {GUIDE} from './guidelines'
import {KEY,addReview,qaStatus,type Records} from './store'
afterEach(()=>{cleanup();localStorage.clear()})
const base:Records={'AN-001':{taskId:'AN-001',label:'Safe',explanation:'Ordinary update.',confidence:'High',status:'submitted',updatedAt:'2026-01-01T00:00:00Z',rev:1}}
const stored=():Records=>JSON.parse(localStorage.getItem(KEY)!)
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole('button',{name}))
const go=async(hash:string,heading:string)=>{location.hash=hash;await waitFor(()=>screen.getByRole('heading',{name:heading}))}
test('every label has a guideline',()=>expect(Object.keys(GUIDE)).toEqual(Object.keys(LABELS)))
test('review rules',()=>{
 expect(addReview(base,'AN-001','rejected','','R').error).toMatch(/feedback/)
 expect(addReview({},'AN-001','approved','','R').error).toBeTruthy()
 const next=addReview(base,'AN-001','approved','','R').records!
 expect(addReview(next,'AN-001','approved','','R').error).toMatch(/already/)
})
test('review, edit, re-review keeps one record and full history; dashboard follows',async()=>{
 localStorage.setItem(KEY,JSON.stringify(base)); location.hash='#qa'; render(<App/>)
 click(/AN-001 Safe/)
 fireEvent.change(screen.getByLabelText(/QA feedback/),{target:{value:'Please cite the context.'}})
 click('Request clarification'); expect(qaStatus(stored()['AN-001'])).toBe('clarification')
 await go('#workspace','AN-001, submitted')
 fireEvent.change(screen.getByLabelText('Explanation'),{target:{value:'Ordinary library hours notice.'}})
 click('Update annotation')
 expect(qaStatus(stored()['AN-001'])).toBe('pending'); expect(stored()['AN-001'].reviews).toHaveLength(1)
 await go('#qa','Quality assurance'); click(/AN-001 Safe/); click('Approve')
 expect(Object.keys(stored())).toHaveLength(1); expect(stored()['AN-001'].reviews).toHaveLength(2)
 cleanup(); location.hash='#dashboard'; render(<App/>); screen.getByText('100%')
})
