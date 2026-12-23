import test from 'node:test';
import {strict as assert} from 'node:assert';
import {existsSync} from 'node:fs';
import '../care.js';
const C=globalThis.Cottage;
const roundTrip=s=>JSON.parse(JSON.stringify(s));
function permutations(values){
  if(!values.length)return [[]];
  return values.flatMap(x=>permutations(values.filter(y=>y!==x)).map(rest=>[x,...rest]));
}

for(const kind of Object.keys(C.pets))test(kind+' grows through all three stages, in any care order',()=>{
  for(const order of permutations(C.actions)){
    let s=C.create();s.current=kind;
    const others=Object.entries(s.friends).filter(([k])=>k!==kind);
    for(let day=1;day<=6;day++){
      const p=s.friends[kind],stage=C.stage(p);
      assert.equal(p.day,day);
      assert.equal(stage,Math.min(2,Math.floor((day-1)/2)));
      assert.ok(C.valid(s));
      for(const pose of ['','Nap'])assert.ok(existsSync(new URL('../assets/'+kind+pose+stage+'.webp',import.meta.url)));
      for(const a of order){
        if(!C.ready(p)){
          const coins=s.coins;
          const nap=C.care(s,'sleep');
          assert.ok(!nap.night && !nap.grew);
          assert.equal(p.day,day);
          assert.equal(coins,s.coins);
        }
        C.care(s,a,3);
        C.care(s,a);
        assert.equal(p.done.length,new Set(p.done).size);
        assert.equal(C.ready(p),p.done.includes('feed')&&p.done.length>=3);
        assert.ok(p.needs.every(x=>x>=5&&x<=100));
      }
      const result=C.care(s,'sleep');
      assert.equal(result.grew,day===2||day===4);
      assert.ok(result.night);
      assert.equal(p.done.length,0);
      assert.equal(p.day,day+1);
      assert.equal(result.earned,result.grew?45:20);
      s=roundTrip(s);
    }
    assert.deepEqual(Object.entries(s.friends).filter(([k])=>k!==kind),others);
  }
});

test('the pet’s own suggestions always lead to bedtime',()=>{
  const s=C.create();
  for(let i=0;i<12;i++){
    const p=s.friends.dog;
    const action=C.wish(p);
    assert.equal(action==='sleep',i%4===3);
    C.care(s,action);
  }
  assert.equal(s.friends.dog.day,4);
});
test('a meal is necessary for growth, partial care survives naps',()=>{
  const s=C.create(),p=s.friends.dog;
  for(const a of ['clean','play','cuddle']) C.care(s,a);
  assert.equal(C.wish(p),'feed');
  assert.equal(C.care(s,'sleep').night,false);
  assert.equal(p.day,1);
  C.care(s,'feed');
  assert.equal(C.care(s,'sleep').night,true);
});
test('no overdraft, a hat is bought once, outfits are per pet',()=>{
  const s=C.create();
  assert.equal(C.wear(s,'crown'),false);
  assert.equal(s.coins,120);
  assert.ok(C.wear(s,'bow'));
  s.current='bird';
  assert.equal(s.friends.bird.hat,'');
  assert.ok(C.wear(s,'bow'));
  assert.equal(s.coins,85);
  assert.ok(C.wear(s,''));
  assert.equal(s.friends.dog.hat,'bow');
  assert.deepEqual(s.owned,['bow']);
  assert.ok(C.valid(roundTrip(s)));
});
test('invalid saves are rejected',()=>{
  assert.equal(C.valid({...C.create(),current:'missing'}),false);
  assert.equal(C.valid({...C.create(),friends:{}}),false);
  assert.equal(C.valid({...C.create(),photos:[{kind:'invalid'}]}),false);
});
