import test from 'node:test'
import assert from 'node:assert/strict'
import { parse } from './build.mjs'
const minimal = '# Toast\n## Ingredients\n- Bread\n## Directions\n1. Toast it.'
test('optional metadata and no image',()=>{
  const recipe = parse(minimal,'toast')
  assert.equal(recipe.category,'Other')
  assert.deepEqual(recipe.steps,['Toast it.'])
})
test('groups, metadata and notes',()=>{
  const recipe = parse(minimal.replace('## Ingredients','Category: Breakfast\nMinutes: 5\nYield: 2 slices\n## Ingredients\n### Base')+'\n## Notes\nServe warm.','toast')
  assert.equal(recipe.time,5)
  assert.equal(recipe.yieldText,'2 slices')
  assert.deepEqual(recipe.ingredients,['#Base','Bread'])
  assert.equal(recipe.note,'Serve warm.')
})
test('invalid recipes fail the build',()=>{
  assert.throws(()=>parse('# Missing steps','missing'))
  assert.throws(()=>parse(minimal.replace('## Ingredients','Minutes: fast\n## Ingredients'),'toast'))
})
