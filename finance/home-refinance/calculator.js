'use strict';
const el=i=>document.getElementById(i);
const es=()=>window.siteLang!=='en', T=(en,sp)=>es()?sp:en;
const money=n=>'$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:0});
function field(box,id,en,sp,value,noteEn,noteEs){
    const l=document.createElement('label'),s=document.createElement('span'),i=document.createElement('input');
    s.textContent=T(en,sp);s.dataset.en=en;s.dataset.es=sp;i.id=id;i.type='number';i.step='any';i.min=0;i.value=value;l.id='l_'+id;l.append(s,i);
    if(noteEn){const m=document.createElement('small');m.textContent=T(noteEn,noteEs);m.dataset.en=noteEn;m.dataset.es=noteEs;l.append(m)}
    el(box).append(l)}
const line=(a,b,c='')=>`<div class="l ${c}"><span>${a}</span><span>${b}</span></div>`;

field('keep','bal','What you still owe ($)','Lo que todavía debes ($)',300000);field('keep','rate','Interest rate, %','Tasa de interés, %',7);field('keep','left','Years left','Años restantes',27);
field('new','nr','New interest rate, %','Nueva tasa de interés, %',6);field('new','ny','New loan length, years','Duración del préstamo nuevo, años',25);field('new','fee','Closing costs ($)','Costos de cierre ($)',6000);field('new','pen','Early payoff penalty ($)','Multa por pago anticipado ($)',0);
const pay=(b,r,n)=>r?b*(r/1200)/(1-Math.pow(1+r/1200,-n)):b/n;
const box=(t,h)=>`<section><h2>${t}</h2>${h}</section>`;
function calc(){
const p={};for(const k of ['bal','rate','left','nr','ny','fee','pen'])p[k]=parseFloat(el(k).value);
if(!Object.values(p).every(x=>x>=0&&isFinite(x))||!p.bal||p.left<1/12||p.ny<1/12||p.left>50||p.ny>50){el('out').innerHTML=box(T('Check your numbers','Revisa tus números'),T('Fill every field. The balance must be above 0 and loan lengths no more than 50 years.','Completa cada campo. El saldo debe ser mayor que 0 y los préstamos de 50 años como máximo.'));return}
const n1=Math.round(p.left*12),n2=Math.round(p.ny*12),a=pay(p.bal,p.rate,n1),b=pay(p.bal,p.nr,n2);
const m1=Math.round(a),m2=Math.round(b),d=m1-m2,cost=Math.round(p.fee+p.pen),t1=Math.round(a*n1),t2=Math.round(b*n2)+cost,s=t1-t2;
const months=d>0?Math.ceil(cost/d):0,y=Math.floor(months/12),mo=months%12;
const span=[y?y+' '+(y==1?T('year','año'):T('years','años')):'',mo?mo+' '+(mo==1?T('month','mes'):T('months','meses')):''].filter(Boolean).join(' ');
el('out').innerHTML=
box(T('1. Each month','1. Cada mes'),line(T('You pay now','Ahora pagas'),money(m1))+line(T('You would pay after refinancing','Pagarías al refinanciar'),money(m2))+line(d>=0?T('You save each month','Ahorras cada mes'):T('You pay this much more each month','Pagas esto de más cada mes'),money(d),'res'))
+box(T('2. Getting your closing costs back','2. Recuperar los costos de cierre'),!cost?`<p>${T('There are no closing costs to get back.','No hay costos de cierre que recuperar.')}</p>`:d>0?line(T('You pay once to get the new loan','Pagas una vez por el préstamo nuevo'),money(cost))+line(T('You get back each month','Recuperas cada mes'),money(d))+line(T('All of it is back after','Lo recuperas todo en'),span,'res')+`<p>${T(`If you sell or refinance before then, the monthly savings will not have covered the ${money(cost)}.`,`Si vendes o refinancias antes, el ahorro mensual no habrá cubierto los ${money(cost)}.`)}</p>`:`<p>${T('Your monthly payment does not go down, so it does not pay these costs back.','Tu pago mensual no baja, así que no recupera estos costos.')}</p>`)
+box(T('3. Over the whole loan','3. Durante todo el préstamo'),line(T(`Total if you keep your loan (${p.left} years)`,`Total si mantienes tu préstamo (${p.left} años)`),money(t1))+line(T(`Total if you refinance (${p.ny} years, with closing costs)`,`Total si refinancias (${p.ny} años, con costos de cierre)`),money(t2))+line(s>=0?T('Refinancing saves you','Refinanciar te ahorra'):T('Refinancing costs you more','Refinanciar te cuesta de más'),money(s),'res'))}
document.addEventListener('input',calc);document.addEventListener('languagechange',calc);calc();
