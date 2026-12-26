const el=id=>document.getElementById(id);
const set=(id,d)=>el(id).setAttribute('d',d),txt=(id,v)=>el(id).textContent=v;
function pose({right:r,left:l,t}){
const {hip,k,ankle}=r;
let f=el('far').children;f[0].setAttribute('d','M'+hip+'L'+l.k+'L'+l.ankle);f[1].setAttribute('d',l.shoe);
el('upper').setAttribute('transform','translate('+hip+')');
let swing=24*cos(2*pi*t/100);
set('arm','M0 -88L'+(-7-swing)+' -47L'+(17-1.55*swing)+' -16');
set('sling','M90 10L123 '+(hip[1]-21)+'M113 10L158 '+(hip[1]-21));
set('brace','M35 178H82L'+hip);
set('thigh','M'+hip+'L'+k);set('shin','M'+k+'L'+ankle);set('shoe',r.shoe);
function cuff(a,b,u,width){let x=a[0]+u*(b[0]-a[0]),y=a[1]+u*(b[1]-a[1]),dx=width*(b[1]-a[1])/81,dy=width*(a[0]-b[0])/81;return 'M'+[x-dx,y-dy]+'L'+[x+dx,y+dy]}
set('cuffs',cuff(hip,k,.57,15)+cuff(k,ankle,.52,12));
set('rail','M'+hip+'L'+k+'L'+ankle);
el('hip').setAttribute('cx',hip[0]);el('hip').setAttribute('cy',hip[1]);
el('motor').setAttribute('transform','translate('+k+')');
set('leader','M'+[k[0]+14,k[1]]+'L254 207H309');
txt('kval',r.angle.toFixed(1)+'°');
let cx=r.heel[1]>r.toe[1]?r.heel[0]:r.toe[0];
set('contact',t>=60?'':t>8&&t<43?'M'+r.heel[0]+' 354H'+r.toe[0]:'M'+(cx-5)+' 354h10');
el('yk-belt').setAttribute('patternTransform','translate('+(-t*1.504)+' 0)');
}
const phase=el('phase'),assist=el('assist'),speed=el('speed'),plot=el('plot');
const initial=JSON.parse(el('initial').textContent);
let en=initial.en, anim=0, position=initial.p;
phase.value=position;assist.value=initial.a;speed.value=initial.speed;
const names=[
 ['初始接触','负重反应','支撑中期','支撑末期','预摆动期','摆动初期','摆动中期','摆动末期','再次着地'],
 ['Initial contact','Loading response','Mid stance','Terminal stance','Pre-swing','Initial swing','Mid swing','Terminal swing','Next contact']
];
const labels=[...document.querySelectorAll('[data-en]')];
labels.forEach(l=>l.dataset.zh=l.textContent);
const ticks=[0,5,15,40,55,65,75,90,100];
const events=ticks.map(t=>{
  const b=document.createElement('button');
  b.onclick=()=>seek(t);
  el('events').appendChild(b);
  return b;
});
function chart(s) {
  const w=plot.clientWidth,h=plot.clientHeight,r=window.devicePixelRatio||1;
  if(plot.width!==Math.round(w*r)||plot.height!==Math.round(h*r)){
    plot.width=Math.round(w*r);plot.height=Math.round(h*r);
  }
  const c=plot.getContext('2d'),x=p=>35+p*(w-55)/100,y=m=>10+(40-m)*(h-38)/55;
  c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);
  c.fillStyle='#edf4f6';c.fillRect(x(60),10,x(100)-x(60),h-38);
  c.font='12px system-ui';c.fillStyle='#526979';c.textAlign='right';
  for(const m of [-10,0,10,20,30,40]){
    c.strokeStyle=m?'#d7e2e6':'#849eaa';c.lineWidth=1;
    c.beginPath();c.moveTo(35,y(m));c.lineTo(x(100),y(m));c.stroke();
    c.fillText(m,28,y(m)+4);
  }
  c.textAlign='center';
  for(let p=0;p<=100;p+=20)c.fillText(p+'%',x(p),h-6);
  c.strokeStyle='#849eaa';c.beginPath();c.moveTo(x(s.p),10);c.lineTo(x(s.p),h-28);c.stroke();
  const a=+assist.value/100;
  [1,a,1-a].forEach((ratio,j)=>{
    c.strokeStyle=c.fillStyle=['#132f43','#c55a1b','#007968'][j];
    c.lineWidth=j===0?2:3;c.setLineDash(j===2?[6,5]:[]);
    c.beginPath();
    for(let i=0;i<=300;i++)c.lineTo(x(i/3),y(curve(moments,i/3)*ratio));
    c.stroke();c.setLineDash([]);c.beginPath();c.arc(x(s.p),y(s.total*ratio),5-j,0,2*pi);c.fill();
  });
}
function render(){
  const s=sample(+phase.value,+assist.value);
  pose(s);chart(s);
  txt('stage',names[+en][s.stage]);
  txt('support',(en?['Double support','Right support','Left support']:['双足支撑','右足单支撑','左足单支撑'])[s.support]);
  txt('pct',s.p.toFixed(1)+'%');txt('helpval',assist.value+'%');
  for(const key of ['total','robot','human'])txt(key,(Math.abs(s[key])<.05?0:s[key]).toFixed(1));
  events.forEach((b,i)=>b.setAttribute('aria-pressed',i===s.stage));
  txt('play',anim?(en?'Pause':'暂停'):(en?'Play loop':'循环播放'));
}
function translate(){
 document.documentElement.lang=en?'en':'zh-CN';
 labels.forEach(l=>l.textContent=en?l.dataset.en:l.dataset.zh);
 events.forEach((b,i)=>b.textContent=names[+en][i]);
 txt('lang',en?'简体中文':'English');render();
}
function stop(){cancelAnimationFrame(anim);anim=0;}
function seek(t){stop();position=t;phase.value=t;render()}
function run(once){
 stop();if(position>=100)position=0;
 let last=performance.now(),remaining=100;
 function advance(now){
   const amount=Math.min(remaining,Math.max(0,now-last)*+speed.value/75);
   last=now;position+=amount;if(once)remaining-=amount;
   if(position>=100 && !(remaining===0 && position<100.0001))position%=100;
   if(!remaining)stop();else anim=requestAnimationFrame(advance);
   phase.value=position;render();
 }
 anim=requestAnimationFrame(advance);
}
phase.oninput=()=>seek(+phase.value);assist.oninput=render;
el('lang').onclick=()=>{en=!en;translate()};
el('play').onclick=()=>anim?seek(+phase.value):run(false);
el('once').onclick=()=>run(true);
el('reset').onclick=()=>{assist.value=50;speed.value=1;seek(12)};
function scrub(e){seek(Math.max(0,Math.min(100,(e.clientX-plot.getBoundingClientRect().left-35)*100/(plot.clientWidth-55))))}
plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);scrub(e)};
plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))scrub(e)};
function download(name,data,mime){
 const url=URL.createObjectURL(new Blob([data],{type:mime}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
el('csv').onclick=()=>{
 const rows=['phase_pct,phase_label,assistance_pct,right_knee_deg,left_knee_deg,total_Nm,robot_Nm,human_net_Nm,source'];
 for(let i=0;i<=1000;i++){
  const s=sample(i/10,+assist.value);
  rows.push([s.p,names[1][s.stage],assist.value,...[s.right.angle,s.left.angle,s.total,s.robot,s.human].map(v=>v.toFixed(6)),'synthetic'].join(','));
 }
 download('gait-'+assist.value+'.csv',rows.join('\r\n'),'text/csv;charset=utf-8');
};
el('save').onclick=()=>{
 const copy=document.documentElement.cloneNode(true);
 copy.querySelector('#initial').textContent=JSON.stringify({p:+phase.value,a:+assist.value,speed:+speed.value,en});
 copy.querySelector('#events').replaceChildren();
 copy.querySelectorAll('[data-zh]').forEach(l=>l.textContent=l.dataset.zh);
 download('Gait-Lab.html','<!doctype html>'+copy.outerHTML,'text/html;charset=utf-8');
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)seek(+phase.value)});
new ResizeObserver(render).observe(plot);
translate();
