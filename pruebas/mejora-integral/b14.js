// Desglose de Inicio: tocar Tienes para gastar, Debes, Te deben y los totales muestra qué los forma.
const {start,create,assert}=require('../helpers');const seed=require('./seed');
(async()=>{const env=await start();try{const p=await env.page({viewport:{width:360,height:780},colorScheme:'dark',deviceScaleFactor:1});
 await p.clock.setFixedTime(new Date('2026-12-02T13:10:00Z'));await p.reload();await create(p);await seed(p);
 await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));
 await p.click('.hrow[data-k="cash"]');await p.waitForSelector('#bd');
 let m=await p.textContent('#bd');assert.match(m,/Tienes para gastar/);assert.match(m,/Cuentas \(efectivo y bancos\)/);assert.match(m,/BCP 1046/);
 await p.evaluate(()=>closeModal());
 await p.click('.hrow[data-k="debes"]');await p.waitForSelector('#bd');m=await p.textContent('#bd');assert.match(m,/Tarjetas y préstamos/);
 await p.evaluate(()=>closeModal());
 await p.click('.hrow[data-k="tedeben"]');await p.waitForSelector('#bd');m=await p.textContent('#bd');assert.match(m,/Personas y empresas/);
 await p.evaluate(()=>closeModal());
 await p.evaluate(()=>breakdownForm('tienes'));await p.waitForSelector('#bd');m=await p.textContent('#bd');assert.match(m,/Cuentas \(efectivo y bancos\)/);
 await p.evaluate(()=>closeModal());
 console.log('OK desglose; errores:',env.errors);assert.equal(env.errors.length,0);}finally{await env.close();}})();
