import test from 'node:test'
import assert from 'node:assert/strict'
import { cats, maps, selectMap, buyDecor, careCat, move, newRun, readProgress, resolve, saveKey, selectCat } from '../src/game.js'

test('fish, combo, pate, misses and end of run', () => {
  const progress = readProgress()
  const run = newRun()
  move(run,1)
  move(run,1)
  assert.equal(run.lane,1)
  for (let i=0;i<5;i++) resolve(run,progress,{kind:'fish',lane:1})
  assert.equal(run.score,150)
  assert.equal(progress.best,150)
  assert.equal(progress.pate,1)
  resolve(run,progress,{kind:'fish',lane:0})
  assert.equal(run.combo,0)
  resolve(run,progress,{kind:'pate',lane:1})
  assert.equal(progress.pate,3)
  for (let i=0;i<3;i++) assert.equal(resolve(run,progress,{kind:'crate',lane:1}),'hit')
  assert.equal(run.health,0)
  assert.equal(resolve(run,progress,{kind:'fish',lane:1}),null)
})

test('unlock uses both thresholds, charges once and survives reload', () => {
  assert.equal(cats.length,20)
  const progress = readProgress()
  progress.best = 320
  assert.equal(selectCat(progress,3),false)
  progress.pate = 3
  assert.equal(selectCat(progress,3),true)
  assert.equal(selectCat(progress,3),true)
  assert.equal(progress.pate,1)
  assert.deepEqual(readProgress({getItem:key => {
    assert.equal(key,saveKey)
    return JSON.stringify(progress)
  }}),progress)
})

test('invalid save or blocked storage falls back to defaults', () => {
  assert.deepEqual(readProgress({getItem:()=>'{broken'}),readProgress())
  assert.deepEqual(readProgress({getItem:()=>{throw Error()}}),readProgress())
  assert.deepEqual(readProgress({getItem:()=>'{"selected":90,"unlocked":[90],"pate":-1}'}),readProgress())
})

test('maps, care, decor and save migration',()=>{
 const p=readProgress();assert.equal(maps.length,8);assert.equal(selectMap(p,1),false)
 p.best=200;assert.equal(selectMap(p,1),true);p.pate=10
 assert.equal(buyDecor(p,'bed'),true);assert.equal(buyDecor(p,'bed'),false);assert.equal(p.pate,5)
 assert.equal(careCat(p,0),true);assert.equal(careCat(p,0,true),true);assert.equal(p.care[0],12);assert.equal(p.pate,4)
 assert.equal(careCat(p,99,true),false);assert.deepEqual(readProgress({getItem:()=>JSON.stringify(p)}),p)
})
