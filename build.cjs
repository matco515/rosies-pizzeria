const fs=require('fs'),read=p=>fs.readFileSync('site/'+p,'utf8')
const pack=(f)=>'data:'+({webp:'image/webp',jpg:'image/jpeg',mp4:'video/mp4',woff2:'font/woff2'}[f.split('.')[1]])+';base64,'+fs.readFileSync('site/'+f).toString('base64')
require('child_process').execFileSync('node_modules/.bin/esbuild',['app.js','--bundle','--minify','--legal-comments=inline','--outfile=site/app.js'])
let data={}
for(let f of fs.readdirSync('site'))if(/^(dish|cup|letter|walk|fire|\d)/.test(f))data[f]=pack(f)
let css=read('style.css').replace('dm.woff2',pack('dm.woff2')).replace('fire.webp',pack('fire.webp'))
let js='window.assets='+JSON.stringify(data)+';'+read('app.js')+'\n/*'+['three','lenis'].map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')+fs.readFileSync('site/font-license.txt','utf8')+'*/'
let h=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace(/src="([^"]+\.(?:webp|jpg|mp4))"/g,(_,f)=>'src="'+pack(f)+'"').replace('<script src="app.js"></script>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
new Function(h.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('Rosies-Pizzeria-3D.html',h)
