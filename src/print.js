
function printList(){
 if(!d.units.length&&!d.tactics.length)return toast('Select cards to print first.')
 let ref=units().map(c=>find(c.id+'A')).filter(Boolean)
 let opts=[['Unit sheets',units()],['Tactics cards',deck()],['Related cards',ref]].filter(x=>x[1].length)
 let el=pop('Print battle list',`<div class="pad stack"><h3>${esc(d.name||'Untitled list')}</h3>
 ${opts.map(([label,g],j)=>`<label class="flex"><input type="checkbox" checked style="width:18px;height:18px" value="${j}"><b>${label} · ${g.length}</b></label>`).join('')}
 <div class="row"><b>Unit layout</b>${select('Unit layout','layout',[['pair','Front and back'],['front','Two fronts per page']],'pair')}</div>
 <div class="tiny">A4 portrait · Print at 100% on one side. Front and back appear together for cutting. Tactics print up to nine per page.</div>
 <div class="sample"></div>
 <div class="output stack" role="status"></div>
 <p class="tiny">Personal reference. Front and back mode includes Bandai’s original <a href="https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/enrich-gameplay/" target="_blank" rel="noopener">PA01 PDFs</a> for selected PA01 units. Other pages use the official English card images arranged by this app. Check event requirements before using prints.</p></div>`)
 let gen=0,url=''
 el.addEventListener('close',()=>{gen++;if(url)setTimeout(()=>URL.revokeObjectURL(url),60000)})
 async function render(){
  let run=++gen
  const out=el.querySelector('.output'),sample=el.querySelector('.sample'),pair=el.querySelector('select').value==='pair'
  let selected=[...el.querySelectorAll('input:checked')].flatMap(x=>opts[+x.value][1])
  let landscape=selected.filter(c=>c.k!==1),portraits=selected.filter(c=>c.k===1)
  if(url){URL.revokeObjectURL(url);url=''}
  sample.innerHTML=selected.map(c=>`<img src="${c.front||c.url}" title="${esc(c.n)}" alt="${esc(c.n)}">`).join('')
  if(!selected.length){out.textContent='Choose at least one group.';return}
  out.textContent='Preparing PDF…'
  try{
   let file=await PDFLib.PDFDocument.create(),mm=72/25.4,cache=new Map()
   file.setTitle((d.name||'Gundam Assemble')+' • Personal battle reference')
   file.setCreator('Gundam Assemble · Personal card index')
   async function place(page,src,x,y,w,h){
    if(run!==gen)throw Error()
    if(!cache.has(src)){
     let im=new Image();im.src=src;await im.decode()
     let can=document.createElement('canvas');can.width=im.width;can.height=im.height
     can.getContext('2d').drawImage(im,0,0)
     let data=await new Promise(resolve=>can.toBlob(resolve,'image/png'))
     cache.set(src,await file.embedPng(await data.arrayBuffer()))
    }
    let im=cache.get(src),a=im.scaleToFit(w*mm,h*mm)
    page.drawImage(im,{x:x*mm-a.width/2,y:(297-y)*mm-a.height/2,...a})
   }
   let sheets=[]
   for(let c of landscape){
    if(pair&&c.front)sheets.push({id:c.id,images:[c.front,c.url]})
    else{
     let last=sheets.at(-1)
     if(!last||last.images.length>1)sheets.push({images:[c.front||c.url]})
     else last.images.push(c.front||c.url)
    }
   }
   for(let s of sheets){
    if(s.id&&originals[s.id]){
     let orig=await PDFLib.PDFDocument.load(originals[s.id])
     file.addPage((await file.copyPages(orig,[0]))[0])
    }else{
     let page=file.addPage(PDFLib.PageSizes.A4)
     for(let j=0;j<s.images.length;j++)await place(page,s.images[j],105,88.37+j*138.26,148,105)
    }
   }
   let pg
   for(let [idx,c] of portraits.entries()){
    if(idx%9===0)pg=file.addPage(PDFLib.PageSizes.A4)
    await place(pg,c.url,41+(idx%3)*64,59.5+Math.floor(idx%9/3)*89,63,88)
   }
   let bytes=await file.save()
   if(run!==gen)return
   url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   out.innerHTML=`<p class="tiny">${file.getPageCount()} pages · ${selected.length} cards · ${(bytes.length/1048576).toFixed(1)} MB</p><div class="flex wrapline"><a class="btn link primary" href="${url}" target="_blank" rel="noopener">${ic('print')} Open print PDF</a><a class="btn link" href="${url}" download="${esc((d.name.trim()||'Gundam-Assemble').replace(/[^\p{L}\d -]/gu,'_'))}.pdf">${ic('down')} Download PDF</a></div>`
  }catch(e){if(run===gen){console.error(e);out.textContent='PDF generation failed. Try a smaller selection or reopen in Chrome.'}}
 }
 el.onchange=render;render()
}
catalog();side()

