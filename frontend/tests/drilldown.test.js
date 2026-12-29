import test from 'node:test'
import assert from 'node:assert/strict'
import {directoryUrl,updateFilters,monthKey,filterRequests} from '../src/services/drilldown.js'

const rows=[
  {id:1,bloodGroup:'O+',urgency:'Critical',status:'Pending',city:'Pune',state:'Maharashtra',createdAt:'2026-12-03T01:00:00',units:3},
  {id:2,bloodGroup:'A+',urgency:'Normal',status:'Pending',city:'Mumbai',state:'Maharashtra',createdAt:'2026-11-03T01:00:00',units:2},
  {id:3,bloodGroup:'O+',urgency:'Critical',status:'Fulfilled',city:'Mumbai',state:'Maharashtra',createdAt:'2026-12-02T01:00:00',units:4},
  {id:4,bloodGroup:'O-',urgency:null,status:null,city:null,state:null,createdAt:null,units:1}
]
const ids=filters=>filterRequests(rows,new URLSearchParams(filters)).map(r=>r.id)

test('cross-portal links preserve role, plus signs, location and hash',()=>{
  const url=new URL(directoryUrl('hospital','requests',{group:'O+',location:'Pune, Maharashtra'},'request-history'),'http://example.test')
  assert.equal(url.pathname,'/portal/hospital/requests')
  assert.equal(url.searchParams.get('group'),'O+')
  assert.equal(url.searchParams.get('location'),'Pune, Maharashtra')
  assert.equal(url.hash,'#request-history')
})
test('changing one filter does not mutate or clear the others',()=>{
  const current=new URLSearchParams({group:'O+',status:'Pending'})
  const next=updateFilters(current,{group:'',urgency:'Critical'})
  assert.equal(current.get('group'),'O+')
  assert.deepEqual(Object.fromEntries(next),{status:'Pending',urgency:'Critical'})
})
test('monthly chart labels map to exact calendar-month keys',()=>{
  assert.equal(monthKey('Dec 2026'),'2026-12')
  assert.equal(monthKey('Jan 2027'),'2027-01')
  assert.equal(monthKey('Unknown'),'')
  assert.deepEqual(ids({month:'2026-12'}),[1,3])
})
test('request count filters match the corresponding record sets',()=>{
  assert.deepEqual(ids({status:'Pending',urgency:'Critical'}),[1])
  assert.deepEqual(ids({status:'Pending'}),[1,2])
  assert.deepEqual(ids({group:'O+'}),[1,3])
  assert.deepEqual(ids({location:'Mumbai, Maharashtra'}),[2,3])
  assert.deepEqual(ids({id:'1'}),[1])
  assert.deepEqual(ids({urgency:'Unknown'}),[4])
  assert.deepEqual(ids({location:'Unknown, Unknown'}),[4])
  assert.deepEqual(ids({}),[1,2,3,4])
})
