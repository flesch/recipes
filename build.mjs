import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function parse(source, id) {
  const lines = source.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  const name = lines.shift()?.match(/^# (.+)$/)?.[1]
  if (!name) throw Error('Start with # Recipe name')
  const recipe = {id, name, category:'Other', ingredients:[], steps:[]}
  let section = 'metadata'
  for (const line of lines) {
    if (line.startsWith('## ')) {
      const heading = line.slice(3).trim()
      if (/^ingredients$/i.test(heading)) section = 'ingredients'
      else if (/^(directions|instructions)$/i.test(heading)) section = 'steps'
      else {
        if (section !== 'steps') throw Error('Unexpected heading: '+heading)
        section = 'note'
        recipe.noteTitle = heading
        recipe.note = ''
      }
    } else if (section === 'metadata') {
      const match = line.match(/^(Category|Minutes|Yield):\s*(.+)$/i)
      if (!match) throw Error('Unknown metadata: '+line)
      const [,key,value] = match
      switch (key.toLowerCase()) {
        case 'category':
          if (value === 'All') throw Error('All is reserved for the category filter')
          recipe.category = value
          break
        case 'minutes':
          if (!/^[1-9]\d*$/.test(value)) throw Error('Minutes must be a positive integer')
          recipe.time = Number(value)
          break
        case 'yield': recipe.yieldText = value
      }
    } else if (section === 'ingredients') {
      if (line.startsWith('### ')) recipe.ingredients.push('#'+line.slice(4))
      else if (/^[-*] .+/.test(line)) recipe.ingredients.push(line.slice(2))
      else throw Error('Expected an ingredient bullet: '+line)
    } else if (section === 'steps') {
      recipe.steps.push(line.replace(/^\d+[.)]\s+/, ''))
    } else {
      recipe.note = (recipe.note+' '+line).trim()
    }
  }
  if (!recipe.ingredients.some(item=>!item.startsWith('#')) || !recipe.steps.length)
    throw Error('Include ingredients and directions')
  return recipe
}

function build() {
  const files = readdirSync('.').filter(file=>file.endsWith('.md') && file !== 'README.md')
  const collection = files.map(file=>{
    try {
      const id = file.slice(0,-3)
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw Error('Use a lowercase, hyphenated filename')
      const recipe = parse(readFileSync(file,'utf8'), id)
      recipe.image = ['webp','jpg','jpeg','png'].map(ext=>'images/'+id+'.'+ext).find(path=>existsSync(path))
      return recipe
    } catch(error) { throw Error(file+': '+error.message) }
  })
  if (!collection.length) throw Error('No recipes found')
  rmSync('dist',{recursive:true,force:true})
  cpSync('site','dist',{recursive:true})
  for (const {image} of collection) if (image) cpSync(image,'dist/'+image)
  writeFileSync('dist/recipes.js','const collection = '+JSON.stringify(collection)+'\nconst recipes = new Map(collection.map(r=>[r.id,r]))\n')
  console.log('Built '+collection.length+' recipes')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) build()
