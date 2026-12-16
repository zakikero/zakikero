import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
const here=import.meta.url;
const path=(p)=>new URL(p,here);
const cfg=JSON.parse(await fs.readFile(path('./config.json')));
const optional=(p)=>fs.readFile(path(p)).catch(e=>{if(e.code==='ENOENT')return null;throw e});
const raw=await optional('./data/github.json');
const live=raw?JSON.parse(raw):null;
const require=createRequire(here);
const font=await fs.readFile(require.resolve('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'));
const avatar=await optional('./data/avatar.img');
const pixels=avatar?await sharp(avatar).rotate().resize(40,40,{fit:'cover',position:'attention'}).flatten({background:'#fff'}).greyscale().raw().toBuffer():null;
const modes={
 light:{bg:'#F1F7FE',border:'#C9DCED',text:'#10223B',muted:'#48627D',q:['#DCEAF8','#B8D5F4','#86B7EA','#5597D7','#246FC0','#185AA3','#154781']},
 dark:{bg:'#0B1220',border:'#20324B',text:'#EAF3FF',muted:'#AABED6',q:['#14253D','#1A3A63','#22558E','#2D6EBB','#458FE5','#6CB4FF','#A4D4FF']}
};
const glyphs={Z:['11111','00001','00010','00100','01000','10000','11111'],A:['01110','10001','10001','11111','10001','10001','10001'],K:['10001','10010','10100','11000','10100','10010','10001'],R:['11110','10001','10001','11110','10100','10010','10001'],I:['11111','00100','00100','00100','00100','00100','11111']};
const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rect=(x,y,w,h,fill,rx=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const hash=(s)=>createHash('sha256').update(s).digest('hex').slice(0,7);
const entries=[];
const txt=(x,y,s,size,fill,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" '+extra+'>'+esc(s)+'</text>';
const anim=(s,i,cls='pop')=>'<g class="'+cls+'" style="animation-delay:'+((i%90)*0.018).toFixed(3)+'s">'+s+'</g>';
const lineIcon={linkedin:'M3 8h4v13H3zm2-5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm5 5h4v2c1-2 3-2 4-2 3 0 4 2 4 5v8h-4v-7c0-2-1-3-2-3s-2 1-2 3v7h-4z',resume:'M5 2h10l4 4v16H5V2zm2 2v16h10V7h-4V4H7zm2 6h6v2H9zm0 4h6v2H9z',default:'M3 3h18v18H3zm3 3v12h12V6z'};
const logo=(key,x,y,size,fill)=>'<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><path fill-rule="evenodd" fill="'+fill+'" d="'+(icons[key]?.path??lineIcon[key]??lineIcon.default)+'"/></svg>';
const heading=(t,k,s)=>txt(36,39,k,17,t.muted)+txt(36,78,s,30,t.text);
const add=(id,w,h,alt,draw,url)=>entries.push({id,w,h,alt,draw,url});
const sample={stats:{commits:128,prs:19,issues:8,stars:24,repos:12},languages:{Python:37,TypeScript:28,Java:18,'C++':10,Other:7}};
const data=live??sample;
const sampleTag=(t,w)=>live?'':txt(w-36,78,'Sample data',17,t.muted,'text-anchor="end"');
const label=n=>new Intl.NumberFormat('en').format(n);
add('hero',1280,420,'Zakaria Kerouani. '+cfg.role+'. '+cfg.location,t=>{
 let o='';
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  const raw=pixels?pixels[y*40+x]:((x>10&&x<29&&y>7&&y<30)?67+Math.abs(x-20)*9:255);
  const q=Math.max(0,Math.min(6,Math.round((255-raw)*6/225)));
  o+=q?anim(rect(40+x*8,51+y*8,6.7,6.7,t.q[q],1.1),x+y):rect(40+x*8,51+y*8,6.7,6.7,t.q[0],1.1);
 }
 o+=txt(410,74,'//  GITHUB PROFILE   @'+cfg.user,22,t.muted);
 for(const [i,c] of [...cfg.name.toUpperCase()].entries()){
  const rows=glyphs[c]??glyphs.A;
  for(let y=0;y<7;y++)for(let x=0;x<5;x++){
    const on=rows[y][x]==='1', X=410+i*111+x*18,Y=116+y*18;
    o+=rect(X,Y,15,15,t.q[(i*17+x*5+y*7)%9===0?1:0],2.6);
    if(on)o+=anim(rect(X,Y,15,15,t.q[4+(y>3?0:2)],2.6),i*10+x+y);
  }
 }
 return o+txt(410,295,cfg.role,24,t.text)+txt(410,340,cfg.location,22,t.muted);
});
add('about',1280,Math.max(330,130+51*cfg.about.length),'About Zakaria: '+cfg.about.map(r=>r[1]).join('; '),t=>{
 let o=heading(t,'01  /  ABOUT','git log --graph')+'<path d="M54 113v'+(9+51*(cfg.about.length-1))+'" stroke="'+t.q[3]+'" stroke-width="3"/>';
 cfg.about.forEach(([when,msg],i)=>{const y=130+i*51;o+=rect(47,y-15,15,15,t.q[5],3)+txt(78,y,hash(msg),19,t.q[6])+txt(190,y,msg,22,t.text)+txt(1240,y,i===0?'(HEAD → main)  '+when:when,18,t.muted,'text-anchor="end"');});return o;
});
const featuredStack=cfg.stack.slice(0,16);
add('stack',1280,featuredStack.length>8?280:201,'Tools: '+featuredStack.map(r=>r[0]).join(', '),t=>{
 let o=heading(t,'02  /  STACK','Tools I build with');
 featuredStack.forEach(([name,key],i)=>{const x=108+(i%8)*152,y=103+Math.floor(i/8)*80;o+=logo(key,x-16,y,32,t.q[6])+txt(x,y+57,name,17,t.text,'text-anchor="middle"');});return o;
});
add('stats',630,364,'GitHub activity: commits, pull requests, issues, stars and public repositories',t=>{
 let o=heading(t,'03  /  MEASURE','GitHub activity')+sampleTag(t,630);
 const items=[['commits','Commits'],['prs','Pull requests'],['issues','Issues'],['stars','Stars'],['repos','Public repos']];
 items.forEach(([k,name],i)=>{
   const x=i%2?334:36,y=132+Math.floor(i/2)*76;
   o+=txt(x,y+13,label(data.stats[k]),35,t.text)+txt(x,y+41,name,17,t.muted);
 });
 return o;
});
const sorted=Object.entries(data.languages).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
const langs=sorted.slice(0,5);
if(sorted.length>5)langs.push(['Other',sorted.slice(5).reduce((a,e)=>a+e[1],0)]);
const bytes=langs.reduce((a,e)=>a+e[1],0);
const bounds=langs.map(([name,n])=>({name,p:bytes?n/bytes*100:0}));
let acc=0; const cuts=bounds.map(({p})=>Math.round(acc+=p));
add('languages',630,364,'Public repository languages by bytes',t=>{
 let o=heading(t,'04  /  BREAKDOWN','Languages')+sampleTag(t,630);
 const palette=[t.q[6],t.q[4],t.q[3],t.q[2],t.q[1],t.muted];
 for(let i=0;i<100;i++){const k=cuts.findIndex(c=>i<c),x=36+(i%10)*23,y=109+Math.floor(i/10)*22;o+=rect(x,y,18,17,t.q[0],3);if(k>=0)o+=anim(rect(x,y,18,17,palette[k],3),i);}
 bounds.forEach(({name},i)=>{const y=132+i*36;o+=rect(299,y-15,16,16,palette[i],3)+txt(326,y,name,18,t.text)+txt(589,y,(cuts[i]-(cuts[i-1]??0))+'%',18,t.muted,'text-anchor="end"');});
 return o;
});
add('projects',1280,104,'Selected projects',t=>heading(t,'05  /  SELECTED WORK','Projects'));
cfg.projects.forEach(([name,desc,lang,tags,repoUrl],i)=>add('project-'+(i+1),630,185,name+' · '+desc,t=>{
 let o=txt(35,38,'0'+(i+1)+'  /  REPOSITORY',16,t.muted)+txt(35,78,name,28,t.text)+txt(35,119,desc,16,t.muted)+rect(36,143,11,11,t.q[5],2)+txt(57,154,lang+'  ·  '+tags,16,t.text);
 for(let y=0;y<4;y++)for(let x=0;x<4-y;x++)o+=anim(rect(541+x*14,23+y*14,10,10,t.q[2+((x+y)%5)],2),x+y);
 return o+txt(589,153,'↗',24,t.q[6],'text-anchor="end"');
},repoUrl??'https://github.com/'+cfg.user+'/'+name));
cfg.links.forEach(([name,url,key],i)=>add('link-'+(i+1),414,88,name,t=>logo(key,28,26,33,t.q[6])+txt(82,56,name,26,t.text),url));
await fs.mkdir(path('./cards/'),{recursive:true});
for(const e of entries)for(const [mode,t] of Object.entries(modes)){
 const content=e.draw(t);
 const chars=[...new Set((' '+content.replace(/<[^>]+>/g,' ').replace(/&[^;]+;/g,' ')).split(''))].join('');
 const embedded=(await subsetFont(font,chars,{targetFormat:'woff2'})).toString('base64');
 const css='@font-face{font-family:CardMono;src:url(data:font/woff2;base64,'+embedded+') format("woff2")}text{font-family:CardMono,monospace}.pop,.flip,.drop,.line{animation:pop 12s both infinite;transform-box:fill-box;transform-origin:center}.flip{animation-name:flip}.drop{animation-name:drop}.line{animation-name:line}@keyframes pop{0%{opacity:.12;transform:scale(.65)}12%,89%{opacity:1;transform:scale(1)}97%,100%{opacity:.12;transform:scale(.65)}}@keyframes flip{0%{opacity:.15;transform:scaleX(.12)}12%,89%{opacity:1;transform:scaleX(1)}97%,100%{opacity:.15;transform:scaleX(.12)}}@keyframes drop{0%{opacity:.12;transform:translateY(-14px)}12%,89%{opacity:1;transform:translateY(0)}97%,100%{opacity:.12;transform:translateY(-14px)}}@keyframes line{0%{opacity:.15;transform:scaleY(.05)}12%,89%{opacity:1;transform:scaleY(1)}97%,100%{opacity:.15;transform:scaleY(.05)}}@media(prefers-reduced-motion:reduce){.pop,.flip,.drop,.line{animation:none}}';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+e.w+'" height="'+e.h+'" viewBox="0 0 '+e.w+' '+e.h+'" role="img"><title>'+esc(e.alt)+'</title><style>'+(content.includes('class=')?css:css.split('.pop,')[0])+'</style><rect x="1" y="1" width="'+(e.w-2)+'" height="'+(e.h-2)+'" rx="22" fill="'+t.bg+'" stroke="'+t.border+'" stroke-width="2"/>'+content+'</svg>';
 await sharp(Buffer.from(svg)).resize(48).png().toBuffer();
 await fs.writeFile(path('./cards/'+e.id+'-'+mode+'.svg'),svg+'\n');
}
const img=(e,pre,mode='')=>{
 const file=(m)=>pre+e.id+'-'+m+'.svg';
 const width=e.w===1280?'100%':e.w===630?'49%':'32%';
 const tag=(m)=>'<img src="'+file(m)+'" width="'+width+'" alt="'+esc(e.alt)+'" />';
 const pic=mode?tag(mode):'<picture><source media="(prefers-color-scheme: dark)" srcset="'+file('dark')+'" /><source media="(prefers-color-scheme: light)" srcset="'+file('light')+'" />'+tag('light')+'</picture>';
 return e.url?'<a href="'+esc(e.url)+'">'+pic+'</a>':pic;
};
const groups=[['hero'],['about'],['stack'],['stats','languages'],['projects'],['project-1','project-2'],['project-3','project-4'],['link-1','link-2','link-3']];
const markup=(pre,mode)=>groups.map(g=>'<p align="center">\n  '+g.map(id=>img(entries.find(e=>e.id===id),pre,mode)).join('\n  ')+'\n</p>').join('\n\n');
await fs.writeFile(path('../README.md'),markup('profile/cards/')+'\n\n<!-- Generated by profile/render.mjs. Edit profile/config.json. -->\n');
const preview='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Profile card preview</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui}section{padding:24px 16px}article{max-width:896px;margin:auto}img{vertical-align:top;height:auto}p{font-size:0;display:flex;justify-content:space-between;margin:10px 0}</style>'+['light','dark'].map(m=>'<section style="background:'+ (m==='light'?'#fff;color:#171717':'#0d1117;color:#f0f6fc')+'"><article><h1>'+m+' mode</h1>'+markup('cards/',m)+'</article></section>').join('');
await fs.writeFile(path('./preview.html'),preview+'\n');
console.log('Rendered and validated '+entries.length*2+' SVGs.');
