import {mkdir,writeFile,cp,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
await mkdir('.deps',{recursive:true});
await mkdir('dist/vendor',{recursive:true});
for(const [name,version] of [['pdfjs-dist','5.4.624'],['fflate','0.8.3']]){
 const registry=await fetch(`https://registry.npmjs.org/${name}/${version}`);if(!registry.ok)throw Error(`Registry ${registry.status}`);const meta=await registry.json();
 const res=await fetch(meta.dist.tarball);if(!res.ok)throw Error(`Download ${res.status}`);
 const archive=`.deps/${name}.tgz`;await writeFile(archive,Buffer.from(await res.arrayBuffer()));await mkdir(`.deps/${name}`,{recursive:true});execFileSync('tar',['-xf',archive,'-C',`.deps/${name}`]);
}
await cp('.deps/pdfjs-dist/package/build/pdf.mjs','dist/vendor/pdf.mjs');
await cp('.deps/pdfjs-dist/package/build/pdf.worker.mjs','dist/vendor/pdf.worker.mjs');
for(const folder of ['cmaps','standard_fonts','wasm'])await cp(`.deps/pdfjs-dist/package/${folder}`,`dist/vendor/${folder}`,{recursive:true});
await cp('.deps/fflate/package/esm/browser.js','dist/vendor/fflate.js');
await cp('.deps/pdfjs-dist/package/LICENSE','dist/vendor/PDFJS-LICENSE');await cp('.deps/fflate/package/LICENSE','dist/vendor/FFLATE-LICENSE');
console.log('Bundled PDF.js 5.4.624 and fflate 0.8.3 locally.');
