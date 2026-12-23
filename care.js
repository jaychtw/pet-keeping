// The cottage clock moves only when the player acts. No real-time decay.
(function (scope) {
  'use strict';
  const pets = {
    dog: {name:'Biscuit', breed:'Golden Retriever', ages:['Puppy','Young dog','Adult dog'],
      description:'Collector of lost socks. Firm believer that every ball belongs to a game of fetch.',
      game:'Go fetch!', meals:['Puppy biscuits','Junior dog food','Dog food'], care:'Wash', gameWish:'Fancy a game of fetch?',
      room:'room', size:[1,1.1,1.18], head:[[48,9,-19,51],[54,7,-10,46],[59,6,-8,41]],
      notes:['Came home with a blue neckerchief and two very muddy paws.','Finally caught a ball before it bounced!','Still tries to sit on my lap. All four paws stick out.']},
    cat: {name:'Misty', breed:'Silver tabby', ages:['Kitten','Young cat','Adult cat'],
      description:'Loves a sunny windowsill and the sound of a crinkly paper bag.',
      game:'Mouse hunt', meals:['Kitten food','Junior cat food','Cat food'], care:'Groom', gameWish:'Shall we hunt for mice?',
      room:'room', size:[.9,1,1.09], head:[[43,18,-20,41],[53,14,-11,40],[56,12,-7,39]],
      notes:['Spent the first afternoon stalking a speck of dust.','Made it all the way up to the windowsill in one jump.','Has claimed the armchair. I’m allowed to sit on the edge.']},
    bird: {name:'Pip', breed:'Budgie', ages:['Chick','Fledgling','Adult budgie'],
      description:'A tiny blue singer who whistles back to the kettle.',
      game:'Sing it back', meals:['Budgie pellets','Budgie pellets','Budgie pellets'], care:'Bathe', gameWish:'Can you copy my tune?',
      room:'room', size:[.72,.84,.98], head:[[46,10,-14,45],[38,9,-13,40],[29,8,11,29]],
      notes:['Arrived in a puff of sky-blue feathers.','Learnt the first three notes of my favourite tune.','Can sing the whole tune now, with an extra chirp at the end.']},
    hen: {name:'Marigold', breed:'Buff Orpington', ages:['Chick','Pullet','Adult hen'],
      description:'Spots a shiny button from across the garden. Always first to the picnic.',
      game:'Picnic pairs', meals:['Chick crumbs','Grower pellets','Hen pellets'], care:'Groom', gameWish:'Let’s find some pairs!',
      room:'garden', size:[.71,.91,1.03], head:[[46,11,-13,46],[40,8,-11,38],[33,9,8,34]],
      notes:['Fell asleep in my hands, as light as a dandelion.','Grew a little red comb and discovered dust baths.','Led a proud parade along the garden fence this morning.']},
    pony: {name:'Toffee', breed:'Shetland pony', ages:['Foal','Yearling','Adult pony'],
      description:'Knows every path through the orchard, even the muddy ones.',
      game:'Orchard trail', meals:['Soft hay','Meadow hay','Meadow hay'], care:'Groom', gameWish:'Off to the orchard?',
      room:'garden', size:[.96,1.06,1.17], head:[[34,9,9,36],[28,9,8,34],[20,9,5,27]],
      notes:['Took a wobbly trot past the apple tree.','Can find the way home from every corner of the orchard.','Greeted me at the gate with a magnificent toss of that golden mane.']}
  };
  const hats = {
    bow:['Berry bow',35], daisy:['Daisy chain',45], party:['Party pop',55], beret:['Cherry beret',65],
    straw:['Sun hat',80], wizard:['Stargazer',105], tiara:['Rose tiara',125], crown:['Golden crown',150]
  };
  const actions = ['feed','play','clean','cuddle'];
  const clamp = n => Math.min(100,Math.max(5,n));
  function fresh(kind) {
    return {name:pets[kind].name,day:1,done:[],needs:[73,52,84,90],hat:'',games:0,best:0,strokes:0};
  }
  function create() {
    return {version:1,current:'dog',coins:120,owned:[],photos:[],sound:true,music:false,still:false,
      friends:Object.fromEntries(Object.keys(pets).map(k=>[k,fresh(k)]))};
  }
  function valid(s) {
    const named=p=>p && typeof p.name==='string' && p.name.trim() && p.name.length<=28 && Number.isSafeInteger(p.day) && p.day>0;
    const counter=n=>Number.isSafeInteger(n) && n>=0;
    return s && s.version===1 && Object.hasOwn(pets,s.current) && Number.isSafeInteger(s.coins) && s.coins>=0 &&
      [s.sound,s.music,s.still].every(v=>typeof v==='boolean') &&
      Array.isArray(s.owned) && s.owned.every(x=>Object.hasOwn(hats,x)) && Array.isArray(s.photos) &&
      s.photos.every(f=>named(f) && Object.hasOwn(pets,f.kind) && stage(f)===f.stage && (!f.hat||s.owned.includes(f.hat))) &&
      Object.keys(pets).every(k=>{
        const p=s.friends?.[k];
        return named(p) && [p.games,p.best,p.strokes].every(counter) && p.best<=10 &&
          (!p.hat||s.owned.includes(p.hat)) && Array.isArray(p.done) && p.done.every(a=>actions.includes(a)) &&
          new Set(p.done).size===p.done.length &&
          Array.isArray(p.needs) && p.needs.length===4 && p.needs.every(n=>Number.isFinite(n)&&n>=0&&n<=100);
      });
  }
  const stage=p=>p.day>=5?2:p.day>=3?1:0;
  const ready=p=>p.done.includes('feed') && p.done.length>=3;
  function wish(p) {
    if(ready(p))return 'sleep';
    if(p.done.length>=2&&!p.done.includes('feed'))return 'feed';
    const choices=actions.filter(x=>!p.done.includes(x));
    return choices.sort((a,b)=>p.needs[actions.indexOf(a)]-p.needs[actions.indexOf(b)])[0];
  }
  function care(s,action,bonus=0) {
    const p=s.friends[s.current];
    const first=!p.done.includes(action), wanted=wish(p)===action;
    let earned=0,grew=false,night=false;
    if(action==='sleep') {
      if(ready(p)){
        night=true;
        const before=stage(p);
        p.day++;
        p.needs=[clamp(p.needs[0]-37),clamp(p.needs[1]-34),clamp(p.needs[2]-29),100];
        earned=p.done.length===4?20:10;
        p.done=[];
        grew=before!==stage(p);
        if(grew)earned+=25;
      } else p.needs[3]=100;
    } else if(actions.includes(action)) {
      if(first) {
        p.done.push(action);
        earned=5+(wanted?5:0);
        p.needs[3]=clamp(p.needs[3]-(action==='play'?27:13));
      }
      if(action==='feed')p.needs[0]=100;
      if(action==='clean')p.needs[2]=100;
      if(action==='play'){
        p.needs[1]=100;
        if(first){p.needs[2]=clamp(p.needs[2]-12);p.needs[0]=clamp(p.needs[0]-10);}
        p.games++;
        p.best=Math.max(p.best,bonus);
        earned+=bonus;
      }
      if(action==='cuddle'){
        p.strokes++;
        p.needs[1]=clamp(p.needs[1]+18);
        p.needs[3]=clamp(p.needs[3]+10);
      }
    }
    s.coins+=earned;
    return {earned,grew,night,first};
  }
  function wear(s,id) {
    if(id && !Object.hasOwn(hats,id))return false;
    if(id && !s.owned.includes(id)){
      if(s.coins<hats[id][1])return false;
      s.coins-=hats[id][1];
      s.owned.push(id);
    }
    s.friends[s.current].hat=id;
    return true;
  }
  scope.Cottage={pets,hats,actions,create,valid,stage,ready,wish,care,wear};
})(globalThis);
