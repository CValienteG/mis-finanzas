// «Poner montos en cero»: borra movimientos, deja saldos en 0 y conserva la estructura. Datos ficticios.
const {start,create,assert}=require('../helpers');const crypto=require('node:crypto');
const store={file:null,sha:null,puts:0};const sha=t=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(t)+'\0'+t).digest('hex');
const mock=async r=>{const req=r.request(),send=(st,b)=>r.fulfill({status:st,contentType:'application/json',body:JSON.stringify(b)});if(!new URL(req.url()).pathname.endsWith('/contents/vault.json'))return send(200,{private:true});
 if(req.method()==='GET')return r.fulfill({status:store.file?200:404,contentType:'application/json',body:store.file||'{}'});
 if(req.method()==='PUT'){const d=req.postDataJSON();if(store.file&&d.sha!==store.sha)return send(409,{});store.file=Buffer.from(d.content,'base64').toString('utf8');store.sha=sha(store.file);store.puts++;return send(200,{content:{sha:store.sha}});}return send(400,{});};const seed=require('./seed');
(async()=>{const env=await start();try{const p=await env.page({viewport:{width:360,height:780},colorScheme:'dark',deviceScaleFactor:1});
 await p.clock.setFixedTime(new Date('2026-12-02T15:00:00Z'));await p.reload();await create(p);await seed(p);await p.context().route('https://api.github.com/**',mock);await p.evaluate(async()=>{S.sync={owner:'ficticio',repo:'ficticio',token:'token-ficticio'};await persist();clearTimeout(SYNC.timer);await syncNow();clearTimeout(SYNC.timer);});
 await p.evaluate(async()=>{S.tx.find(t=>t.id==='g5').fijo='f1';S.tx.find(t=>t.id==='g5').per='2026-11';
  S.tx.push({id:'c1',kind:'comprobante',type:'transfer',acc:null,amount:586,currency:'PEN',pen:0,date:'2026-11-05T12:00',note:'Pensión',edu:2026,u:1});
  S.accounts.find(a=>a.id==='t1').debt.statementByCut={'2026-11-26':{pagado:true,facturado:900}};
  S.accounts.find(a=>a.id==='bo').education={cycles:{2026:{monthly:300,initial:3000}}};
  S.settings.budgets={PERSONAL:500};saveMeta({id:'m1',tipo:'deuda',acc:'pr',inicial:4409.19,creada:'2026-11-22'});await persist();render();});
 
 await p.evaluate(()=>{ui.tab='mas';render();});await p.evaluate(()=>zeroAmountsForm());
 const txt=await p.textContent('.modal, dialog, #modal');assert.match(txt,/10 movimientos/);assert.match(txt,/1 comprobantes/);
 assert.equal(await p.isDisabled('#zeroGo'),true);await p.fill('#zeroConfirm','cero');assert.equal(await p.isDisabled('#zeroGo'),false);
 const dl=p.waitForEvent('download',{timeout:15000});await p.click('#zeroGo');await dl.catch(async e=>{console.log('err:',await p.textContent('#zeroErr'),await p.evaluate(()=>SYNC.st+' '+SYNC.msg));throw e;});await p.waitForSelector('#zeroDone');
 const r=await p.evaluate(()=>{const b=balances();return {tx:S.tx.map(t=>t.id),bal:Object.values(b).every(v=>Math.abs(v)<.005),nw:netWorth(),acc:S.accounts.length,
  limit:S.accounts.find(a=>a.id==='t1').debt.limit,stmt:S.accounts.find(a=>a.id==='t1').debt.statementByCut,cuota:S.accounts.find(a=>a.id==='pr').debt.cuota,edu:S.accounts.find(a=>a.id==='bo').education.cycles[2026],
  people:S.people.length,fijos:S.fijos.length,netflix:S.fijos.find(f=>f.id==='f1').skips,env:S.recurring.find(r=>r.id==='mf-fijo-f1')?.value?.skips,budget:S.settings.budgets.PERSONAL,metas:metas().length,del:S.del.g1,
  todo:typeof todoItems==='function'?JSON.stringify(todoItems()):''};});
 console.log(JSON.stringify(r));assert.equal(await p.evaluate(()=>SYNC.st),'ok');assert.ok(store.puts>=2,'debió subir el cambio');
 assert.deepEqual(r.tx,['c1']);assert.ok(r.bal);assert.equal(r.acc,15);assert.equal(r.limit,2500);assert.equal(r.stmt,undefined);assert.equal(r.cuota,565.69);
 assert.deepEqual(r.edu,{monthly:300,initial:0});assert.equal(r.people,2);assert.equal(r.fijos,3);assert.deepEqual(r.netflix,['2026-11']);assert.deepEqual(r.env,['2026-11']);
 assert.equal(r.budget,500);assert.equal(r.metas,1);assert.equal(r.del,Number.MAX_SAFE_INTEGER);assert.ok(!/Netflix · atrasado/.test(r.todo),'Netflix de noviembre no debe volver como atrasado');
 // Un equipo viejo con los movimientos no los revive al mezclar.
 const merged=await p.evaluate(()=>{const old=structuredClone(S);old.tx.push({id:'g1',kind:'gasto',type:'gasto',acc:'ef',amount:15,currency:'PEN',pen:15,cat:'PERSONAL',date:'2026-11-20T13:00',u:Date.now()+999});return mergeStates(S,old).tx.map(t=>t.id);});
 assert.deepEqual(merged,['c1']);
 await p.click('#zeroDone');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/zero-cuentas.png'});
 console.log('montos en cero OK; errores:',env.errors);assert.equal(env.errors.length,0);}finally{await env.close();}})();
