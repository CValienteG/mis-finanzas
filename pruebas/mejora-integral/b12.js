// Registro rápido: + → monto → toca en qué fue (se guarda). Escribir como hablas y sugerencias. Datos ficticios.
const {start,create,assert}=require('../helpers');const seed=require('./seed');const path=require('node:path'),fs=require('node:fs');
const OUT=path.join(__dirname,'..','resultados-registro-rapido');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const env=await start();try{
 for(const [w,h,cs] of [[360,780,'dark'],[360,780,'light'],[1280,860,'dark']]){const p=await env.page({viewport:{width:w,height:h},colorScheme:cs,deviceScaleFactor:1});
  await p.clock.setFixedTime(new Date('2026-12-02T18:10:00Z'));await p.reload();await create(p);await seed(p);
  await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
  await p.click('.fab');await p.waitForSelector('#qKeys');await p.screenshot({path:path.join(OUT,`${w}-${cs}-1.png`)});
  if(w===360){// Todo cabe sin desplazar: monto, sugerencias y teclado.
   const fit=await p.evaluate(()=>{const k=document.querySelector('#qKeys').getBoundingClientRect(),s=document.querySelector('#qSugs').getBoundingClientRect();return k.bottom<=innerHeight+1&&s.top>0;});assert.ok(fit,'el registro rápido debe caber en 360×780');}
  // 1) Tres toques: monto con el teclado de la app y una sugerencia.
  for(const k of ['1','5'])await p.click(`#qKeys [data-key="${k}"]`);
  const n0=await p.evaluate(()=>S.tx.length);await p.click('.quick-sug[data-i="0"]');await p.waitForSelector('.toast');
  const t1=await p.evaluate(()=>S.tx.find(t=>t.amount===15&&t.date.startsWith('2026-12-02')));assert.ok(t1&&t1.cat,'debió guardar el gasto');assert.equal(await p.evaluate(()=>S.tx.length),n0+1);
  assert.equal(await p.evaluate(()=>!!document.querySelector('#bd')),false,'el registro rápido se cierra al guardar');
  assert.match(await p.textContent('.toast'),/Guardado · S\/\s15\.00/);
  // Deshacer
  await p.click('.toast button');await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>S.tx.length),n0);
  // 2) Escribir como hablas, con el teclado de la PC: letras empiezan el texto; Enter guarda la primera sugerencia.
  await p.click('.fab');await p.waitForSelector('#qKeys');
  if(w>800){await p.keyboard.type('farmacia 23,50 tc ibk ayer');}else await p.fill('#qSay','farmacia 23,50 tc ibk ayer');
  await p.waitForTimeout(100);await p.screenshot({path:path.join(OUT,`${w}-${cs}-2.png`)});
  assert.equal(await p.textContent('#qAccName'),'TC IBK 1174');assert.equal(await p.textContent('#qDateName'),'Ayer');
  assert.match(await p.textContent('.quick-sug[data-i="0"] b'),/Medicinas/);
  await p.keyboard.press('Enter');await p.waitForSelector('.toast');
  const t2=await p.evaluate(()=>S.tx.find(t=>t.amount===23.5));assert.equal(t2.acc,'t1');assert.equal(t2.date.slice(0,10),'2026-12-01');assert.equal(t2.note,'Farmacia');assert.match(t2.sub,/MEDICINAS/);
  // 3) Aprende: una nota usada antes con una categoría y cuenta propone las mismas.
  await p.evaluate(async()=>{const g=(id,d)=>({id,kind:'gasto',type:'gasto',acc:'b1',amount:18,currency:'PEN',pen:18,cat:'HIJA',sub:'RECREACIÓN › SALIDAS',date:d,note:'Parque de las aguas',u:1});S.tx.push(g('pa1','2026-11-08T16:00'),g('pa2','2026-11-22T16:00'));sortTx();save();});
  await p.click('.fab');await p.fill('#qSay','parque 20');await p.waitForTimeout(100);
  assert.equal(await p.textContent('.quick-sug[data-i="0"] b'),'Salidas');assert.match(await p.textContent('.quick-sug[data-i="0"]'),/Hija/);assert.equal(await p.textContent('#qAccName'),'BCP 1046');
  // 4) Recibí: «sueldo» cambia a ingreso.
  await p.fill('#qSay','sueldo 4200');await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>document.querySelector('[data-q-kind="ingreso"]').classList.contains('on')),true);
  assert.equal(await p.textContent('.quick-sug[data-i="0"] b'),'Sueldo');
  // 5) Otra categoría: el árbol dentro del registro rápido; al elegir vuelve con la cuenta que ya estaba y pide revisar.
  await p.fill('#qSay','');await p.click('[data-q-kind="gasto"]');
  await p.click('#qAccBtn');await p.waitForSelector('#qAccs:not(.hidden) .quick-acc');
  const accRowH=await p.evaluate(()=>document.querySelector('#qAccs').getBoundingClientRect().height);assert.ok(accRowH<60,'la fila de cuentas debe ser corta: '+accRowH);
  await p.click('#qAccs [data-acc="b2"]');assert.equal(await p.textContent('#qAccName'),'BCP 7081');assert.equal(await p.isVisible('#qAccs'),false);
  await p.click('#qKeys [data-key="9"]');await p.click('#qOther');await p.waitForSelector('#qTree .quick-node');assert.equal(await p.isVisible('#qKeys'),false);
  await p.click('#qTree .quick-node:has-text("Hija")');await p.click('#qTree .quick-node:has-text("Recreación")');await p.screenshot({path:path.join(OUT,`${w}-${cs}-3.png`)});
  await p.click('#qTree .quick-node:has-text("Juguetes")');await p.waitForSelector('#qCheck:not(.hidden)');
  assert.match(await p.textContent('#qCheckMain'),/Gasto de S\/\s9\.00 en Hija › Recreación › Juguetes/);assert.match(await p.textContent('#qCheckSub'),/Sale de BCP 7081/);
  await p.screenshot({path:path.join(OUT,`${w}-${cs}-4.png`)});
  await p.click('#qSave');await p.waitForSelector('.toast');const t5=await p.evaluate(()=>S.tx.find(t=>t.amount===9));assert.equal(t5.acc,'b2');assert.equal(t5.sub,'RECREACIÓN › JUGUETES');
  // En el formulario completo, si la cuenta ya vino elegida, después de la categoría no se vuelve a pedir.
  await p.evaluate(()=>{txForm(undefined,{type:'gasto',amount:5,acc:'b1'});$('#modalRoot .modal').engine.open('categoria');});
  await p.click('#catChips [data-c="PERSONAL"]');await p.waitForTimeout(150);
  const panel=await p.evaluate(()=>document.querySelector('.entry-panel:not(.hidden) .panel-head b')?.textContent||'');assert.notEqual(panel,'Cuenta');
  await p.evaluate(()=>{for(let i=0;i<5&&$('#bd');i++)closeModal();});
  // 6) Al escribir, tocar elige y se revisa antes de guardar: «us$ 20 claude tc ibk».
  await p.click('.fab');await p.fill('#qSay','us$ 20 claude tc ibk');await p.waitForTimeout(100);assert.equal(await p.textContent('#qCur'),'US$');
  assert.match(await p.textContent('#qCheckMain'),/Gasto de US\$\s20\.00 en /);assert.match(await p.textContent('#qCheckSub'),/TC IBK 1174.*nota «Claude»/);
  const n6=await p.evaluate(()=>S.tx.length);await p.click('.quick-sug[data-i="1"]');assert.equal(await p.evaluate(()=>S.tx.length),n6,'con texto, tocar una sugerencia solo la elige');
  const chosen=await p.textContent('.quick-sug[data-i="1"] b');assert.match(await p.textContent('#qCheckMain'),new RegExp(chosen.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  await p.click('#qSave');await p.waitForSelector('.toast');const t3=await p.evaluate(()=>S.tx.find(t=>t.note==='Claude'));assert.equal(t3.currency,'USD');assert.equal(t3.acc,'t1');
  // 7) Sin monto no se guarda.
  await p.click('.fab');await p.click('.quick-sug[data-i="0"]');assert.match(await p.textContent('#qErr'),/monto/);
  await p.evaluate(()=>closeModal());await p.context().close();}
 console.log('OK registro rápido; errores:',env.errors);assert.equal(env.errors.length,0);}finally{await env.close();}})();
