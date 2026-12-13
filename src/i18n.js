// The shared index always accepts the printed English text and the Thai translation.
let thai=state.lang==='th'
const tr=(en,th)=>thai?th:en
const effect=s=>thai?(TH.effects[s]||s):s
for(const c of CARDS){
 const translations=c.skills.flatMap(row=>row.slice(3,5)).map(s=>TH.effects[s]||'')
 c.search+=' '+norm(translations.join(' '))
}
function languageLabels(){
 document.documentElement.lang=tr('en','th')
 const button=$('#language')
 button.textContent=tr('ไทย','EN')
 const detailButton=$('.seg [data-a=details]')
 detailButton.title=tr('Compact details with abilities','รายการย่อพร้อมความสามารถ')
 detailButton.setAttribute('aria-label',detailButton.title)
 button.setAttribute('aria-label',tr('Switch to Thai / ไทย','เปลี่ยนเป็นภาษาอังกฤษ / English'))
 for(const [selector,en,th] of [
  ['nav .here','Card index','การ์ด'],['nav [data-a=saved]','Saved lists','ลิสต์'],['nav [data-a=book]','Rulebook','กติกา'],
  ['h1','Card index','ดัชนีการ์ด'],['#fav span','Favorites','รายการโปรด'],['#filters span','Filters','ตัวกรอง'],
  ['.seg [data-a=grid] span','Grid','ตาราง'],['.seg [data-a=rows] span','List','รายการ'],
  ['.seg [data-a=details] span','Details','รายละเอียด'],
  ['.seg [data-a=faces] span','Full cards','การ์ดเต็มใบ']
 ])$(selector).lastChild.textContent=tr(en,th)

}
$('#language').onclick=()=>{
 thai=!thai
 state.lang=tr('en','th')
 persist()
 languageLabels()
 searchHint()
 catalog()
}
languageLabels()

function cardText(c,compact=false){
 return c.skills.map(([l,t,n,e,crit,aoe])=>{
  const body=e&&e!=='-',critical=crit&&crit!=='-'
  if(compact&&!body&&!critical)return ''
  const title=n&&n!=='-'?n:l==='Effect'?c.Effect:l.startsWith('Ability')?'Effect':l
  return `<div class="skill"><h3>${esc(title)}</h3>
   ${t?`<div class="tiny">${linked(t.replace(/ENERGY(\d)/,'Energy $1'))}</div>`:''}
   ${body?`<p>${linked(effect(e))}</p>`:''}
   ${critical?`<p><b>Critical</b> · ${linked(effect(crit))}</p>`:''}
   ${aoe&&!compact?`<img src="${aoe}" alt="Area of effect">`:''}</div>`
 }).join('')
}
function thaiPage(n){
 const [heading,...lines]=TH.pages[n-1]
 return `<section class="thaiPage" lang="th"><h3>${esc(heading)}</h3>${lines.map(line=>{
  const [lead,...rest]=line.split(' • ')
  if(n>=2&&n<=4)return b('turn',esc(line),'chapter','',lead)
  if(n>=50&&n<=57)return `<p><strong>${esc(lead)}</strong><br>${esc(rest.join(' • '))}</p>`
  return `<p>${rest.length?`<strong>${esc(lead)}</strong> · ${linked(rest.join(' • '))}`:linked(line)}</p>`
 }).join('')}</section><div class="original">ต้นฉบับภาษาอังกฤษ · แตะภาพเพื่อขยาย</div>`
}
function ruleSearch(key){
 if(!key)return thai?TH.pages.map(([title],i)=>[i+1,title]):ch
 return pages.flatMap(([,en],i)=>{
  const th=TH.pages[i].join(' ')
  for(const s of thai?[th,en]:[en,th]){
   const a=norm(s).indexOf(key)
   if(a>=0)return [[i+1,s.slice(Math.max(a-25,0),a+70)]]
  }
  return []
 })
}
