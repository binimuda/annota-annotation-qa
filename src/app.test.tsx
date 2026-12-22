// @vitest-environment jsdom
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import {test,expect,afterEach,beforeEach} from 'vitest'
import App from './App'
import {TASKS} from './data'
import {KEY} from './store'
beforeEach(()=>{location.hash='#workspace'})
afterEach(()=>{cleanup();localStorage.clear()})
const click=(name:string)=>fireEvent.click(screen.getByRole('button',{name}))
const stored=()=>JSON.parse(localStorage.getItem(KEY)!)
test('30 unique tasks',()=>expect(new Set(TASKS.map(t=>t.id)).size).toBe(30))
test('validates, saves draft, submits once, persists, resets',()=>{
 render(<App/>)
 click('Submit annotation'); screen.getByText('Choose a label.'); expect(localStorage.getItem(KEY)).toBeNull()
 fireEvent.click(screen.getByRole('radio',{name:'Safe'}))
 click('Save for later'); expect(stored()['AN-001'].status).toBe('draft')
 fireEvent.change(screen.getByLabelText('Explanation'),{target:{value:'Ordinary community news.'}})
 fireEvent.change(screen.getByLabelText('Confidence'),{target:{value:'High'}})
 click('Submit annotation'); click('Update annotation')
 expect(Object.keys(stored())).toHaveLength(1)
 cleanup(); render(<App/>); screen.getByText('1 of 30 submitted, 0 drafts')
 window.confirm=()=>true; click('Reset demo'); expect(stored()).toEqual({})
})
test('corrupt storage shows an error',()=>{localStorage.setItem(KEY,'{bad');render(<App/>);screen.getByRole('alert')})
