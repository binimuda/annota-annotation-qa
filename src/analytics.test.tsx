// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import {test,expect,afterEach} from 'vitest'
import App from './App'
import {NONE,analyse,csv,exports,metrics,series} from './analytics'
import {addComparison,type Entry} from './comparisons'
import {KEY,type Records} from './store'
afterEach(()=>{cleanup();localStorage.clear()})
const note=(taskId:string,label:'Safe'|'Spam',at:string,decision?:'approved'|'rejected')=>({taskId,label,explanation:'Said "hi", twice',confidence:'High' as const,status:'submitted' as const,rev:1,updatedAt:at,reviews:decision?[{decision,feedback:'=1+1',reviewer:'R',at,rev:1,label}]:[]})
const records:Records={'AN-001':note('AN-001','Safe','2026-03-02T12:00:00Z','approved'),'AN-002':note('AN-002','Spam','2026-03-04T12:00:00Z','rejected'),'AN-003':note('AN-003','Safe','2026-03-10T12:00:00Z')}
const e=(reviewer:string,label:Entry['label']):Entry=>({reviewer,label,explanation:'A clear enough reason.',confidence:'Low'})
const comps=addComparison([],'AN-001',e('A','Safe'),e('B','Spam')).list!
test('counts, rates and zero denominators',()=>{
 const a=analyse(records,comps,NONE)
 expect([a.submitted,a.pending,a.approved,a.rejected,a.reviewed,a.conflicts.length]).toEqual([3,1,1,1,2,1])
 expect(metrics(a)[5][1]).toBe('50% (1 of 2)')
 const empty=metrics(analyse({},[],NONE)).map(m=>String(m[1]))
 expect(empty).toContain('No data'); expect(empty.join()).not.toContain('NaN')
})
test('filters, inclusive date range, weekly grouping',()=>{
 const n=(f:Partial<typeof NONE>)=>analyse(records,comps,{...NONE,...f}).annotations.length
 expect([n({label:'Safe'}),n({status:'pending'}),n({from:'2026-03-04',to:'2026-03-04'}),n({from:'2027-01-01'})]).toEqual([2,1,1,0])
 expect(analyse(records,comps,{...NONE,outcome:'agree'}).comps).toHaveLength(0)
 expect(series(Object.values(records).map(r=>({at:r.updatedAt,key:'count'})),'week')).toEqual([{name:'2026-03-02',count:2},{name:'2026-03-09',count:1}])
})
test('CSV escaping and row accuracy',()=>{
 expect(csv(['a'],[['x "y",\nz'],['=2']])).toBe('"a"\r\n"x ""y"",\nz"\r\n"\'=2"')
 const [ann,qa,cmp]=exports(records,comps)
 expect([ann.count,qa.count,cmp.count]).toEqual([3,2,1])
 expect(ann.data).toContain('"AN-001"'); expect(ann.data).toContain('""hi""'); expect(qa.data).toContain('"\'=1+1"'); expect(cmp.data).toContain('"disagreement"')
})
test('UI: empty export is disabled; saved data drives dashboard and filters',()=>{
 location.hash='#export'; render(<App/>)
 expect((screen.getByRole('button',{name:'Download annotations'}) as HTMLButtonElement).disabled).toBe(true); cleanup()
 localStorage.setItem(KEY,JSON.stringify(records)); location.hash='#dashboard'; render(<App/>)
 expect(screen.getAllByText('50% (1 of 2)')).toHaveLength(2)
 fireEvent.change(screen.getAllByLabelText('From').at(-1)!,{target:{value:'2027-01-01'}}); screen.getByText(/No records match\. Clear/)
})
