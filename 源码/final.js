function requestCloseFinal(){
 const form=sheet.querySelector('form');
 if(!form?.dataset.changed)return closePop();
 if(!$('#leaveFinal')){
  sheet.dataset.lastTop=sheet.scrollTop;
  sheet.insertAdjacentHTML('afterbegin','<section id="leaveFinal" role="alert"><b>还有未提交的修改，要放弃吗？</b><div>'+B('stayFinal','继续填写','primary')+B('discardFinal','放弃修改','danger')+'</div></section>');
  form.inert=true;sheet.querySelector('.top').inert=true;
 }
 $('#leaveFinal button').focus();sheet.scrollTop=0;
}
actions.stayFinal=()=>{$('#leaveFinal').remove();sheet.querySelector('form').inert=false;sheet.querySelector('.top').inert=false;sheet.scrollTop=+sheet.dataset.lastTop||0};
actions.discardFinal=()=>closePop();
sheet.addEventListener('cancel',e=>{e.preventDefault();if($('#leaveFinal'))actions.stayFinal();else requestCloseFinal()});
sheet.addEventListener('input',e=>{
 if(popSubmit&&e.target.matches('input:not([type=file]),textarea,select'))sheet.querySelector('form').dataset.changed='1';
});
sheet.addEventListener('invalid',e=>{for(let a=e.target.parentElement;a&&a!==sheet;a=a.parentElement)if(a.matches('details'))a.open=true},true);
document.addEventListener('input',e=>{
 if(!e.target.dataset.save)return;
 if(undoAction){undoAction=null;notice.className=''}
 queueMicrotask(()=>{const x=$('#savedFinal');if(x)x.textContent=storageOK?(demo?'示例仅保留在本标签页':'已自动保存到本机'):'未保存，请备份'});
});
function fitFinal(){
 const hero=$('.p0 .world13');
 if(!hero||hero.classList.contains('campScene'))return;
 hero.classList.remove('stackFinal');
 if(innerWidth>=950&&hero.querySelector('.bubble13').offsetHeight>hero.querySelector('.frame13').offsetHeight+26)hero.classList.add('stackFinal');
}
window.addEventListener('resize',fitFinal);
actions.seeFootFinal=d=>{actions.journal(d);actions.footprints12()};
let lastItemFinal='';
actions.returnShelf=()=>{
 const item=$$('.goods [data-a=item]').find(el=>el.dataset.v===lastItemFinal);
 if(item){item.focus({preventScroll:true});item.scrollIntoView({block:'center'})}
};
function countFinal(d){
 const n=finished(d).length,m=events(d).length-n;
 return '达标 '+n+' 件'+(m?' · 部分 '+m+' 件':'')+' · 专注 '+minutes(d)+' 分钟';
}
function finishInterface(){
 fitFinal();
 if(page===0&&day>today())$('.quickFinal').classList.add('futureFinal');
 if(page===1&&growTab===0){
  const tiles=$('.tiles12');if(tiles)tiles.parentElement.prepend(tiles);
 }
 if(page===3&&mode===3&&day<=today()){
  const box=$('.pagePaper'),paper=box?.querySelector('.paper');
  if(!paper)return;
  const journal=box.closest('.journal'),exports=journal.querySelector('[data-a=original14]').parentElement;
  journal.prepend(box,exports);
  box.prepend(paper);
  box.insertAdjacentHTML('afterbegin','<div class="noteFinal"><b>'+md(day)+' · 正文</b><small id="savedFinal">'+(past14()?'只读':!storageOK?'未保存，请备份':demo?'示例仅保留在本标签页':'输入后自动保存到本机')+'</small></div>');
  paper.setAttribute('aria-label',md(day)+' 手账正文');
  if(day!==today())paper.placeholder='这一天，有什么想留住的？';
 }
 if(page===4){
  const estate=$('.estate'),shelf=estate.nextElementSibling;
  const extras=shelf.firstElementChild;
  shelf.append(extras,...estate.querySelectorAll('.rewards12,:scope>[data-a=wish14],:scope>[data-a=letters13]'));
  if(lastItemFinal&&[...shelf.querySelectorAll('[data-a=item]')].some(x=>x.dataset.v===lastItemFinal))
    estate.querySelector('.stage').insertAdjacentHTML('afterend',B('returnShelf','回到物品 · '+E(ROOM_ITEMS[lastItemFinal].name)+' ↓','soft wide'));
 }
}
