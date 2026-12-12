
const aliases={'Critical':'Critical Hit','Crit':'Critical Hit','RWS':'Remote Weapon System (RWS)','Ally':'Ally (or allied)','Allied':'Ally (or allied)','Deploy':'Deploy (and Redeploy)','Redeploy':'Deploy (and Redeploy)','HP':'Hit Points','VP':'Victory Points','Engagement':'Engaged','Reinforcement':'Reinforcements','Energy':'Energize','AoE':'Area of Effect','Enemies':'Enemy','Deactivated':'Deactivated','Deactivates':'Deactivated','Deactivate':'Deactivated','Deactivation':'Deactivated','Fractured':'Fracture','Slowed':'Slow','Disarmed':'Disarm','Movement':'Move','Moving':'Move','Attacking':'Attack','Upgrades':'Upgrade','Pushed':'Push','Pulled':'Pull','Deploys':'Deploy (and Redeploy)','Deployed':'Deploy (and Redeploy)','Draw':'Tactics deck','TL':'Timeline','Damage':'Damage and shields','Shield':'Shield','LOS':'Line of Sight'}
const topics=[['Timeline',9],['Energy costs',35],['Damage and shields',29],['Tactics deck',41],['Defeated units',29],['Squad building',41],['Elevations',17],['Terrain',19],['Jumping',18],['Scenario objectives',48],['Debris fields',40],['Rescue',48],['Attack rolls',26],['Critical hits',29],['Accuracy modifiers',28],['Minovsky particles',40],['Water',40],['Carriers',44],['Playing tactics',14],['Line of sight examples',20],['Deployment',12],['End of phase',12]]
const terms=new Map([...gloss,...topics].map(([t])=>[norm(t),t]))
for(let [k,v] of Object.entries(aliases))terms.set(norm(k),v)
const matcher=new RegExp('\\b('+[...terms.keys()].filter(x=>!x.includes('(')).sort((a,b)=>b.length-a.length).join('|')+')(?:s|es)?\\b','gi')
function linked(s){return esc(s).replace(matcher,(word,t)=>b('term',word,'term','',terms.get(norm(word))||terms.get(norm(t))))}
function view(c){
 let family=CARDS.filter(u=>u!==c&&((u.id.replace(/A$/,'')===c.id.replace(/A$/,''))||(c.k===0&&u.k===1&&u.tags.includes(c.tags[0]))||(u.k===0&&c.k===1&&c.tags.includes(u.tags[0])))&&inScope(u))
 let cl=c.k===1?c.Effect:c.model
 let dlg=pop(c.n,`<div class="split"><div class="preview"><img data-a="zoom" data-id="${c.id}" alt="${esc(c.n)}" src="${c.front||c.url}">${c.front?'<div style="margin-top:10px">'+b('flip','Show artwork','btn','copy',c.id)+'</div>':''}
 <div class="row" style="margin-top:14px"><b>${c.id}</b><div class="detailadd" data-id="${c.id}">${addBtn(c,true)}</div></div></div>
 <div class="pad stack"><div class="row"><h3>${esc(cl||types[c.k])}</h3>${b('keys','Keywords','blue','bolt')}</div>
 ${c.k!==1?`<div class="flex">${['HP','VP','TL'].filter(t=>c[t]).map(t=>`<b>${t} ${c[t]}</b>`).join('')}</div>`:''}
 <div class="flex wrapline">${c.tags.map(t=>`<span class="chip">${linked(t)}</span>`).join('')}</div>
 ${c.alt?'<p>Transform from Zeong. Select Zeong for your starting squad.</p>':''}
 ${c.special?'<p class="bad">Scenario card · Operation Star One</p>':''}
 ${missing(c).length?`<p class="tiny bad">Needs ${esc(missing(c).join(', '))} in your squad.</p>`:''}
 ${c.skills.map(([l,t,n,e,crit,aoe])=>`<div class="skill"><h3>${esc(n&&n!=='-'?n:l==='Effect'?c.Effect:l.startsWith('Ability')?'Effect':l)}</h3>${t?`<div class="tiny">${linked(t.replace(/ENERGY(\d)/,'Energy $1'))}</div>`:''}${e&&e!=='-'?`<p>${linked(e)}</p>`:''}${crit&&crit!=='-'?`<p><b>Critical</b> · ${linked(crit)}</p>`:''}${aoe?`<img src="${aoe}" alt="Area of effect">`:''}</div>`).join('')}
 ${family.length?`<div class="skill"><h3>Related cards</h3>${family.map(u=>item(u,'view')).join('')}</div>`:''}
 <p class="tiny">${b('page','Card guide','blue','book',c.k===1?8:7)} · ${b('page','Building rules','blue','book',41)}</p>
 </div></div>`,'detail')
 dlg.dataset.card=c.id
}
function keyword(word=''){
 let dialog=pop('Keyword rules',`<div class="sticky"><label class="search">${ic('search')}<input type="search" aria-label="Find a keyword" placeholder="Search keywords or rules…"></label></div><div class="pad"><div class="flex wrapline" style="margin:0 0 18px">${['Disarm','Fracture','Slow','Engaged','Shield','Push','RWS'].map(t=>b('quick',t,'chip','',t)).join('')}${b('quick','All','blue')}</div><div class="entries"></div></div>`,'keys')
 let input=dialog.querySelector('input')
 function update(){
 let key=norm(input.value.trim()),alias=norm(terms.get(key)||key)
 for(const btn of dialog.querySelectorAll('[data-a=quick]')){
  const value=norm(btn.dataset.id)
  btn.setAttribute('aria-pressed',norm(terms.get(value)||value)===alias)
 }
 let query=([t])=>norm(t)===alias?0:norm(t).startsWith(key)?1:norm(t).includes(key)?2:3
 let entries=gloss.concat(topics.map(([t,p])=>[t,'',p])).filter(r=>query(r)<3||norm(r[1]).includes(key)).sort((a,b)=>query(a)-query(b))
 dialog.querySelector('.entries').innerHTML=entries.map(([t,s,p])=>`<div class="entry"><div class="row"><h3>${esc(t)}</h3>${b('page','p. '+p,'blue','book',p)}</div>${esc(s||'See the full rulebook section.')}</div>`).join('')||`<p>No glossary entry. ${b('full','Search rulebook','blue','book',input.value)}</p>`
 dialog.scrollTop=0
 }
 input.value=word;input.oninput=update;update();if(!matchMedia('(pointer: coarse)').matches){input.focus();input.select()}else input.blur()
}
const ch=[[1,'Official Core Rulebook'],[2,'Contents'],[5,'Overview and setup'],[7,'Unit and Tactics cards'],[9,'Timeline and scoring'],[12,'Deployment'],[13,'Activating units'],[15,'Movement and engagement'],[17,'Elevation and jumping'],[19,'Attacking'],[20,'Choosing targets'],[26,'Attack rolls and timing'],[29,'Damage, shields and defeat'],[30,'Cards and abilities'],[35,'Energy and status effects'],[36,'Disarm, Fracture, Slow and Push'],[37,'Pull'],[38,'Upgrades'],[39,'Special terrain'],[41,'Squad and deck building'],[43,'Components and RWS'],[44,'Carriers'],[46,'Scenarios and victory points'],[47,'Garrisons'],[48,'Objectives'],[50,'Glossary'],[58,'Change log']]
function book(n=lastPage,q=''){
 let el=pop('Core Rulebook · v1.3',`<div class="reader"><div class="pad"><label class="search">${ic('search')}<input type="search" aria-label="Search rulebook" placeholder="Search 59 pages…"></label><div class="row" style="margin:12px 0">${b('pdf','Save PDF','blue','down')}${b('keys','Keywords','blue','bolt')}</div><button class="contents blue" type="button">Contents</button><div class="toc"></div></div><div class="page"></div></div>`,'book')
 let input=el.querySelector('input'),page=el.querySelector('.page')
 function search(){
 let k=norm(input.value.trim()),data=k?pages.map((r,i)=>[i+1,r[1],norm(r[1]).indexOf(k)]).filter(r=>r[2]>=0).map(([p,s,a])=>[p,s.slice(Math.max(a-25,0),a+70)]):ch
 el.querySelector('.toc').innerHTML=data.map(([p,s])=>b('turn',`<span class="tiny">Page ${p}</span>${esc(s)}`,(p===n?'on':''),'',p)).join('')||'No matching pages'
 }
 function show(p){
 n=lastPage=Math.max(1,Math.min(pages.length,Math.round(p)||1))
 let r=pages[n-1];if(!r[2])r[2]=blob(r[0])
 page.innerHTML=`<div class="controls">${mini('turn','Previous page','left',n-1)}<input type="number" min="1" max="59" value="${n}" aria-label="Page number"> / 59 ${mini('turn','Next page','right',n+1)}${b('zoompage','Zoom','blue','search')}</div><img data-a="zoompage" src="${r[2]}" alt="Rulebook page ${n}">`
 page.querySelector('input').onchange=e=>show(+e.target.value);page.scrollTop=0;search()
 }
 let toggle=el.querySelector('.contents'),panel=el.querySelector('.reader>.pad')
 function expand(v){panel.classList.toggle('expanded',v);toggle.textContent=v?'Hide contents':'Contents';toggle.setAttribute('aria-expanded',v)}
 toggle.onclick=()=>expand(!panel.classList.contains('expanded'))
 el.turn=p=>{expand(false);input.blur();show(p)}
 input.value=q;input.oninput=()=>{expand(true);search()};expand(!!q);show(n)
}
function zoom(url){
 let el=pop('Full view',`<div style="overflow:auto;max-height:78dvh"><img style="display:block;width:100%;cursor:zoom-in" src="${url}" alt="Enlarged view"></div>`,'detail')
 el.querySelector('img').onclick=e=>{let s=e.target.style;s.width=s.width==='100%'?'180%':'100%';s.cursor=s.width==='100%'?'zoom-in':'zoom-out'}
}


