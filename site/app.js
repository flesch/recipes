const $=s=>document.querySelector(s)
const paths={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 save:'<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4z"/>',
 sort:'<path d="M4 6h16M4 12h11M4 18h6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
}
function icon(key,size=21){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${paths[key]}</svg>`
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const escapeHTML = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const categories=['All',...new Set(collection.map(r=>r.category).sort())]
let category='All', savedOnly=false, favorites=new Set(),scrollPosition=0
try{favorites=new Set(JSON.parse(localStorage.getItem('recipes:'+location.pathname)||'[]'))}catch{}
favorites=new Set([...favorites].filter(id=>recipes.get(id)))
const checked=new Set()
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const duration=t=>[t>=60?Math.floor(t/60)+' hr':'',t%60?t%60+' min':''].filter(Boolean).join(' ')
const photo=r=>r.image?`<div class="photo"><img src="${r.image}" alt=""></div>`:`<div class="placeholder">${escapeHTML(r.name[0])}</div>`
const meta=(r,detail=false)=>`<div class="meta">${r.time?icon('time',17):''}${r.time?(detail?'About ':'')+duration(r.time)+'<i></i>':''}${escapeHTML(r.category)}${detail&&r.yieldText?'<i></i><span id="yield">'+escapeHTML(r.yieldText)+'</span>':''}</div>`
function bookmark(r,detail=false){
 const saved=favorites.has(r.id)
 return `<button class="${detail?'saveDetail':'bookmark'}" aria-pressed="${saved}" aria-label="Save ${escapeHTML(r.name)}" data-save="${r.id}">${icon('save')}${detail?(saved?'Saved':'Save'):''}</button>`
}
$('nav').innerHTML=categories.map(c=>`<button>${escapeHTML(c)}</button>`).join('')
function render(){
 $('#saved').setAttribute('aria-pressed',savedOnly)
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category))
 const q=normalize($('#query').value.trim())
 const results=collection.filter(r=>(!savedOnly||favorites.has(r.id))&&
 (category==='All'||category===r.category)&&
 normalize([r.name,r.category,...r.ingredients,r.note].join(' ')).includes(q))
 if($('#sort').value==='time')results.sort((a,b)=>(a.time??Infinity)-(b.time??Infinity))
 if($('#sort').value==='name')results.sort((a,b)=>a.name.localeCompare(b.name))
 $('#grid').innerHTML=results.map(r=>`<div class="card"><a href="#${r.id}">${photo(r)}<h2>${escapeHTML(r.name)}</h2>${meta(r)}</a>${bookmark(r)}</div>`).join('')||
 `<div class="empty"><h2>${savedOnly&&!favorites.size?'No saved recipes yet':'No matching recipes'}</h2><p>${savedOnly&&!favorites.size?'Tap a bookmark to save a recipe here.':'Try another ingredient or category.'}</p><button class="reset">Show all recipes</button></div>`
}
function detail(r){
 $('article').innerHTML=`<div class="actions"><button id="back">${icon('back')}Recipes</button>${bookmark(r,true)}</div>
 <div class="hero">${photo(r)}<div><h1>${escapeHTML(r.name)}</h1>${meta(r,true)}
 <button id="awake" role="switch" aria-checked="false"><span class="track"></span>Keep screen awake</button><div id="wakeStatus" role="status"></div></div></div>
 <div class="instructions"><section><div class="ingredientHeader"><h2>Ingredients</h2>
 <div class="scale" role="group" aria-label="Recipe multiplier">${[1,2,3].map(n=>`<button data-factor="${n}" aria-pressed="${n===1}">${n}×</button>`).join('')}</div></div>${r.ingredients.map((s,i)=>s.startsWith('#')?'<h3>'+escapeHTML(s.slice(1))+'</h3>':`<label><input type="checkbox" value="${r.id}-${i}" ${checked.has(r.id+'-'+i)?'checked':''}><span data-index="${i}">${escapeHTML(s)}</span></label>`).join('')}</section>
 <section><h2>Directions</h2><ol>${r.steps.map(s=>'<li>'+escapeHTML(s)+'</li>').join('')}</ol>${r.note?'<aside><h3>'+escapeHTML(r.noteTitle)+'</h3><p>'+escapeHTML(r.note)+'</p></aside>':''}</section></div>`
 const controls = $('.scale')
 controls.onclick = event => {
   const factor = Number(event.target.dataset.factor)
   if (!factor) return
   for (const button of controls.children) {
     button.setAttribute('aria-pressed', Number(button.dataset.factor) === factor)
   }
   document.querySelectorAll('[data-index]').forEach(el => {
     el.textContent = scaleAmount(r.ingredients[el.dataset.index], factor)
   })
   if (r.yieldText) $('#yield').textContent = scaleAmount(r.yieldText, factor)
   document.querySelectorAll('.instructions li').forEach((el,i) => {
     el.textContent = scaledStep(r.steps[i], factor)
   })
 }
}
function route(){
 stopAwake()
 const r=recipes.get(location.hash.slice(1))
 $('#browse').hidden=!!r
 $('article').hidden=!r
 document.title=r?r.name+' — Recipes':'Recipes'
 if(r)detail(r)
 else render()
 window.scrollTo(0,r?0:scrollPosition)
}
function home(){
 if(location.hash)history.replaceState(null,'',location.pathname)
 scrollPosition=0
 route()
}
history.scrollRestoration='manual'
window.addEventListener('hashchange',route)
$('#query').oninput=home
$('#saved').onclick=()=>{savedOnly=!savedOnly;category='All';$('#query').value='';home()}
$('#sort').onchange=e=>{$('#sortLabel').textContent=e.target.value?e.target.selectedOptions[0].text:'Sort By';render()}
$('nav').onclick=e=>{if(e.target.matches('button')){category=e.target.textContent;render()}}
$('article').onchange=e=>{const box=e.target;if(box.checked)checked.add(box.value);else checked.delete(box.value)}
document.onclick=e=>{
 if(e.target.closest('.card a'))scrollPosition=window.scrollY
 if(e.target.closest('#back')){history.replaceState(null,'',location.pathname);route()}
 if(e.target.closest('.reset')){savedOnly=false;category='All';$('#query').value='';home()}
 const btn=e.target.closest('[data-save]')
 if(!btn)return
 const id=btn.dataset.save
 if(favorites.has(id))favorites.delete(id);else favorites.add(id)
 try{localStorage.setItem('recipes:'+location.pathname,JSON.stringify([...favorites]))}catch{}
 if(savedOnly&&!location.hash)render()
 else btn.outerHTML=bookmark(recipes.get(id),btn.classList.contains('saveDetail'))
}
route()
