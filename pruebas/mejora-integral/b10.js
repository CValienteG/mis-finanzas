// Pagar un préstamo por encima de lo pendiente: el exceso son intereses acumulados, no saldo a favor. Datos ficticios.
const {start,create,assert}=require('../helpers');const seed=require('./seed');
(async()=>{const env=await start();try{const p=await env.page({viewport:{width:360,height:780},colorScheme:'dark',deviceScaleFactor:1});
 await p.clock.setFixedTime(new Date('2026-11-30T15:00:00Z'));await p.reload();await create(p);await seed(p);
 await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
 const open=async amt=>{await p.evaluate(()=>situationForm('pago_deuda'));await p.waitForSelector('#sDebt',{state:'attached'});
  await p.evaluate(()=>{const s=document.querySelector('#sDebt');const o=[...s.options].find(o=>/PRÉSTAMO IBK/.test(o.textContent));s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));});
  await p.evaluate(v=>{const a=document.querySelector('#sAmt');a.value=v;a.dispatchEvent(new Event('input',{bubbles:true}));},amt);await p.waitForTimeout(100);};
 // 1) Exceso chico: intereses acumulados, sin pedir confirmación.
 await open('4437.29');
 await p.waitForTimeout(100);assert.match(await p.evaluate(()=>document.querySelector('[data-field="interes"] b').textContent),/28\.10 · calculado/);
 const msg=await p.textContent('#sConfirm');assert.match(msg,/28\.10 son intereses acumulados/);assert.ok(!/saldo a favor\. Conf/.test(msg),msg);
 assert.equal(await p.evaluate(()=>document.querySelector('#sOverpay').classList.contains('hidden')),true);
 await p.evaluate(()=>document.querySelector('#sSave').click());await p.waitForTimeout(200);
 const r=await p.evaluate(()=>{const t=S.tx.filter(x=>x.kind==='pago_deuda').at(-1);return {amount:t.amount,legs:t.legs,bal:balances().pr};});
 assert.equal(r.amount,4409.19);assert.equal(r.legs.length,1);assert.equal(r.legs[0].amount,28.1);assert.equal(Math.round(r.bal*100),0,'la deuda debía quedar en 0: '+r.bal);
 console.log('exceso chico:',JSON.stringify(r));
 // 2) Exceso grande (posible error de digitación): pide confirmar.
 await p.evaluate(()=>{const t=S.tx.filter(x=>x.kind==='pago_deuda').at(-1);S.tx=S.tx.filter(x=>x.id!==t.id);save();render();});
 await open('9000');assert.equal(await p.evaluate(()=>document.querySelector('#sOverpay').classList.contains('hidden')),false);
 await p.evaluate(()=>document.querySelector('#sSave').click());await p.waitForTimeout(100);
 assert.match(await p.textContent('#sErr'),/confirmación/);
 console.log('exceso grande pide confirmar; errores:',env.errors);}finally{await env.close();}})();
