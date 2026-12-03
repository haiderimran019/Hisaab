import {readFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';
const manifest=JSON.parse(readFileSync('dist/.vite/manifest.json','utf8')),files=new Set();
function visit(key){const item=manifest[key];if(!item)return;files.add(item.file);for(const css of item.css||[])files.add(css);for(const asset of item.assets||[])files.add(asset);for(const child of item.imports||[])visit(child);}
visit('index.html');const results=[...files].map(file=>({file,bytes:gzipSync(readFileSync('dist/'+file)).length})),total=results.reduce((n,row)=>n+row.bytes,0);console.log(`Initial shell: ${(total/1024).toFixed(1)} KiB gzip, including self-hosted initial fonts (${files.size} assets).`);if(total>200*1024)throw Error('Initial shell exceeds the 200 KiB budget');
