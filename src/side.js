
function item(c,action='remove',hint=''){
 return `<div class="item"><img class="thumb" data-a="view" data-id="${c.id}" alt="" src="${c.url}"><button class="name" data-a="view" data-id="${c.id}">${esc(c.n)}<small>${esc(hint||note(c))}${state.onlyMine&&!owned(c)?' · Outside My sets':''}</small>${action==='remove'&&missing(c).length?`<small class="bad">Needs ${esc(missing(c).join(', '))}</small>`:''}</button>${action==='remove'?(c.multi?mini('toggle','Add another','plus',c.id):'')+mini('remove','Remove '+c.n,'x',c.id):action==='suggest'?addBtn(c):mini('view','Open','right',c.id)}</div>`
}
function section(k){
 let arr=k?deck():units(),n=k?arr.length:normal(),max=k?limit():d.size
 return `<div class="section"><div class="row"><div class="label">${ic(icons[k],20)} ${k?'Tactics deck':'Units'}</div><div class="flex">${!k&&d.carrier?`<span class="chip">Carrier ${ships()}/1</span>`:''}<span class="count">${n} / ${max}</span></div></div>
 ${arr.length?arr.map(c=>item(c)).join(''):b('browse',k?'Choose tactics':'Choose units','empty','plus',k)}
 ${k&&d.units.length&&n<max?b('suggest','Suggest tactics','btn wide blue','spark'):''}</div>`
}
function side(){
 let el=$('#side'),y=$('.traybody')?.scrollTop||0
 let bad=deck().filter(c=>missing(c).length),full=normal()===d.size&&ships()===+d.carrier&&deck().length===limit()
 el.innerHTML=`<div class="traytop"><div class="flex">${ic('stack',22)}<h2>Battle list</h2></div><div class="flex">${b('new','New','','plus')}${mini('mobile','Close list','x','','mobile')}</div></div>
 <div class="traybody"><label class="edit" style="display:block"><input aria-label="Battle list name" id="name" maxlength="70" placeholder="Untitled list" value="${esc(d.name)}">${ic('edit',16)}</label>
 <div class="row settings">${b('settings',d.size+' units'+(d.carrier?' + carrier':'')+' · '+d.phases+' phases','','filter')}${b('page','Rules','blue','book',41)}</div>
 ${state.onlyMine&&[...units(),...deck()].some(c=>!owned(c))?'<div class="tiny bad">This list includes cards outside My sets.</div>':''}
 ${section(0)}${section(1)}
 ${bad.length?`<p class="tiny bad">${bad.length} tactics missing a title or trait. You can save this draft.</p>`:full?'<p class="tiny ok">Counts and traits match. Check scenario rules and targets.</p>':''}
 ${deck().some(c=>c.special)?'<p class="tiny bad">Includes scenario cards. Check scenario instructions.</p>':''}
 </div><div class="flex trayend">${b('save','Save list','btn primary','save')}${mini('menu','List options','more','','btn')}</div>`
 $('#name').oninput=e=>{d.name=e.target.value;persist()}
 $('.traybody').scrollTop=y
 $('#float').innerHTML=`<span>${ic('stack',20)} Battle list</span><span>${ic('unit')} ${normal()}/${d.size}${ships()?' + C':''}</span><span>${ic('tactic')} ${deck().length}/${limit()}</span>${ic('right')}`
}
function change(c,remove=false){
 let arr=slot(c),i=arr.indexOf(c.id)
 if(remove||i>=0&&!c.multi){if(i>=0)arr.splice(i,1)}
 else{
  if(c.k===1&&arr.length>=limit())return toast('Deck full. Remove a tactic or change phases.')
  if(c.ship&&ships())return toast('Remove the current carrier first.')
  if(!c.k&&!c.ship&&normal()>=d.size)return toast('Squad full. Remove a unit or change squad size.')
  if(c.ship)d.carrier=true
  arr.push(c.id)
  if(missing(c).length)toast('Draft added. Needs '+missing(c).join(', '))
 }
 persist();draw();side()
 $$('.detail .detailadd').forEach(x=>x.innerHTML=addBtn(find(x.dataset.id),true))
 if($('.suggestions'))suggestBody()
}
function settings(){
 let range=(n,s)=>Array.from({length:n},(_,i)=>[i+s,i+s])
 pop('Battle settings',`<div class="pad stack"><p>Choose the size required by your scenario.</p>
 <label class="row">Units ${select('Units','size',range(12,1),d.size)}</label>
 <label class="row">Additional carrier <input id="ship" type="checkbox" ${d.carrier?'checked':''}></label>
 <label class="row">Phases ${select('Phases','phases',range(9,2),d.phases)}</label>
 <p class="tiny">A two-phase game uses nine unique tactics. Add three for each extra phase. Only Mass Produced units may repeat the same ID. A carrier uses its own slot here.</p>
 <div class="row">${b('page','Core rules p. 41','blue','book',41)}${b('apply','Apply settings','btn primary')}</div></div>`)
}
function apply(){
 let size=+$('#size').value,phases=+$('#phases').value,carrier=$('#ship').checked
 if(normal()>size||ships()>+carrier||deck().length>9+(phases-2)*3)return toast('Remove excess cards before reducing the limits.')
 Object.assign(d,{size,phases,carrier});topDlg().close();side();persist()
}
function suggestBody(){
 let pool=CARDS.filter(c=>c.k===1&&inScope(c)&&!c.special&&!missing(c).length&&!count(c.id))
 let rank=c=>units().some(u=>u.tags[0]===c.tags[0])?0:c.tags.length?1:2
 $('.suggestions').innerHTML=`<p class="tiny">${deck().length} / ${limit()} tactics selected. ${state.onlyMine?'Owned sets only. ':''}Suggestions match titles and traits. Check effect targets before playing.</p>`+(deck().length>=limit()?'<h3>Deck full</h3>':!pool.length?'<p>No more matching tactics in the current sets.</p>':['Signature matches','Shared traits','Open tactics'].map((t,j)=>{
 let picks=pool.filter(c=>rank(c)===j)
 return picks.length?`<section><h3>${t}</h3>${picks.map(c=>item(c,'suggest',note(c))).join('')}</section>`:''
 }).join(''))
}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9)
function save(copy=false){
 if(!d.units.length&&!d.tactics.length)return toast('Choose a unit or tactic first.')
 if(!d.id||copy)d.id=uid()
 d.name=(d.name.trim()||'Battle list '+(state.lists.length+1))+(copy?' · Copy':'')
 state.lists=[structuredClone(d),...state.lists.filter(l=>l.id!==d.id)]
 let ok=persist();side();if(ok)toast('Saved locally · '+d.name)
}
function saved(){
 pop('Saved lists',`<div class="pad stack"><div class="flex wrapline">${b('export','Export backup','btn','down')}${b('import','Import','btn','folder')}</div>
 <p class="tiny">Lists stay in this browser on this device. Export before moving this file or clearing browser data. Import adds list copies and merges your sets and favorites.</p>
 ${state.lists.map(l=>`<div class="sheet stack"><h3>${esc(l.name)}</h3><p class="tiny">${l.units.length} units including carriers · ${l.tactics.length} tactics · ${l.phases} phases</p><p>${l.units.map(i=>esc(find(i).n)).join(' · ')}</p><div class="flex">${b('load','Open','btn primary','',l.id)}${b('copy','Duplicate','btn','copy',l.id)}${mini('delete','Delete list','trash',l.id)}</div></div>`).join('')||'<p>No saved lists yet. Add cards and choose Save list.</p>'}</div>`)
}
function replace(next){
 let prior=state.lists.find(l=>l.id===d.id)
 if((d.units.length||d.tactics.length||d.name)&&JSON.stringify(prior)!==JSON.stringify(d)&&!confirm('Replace this unsaved draft? Cancel to save it first.'))return
 d=structuredClone(next);closeAll();persist();side();go(0)
}
function download(url,name){
 if(window.saveOnDevice)return window.saveOnDevice(url,name)
 let a=document.createElement('a');a.href=url;a.download=name;a.click()
}
function backup(){
 let url=URL.createObjectURL(new Blob([JSON.stringify({lists:state.lists,draft:d,fav:state.fav,owned:state.owned,onlyMine:state.onlyMine},null,2)],{type:'application/json'}))
 download(url,'Gundam-Assembler-backup.json');setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('#import').onchange=async e=>{
 try{
 let file=e.target.files[0];if(!file)return
 if(file.size>2000000)throw Error()
 let {lists,draft,fav,owned:sets,onlyMine}=JSON.parse(await file.text())
 if(draft&&(draft.units.length||draft.tactics.length)&&!lists.some(l=>JSON.stringify(l)===JSON.stringify(draft)))lists.push(draft)
 let added=lists.map(l=>{
 let {name,units,tactics,size,phases,carrier}=l
 if(typeof name!=='string'||name.length>128||typeof carrier!=='boolean'||!Number.isInteger(size)||size<1||size>12||!Number.isInteger(phases)||phases<2||phases>10||!Array.isArray(units)||!Array.isArray(tactics)||units.length>size+Number(carrier)||units.some(i=>find(i)?.k!==0||find(i).alt||!find(i).multi&&units.indexOf(i)!==units.lastIndexOf(i))||units.map(find).filter(c=>c.ship).length>+carrier||units.map(find).filter(c=>!c.ship).length>size||tactics.length>9+3*(phases-2)||tactics.some(i=>find(i)?.k!==1)||uniq(tactics).length!==tactics.length)throw Error()
 return {id:uid(),name:name||'Imported draft',units,tactics,size,phases,carrier}
 })
 state.fav=uniq([...state.fav,...fav.filter(i=>find(i))])
 let wasEmpty=!state.owned.length
 state.owned=cleanSets([...state.owned,...cleanSets(sets)])
 if(wasEmpty&&state.owned.length)state.onlyMine=onlyMine===true
 state.lists.unshift(...added);persist();closeAll();saved();reset();side()
 }catch{toast('Could not read this backup. Choose an exported JSON file.')}
 finally{e.target.value=''}
}

