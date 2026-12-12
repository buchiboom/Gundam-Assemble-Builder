
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-a]')
 if($('#side').classList.contains('open')&&!e.target.closest('aside,dialog,#float')){$('#side').classList.remove('open');return}
 if(!el)return
 let {a,id}=el.dataset,c=find(id),dlg=el.closest('dialog'),l=state.lists.find(x=>x.id===id)
 switch(a){
 case 'mine':collection();break
 case 'onlyMine':useSets(!state.onlyMine);break
 case 'home':go(0);break
 case 'tab':tab=+id;trait=kind=order='';match=false;catalog();window.scrollTo(0,0);break
 case 'browse':go(+id);break
 case 'mobile':$('#side').classList.toggle('open');break
 case 'grid':case 'rows':case 'faces':state.mode=a;persist();catalog();break
 case 'stars':startCatalog();stars=!stars;catalog();break
 case 'star':state.fav=state.fav.includes(id)?state.fav.filter(v=>v!==id):[...state.fav,id];persist();draw();break
 case 'filter':startCatalog();filtering=!filtering;catalog();break
 case 'reset':reset();break
 case 'match':match=!match;catalog();break
 case 'toggle':case 'remove':change(c,a==='remove');break
 case 'settings':settings();break
 case 'apply':apply();break
 case 'suggest':pop('Suggested tactics','<div class="suggestions pad stack"></div>');suggestBody();break
 case 'faceZoom':zoom(el.querySelector('img').src,true);break
 case 'faceFlip':{
  const art=!artwork.has(id)
  if(art)artwork.add(id);else artwork.delete(id)
  const img=el.closest('.tile').querySelector('.facePhoto img')
  img.src=art?c.url:c.front
  el.title=art?'Show unit sheet':'Show artwork'
  el.setAttribute('aria-label',el.title)
  el.classList.toggle('on',art)
  break
 }
 case 'view':view(c);break
 case 'close':dlg.close();break
 case 'save':save();break
 case 'savecopy':dlg.close();save(true);break
 case 'menu':pop('List options',`<div class="pad stack">${b('savecopy','Save as a copy','btn','copy')}${b('settings','Battle settings','btn','filter')}${b('print','Print battle sheet','btn','list')}${b('saved','Saved lists and backups','btn','folder')}</div>`);break
 case 'print':printList();break
 case 'saved':saved();break
 case 'new':replace(fresh());break
 case 'load':replace(l);break
 case 'copy':state.lists.unshift({...structuredClone(l),id:uid(),name:l.name.slice(0,65)+' · Copy'});persist();dlg.close();saved();break
 case 'delete':if(confirm('Delete '+l.name+' from saved lists?')){state.lists=state.lists.filter(x=>x.id!==id);if(d.id===id)d.id='';persist();dlg.close();saved()}break
 case 'export':backup();break
 case 'import':$('#import').click();break
 case 'book':book();break
 case 'full':book(1,id);break
 case 'page':book(+id);break
 case 'turn':dlg.turn(+id);break
 case 'keys':keyword();break
 case 'term':keyword(id);break
 case 'quick':{let t=dlg.querySelector('input');t.value=id;t.oninput();t.focus();t.select();break}
 case 'flip':{let photo=dlg.querySelector('.preview img');photo.src=photo.src===c.front?c.url:c.front;el.innerHTML=ic('copy')+(photo.src===c.front?'Show artwork':'Show unit sheet');break}
 case 'zoom':zoom(el.src);break
 case 'zoompage':zoom(pages[lastPage-1][2]);break
 case 'pdf':download(blob(pdf),'Gundam-Assemble-Core-Rules-v1.3.pdf');break
 }
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea'))return
 let dlg=topDlg()
 if(e.key.toLowerCase()==='k'){e.preventDefault();if(dlg?.classList.contains('keys'))dlg.close();else keyword()}
 if(dlg?.classList.contains('book')&&['ArrowLeft','ArrowRight'].includes(e.key))dlg.turn(lastPage+(e.key==='ArrowLeft'?-1:1))
 if(dlg)return
 if(e.key==='/'){e.preventDefault();$('#q').focus()}
 if(e.key==='Escape')$('#side').classList.remove('open')
})
