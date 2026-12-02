// Inicio en frases y mes de hoy (2-dic): después de «Poner montos en cero», con comprobantes de noviembre y gastos de diciembre.
const {start,create,assert}=require('../helpers');const seed=require('./seed');const path=require('node:path'),fs=require('node:fs');
const OUT=path.join(__dirname,'..','resultados-registro-rapido');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const env=await start();try{const p=await env.page({viewport:{width:360,height:780},colorScheme:'dark',deviceScaleFactor:1});
 await p.clock.setFixedTime(new Date('2026-12-02T13:10:00Z'));await p.reload();await create(p);await seed(p);
 await p.evaluate(async()=>{S=zeroAmountsPlan(S).next;S.tx.push({id:'c1',kind:'comprobante',type:'transfer',acc:null,amount:586,currency:'PEN',pen:0,date:'2026-11-05T12:00',note:'Pensión',edu:2026,u:1});
  sortTx();ui.month=null;await persist();enterApp();});
 // Sin movimientos de diciembre, igual abre en diciembre (antes saltaba al mes del último comprobante).
 assert.equal(await p.evaluate(()=>ui.month),'2026-12');
 await p.evaluate(async()=>{for(const [id,amt] of [['d1',200],['d2',2002]])S.tx.push({id,kind:'gasto',type:'gasto',acc:'b1',amount:amt,currency:'PEN',pen:amt,cat:'PERSONAL',sub:'ALIMENTACIÓN › COMIDAS FUERA',date:'2026-12-02T07:50',u:1});sortTx();await persist();navigate('resumen');});
 await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));await p.screenshot({path:path.join(OUT,'inicio-360.png'),fullPage:true});
 const v=await p.textContent('#view');
 assert.match(v,/Tu dinero hoy[\s\S]*Tienes para gastar[\s\S]*BCP 1046 quedó en -S\/\s2,202\.00[\s\S]*Falta poner cuánto tenías/);
 assert.match(v,/Diciembre 2026: cómo vas[\s\S]*Gastaste[\s\S]*En 2 gastos[\s\S]*Gastaste S\/\s2,202\.00 más de lo que recibiste/);
 assert.doesNotMatch(v,/≈/,'Inicio no mezcla dólares con su equivalente');
 // La alerta abre Cuadrar de esa cuenta.
 await p.click('.hrow[data-act="reconcile"][data-id="b1"]');await p.waitForSelector('#bd');assert.match(await p.textContent('#bd'),/BCP 1046/);await p.evaluate(()=>closeModal());
 // Mirar otro mes a mano no se pisa; volver al mes de hoy sí sigue al mes de hoy.
 await p.evaluate(()=>navigate('movs'));await p.click('[data-act="mprev"]');assert.equal(await p.evaluate(()=>ui.month+':'+ui.monthAuto),'2026-11:false');
 await p.click('[data-act="mnext"]');assert.equal(await p.evaluate(()=>ui.month+':'+ui.monthAuto),'2026-12:true');
 console.log('OK inicio y mes; errores:',env.errors);assert.equal(env.errors.length,0);}finally{await env.close();}})();
