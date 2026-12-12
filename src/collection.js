
const products={ST01:'Starter Set 01',DX01:'Deluxe Set 01',EX01:'Expansion Pack 01',EX02:'Expansion Pack 02',PA01:'Paint Pack 01'}
const cleanSets=a=>packs.filter(k=>Array.isArray(a)&&a.includes(k))
state.owned=cleanSets(state.owned)
state.onlyMine=!!(state.onlyMine&&state.owned.length)
const owned=c=>state.owned.includes(c.id.slice(0,4))
const inScope=c=>!state.onlyMine||owned(c)
const available=c=>inScope(c)&&c.id.startsWith($('#pack').value)
function refreshSets(){
 const btn=$('#mine'),pack=$('#pack')
 btn.innerHTML=ic('other')+tr('My sets','ชุดของฉัน')+(state.owned.length?' <span>'+state.owned.length+'</span>':'')
 btn.classList.toggle('on',state.onlyMine)
 btn.setAttribute('aria-label','Manage my sets, '+state.owned.length+' selected')
 pack.options[0].text=state.onlyMine?tr('My sets','ชุดของฉัน'):tr('All sets','ทุกชุด')
 for(let opt of Array.from(pack.options).slice(1))opt.hidden=state.onlyMine&&!state.owned.includes(opt.value)
 $('#toggleMine').hidden=!state.owned.length
 $('#toggleMine').innerHTML=state.onlyMine?'Show all sets':'Owned only'
 $('#toggleMine').classList.toggle('on',state.onlyMine)
 $('#toggleMine').setAttribute('aria-pressed',state.onlyMine)
}
function useSets(enabled){
 state.onlyMine=enabled&&state.owned.length>0
 persist();reset();side();window.scrollTo(0,0)
}
function collection(){
 const opt=packs.map(k=>{
 const group=CARDS.filter(c=>c.id.startsWith(k)),im=group.find(c=>c.k===0)
 return `<label class="setrow"><img src="${im.url}" alt=""><span><b>${products[k]}</b><small>${k} · ${group.length} cards</small></span><input type="checkbox" value="${k}" ${state.owned.includes(k)?'checked':''}></label>`
 }).join('')
 const el=pop('My sets',`<div class="pad stack"><p class="tiny">Select the sets you own to filter the card index and suggested tactics. Your battle lists stay intact.</p>
 <div class="row"><strong class="summary"></strong><div class="flex">${b('allpacks','Select all','blue')}${b('nopacks','Clear','blue')}</div></div>
 <div class="setlist">${opt}</div>
 <div class="actions">${b('savemine','Save & show all','btn')}${b('applymine','Show owned only','btn primary')}</div></div>`,'collection')
 const chosen=()=>Array.from(el.querySelectorAll('input:checked'),x=>x.value)
 function update(){
  let all=chosen()
  el.querySelector('.summary').textContent=all.length+' / 5 sets · '+CARDS.filter(c=>all.includes(c.id.slice(0,4))).length+' cards'
  el.querySelector('[data-a=applymine]').disabled=!all.length
 }
 el.onchange=update;update()
 el.addEventListener('click',e=>{
  let a=e.target.closest('button')?.dataset.a
  if(a==='allpacks'||a==='nopacks'){el.querySelectorAll('input').forEach(x=>x.checked=a==='allpacks');update()}
  if(a==='savemine'||a==='applymine'){
   state.owned=chosen();el.close();useSets(a==='applymine')
  }
 })
}
function startCatalog(){
 if(window.scrollY>$('#catalog').offsetTop)window.scrollTo(0,0)
}

const phoneWidth=matchMedia('(max-width:760px)')
function searchHint(){
 $('#q').placeholder=phoneWidth.matches?tr('Search cards','ค้นหาการ์ด'):tr('Search name, ID, trait or effect…','ค้นหาชื่อ รหัส Trait หรือเอฟเฟกต์…')
 $('#q').setAttribute('aria-label',tr('Search by name, ID, trait or effect','ค้นหาชื่อ รหัส Trait หรือเอฟเฟกต์'))
}
phoneWidth.addEventListener('change',searchHint)
searchHint()
