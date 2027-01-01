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

field('both','bal','Balance you owe ($)','Saldo que debes ($)',5000);field('both','pay','Monthly payment ($)','Pago mensual ($)',250);
field('keep','apr','Interest rate (APR), %','Tasa de interés (APR), %',24);
field('move','pct','Transfer fee, %','Comisión por transferencia, %',3);field('move','min','Minimum transfer fee ($)','Comisión mínima ($)',10);
field('move','intro','Introductory rate, %','Tasa de introducción, %',0);field('move','months','Introductory period, months','Periodo de introducción, meses',15);
field('move','after','Rate after that, %','Tasa después, %',24);field('move','ann','Yearly card fee ($)','Anualidad ($)',0);
function run(b,pay,apr,intro,months,annual){let int=0,fees=0,paid=0,m=0;while(b>0.005&&m<600){if(annual&&m%12==0){b+=annual;fees+=annual}const i=b*(m<months?intro:apr)/1200;int+=i;b+=i;const x=Math.min(pay,b);b-=x;paid+=x;m++}return{int,fees,paid,m,done:b<=0.005}}
function out(r,bal,fee){const v=x=>r.done?money(x):'—';return line(T('Balance','Saldo'),money(bal))+line(T('Transfer fee','Comisión por transferencia'),money(fee))+line(T('Yearly card fees','Anualidades'),v(r.fees))+line(T('Interest','Intereses'),v(r.int))+line(T('Total you pay','Total que pagas'),v(r.paid),'res')+line(T('Time to pay off','Tiempo para pagar'),r.done?r.m+' '+(r.m==1?T('month','mes'):T('months','meses')):T('Never','Nunca'))}
function calc(){
const p={};for(const k of ['bal','pay','apr','pct','min','intro','months','after','ann'])p[k]=parseFloat(el(k).value);
if(!Object.values(p).every(x=>x>=0&&isFinite(x))||!p.bal||!p.pay){el('ko').innerHTML=el('mo').innerHTML='';el('story').textContent=T('Fill every field. The balance and monthly payment must be above 0.','Completa cada campo. El saldo y el pago mensual deben ser mayores que 0.');return}
const fee=p.pct||p.min?Math.max(p.bal*p.pct/100,p.min):0;
const k=run(p.bal,p.pay,p.apr,p.apr,0,0),t=run(p.bal+fee,p.pay,p.after,p.intro,p.months,p.ann);
el('ko').innerHTML=out(k,p.bal,0);el('mo').innerHTML=out(t,p.bal,fee);
const d=Math.round(k.paid)-Math.round(t.paid);
el('story').textContent=!k.done&&!t.done?T('With this monthly payment, neither choice pays off the balance.','Con este pago mensual, ninguna opción termina de pagar el saldo.'):!k.done?T('Only the transfer pays off the balance with this monthly payment.','Con este pago mensual, solo la transferencia termina de pagar el saldo.'):!t.done?T('Only keeping your card pays off the balance with this monthly payment.','Con este pago mensual, solo tu tarjeta actual termina de pagar el saldo.'):d>0?T('Transferring saves you ','Transferir te ahorra ')+money(d)+'.':d<0?T(`Transferring costs you ${money(d)} more than keeping your card.`,`Transferir te cuesta ${money(d)} más que quedarte con tu tarjeta.`):T('Both choices cost about the same.','Las dos opciones cuestan casi lo mismo.')}
document.addEventListener('input',calc);document.addEventListener('languagechange',calc);calc();
