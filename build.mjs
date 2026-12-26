import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const file = name => fileURLToPath(new URL(name,import.meta.url));
const read = name => readFileSync(file(name),'utf8');
const html=read('page.html').replace('<!--scene-->',()=>read('scene.svg'))
 .replace('/*model*/',()=>read('model.js')).replace('/*ui*/',()=>read('ui.js'));
if(process.argv.includes('--check')){
 if(read('index.html')!==html)throw new Error('Run node build.mjs to refresh index.html');
}else writeFileSync(file('index.html'),html);
