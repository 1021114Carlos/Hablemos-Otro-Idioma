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

field('cc0','count','How many credit cards do you have?','¿Cuántas tarjetas de crédito tienes?','');el('count').max=20;
[['debt','car','Total car debt ($)','Deuda total del auto ($)'],['debt','stu','Total student loan debt ($)','Deuda total de estudios ($)'],
['two','gro','Groceries ($)','Comida del supermercado ($)'],['two','gas','Gas ($)','Gasolina ($)'],['two','dis','Discretionary spending ($)','Gastos no esenciales ($)'],['two','sav','Savings ($)','Ahorro ($)'],
['month','tel','Telephone ($)','Teléfono ($)'],['month','tv','TV and streaming ($)','TV y streaming ($)'],['month','auto','Auto insurance ($)','Seguro de auto ($)'],['month','ccp','Credit card payments ($)','Pagos de tarjetas ($)'],['month','cp','Car payment ($)','Pago del auto ($)'],['month','sp','Student loan payment ($)','Pago del préstamo estudiantil ($)'],
['util','wat','Water ($)','Agua ($)'],['util','ele','Electricity ($)','Electricidad ($)'],['util','tra','Trash ($)','Basura ($)'],
['house','home','Monthly payment ($)','Pago mensual ($)']].forEach(f=>field(...f,''));
field('house','hins','Home insurance, monthly ($)','Seguro de casa, mensual ($)','','Enter 0 if your mortgage payment already includes it.','Escribe 0 si tu pago de hipoteca ya lo incluye.');
field('house','yrs','Years living there','Años viviendo allí','');
const val=i=>Math.max(0,parseFloat(el(i).value)||0);
function cards(){
const box=el('cards'),n=Math.min(20,Math.floor(val('count')));
while(box.children.length>n)box.lastChild.remove();
while(box.children.length<n){const k=box.children.length+1;field('cards','card'+k,`Card ${k} ($)`,`Tarjeta ${k} ($)`,'');el('card'+k).className='cc'}}
function bars(title,rows){const top=Math.max(1,...rows.map(r=>r[1]));return`<p><b>${title}</b></p>`+rows.map(([n,v,c])=>`<div class="l"><span>${n}</span><span>${money(v)}</span></div><div class="bar" style="width:${v/top*100}%;background:${c}"></div>`).join('')}
function calc(){
const cc=[...document.querySelectorAll('.cc')].reduce((a,e)=>a+Math.max(0,parseFloat(e.value)||0),0),kind=el('kind').value,home=kind?val('home'):0,hins=kind=='mortgage'?val('hins'):0;
el('l_home').hidden=!kind;el('l_hins').hidden=kind!='mortgage';el('l_yrs').hidden=el('rent').hidden=kind!='rent';
const living=(val('gro')+val('gas')+val('dis'))*2,bills=val('tel')+val('tv'),util=val('wat')+val('ele')+val('tra'),ins=val('auto')+hins,pay=val('ccp')+val('cp')+val('sp'),saved=val('sav')*2,debt=cc+val('car')+val('stu');
el('tc').textContent=money(cc);el('tcs').textContent=money(val('car')+val('stu'));
el('tbw').textContent=money(val('gro')+val('gas')+val('dis')+val('sav'));el('tmp').textContent=money(bills+val('auto')+pay);el('tu').textContent=money(util);
el('tr').textContent=money(home*12*val('yrs'));
const B='#1f4e9c',O='#ff8c00';
el('out').innerHTML=bars(T('What you owe','Lo que debes'),[[T('Credit card debt','Deuda de tarjetas'),cc,B],[T('Car debt','Deuda del auto'),val('car'),B],[T('Student loan debt','Deuda de estudios'),val('stu'),B]])
+line(T('Total debt','Deuda total'),money(debt),'res')
+bars(T('Where your money goes each month','A dónde va tu dinero cada mes'),[[T('Rent or mortgage','Alquiler o hipoteca'),home,O],[T('Utilities','Servicios'),util,O],[T('Auto and home insurance','Seguro de auto y casa'),ins,O],[T('Groceries, gas, discretionary','Comida, gasolina, no esenciales'),living,O],[T('Phone, TV, streaming','Teléfono, TV, streaming'),bills,O],[T('Loan and card payments','Pagos de préstamos y tarjetas'),pay,O],[T('Saved','Ahorrado'),saved,'#00a36c']])
+line(T('Total monthly cost','Costo mensual total'),money(home+util+ins+living+bills+pay),'res')+line(T('Total saved each month','Total ahorrado cada mes'),money(saved),'res')}
document.addEventListener('input',e=>{if(e.target.id=='count')cards();calc()});el('kind').addEventListener('change',calc);
document.addEventListener('languagechange',calc);calc();
