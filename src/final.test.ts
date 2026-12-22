// @vitest-environment jsdom
import {test,expect} from 'vitest'
import {KEY,load} from './store'
test('unreadable or incomplete records are skipped and backed up',()=>{
 for(const raw of ['{bad','{"AN-001":{"taskId":"AN-001","label":"Safe","explanation":"x","status":"submitted"}}']){
  localStorage.setItem(KEY,raw); const r=load()
  expect(r.records).toEqual({}); expect(r.error).toBeTruthy(); expect(localStorage.getItem(KEY+':backup')).toBe(raw)
 }
})
