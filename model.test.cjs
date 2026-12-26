const {test} = require('node:test');
const assert = require('node:assert/strict');
const {sample} = require('./model.js');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b);
test('reference cycle and right/left phase offset',()=>{
  const start=sample(0,50),end=sample(100,50);
  assert.deepEqual(start.right,end.right);
  near(start.total,end.total);
  near(sample(10,20).human,28);
  near(sample(10,80).human,7);
  near(sample(75,80).human,-.8);
  assert.equal(sample(75,80).right.angle.toFixed(1),'60.0');
  assert.deepEqual([0,5,10,30,50,60,73,87,100].map(t=>sample(t,50).stage),[0,1,2,3,4,5,6,7,8]);
});
test('fixed segment lengths, signed moments and fixed kinematics',()=>{
  for(let i=0;i<=1000;i++){
    const t=i/10, pose=sample(t,0).right;
    near(sample((t+50)%100,50).left.angle,pose.angle);
    assert.ok(pose.D<=.86 && pose.D>0);
    for(const [a,b] of [[pose.hip,pose.k],[pose.k,pose.ankle]])
      near(Math.hypot(a[0]-b[0],a[1]-b[1]),.43*188);
    for(const assistance of [0,1,20,50,80,99,100]){
      const s=sample(t,assistance);
      near(s.robot+s.human,s.total);
      near(s.robot,s.total*assistance/100);
      near(s.right.angle,pose.angle);
      assert.ok(Math.abs(s.total)<40);
    }
  }
});
test('inputs outside the supported range fail',()=>{
  for(const bad of [NaN,Infinity,-1,101,null,'50']){
    assert.throws(()=>sample(bad,50),RangeError);
    assert.throws(()=>sample(50,bad),RangeError);
  }
});
