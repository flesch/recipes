import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const {scaleAmount, scaledStep} = runInNewContext(
  readFileSync('site/scale.js', 'utf8') + '\n;({scaleAmount, scaledStep})'
)

test('scale mixed numbers, ranges and yields from the original', () => {
  assert.equal(scaleAmount('¾ cup butter', 2), '1½ cups butter')
  assert.equal(scaleAmount('½–1 tsp cumin', 3), '1½–3 tsp cumin')
  assert.equal(scaleAmount('About 13 puffs', 2), 'About 26 puffs')
  assert.equal(scaleAmount('18 oz (3 cups) chocolate', 2), '36 oz (6 cups) chocolate')
  assert.equal(scaleAmount('½ cup butter', 1), '½ cup butter')
})

test('preserve package sizes, ratios and timing', () => {
  assert.equal(scaleAmount('1 can (8 oz) tomato sauce', 2), '2 cans (8 oz) tomato sauce')
  assert.equal(scaleAmount('¾ of the milk listed for both boxes', 2), '¾ of the total milk listed for all boxes')
  assert.equal(scaledStep('Add 1 tbsp masa harina. Cook 2 minutes more.', 2),
    'Add 2 tbsp masa harina. Cook 2 minutes more.')
})

test('scale both Cheerio Bars alternatives and the pan count', () => {
  assert.equal(scaleAmount('One 9 × 13-inch pan', 2), 'Two 9 × 13-inch pans')
  assert.equal(scaleAmount('1 (10½ oz) bag mini marshmallows (6 cups) or 38–40 large marshmallows', 2),
    '2 (10½ oz) bags mini marshmallows (12 cups) or 76–80 large marshmallows')
})
