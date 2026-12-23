// Export a portable, private, one-file copy with the same save format.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const read=(file,encoding='utf8')=>readFileSync(new URL(file,import.meta.url),encoding);
const uri=(file,mime='image/webp')=>'data:'+mime+';base64,'+read(file,'base64');
const pictures={};
for(const file of readdirSync(new URL('assets/',import.meta.url))){
  if(/^(dog|cat|hen|pony|bird)(Nap)?[0-2]\.webp$/.test(file))pictures[file.slice(0,-5)]=uri('assets/'+file);
}
if(Object.keys(pictures).length!==30)throw Error('Missing pet illustrations');
const css=['style.css','play.css'].map(file=>read(file)).join('\n').replace(/url\('([^']+)'\)/g,
  (_,file)=>'url("'+uri(file,file.endsWith('.ttf')?'font/ttf':'image/webp')+'")');
const scripts=['icons.js','hats.js','audio.js','play.js','care.js','game.js'].map(file=>read(file)).join('\n');
const html=read('index.html')
  .replace(/<link rel="preload".*\n/g,'')
  .replace(/<link rel="icon".*\n/g,'')
  .replace(/<link rel="stylesheet".*\n/g,'')
  .replace('</head>',()=>'<style>'+css+'</style>\n<!--\n'+read('assets/OFL.txt')+'\n-->\n</head>')
  .replace(/<script src="icons.js">[\s\S]*?<\/script>\n<\/body>/,()=>'<script>window.CottageArt='+JSON.stringify(pictures)+';\n'+scripts+'\n</script>\n</body>');
if(html.includes('src="game.js"')||!html.includes('window.CottageArt='))throw Error('Unexpected entry point');
const dest=resolve(process.argv[2]||'Petal-Cottage.html');
writeFileSync(dest,html);
console.log('Exported '+dest);
