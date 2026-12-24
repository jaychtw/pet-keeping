(function () {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const C=window.Cottage, icon=window.petIcon, hat=window.petHat, A=window.PetAudio;
const home=$('#home'), pet=$('#stroke'), wish=$('#wish'), modal=$('#modal'), page=$('.page'), area=$('#activity');
const dismiss=$('#dismiss');
const key='petal-cottage.uk.v1', motion=matchMedia('(prefers-reduced-motion: reduce)');
let state=C.create(), saved=true, busy='', cleanup, returnFocus, animationTimer, toastTimer;
try{
  const local=JSON.parse(localStorage.getItem(key));
  if(C.valid(local))state=local;
}catch{saved=false;}
const kind=()=>state.current, animal=()=>state.friends[kind()], bio=()=>C.pets[kind()], stage=()=>C.stage(animal());
const safe=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const name=()=>safe(animal().name);
const asset=id=>window.CottageArt?.[id] || 'assets/'+id+'.webp';
const sprite=(k=kind(),s=stage(),asleep=false)=>asset(k+(asleep?'Nap':'')+s);
const quiet=()=>motion.matches||state.still;
function settings(){
  A.setSound(state.sound);A.setMusic(state.music);
  document.body.classList.toggle('still',quiet());
}
motion.addEventListener?.('change',settings);
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));saved=true}
  catch{saved=false}
}
// Optional sound feedback must never interrupt a button's action.
function sound(id){
  try { A.play(id,kind()) } catch { /* Audio may be unavailable in a preview. */ }
}
document.addEventListener('pointerdown',()=>A.unlock(),{passive:true});
document.addEventListener('keydown',()=>A.unlock());
function toast(html,ms=2100){
  const t=$('#toast');
  clearTimeout(toastTimer);t.innerHTML=html;t.classList.toggle('show',!!html);
  toastTimer=setTimeout(()=>t.classList.remove('show'),ms);
}
const actions={
  feed:['bowl','Feed','#ffd2ad'],play:['ball','Play','#ffea8c'],clean:['wash','Wash','#afebfa'],
  cuddle:['heart','Cuddle','#ffc0d4'],sleep:['sleep','Sleep','#d7c7ff']
};
const meters=[['food','Food','#fc9361','feed'],['fun','Fun','#f7c934','play'],['clean','Clean','#59c7ee','clean'],['energy','Energy','#8cce6e','sleep']];
const label=a=>a==='clean'?bio().care:actions[a][1];
const price=n=>'<span class="price">'+icon('coin')+' '+n+'</span>';
function face(k){
  const s=C.stage(state.friends[k]);
  const [z,x,y]=({dog:[[110,-5,2],[125,-9,1],[137,-28,0]],cat:[[108,-5,3],[119,-3,1],[127,-20,2]],bird:[[104,-2,2],[110,1,0],[143,2,1]],hen:[[106,-4,2],[120,1,1],[149,1,2]],pony:[[130,3,0],[143,4,1],[172,1,1]]})[k][s];
  return '<span class="face" style="--zoom:'+z+'%;--x:'+x+'%;--y:'+y+'%"><img alt="" src="'+sprite(k,s)+'"></span>';
}
function art(k,s,item,asleep=false){
  const [x,y,t,w]=C.pets[k].head[s];
  const size=({bow:.8,daisy:.86,straw:1.42,beret:1.13,wizard:1.11,party:.9})[item]||1;
  const top=item&&!asleep?'<span class="worn" style="width:'+w*size+'%;left:'+x+'%;top:'+y+'%;--tilt:'+t+'deg">'+hat(item)+'</span>':'';
  return '<span class="art"><img class="pet-body" draggable="false" alt="" src="'+sprite(k,s,asleep)+'">'+top+'</span>';
}
function refresh(){
  const p=animal(), b=bio(), s=stage(), n=p.done.length, due=C.wish(p);
  const night=n>=3, time=['Morning','Midday','Afternoon','Evening','Evening'][n];
  $('#setting').className='setting '+b.room;
  home.classList.toggle('evening',night);
  home.classList.toggle('with-hat',!!p.hat);
  $('#companion').style.setProperty('--scale',b.size[s]);
  const stamp=[kind(),s,p.hat].join('/');
  if(stamp!==pet.dataset.stamp){
    pet.innerHTML=art(kind(),s,p.hat);
    pet.dataset.stamp=stamp;
    const nap=new Image();nap.src=sprite(kind(),s,true);
  }
  pet.setAttribute('aria-label','Cuddle '+p.name);
  $('#identity').innerHTML=face(kind())+'<span class="info"><span class="name"><b>'+name()+'</b>'+icon('pencil')+'</span><span class="breed">'+b.breed+'</span><span class="badge">'+b.ages[s]+'</span></span>';
  $('#identity').setAttribute('aria-label','Rename '+p.name+', '+b.breed+', '+b.ages[s]);
  $('#clock').innerHTML=icon(night?'moon':'sun')+'Day '+p.day+'<small>'+time+'</small>';
  $('#clock').setAttribute('aria-label','Day '+p.day+', '+time+'. Today’s activities, '+n+' done');
  $('#purse').innerHTML=icon('coin')+'<span>'+state.coins+'</span>'+icon('plus');
  $('#purse').setAttribute('aria-label',state.coins+' coins. Open shop');
  $('#needs').innerHTML=meters.map(([i,l,c,a],j)=>
    '<button class="meter" data-care="'+a+'" aria-label="'+l+' '+p.needs[j]+' per cent. '+label(a)+'">'+icon(i)+'<span><span class="meter-name">'+l+'<small>'+p.needs[j]+'%</small></span><span class="track"><i style="width:'+p.needs[j]+'%;--fill:'+c+'"></i></span></span></button>').join('');
  $('#actions').innerHTML=Object.entries(actions).map(([a,[i,,c]])=>{
    const done=p.done.includes(a);
    return '<button style="--tint:'+c+'" data-care="'+a+'" class="'+(due===a&&night?'next':'')+'" aria-label="'+label(a)+(done?', done today':'')+'">'+icon(i)+label(a)+(done?icon('check'):'')+'</button>';
  }).join('');
  const thought={play:b.gameWish,feed:'Is it teatime yet?',clean:kind()==='dog'?'Time for a wash?':'A little tidy-up?',cuddle:'A cuddle, please!',sleep:'Ready for bed!'};
  wish.innerHTML=icon(actions[due][0])+'<span>'+thought[due]+'</span>';wish.dataset.care=due;
  $$('.hud button[data-icon]').forEach(el=>{if(!el.querySelector('svg'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))});
  bindControls($('.hud'));
  wish.onclick=activate;
}
function jump(cls='bounce'){
  pet.className='';void pet.offsetWidth;pet.className=cls;
  clearTimeout(animationTimer);animationTimer=setTimeout(()=>pet.className='',700);
}
function scatter(type='heart',count=6){
  const effects=$('#effects');
  for(let i=0;i<(quiet()?1:count);i++){
    const el=document.createElement('i');
    el.innerHTML=icon(type);
    el.style.cssText='top:'+(12+Math.random()*53)+'%;left:'+(i%2?89+Math.random()*14:-5+Math.random()*16)+'%;font-size:'+(1.3+Math.random()*1.2)+'rem;--dx:'+(Math.random()*3-1.5)+'rem;animation-delay:'+i*.075+'s';
    effects.append(el);setTimeout(()=>el.remove(),1700+i*80);
  }
}
function endActivity(){
  if(cleanup){cleanup();cleanup=null}
  busy='';home.classList.remove('busy','night');
  area.hidden=true;area.innerHTML='';pet.disabled=false;
  $('.hud').inert=false;
  pet.querySelectorAll('.clean-spot').forEach(x=>x.remove());
  pet.dataset.stamp='';refresh();
}
function reward(a,bonus=0){
  const result=C.care(state,a,bonus),p=animal(),b=bio();
  save();endActivity();
  const msg={feed:'Delicious!',play:'Well played!',clean:'Sparkling clean!',cuddle:'Happy together!',sleep:result.night?'Hello, day '+p.day+'!':'All rested!'};
  const text=result.grew?'Look who’s grown!':(a==='sleep'||a==='play'||!C.ready(p)||!result.first?msg[a]:'Ready for bed!');
  toast(text+(result.earned?'  +'+result.earned+' '+icon('coin'):''),2050);
  if(result.grew){
    toast('');sound('success');celebrate(result.earned);
  } else {
    if(a!=='sleep')jump(a==='clean'?'wiggle':'bounce');
    scatter(a==='cuddle'?'heart':'star',a==='cuddle'?6:4);
    sound(a==='cuddle'?'hello':a==='sleep'?'chime':'success');
    if(document.activeElement===document.body)$('#actions [data-care="'+a+'"]')?.focus({preventScroll:true});
  }
}
function care(a){
  if(busy||modal.open)return;
  toast('');
  if(a==='play')return play();
  if(a==='cuddle'){sound('stroke');return reward(a)}
  if(a==='sleep')return bedtime();
  if(a==='feed'&&animal().done.includes(a)&&animal().needs[0]>85){jump('wiggle');sound('hello');toast(name()+' is full up!');return}
  if(a==='clean'&&animal().done.includes(a)&&animal().needs[2]>90){scatter('star',3);toast('Already looking lovely!');return}
  start(a);
  if(a==='feed')feed();
  if(a==='clean')clean();
}
function start(a){
  busy=a;area.hidden=false;home.classList.add('busy');$('.hud').inert=true;
  area.innerHTML='<button type="button" class="shell round cancel" aria-label="Return home">'+icon('close')+'</button>';
  $('.cancel').onclick=()=>{endActivity();pet.focus({preventScroll:true});sound('tap')};
  sound('tap');
}
function prompt(message,i){
  area.insertAdjacentHTML('beforeend','<div class="activity-prompt" role="status">'+(i?icon(i):'')+'<span>'+message+'</span></div>');
}
function feed(){
  prompt('Give '+name()+' three little portions','bowl');
  area.insertAdjacentHTML('beforeend','<div class="activity-bar"><button id="portion">'+icon('bowl')+'<span>'+bio().meals[stage()]+'</span><span class="counter">0 / 3</span></button></div>');
  const portion=$('#portion');
  let n=0,done=false,timer;
  function bite(){
    if(n>=3||done)return;
    const from=portion.getBoundingClientRect(), to=pet.getBoundingClientRect();
    const bite=document.createElement('span');
    bite.className='bite';bite.innerHTML=icon('bowl');
    const x=from.left+from.width*.5,y=from.top;
    bite.style.left=x+'px';bite.style.top=y+'px';area.append(bite);
    if(!quiet())bite.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+(to.left+to.width*.5-x)+'px),calc(-50% + '+(to.top+to.height*.4-y)+'px)) scale(.45)',opacity:.3}],{duration:370,easing:'ease-out'}).onfinish=()=>bite.remove();
    else bite.remove();
    n++;$('.counter').textContent=n+' / 3';sound('eat');jump('nibble');
    if(n===3)timer=setTimeout(()=>reward('feed'),430);
  }
  portion.onclick=bite;pet.addEventListener('click',bite);
  cleanup=()=>{done=true;clearTimeout(timer);pet.removeEventListener('click',bite)};
  portion.focus({preventScroll:true});
}
function clean(){
  const action=bio().care;
  const points=[[40,14],[68,36],[30,55],[62,70],[47,87]];
  if(kind()==='pony')points.splice(0,5,[24,17],[23,37],[51,50],[79,54],[34,73]);
  if(kind()==='bird'&&stage()===2)points.splice(0,5,[31,12],[20,34],[39,51],[53,66],[29,82]);
  prompt('Tap or swipe away the bubbles','clean');
  area.insertAdjacentHTML('beforeend','<div class="activity-bar">'+icon('wash')+action+'<span class="counter" role="status">0 / 5</span></div>');
  const layer=document.createElement('div');layer.style.cssText='position:absolute;inset:0;pointer-events:none';
  $('#companion').append(layer);
  let n=0,timer;
  function clear(btn){
    if(!btn||!btn.isConnected)return;
    const focus=btn===document.activeElement;
    btn.remove();n++;sound('wash');scatter('clean',2);$('.counter').textContent=n+' / 5';
    if(focus)layer.firstElementChild?.focus({preventScroll:true});
    if(n===5)timer=setTimeout(()=>reward('clean'),340);
  }
  points.forEach(([x,y],j)=>{
    const btn=document.createElement('button');
    btn.className='clean-spot';btn.setAttribute('aria-label','Clear bubbles '+(j+1));
    btn.style.cssText='pointer-events:auto;left:'+x+'%;top:'+y+'%;animation-delay:-'+(j/3)+'s';
    btn.innerHTML=icon('clean');btn.onclick=()=>clear(btn);
    layer.append(btn);
  });
  function swipe(e){if(e.buttons&&e.isPrimary)clear(document.elementFromPoint(e.clientX,e.clientY)?.closest('.clean-spot'))}
  document.addEventListener('pointermove',swipe);
  cleanup=()=>{clearTimeout(timer);layer.remove();document.removeEventListener('pointermove',swipe)};
  layer.firstElementChild.focus({preventScroll:true});
}
function bedtime(){
  if(!C.ready(animal())){
    const p=animal(), remaining=3-p.done.length;
    const advice=!p.done.includes('feed')?(remaining<=1?'Time for a meal before bed.':'Give '+name()+' a meal and try '+(remaining===3?'two other activities':'one more activity')+' before bed.'):'Try '+remaining+' more '+(remaining===1?'activity':'different activities')+' before bedtime.';
    show('A little nap?', '<p>'+advice+' A nap tops up energy without starting a new day.</p>'+
    '<img class="grown" alt="" src="'+sprite(kind(),stage(),true)+'">'+button('Take a nap','nap')+button('Today’s list','day','secondary'),'sleep');
    return;
  }
  sleep();
}
function sleep(){
  start('sleep');sound('sleep');home.classList.add('night');
  pet.innerHTML=art(kind(),stage(),'',true);pet.disabled=true;
  prompt('Tap the three stars to say goodnight','moon');
  const stars=[[22,40],[50,27],[78,39]];
  let n=0,timer;
  for(let i=0;i<22;i++){
    const spark=document.createElement('span');spark.className='spark';spark.setAttribute('aria-hidden','true');
    spark.textContent='✦';spark.style.cssText='top:'+(17+Math.random()*61)+'%;left:'+Math.random()*96+'%;font-size:'+(7+Math.random()*12)+'px;opacity:.55';area.append(spark);
  }
  stars.forEach(([x,y],i)=>{
    const el=document.createElement('button');
    el.className='sleep-star';el.setAttribute('aria-label','Goodnight star '+(i+1));
    el.innerHTML=icon('star');el.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.64+'s';
    el.onclick=()=>{
      el.remove();n++;sound('chime');
      $('.sleep-star')?.focus({preventScroll:true});
      if(n===3){
        $('.activity-prompt span').textContent='Sweet dreams, '+animal().name+'…';
        timer=setTimeout(()=>reward('sleep'),1250);
      }
    };area.append(el);
  });
  $('.sleep-star').focus({preventScroll:true});
  cleanup=()=>clearTimeout(timer);
}
function play(){
  show('','','','Play with '+animal().name);
  cleanup=window.PetPlay.start({root:$('.play-root'),kind:kind(),name:animal().name,stage:stage(),sprite:sprite(),icon,sound,
    reduced:quiet(),close:closeModal,complete:bonus=>{closeModal();reward('play',bonus)}});
}

// The same dialogue hosts the pets, scrapbook, wardrobe and short games.
function show(title,html='',i='',gameLabel=''){
  if(!modal.open)returnFocus=document.activeElement;
  toast('');
  page.innerHTML=gameLabel?'<div class="play-root"></div>':'<h2 id="heading">'+(i?icon(i):'')+title+'</h2>'+html;
  bindControls(page);
  if(gameLabel){modal.setAttribute('aria-label',gameLabel);modal.removeAttribute('aria-labelledby')}
  else{modal.setAttribute('aria-labelledby','heading');modal.removeAttribute('aria-label')}
  if(!modal.open)modal.showModal();
  page.scrollTop=0;
  dismiss.focus({preventScroll:true});
}
function clearDialogue(){
  const stop=cleanup, focus=returnFocus;
  cleanup=null;returnFocus=null;
  try { stop?.() }
  finally {
    page.innerHTML='';
    if(focus?.isConnected)focus.focus({preventScroll:true});
  }
}
function closeModal(){
  if(!modal.open)return;
  modal.close();
  clearDialogue();
}
function button(text,dest,cls=''){return '<button class="cta '+cls+'" data-open="'+dest+'">'+text+'</button>'}
function pets(){
  show('My pets','<p>Each friend grows at their own pace. Pick one to spend time together.</p><div class="pet-grid">'+
    Object.entries(C.pets).map(([k,b])=>{
      const p=state.friends[k];
      return '<button class="pet-choice '+(k===kind()?'selected':'')+'" aria-pressed="'+(k===kind())+'" data-pet="'+k+'">'+face(k)+
        '<span><b>'+safe(p.name)+'</b><small>'+b.breed+' · Day '+p.day+'</small></span><span class="badge">'+b.ages[C.stage(p)]+'</span>'+icon(k===kind()?'check':'right')+'</button>';
    }).join('')+'</div>','pets');
}
function naming(){
  show('Pet name','<form class="nameform">'+face(kind())+'<label for="newname">What would you like to call your '+bio().breed+'?</label>'+
    '<input id="newname" value="'+name()+'" maxlength="14" required autocomplete="off" spellcheck="false"><button class="cta" type="submit">Save name</button></form>');
  const input=$('#newname');
  input.focus();input.select();
  input.oninput=()=>input.setCustomValidity('');
  $('.nameform').onsubmit=e=>{
    e.preventDefault();
    const next=input.value.trim();
    if(!next){input.setCustomValidity('Please enter a name.');input.reportValidity();return}
    animal().name=next;save();refresh();closeModal();sound('chime');toast('Hello, '+name()+'!');
  };
}
function day(){
  const p=animal(),n=p.done.length;
  show('Day '+p.day,'<p>'+(!C.ready(p)?'Give '+name()+' a meal and try two other activities before bedtime.':n===3?'Ready for bed! Try the last activity for 10 extra coins.':'A lovely full day! Time for a good night’s sleep.')+'</p>'+
    '<div class="objectives">'+C.actions.map(a=>'<button data-care="'+a+'">'+icon(actions[a][0])+label(a)+(a==='play'?' · '+bio().game:'')+icon(p.done.includes(a)?'check':'right')+'</button>').join('')+
    '</div><p>'+(stage()<2?'Next growth spurt on day '+(stage()===0?'3':'5')+'.':name()+' is fully grown.')+'</p><button class="cta" data-care="sleep">'+icon('sleep')+(C.ready(p)?'Bedtime':'Take a nap')+'</button>','sun');
}
function help(){
  const lines=[
    ['heart','Tap your pet for a cuddle. Follow the speech bubble for extra coins.'],
    ['sun','Feed your pet and try two other activities, then choose Sleep to start a new day. A fourth activity earns a bonus.'],
    ['star','Your pet grows on days 3 and 5. No need to wait for a real day to pass.'],
    ['pets','Switch between five friends in My pets. Each has a different game.'],
    ['shop','Spend play coins on hats for everyone. Use the camera to keep photos in your journal.']
  ];
  show('How to play',lines.map(([i,t])=>'<div class="tip">'+icon(i)+'<span>'+t+'</span></div>').join('')+
    '<p>Time stands still while you’re away.</p>'+button('Today’s list','day')+button('Got it','close','secondary'),'paw');
}
function options(){
  show('Settings','<div class="options">'+[['sound','Sounds'],['music','Music'],['still','Reduce motion']].map(([k,t])=>
    '<button class="toggle" data-toggle="'+k+'" role="switch" aria-checked="'+(k==='still'?quiet():state[k])+'" '+(k==='still'&&motion.matches?'disabled':'')+'>'+t+'<span class="switch"></span></button>').join('')+'</div>'+
    (motion.matches?'<p>Reduced motion is on in your device settings.</p>':'')+
    button('How to play','help')+'<p>'+(saved?'Progress is saved in this browser on this device.':'Saving is unavailable. Progress will last until you close or reload the game.')+'</p><div class="muted">Petal Cottage · Jolly Chubby Studio</div>','gear');
}
function celebrate(earned){
  const s=stage(),all=Object.values(state.friends).every(f=>C.stage(f)===2);
  show(s===2?'All grown up!':'A growth spurt!','<img class="grown" alt="" src="'+sprite()+'"><p><b>'+name()+' · '+bio().ages[s]+'</b><br>'+bio().notes[s]+'</p>'+
    (all?'<p>'+icon('star')+' All five friends are fully grown! You can keep caring for them, playing games and taking photos.</p>':'')+
    '<div>'+price('+'+earned+' coins')+'</div>'+button('Take a photo','photo')+button('Lovely!','close','secondary'),'star');
}
function journal(tab='growth'){
  const p=animal(),s=stage(),b=bio();
  const tabs=[['growth','Growing up'],['stamps','Badges'],['album','Photos']];
  const bar='<div class="tabs">'+tabs.map(([id,t])=>'<button data-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+t+'</button>').join('')+'</div>';
  let html='';
  if(tab==='growth'){
    html='<h3>'+name()+' · Day '+p.day+'</h3><p>'+b.description+'</p><div class="growth">'+
      b.ages.map((a,i)=>'<figure class="'+(i===s?'current':i>s?'locked':'')+'"><div class="picture"><img src="'+sprite(kind(),i)+'" alt="">'+(i>s?'<i>Day '+(1+2*i)+'</i>':'')+'</div><figcaption>'+a+'</figcaption></figure>').join('')+'</div>'+
      b.notes.slice(0,s+1).map((note,i)=>'<div class="entry">'+icon(['paw','heart','star'][i])+'<span><b>Day '+(1+2*i)+'</b>'+note+'</span></div>').join('')+
      '<p>'+(s===2?'Fully grown and still up for a game.':'Feed '+name()+', try two other activities and put your pet to bed to move on a day.')+'</p>'+button('Today’s list','day');
  }else if(tab==='stamps'){
    const friends=Object.values(state.friends);
    const badges=[
      ['heart','Best mates','Give '+name()+' five cuddles',p.strokes,5],
      ['ball','Playtime pro','Score 10 bonus coins in '+b.game,p.best,10],
      ['pets','The whole gang','Play a game with each pet',friends.filter(f=>f.games).length,5],
      ['camera','Family album','Keep a photo of each friend',new Set(state.photos.map(f=>f.kind)).size,5],
      ['shop','Hat collector','Collect all eight hats',state.owned.length,8],
      ['star','Growing together','Raise every pet to adulthood',friends.filter(f=>C.stage(f)===2).length,5]
    ];
    html=badges.map(([i,t,d,value,goal])=>'<div class="entry">'+icon(i)+'<span style="flex:1"><b>'+t+'</b>'+d+'</span>'+(value>=goal?icon('check'):'<b>'+value+'/'+goal+'</b>')+'</div>').join('');
  } else {
    html=state.photos.length?'<p>Choose a photo to see it up close.</p><div class="album">'+state.photos.map((f,i)=>
      '<button class="snap" data-snap="'+i+'">'+photoArt(f)+'<span>'+safe(f.name)+' · Day '+f.day+'</span></button>').join('')+'</div>':'<p>No photos yet. Take one to remember today.</p>';
    html+=button('Take a photo','photo');
  }
  show('Journal',bar+html,'book');
}
function photoArt(f){
  return '<span class="photo '+C.pets[f.kind].room+'">'+art(f.kind,f.stage,f.hat)+'</span>';
}
function photo(index){
  const fresh=index===undefined;
  const f=fresh?{kind:kind(),name:animal().name,stage:stage(),day:animal().day,hat:animal().hat}:state.photos[index];
  if(fresh)sound('camera');
  show(fresh?'A little keepsake':'Photo album','<figure class="print">'+photoArt(f)+'<figcaption>'+safe(f.name)+' · '+C.pets[f.kind].ages[f.stage]+' · Day '+f.day+'</figcaption></figure>'+
    (fresh?button('Keep in journal','keep')+button('Cancel','close','secondary'):button('Back to photos','album')+button('Remove','remove','secondary')),'camera');
  if(fresh)$('[data-open="keep"]').onclick=e=>{
    e.stopPropagation();state.photos.unshift(f);save();closeModal();sound('success');toast(saved?'Photo saved in your journal':'Photo kept for this visit');
  };
  else $('[data-open="remove"]').onclick=e=>{
    e.stopPropagation();
    show('Remove photo?','<p>This keepsake will be removed from your journal.</p>'+button('Keep it','album')+button('Remove','confirm','secondary'));
    $('[data-open="confirm"]').onclick=ev=>{ev.stopPropagation();state.photos.splice(index,1);save();journal('album')};
  };
}
function shop(id=animal().hat){
  const own=!id||state.owned.includes(id), wearing=id===animal().hat;
  const [title,cost]=id?C.hats[id]:['No hat',0],poor=!own&&cost>state.coins;
  const cta=wearing?'Wearing':own?'Wear':poor?'Need '+(cost-state.coins)+' more':'Buy · '+price(cost);
  show('Hat shop','<div class="shop-header">'+art(kind(),stage(),id)+'<div><b>'+title+'</b><p>'+price(state.coins)+' to spend</p>'+
    '<button class="cta" data-wear="'+id+'" '+(poor||wearing?'disabled':'')+'>'+cta+'</button></div></div>'+
    '<div class="hats">'+Object.entries(C.hats).map(([k,[t,n]])=>'<button class="hat-tile '+(id===k?'selected':'')+'" data-hat="'+k+'" aria-pressed="'+(id===k)+'">'+hat(k)+t+'<small>'+(state.owned.includes(k)?'Owned':price(n))+'</small></button>').join('')+
    '<button class="hat-tile '+(!id?'selected':'')+'" data-hat="">'+icon('close')+'No hat</button></div><p>Try one on. Every hat you buy fits all five friends.</p>','shop');
}
const views={pets,shop,day,settings:options,help,book:()=>journal(),name:naming,photo:()=>photo(),album:()=>journal('album'),close:closeModal,nap:()=>{closeModal();sleep()}};
// Bind at the button itself. A click on its label or icon has the same
// currentTarget and does not need to reach a document-level listener.
function bindControls(container){
  for(const btn of container.querySelectorAll('button')){
    if(btn.type!=='submit'||!btn.form)btn.onclick=activate;
  }
}
function activate(event){
  const btn=event.currentTarget;
  if(btn.disabled||busy)return;
  const d=btn.dataset;
  if(d.care){closeModal();care(d.care)}
  else if(d.open){views[d.open]?.();sound('tap')}
  else if(d.pet){
    state.current=d.pet;save();refresh();closeModal();jump();sound('hello');toast('Hello, '+name()+'!');
  }else if(d.toggle){
    state[d.toggle]=!state[d.toggle];settings();save();sound('tap');btn.setAttribute('aria-checked',state[d.toggle]);
  }else if(d.tab){sound('tap');journal(d.tab);$('[data-tab="'+d.tab+'"]').focus({preventScroll:true})}
  else if(d.snap!==undefined)photo(Number(d.snap));
  else if(d.hat!==undefined){
    sound('tap');shop(d.hat);$('[data-hat="'+d.hat+'"]').focus({preventScroll:true});
  }else if(d.wear!==undefined){
    const isNew=d.wear&&!state.owned.includes(d.wear);
    if(C.wear(state,d.wear)){save();refresh();closeModal();sound(isNew?'coin':'chime');scatter('star');toast(isNew?'Added to your collection!':'Looking good!')}
  }
}
// Keep the same dismissal target during navigation and while content scrolls.
// The native dialog form remains a fallback if a click handler is unavailable.
dismiss.innerHTML=icon('close');
dismiss.onclick=e=>{
  e.stopPropagation();
  closeModal();
  e.preventDefault();
  sound('tap');
};
modal.addEventListener('close',()=>{
  // A queued close event may arrive after another dialogue has already opened.
  if(!modal.open && page.firstElementChild)clearDialogue();
});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
document.addEventListener('keydown',e=>{
  if(modal.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(busy){if(e.key==='Escape')$('.cancel').click();return}
  const a=Object.keys(actions)[Number(e.key)-1];
  if(a){e.preventDefault();care(a)}
  if(e.key==='?')help();
});
// Taps and long strokes both count once. Swiping through the bubbles is handled in clean().
let strokeStart;
pet.addEventListener('pointerdown',e=>{
  if(!busy&&e.isPrimary){strokeStart=[e.clientX,e.clientY];pet.setPointerCapture(e.pointerId)}
});
pet.addEventListener('pointermove',e=>{
  if(!busy&&strokeStart&&e.buttons&&Math.hypot(e.clientX-strokeStart[0],e.clientY-strokeStart[1])>42){
    scatter('heart',1);strokeStart=[e.clientX,e.clientY];
  }
});
pet.addEventListener('lostpointercapture',()=>strokeStart=null);
pet.addEventListener('click',()=>{if(!busy)care('cuddle')});
for(let i=0;i<26;i++){
  const mote=document.createElement('i'),d=1+Math.random()*4;
  mote.style.cssText='width:'+d+'px;height:'+d+'px;top:'+Math.random()*85+'%;left:'+(10+Math.random()*80)+'%;animation-delay:-'+Math.random()*8+'s';
  $('.motes').append(mote);
}
settings();refresh();save();
if(!saved)toast('Progress will only last for this visit.',5000);
})();
