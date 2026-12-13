
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const paths={details:'M3 4h7v7H3zM14 5h7M14 10h7M3 15h18M3 20h13',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M8 7h8v10H8z',turnCard:'M3 11a9 9 0 0 1 15-6l3 3m0-5v5h-5M21 13a9 9 0 0 1-15 6l-3-3m0 5v-5h5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',folder:'M3 5h7l2 3h9v12H3z M3 11h18',book:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',bolt:'M14 2 4 14h7l-1 8 10-13h-7z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',star:'M12 2l3 6.5 7 1-5 5 1.3 7L12 18l-6.3 3.5 1.3-7-5-5 7-1z',filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',plus:'M12 5v14M5 12h14',x:'M5 5l14 14M5 19 19 5',minus:'M5 12h14',check:'M4 12l5 5L20 6',save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',stack:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',unit:'M2 4l10 6L22 4l-4 9-6 3-6-3zM6 16l6 4 6-4M12 4v2',tactic:'M8 5h12v16H8zM4 17 2 3l12-2M11 13l3-3 3 3-3 3z',other:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',heart:'M12 21C9 18 2 13 2 8a5.5 5.5 0 0 1 10-3A5.5 5.5 0 0 1 22 8c0 5-7 10-10 13z',trophy:'M6 3h12v5c0 10-12 10-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5m-5 0h10',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',more:'M4 12h1m6 0h1m6 0h1',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M12 3v12l-5-5m5 5 5-5M4 17v4h16v-4',trash:'M3 6h18M9 3h6M5 6l2 15h10l2-15M10 10v7m4-7v7',copy:'M9 9h12v12H9zM5 15H3V3h12v2',spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6'};
function ic(n,s=18){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n==='more'?4:1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`}
$$('i[data-i]').forEach(i=>i.innerHTML=ic(i.dataset.i))
const b=(a,t,cl='',iv='',id='',title='')=>`<button data-a="${a}" data-id="${esc(id)}" class="${cl}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${iv?ic(iv):''}${t}</button>`;
const mini=(a,t,iv,id='',cl='icon')=>b(a,'',cl,iv,id,t),uniq=a=>[...new Set(a)],find=id=>byId.get(id),types=['Units','Tactics','Other'],icons=['unit','tactic','other'],packs=['ST01','DX01','EX01','EX02','PA01'];
CARDS.sort((a,b)=>packs.indexOf(a.id.slice(0,4))-packs.indexOf(b.id.slice(0,4))||a.id.localeCompare(b.id))
const byId=new Map(CARDS.map(c=>[c.id,c]))
for(let c of CARDS){
 c.alt=c.id==='DX01-U09A';c.ship=c.tags.includes('Carrier');c.multi=c.tags.includes('Mass Produced');c.special=/^DX01-T3[1-6]$/.test(c.id);
 c.search=norm([c.id,c.n,c.model,...c.tags,c.Effect,...c.skills.flatMap(r=>r.slice(0,5)),c.special?'scenario Operation Star One':''].join(' '))
}
let storeKey='ga-builder-1',state={lists:[],fav:[],mode:'grid'},tab=0,filtering=false,stars=false,match=false,trait='',kind='',order='',lastPage=1;
const fresh=()=>({id:'',name:'',units:[],tactics:[],size:3,phases:2,carrier:false})
try{Object.assign(state,JSON.parse(localStorage.getItem(storeKey)))}catch{}
let d=state.draft||fresh()
function persist(){state.draft=d;try{localStorage.setItem(storeKey,JSON.stringify(state));return true}catch{toast('Storage unavailable. Export a backup before closing.');return false}}
function toast(t){let el=$('#toast');(topDlg()||document.body).append(el);el.textContent=t;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.textContent='',2600)}
function pop(title,html,cl=''){
 let el=document.createElement('dialog');el.className=cl;el.setAttribute('aria-label',title)
 el.innerHTML=`<div class="head"><h2>${esc(title)}</h2>${mini('close','Close','x')}</div>${html}`
 document.body.append(el);el.addEventListener('close',()=>{if(el.contains($('#toast')))document.body.append($('#toast'));el.remove()})
 el.onclick=e=>{if(e.target===el&&!(e.clientX>=el.getBoundingClientRect().left&&e.clientX<=el.getBoundingClientRect().right&&e.clientY>=el.getBoundingClientRect().top&&e.clientY<=el.getBoundingClientRect().bottom))el.close()}
 el.showModal();return el
}
const closeAll=()=>$$('dialog').forEach(x=>x.close()),topDlg=()=>$$('dialog[open]').at(-1)
function select(label,id,vals,value){return `<select id="${id}" aria-label="${label}">${vals.map(([v,l])=>`<option value="${esc(v)}" ${v==value?'selected':''}>${esc(l)}</option>`).join('')}</select>`}
const units=()=>d.units.map(find),deck=()=>d.tactics.map(find),count=id=>[...d.units,...d.tactics].filter(i=>i===id).length,
normal=()=>units().filter(c=>!c.ship).length,ships=()=>units().length-normal(),limit=()=>9+3*(d.phases-2),missing=c=>c.k===1?c.tags.filter(t=>!units().some(u=>u.tags.includes(t))):[],
slot=c=>c.k?d.tactics:d.units;
function note(c){return c.alt?'Transform from Zeong':c.k===0?c.tags[0]:c.k===1?[c.Effect,c.tags[0]||'Open'].join(' · '):c.tags.at(-1)||'Component'}
function addBtn(c,big=false){
 let n=count(c.id),remove=n&&!c.multi
 if(c.alt||c.k===2)return big?'<span class="tiny">Reference only</span>':mini('view','View reference','right',c.id,'icon')
 return b('toggle',big?(remove?tr('Remove','นำออก'):n?tr('Add another','เพิ่มอีกใบ'):tr('Add to list','เพิ่มในลิสต์')):(n&&c.multi?n+'×':''),big?'btn primary':'add'+(n?' in':''),big&&remove?'minus':remove?'check':n?null:'plus',c.id,(remove?'Remove ':'Add ')+c.n+' '+c.id)
}
// A missing or unrecognized preference always uses the original, full-width layout.
const scales=[50,70,85,100]
const scaleForTab=()=>scales.includes(state.cardScale?.[tab])?state.cardScale[tab]:100
function renderScale(){
 const bar=$('#scaleBar')
 bar.hidden=state.mode!=='faces'
 if(bar.hidden)return
 const current=scaleForTab()
 const label=tr('Image size','ขนาดภาพ')
 bar.innerHTML=`<span>${label}</span><div role="group" aria-label="${label} · ${types[tab]}">${scales.map(size=>
  `<button type="button" data-a="scale" data-id="${size}" aria-pressed="${size===current}">${size===100?tr('Fit width','เต็มความกว้าง'):size+'%'}</button>`
 ).join('')}</div>`
}
function setScale(size){
 if(!scales.includes(size))return
 state.cardScale={...state.cardScale,[tab]:size}
 persist()
 $$('#scaleBar button').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.id===size))
 $('.faces')?.style.setProperty('--photo-width',size+'%')
}
function detailRow(c){
 const marked=state.fav.includes(c.id), needs=missing(c)
 const stats=['HP','VP','TL'].filter(k=>c[k]).map(k=>k+' '+c[k]).join(' · ')
 const meta=[c.id,stats||c.Effect||note(c)].filter(Boolean).join(' · ')
 const hint=c.k===1?[c.special?'Scenario':'',needs.length?tr('Needs ','ต้องมี ')+needs.join(', '):c.tags.join(' · ')].filter(Boolean).join(' · '):''
 return `<article class="tile ${count(c.id)?'picked':''}" data-a="view" data-id="${c.id}">
  <div class="summaryLine">
   <button class="summaryPic" data-a="view" data-id="${c.id}" aria-label="${esc(c.n)} ${c.id}"><img alt="" loading="lazy" src="${c.url}"></button>
   <div class="info"><button data-a="view" data-id="${c.id}">${esc(c.n)}</button><div class="sub">${esc(meta)}</div>${hint?`<div class="hint">${esc(hint)}</div>`:''}</div>
   ${mini('star',(marked?'Unfavorite ':'Favorite ')+c.n,'star',c.id,'icon'+(marked?' mark':''))}
   ${addBtn(c)}
  </div>
  <div class="abilities">${cardText(c,true)}</div>
 </article>`
}
const artwork=new Set()
function wholeCard(c){
 const art=artwork.has(c.id),marked=state.fav.includes(c.id),needs=missing(c),n=count(c.id)
 const hint=[c.id,c.special?'Scenario':'',needs.length?'Needs '+needs.join(', '):c.k===1?c.Effect:note(c)].filter(Boolean).join(' · ')
 return `<article class="tile ${n?'picked':''}" data-id="${c.id}" data-a="view">
  <button class="facePhoto" data-a="view" data-id="${c.id}" aria-label="View details for ${esc(c.n)} ${c.id}"><img loading="lazy" decoding="async" src="${art?c.url:c.front||c.url}" alt="${esc(c.n)}"></button>
  <div class="faceBar">
   <div class="info"><button data-a="view" data-id="${c.id}" title="Card details">${esc(c.n)}</button><div class="sub">${esc(hint)}</div></div>
   ${c.front?mini('faceFlip',art?'Show unit sheet':'Show artwork','turnCard',c.id,'icon'+(art?' on':'')):''}
   ${mini('star',(marked?'Unfavorite ':'Favorite ')+c.n,'star',c.id,'icon'+(marked?' mark':''))}
   ${addBtn(c)}
  </div>
  ${thai?cardText(c,true):''}
 </article>`
}
function tile(c){
 if(state.mode==='faces')return wholeCard(c)
 if(state.mode==='details')return detailRow(c)
 let n=count(c.id),mark=state.fav.includes(c.id)
 return `<article class="tile ${n?'picked':''}" data-a="view" data-id="${c.id}"><div class="art ${c.k===1?'portrait':''}"><img loading="lazy" src="${c.url}" alt="${esc(c.n)}"><span class="code">${c.id}</span></div>${mini('star',(mark?'Unfavorite ':'Favorite ')+c.n,'star',c.id,'star'+(mark?' mark':''))}<div class="meta"><div class="info"><button data-a="view" data-id="${c.id}">${esc(c.n)}</button><div class="sub">${esc(note(c))}</div></div>${addBtn(c)}</div>${!c.k?`<div class="stat">${['HP','VP','TL'].map((s,j)=>`<span>${ic(['heart','trophy','time'][j],14)} ${s} <b>${c[s]}</b></span>`).join('')}</div>`:c.k===1?`<div class="stat ${missing(c).length?'':'ok'}">${c.special?'Scenario · ':''}${missing(c).length?'Needs '+esc(missing(c)[0]):tr('Matches squad','ใช้กับ Squad นี้ได้')}</div>`:''}</article>`
}
function blob(url){let [type,raw]=url.split(',');return URL.createObjectURL(new Blob([Uint8Array.from(atob(raw),s=>s.charCodeAt(0))],{type:type.slice(5,-7)}))}
CARDS.forEach(c=>{if(c.sheet){c.front=blob(c.sheet);delete c.sheet}c.url=blob(c.art);delete c.art})
// Printed card IDs identify the product. Dates are Bandai's Japanese launch dates.
const releaseDates={
 ST01:'2026-10-31', DX01:'2026-12-12', EX01:'2026-10-31',
 EX02:'2026-10-31', PA01:'2026-10-31'
}
const releaseOf=c=>releaseDates[c.id.slice(0,4)]
const byRelease=()=>order==='newest'||order==='oldest'
function compareCards(a,b){
 if(byRelease()){
  const x=releaseOf(a),y=releaseOf(b)
  if(!x||!y)return Number(!!y)-Number(!!x)
  // Stable sort preserves the catalog's set and card order on equal dates.
  return order==='newest'?y.localeCompare(x):x.localeCompare(y)
 }
 if(order==='name')return a.n.localeCompare(b.n)
 if(order==='TL')return (+a.TL||100)-(+b.TL||100)
 return +b[order]-a[order]
}
function cardResults(cards){
 if(!byRelease())return cards.map(tile).join('')
 const format=new Intl.DateTimeFormat(tr('en-GB','th-TH-u-ca-gregory'),{
  day:'numeric',month:'long',year:'numeric',timeZone:'UTC'
 })
 return cards.map((c,i)=>{
  const date=releaseOf(c)
  if(i&&date===releaseOf(cards[i-1]))return tile(c)
  const label=date?`<time datetime="${date}">${format.format(new Date(date))}</time>`:tr('Date unknown','ไม่ทราบวันวางจำหน่าย')
  return `<h2 class="releaseGroup">${label}<span>${tr('Japan release','วันวางจำหน่ายในญี่ปุ่น')}</span></h2>`+tile(c)
 }).join('')
}
function catalog(){
 refreshSets()
 renderScale()
 $('#tabs').innerHTML=types.map((t,j)=>b('tab',`${t}<span class="num">${CARDS.filter(c=>c.k===j&&available(c)).length}</span>`,tab===j?'sel':'',icons[j],j)).join('')
 $('#fav').classList.toggle('on',stars)
 for(let e of $$('.seg button')){let active=state.mode===e.dataset.a;e.classList.toggle('on',active);e.setAttribute('aria-pressed',active)}
 $('#filters').classList.toggle('on',!!(filtering||trait||kind||order||match))
 let tags=uniq(CARDS.filter(c=>c.k===tab&&available(c)).flatMap(c=>c.tags)).sort()
 $('#options').innerHTML=(filtering?select('Trait','trait',[['','All traits'],...tags.map(v=>[v,v])],trait)+(tab===1?select('Type','kind',[['','All types'],...['Attack','Command','Response'].map(v=>[v,v])],kind):'')+select(tr('Sort','เรียงตาม'),'sort',[
  ['',tr('Set order','เรียงตามชุด')],
  ['newest',tr('Release date · Newest first','วันวางจำหน่าย · ใหม่สุดก่อน')],
  ['oldest',tr('Release date · Oldest first','วันวางจำหน่าย · เก่าสุดก่อน')],
  ['name',tr('Name A–Z','ชื่อ A–Z')],...(!tab?[['HP','Highest HP'],['VP','Highest VP'],['TL','Lowest TL']]:[])],order):'')+(tab===1?b('match',tr('Matches squad','ใช้กับ Squad นี้ได้'),match?'btn on':'btn',match?'check':'filter')+b('suggest',tr('Suggest tactics','แนะนำ Tactics'),'btn','spark'):'')
 draw()
}
function draw(){
 let words=norm($('#q').value).split(/\s+/),pack=$('#pack').value
 let g=CARDS.filter(c=>c.k===tab&&available(c)&&(!stars||state.fav.includes(c.id))&&(!trait||c.tags.includes(trait))&&(!kind||c.Effect===kind)&&(!match||!missing(c).length)&&words.every(w=>c.search.includes(w)))
 if(order)g.sort(compareCards)
 $('#results').innerHTML=((trait||kind||order||stars||pack||words.join('')||match)?`<div class="row tiny" style="margin-bottom:12px">${g.length} ${tr("results","รายการ")} ${b('reset',tr('Clear filters','ล้างตัวกรอง'),'blue','x')}</div>`:'')+(g.length?`<div class="${state.mode}" data-category="${tab}"${state.mode==='faces'?` style="--photo-width:${scaleForTab()}%"`:''}>${cardResults(g)}</div>`:`<div class="sheet stack"><h3>No matching ${types[tab].toLowerCase()} cards</h3><p>${stars?'Star cards to save them here.':state.onlyMine?'Try another tab or browse all sets.':'Try another tab or clear your filters.'}</p>${state.onlyMine?b('onlyMine','Show all sets','btn'):b('reset','Show all in this tab','btn')}</div>`)
}
function reset(){trait=kind=order=$('#q').value=$('#pack').value='';match=stars=filtering=false;catalog()}
function go(k){tab=k;$('#side').classList.remove('open');reset();window.scrollTo(0,0)}
$('#q').oninput=()=>{startCatalog();draw()};$('#pack').onchange=()=>{trait='';startCatalog();catalog()};
$('#options').onchange=e=>{startCatalog();if(e.target.id==='trait')trait=e.target.value;if(e.target.id==='kind')kind=e.target.value;if(e.target.id==='sort')order=e.target.value;draw()}

