const pi=Math.PI,cos=Math.cos,sin=Math.sin;
function curve(a,t){
const n=a.length,u=(t%100)*n/100,k=Math.floor(u),r=u-k,v=i=>a[(k+i+n)%n],p=v(0),q=v(1),m=(q-v(-1))/2,l=(v(2)-p)/2;
return p+r*(m+r*(3*(q-p)-2*m-l+r*(2*(p-q)+m+l)));
}
// Coordinates in the original side-view diagram: metres to pixels.
const point=(x,h)=>[141+188*x,354-188*h];
function leg(t,H){
let x=t<=60?.24-.008*t:curve([.24,.2,.16,.12,.08,.04,0,-.04,-.08,-.12,-.16,-.2,-.24,-.25,-.19,-.076,.062,.172,.24,.258],t);
let a=curve([14,4,0,0,0,0,0,0,0,-3,-10,-21,-34,-34,-24,-12,-4,1,7,12],t)*pi/180;
let rise= t<=60?0:.094*sin(pi*(t-60)/40)**1.4;
let h=.021+.054*cos(a)+Math.max(.060*sin(a),-.15*sin(a))+rise;
let dy=H-h,D=Math.hypot(x,dy),z=Math.sqrt(Math.max(0,.43**2-D**2/4));
let hip=point(0,H),k=point(x/2+dy*z/D,H-dy/2+x*z/D),ankle=point(x,h);
const sole=r=>point(x+r*cos(a)+.054*sin(a),h+r*sin(a)-.054*cos(a));
let heel=sole(-.06),toe=sole(.15);
return {D,hip,k,ankle,heel,toe,angle:2*Math.acos(Math.min(1,D/.86))*180/pi,shoe:'M'+ankle+'L'+heel+'L'+toe};
}

// Moment in N·m, positive for knee extension. Teaching profile at 5% intervals.
// This is an input, not an inverse-dynamics estimate.
const moments = [-4,18,35,32,22,11,2,-7,-12,-8,1,8,6,-2,-7,-4,2,5,-2,-10];
function sample(p, assistance) {
  for (const v of [p, assistance]) {
    if (!Number.isFinite(v) || v < 0 || v > 100) throw new RangeError('Expected 0 to 100');
  }
  const t = p % 100;
  const H = curve([.909,.904,.909,.92,.927,.93,.929,.925,.919,.913],t*2);
  const total = curve(moments,t);
  const robot = total * assistance/100;
  return {p,t,right:leg(t,H),left:leg((t+50)%100,H),total,robot,human:total-robot,
    stage: p===100?8:t===0?0:t<10?1:t<30?2:t<50?3:t<60?4:t<73?5:t<87?6:7,
    support: t<10 || (t>=50 && t<60)?0:t<50?1:2};
}
if (typeof module !== 'undefined') module.exports = {sample};
