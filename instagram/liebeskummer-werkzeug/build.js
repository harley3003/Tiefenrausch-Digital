const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');
const dir=path.resolve(process.argv[2]);
const cfg=JSON.parse(fs.readFileSync(path.join(dir,'tag.json'),'utf8'));
const FPS=30;
const font=w=>`@font-face{font-family:Fira;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,`fonts/fira-sans-latin-${w}-normal.woff2`)).toString('base64')})}`;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>');
const css=`${[500,600,700,800].map(font).join('')}
*{margin:0;box-sizing:border-box}body{font-family:Fira;color:#FDF0DC;overflow:hidden;background:transparent}
.bg{position:absolute;inset:0;background-size:cover}
.sh{position:absolute;inset:0}
.top{position:absolute;left:90px;right:90px;top:92px;display:flex;justify-content:space-between;font-weight:600;font-size:29px;color:#E0B060}
.top i{font-style:normal;color:#cfc8bb}.top:after{content:"";position:absolute;left:0;top:48px;width:60px;height:3px;background:#E0B060}
.t{position:absolute;left:90px;right:90px;text-shadow:0 2px 18px rgba(5,11,20,.75)}
.t.unten{bottom:150px}.t.oben{top:225px}
.t div{margin-bottom:20px}
.w{font-weight:600;font-size:62px;line-height:1.2}.g{font-weight:800;font-size:84px;line-height:1.12;color:#E0B060}
.s{font-weight:500;font-size:42px;line-height:1.35}.k{font-weight:700;font-size:34px;color:#E0B060;letter-spacing:.5px}
.l{font-weight:500;font-size:42px;line-height:1.3;padding-left:66px;position:relative}.l b{position:absolute;left:0;color:#E0B060;font-weight:800}
.n{font-weight:700;font-size:80px;line-height:1.15;color:#E0B060}.n u,.c u{text-decoration:none}
.t .c{width:fit-content;max-width:88%;margin-left:auto;padding:26px 38px;border-radius:42px 42px 10px 42px;background:#E0B060;color:#0B1420;font-weight:600;font-size:60px;line-height:1.2;text-shadow:none}
.t .z{text-align:right;font-weight:500;font-size:34px;color:#cfc8bb;margin-top:-6px}.reel .c{font-size:72px}.reel .z{font-size:42px}
.wi{position:absolute;right:90px;bottom:80px;font-weight:600;font-size:32px;color:#cfc8bb}
.reel .t{left:90px;right:150px}.reel .t.oben{top:330px}.reel .t.unten{bottom:560px}.reel .w{font-size:74px}.reel .g{font-size:104px}.reel .top{top:230px}`;
const tippen=t=>[...t].map(c=>`<u style="opacity:0">${esc(c)}</u>`).join('');
const lines=(a,reel)=>a.map(([k,t],i)=>k==='l'?`<div class=l><b>${a.slice(0,i+1).filter(x=>x[0]==='l').length}</b>${esc(t)}</div>`:`<div class=${k}>${k==='n'||(k==='c'&&reel)?tippen(t):esc(t)}</div>`).join('');
const shade=(pos,d)=>`linear-gradient(to bottom,rgba(5,11,20,.7) 0%,rgba(5,11,20,.55) 14%,rgba(5,11,20,0) 28%),linear-gradient(${pos==='oben'?'to bottom':'to top'},rgba(5,11,20,${d}) 0%,rgba(5,11,20,${d*.85}) 38%,rgba(5,11,20,.18) 75%,rgba(5,11,20,.3) 100%)`;
const page_=(b,cls='')=>`<!doctype html><meta charset=utf-8><style>${css}</style><body class="${cls}">${b}`;
const data=f=>`data:image/jpeg;base64,${fs.readFileSync(path.join(dir,f)).toString('base64')}`;
(async()=>{
 const br=await chromium.launch();
 const p=await br.newPage({viewport:{width:1080,height:1350}});
 const n=cfg.folien.length;
 for(let i=0;i<n;i++){const f=cfg.folien[i];
  await p.setContent(page_(`<div class=bg style="background-image:url(${data(f.foto)});background-position:${f.lage||'center'}"></div><div class=sh style="background:${shade(f.text,f.dunkel??.88)}"></div><div class=top><span>LIEBESKUMMER · TAG ${cfg.tag}</span><i>${i+1}/${n}</i></div><div class="t ${f.text}">${lines(f.zeilen)}</div>${i===0?'<div class=wi>wisch weiter &nbsp;›</div>':''}`));
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path.join(dir,`Liebeskummer-Tag${cfg.tag}-${i+1}.jpg`),type:'jpeg',quality:90});}
 // Reel: Foto mit langsamem Zoom, Text blendet kurz ein
 await p.setViewportSize({width:1080,height:1920});
 const tmp=fs.mkdtempSync('/tmp/reel-');let k=0;
 for(const s of cfg.reel){
  await p.setContent(page_(`<div class=bg id=b style="background-image:url(${data(s.foto)});background-position:${s.lage||'center'};will-change:transform"></div><div class=sh style="background:${shade(s.text,s.dunkel??.8)}"></div><div class=top><span>LIEBESKUMMER · TAG ${cfg.tag}</span></div><div class="t ${s.text}" id=t>${lines(s.zeilen,true)}</div>`,'reel'));
  await p.evaluate(()=>document.fonts.ready);
  const N=Math.round(s.sek*FPS),tempo=s.tempo||1;
  for(let i=0;i<N;i++){
   await p.evaluate(([i,N,first,sofort,zoom,tempo])=>{const u=document.querySelectorAll('.n u,.c u');u.forEach((e,j)=>e.style.opacity=j<=i*tempo?1:0);b.style.transform=`scale(${1.02+zoom*i/N})`;
    [...t.children].forEach((e,j)=>{const a=sofort||(first&&j===0)?1:Math.min(1,Math.max(0,(i-j*13)/6));e.style.opacity=e.className==='z'?(i*tempo>u.length+6?1:0):a;e.style.transform=`translateY(${(1-a)*18}px)`})},[i,N,s===cfg.reel[0],!!s.sofort,s.zoom??.09,tempo]);
   await p.screenshot({path:`${tmp}/${String(k++).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}
 }
 await br.close();
 const d=k/FPS;
 execFileSync('ffmpeg',['-v','error','-y','-framerate',FPS,'-i',`${tmp}/%05d.jpg`,'-ss',String(cfg.musikStart||0),'-i',path.join(dir,cfg.musik),'-t',String(d),'-af',`afade=t=in:d=0.2,afade=t=out:st=${d-.7}:d=0.7,loudnorm=I=-16:TP=-1.5`,'-c:v','libx264','-pix_fmt','yuv420p','-crf','19','-c:a','aac','-ar','48000','-b:a','160k','-movflags','+faststart',path.join(dir,'reel.mp4')]);
 fs.rmSync(tmp,{recursive:true});
 console.log('fertig',n,'Folien, Reel',d.toFixed(1),'s');
})();
