'use strict';
// The math only: no screen code here.
function end(c,p,extra=0){
const M=Math.round(p.T*12),N=M+extra,rec=[];
const taxed=p.acct==1,t=p.tax/100,half=p.sp/200,m=Math.pow(1+p.r/100,1/12)-1,drag=(p.er+p.adv+p.to*p.tc/100)/1200;
let v=p.S,b=p.S,put=0;
for(let i=0;i<N;i++){
const k=i<M&&i%12==11?c:0;
const a=k?Math.max(0,k*(1-p.load/100-half)-p.com):0;rec.push(a);
v*=(1+m)*(1-drag);
put+=k;v+=a;b+=k;
if(taxed){const g=Math.min(1,p.to/1200)*Math.max(0,v-b);v-=g*t;b+=g*(1-t)}
}
let n=Math.max(0,v-v*(half+p.red/100)-(v>0?p.com:0));
const gross=n,early=N/12<p.pf?p.pen/100:0,inc=p.inc/100;let due=0;
if(taxed){const f=(1+m)*(1-drag),gain=Math.max(0,n-b);let s=0;for(let j=1;j<=Math.min(12,N);j++)s+=rec[N-j]*(Math.pow(f,j-1)-1);s=Math.min(gain,Math.max(0,s));due=s*inc+(gain-s)*t}
else if(p.acct==2)due=n*Math.min(1,inc+early);
else if(early)due=Math.max(0,n-b)*Math.min(1,inc+early);
const pen=early&&p.acct!=1?(p.acct==2?n:Math.max(0,n-b))*(Math.min(1,inc+early)-Math.min(1,inc)):0;
n-=due;
return{n,put,pen}}
function solve(p){
const goal=p.X*Math.pow(1+p.inf/100,p.T);
if(end(0,p).n>=goal)return 0;
let lo=0,hi=100;while(end(hi,p).n<goal){hi*=2;if(hi>1e12)return NaN}
for(let i=0;i<50;i++){const mid=(lo+hi)/2;end(mid,p).n<goal?lo=mid:hi=mid}
return hi}
