const R='C:/Projects/NSCM/nscm-fe/'; const {createRequire}=require('module'); const q=createRequire(R+'package.json');
const esbuild=q('esbuild'), {JSDOM}=q('jsdom'), path=require('path'), fs=require('fs');
const page=__dirname+'/page';
const wj=n=>{const b=R+'node_modules/.pnpm/node_modules/'+n; return fs.existsSync(b)?b:R+'node_modules/'+n};
esbuild.build({entryPoints:[__dirname+'/entry2.ts'],bundle:true,write:false,format:'iife',platform:'browser',logLevel:'error',plugins:[{name:'a',setup(b){
 b.onResolve({filter:/^PAGE\//},a=>({path:path.join(page,a.path.slice(5))+'.ts'}));
 b.onResolve({filter:/^@foundation\/dayjs$/},()=>({path:q.resolve('dayjs')}));
 b.onResolve({filter:/^@foundation\/constants$/},()=>({path:R+'packages/foundation/src/constants/index.ts'}));
 b.onResolve({filter:/^react$/},a=>({path:a.path,namespace:'stub'}));
 b.onResolve({filter:/^@(foundation|shared)\//},a=>({path:a.path,namespace:'stub'}));
 b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'module.exports=new Proxy({},{get:(t,k)=>k==="__esModule"?false:(()=>({}))})',loader:'js'}));
 b.onResolve({filter:/^@mescius\//},a=>{const d=wj(a.path); const pk=JSON.parse(fs.readFileSync(d+'/package.json')); return {path:fs.realpathSync(path.join(d,pk.module||pk.main||'index.js'))}});
}}]}).then(o=>{const dom=new JSDOM('<body></body>',{runScripts:'outside-only',pretendToBeVisual:true}); dom.window.console.log=(...a)=>console.log(...a); dom.window.eval(o.outputFiles[0].text)}).catch(e=>{console.log(String(e.message||e).slice(0,1500));process.exit(1)});
