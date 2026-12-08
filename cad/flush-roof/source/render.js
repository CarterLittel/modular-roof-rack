const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();
 const jobs=JSON.parse(process.argv[2]); const dsf=+process.argv[3]||1;
 for(const [name,q,w,h] of jobs){
  const p=await b.newPage({viewport:{width:w||1400,height:h||900},deviceScaleFactor:dsf});
  p.on('console',m=>console.log(name,m.text().slice(0,1500))); p.on('pageerror',e=>console.log('ERR',name,e.message));
  await p.goto('http://localhost:8765/index.html?'+q); await p.waitForFunction('window.DONE===true',null,{timeout:600000});
  await p.screenshot({path:'out/'+name+'.png'}); await p.close();
 }
 await b.close();})();
