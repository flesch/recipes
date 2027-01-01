import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, cpSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import vm from 'node:vm'

test('a Markdown addition appears in the catalog, search and recipe view', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'recipes-'))
  t.after(() => rmSync(cwd, {recursive:true,force:true}))
  cpSync('build.mjs',join(cwd,'build.mjs'))
  cpSync('site',join(cwd,'site'),{recursive:true})
  writeFileSync(join(cwd,'test-toast.md'), '# Toast & <jam>\nCategory: Breakfast\n## Ingredients\n- Bread\n## Directions\n1. Toast it.')
  execFileSync(process.execPath,['build.mjs'],{cwd})
  const elements = new Map()
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector,{value:'',setAttribute(){}})
      return elements.get(selector)
    },
    querySelectorAll:()=>[],
    addEventListener(){}
  }
  const location = { hash:'', pathname:'/recipes/' }
  const context = vm.createContext({document,location,history:{},window:{scrollTo(){},addEventListener(){}}})
  for (const file of ['awake.js','recipes.js','app.js']) {
    const path = join(cwd,'dist',file)
    assert.ok(existsSync(path))
    vm.runInContext(readFileSync(path,'utf8'),context)
  }
  const el = key=>document.querySelector(key)
  assert.match(el('nav').innerHTML,/Breakfast/)
  assert.match(el('#grid').innerHTML,/Toast &amp; &lt;jam&gt;/)
  assert.match(el('#grid').innerHTML,/placeholder/)
  el('#query').value='beans'
  el('#query').oninput()
  assert.match(el('#grid').innerHTML,/No matching recipes/)
  el('#query').value='bread'
  el('#query').oninput()
  assert.match(el('#grid').innerHTML,/#test-toast/)
  location.hash='#test-toast'
  vm.runInContext('route()', context)
  assert.match(el('article').innerHTML,/Toast it\./)
  assert.match(el('article').innerHTML,/Keep screen awake/)
})
