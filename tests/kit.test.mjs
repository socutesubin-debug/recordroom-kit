/* 키트 시험: 원고 읽기, 기획 세트, 검수, 저장, 복원, 백업, MP4. 실행: npm test (브라우저 고르기: BROWSERS=chromium,webkit) */
import * as pw from 'playwright';
import fs from 'node:fs';import os from 'node:os';import http from 'node:http';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.dirname(HERE),OUT=path.join(HERE,'out');fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(ROOT)){r.writeHead(403);r.end();return}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})});
await new Promise(r=>srv.listen(0,r));const URL_=`http://localhost:${srv.address().port}/index.html`;
const draft=fs.readFileSync(path.join(HERE,'draft.txt'),'utf8'),clip=path.join(HERE,'clip.mp4'),zipJs=path.join(ROOT,'node_modules/jszip/dist/jszip.min.js');
let fail=0;
/* MP4 상자 읽기: 앞에 moov가 있고(조각 MP4가 아니고) 트랙과 길이가 맞는지 */
function mp4(b){const top=[];for(let i=0;i+8<=b.length;){let n=b.readUInt32BE(i);const k=b.toString('latin1',i+4,i+8);if(n===1)n=Number(b.readBigUInt64BE(i+8));top.push(k);if(n<8)break;i+=n}
  const m=b.indexOf('mvhd'),v=b[m+4],ts=b.readUInt32BE(m+(v?24:16)),d=v?Number(b.readBigUInt64BE(m+28)):b.readUInt32BE(m+20);return {top,sec:d/ts,avc:b.includes('avc1'),aac:b.includes('mp4a')}}
async function run(name){
  const log=[],ctxs=[],t=(n,c,x)=>{if(!c)fail++;log.push((c?'  통과 ':'  실패 ')+n+(c?'':' '+JSON.stringify(x??null)))};
  const b=await (name==='chrome'?pw.chromium.launch({channel:'chrome'}):pw[name].launch(process.env.CHROME&&name==='chromium'?{executablePath:process.env.CHROME,args:['--no-sandbox']}:{}));
  const open=async o=>{const op={acceptDownloads:true,serviceWorkers:'block',...o};
    /* WebKit은 임시 창에서 사진(Blob)을 IndexedDB에 못 넣는다. 실제 사파리처럼 저장 공간이 있는 창으로 연다 */
    const c=name==='webkit'?await pw.webkit.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(),'rr-')),op):await b.newContext(op),p=await c.newPage();ctxs.push(c);
    await p.addInitScript(()=>{try{Object.defineProperty(Navigator.prototype,'canShare',{value:()=>false,configurable:true})}catch(e){}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());
    await p.route('**/jszip.min.js',r=>r.fulfill({path:zipJs,contentType:'text/javascript'}));await p.route(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/,r=>r.abort());
    await p.goto(URL_);await p.waitForFunction(()=>typeof S!=='undefined'&&S&&S.cards&&S.cards.length);await p.waitForTimeout(500);return p};
  const paste=async(p,x)=>{await p.evaluate(()=>{showHome();openHomeBox('homeCode',true)});await p.fill('#homeCodeIn',x);await p.click('#homeCodeGo')};
  const get=async(p,sel,file)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:45000}),p.evaluate(s=>{document.querySelector(s).click()},sel)]);const f=path.join(OUT,name+'-'+file);await d.saveAs(f);return f};
  try{
    const p=await open({viewport:{width:1440,height:1000}});
    await paste(p,draft);t('원고를 카드 6장으로 읽기',await p.evaluate(()=>MSD&&MSD.pages.length===6));
    await p.click('#msGo');await p.waitForTimeout(400);
    t('유형: 표지·ROUND·마무리',await p.evaluate(()=>S.cards[0].type==='cover'&&S.cards.filter(c=>c.type==='rnd').length===3&&S.cards.at(-1).type==='outro'),await p.evaluate(()=>S.cards.map(c=>c.type)));
    t('캡션과 해시태그',await p.evaluate(()=>S.caption.includes('가볍게')&&S.caption.includes('#시험')),await p.evaluate(()=>S.caption));
    await p.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=800;cv.height=1000;cv.getContext('2d').fillStyle='#c33';cv.getContext('2d').fillRect(0,0,800,1000);const bl=await new Promise(r=>cv.toBlob(r));
      for(const c of S.cards)for(const q of c.type==='rnd'?c.slots.slice(0,2):[c])await loadMedia(q,bl);$('caption').value='글\n\n#a #b #c #d #e #f #a';$('caption').dispatchEvent(new Event('input'));showPub()});
    const L=await p.textContent('#pubCheckList');t('검수: 해시태그 수·중복·출처',/해시태그가 7개/.test(L)&&/두 번/.test(L)&&/출처/.test(L),L);
    t('맞춤법용 글 모으기',await p.evaluate(()=>{const x=allText();return x.includes('골라 봐요')&&x.includes('#a')}));
    t('ZIP 저장',fs.statSync(await get(p,'#saveZip','all.zip')).size>10000);
    /* 올린 모습 미리보기: 게시 준비에서 열고, 넘기고, 지난 표지를 넣는다 */
    const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=108;c.height=135;const x=c.getContext('2d');x.fillStyle='#00f';x.fillRect(0,0,108,135);return c.toDataURL('image/png').split(',')[1]}),'base64');
    await p.click('#igPub');await p.waitForTimeout(500);
    t('미리보기: PC에서 폰 크기로 나란히',await p.evaluate(()=>{const a=$('igPost').getBoundingClientRect(),b=$('igProf').getBoundingClientRect();return a.width===390&&b.width===390&&b.left>a.right&&a.bottom<=innerHeight}));
    await p.click('#igNextB');await p.waitForTimeout(900);t('미리보기: 다음 장',/^2\/6/.test(await p.textContent('#igCnt')),await p.textContent('#igCnt'));
    await p.setInputFiles('#igPastIn',[1,2].map(i=>({name:i+'.png',mimeType:'image/png',buffer:png})));await p.waitForFunction(()=>!$('igPastClear').hidden,null,{timeout:8000});await p.waitForTimeout(300);
    const cells=()=>p.evaluate(()=>[...$('igGrid').children].map(d=>{const e=d.querySelector('canvas,img');if(!e)return '';const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(e,0,0,1,1);const q=x.getImageData(0,0,1,1).data;return e.tagName+(q[2]>200?'파랑':'')}));
    const G=await cells();t('미리보기: 새 표지가 맨 앞, 지난 표지가 뒤',G.length===9&&G[0]==='CANVAS'&&G[1]==='IMG파랑'&&G[2]==='IMG파랑'&&!G[3],G);
    await p.screenshot({path:path.join(OUT,name+'-preview.png')});await p.keyboard.press('Escape');t('미리보기: Esc로 닫고 게시 준비로',await p.evaluate(()=>$('igv').hidden&&!$('pub').hidden));
    await p.waitForTimeout(1800);await p.reload();await p.waitForTimeout(1500);
    t('새로고침 뒤 복원',await p.evaluate(()=>S.cards.length===6&&!!S.cards[0].img&&!!S.cards[1].slots[1].img),await p.evaluate(()=>[S.cards.length,!!S.cards[0].img,!!S.cards[1].slots?.[1]?.img]));
    await p.evaluate(()=>showHome());const bk=await get(p,'#homeExport','backup.json');await p.setInputFiles('#importFile',bk);await p.waitForTimeout(1500);t('백업 파일 왕복',await p.evaluate(()=>S.cards.length===6&&!!S.cards[2].slots[0].img));
    for(const k of [0,1,2,3])t('기획 세트 '+(k+1),await p.evaluate(k=>{showHome();openHomeBox('homeSet',true);setShow();document.querySelectorAll('#setGrid button')[k].click();$('setGo').click();return S.cards.length>4&&S.cards[0].type==='cover'&&S.caption.includes('@recordroom.mag')},k));
    await p.evaluate(()=>{applyKit({cards:Array.from({length:21},()=>({type:'body',text:'글'}))});showPub()});t('검수: 20장 초과',/20장까지/.test(await p.textContent('#pubCheckList')));
    t('PC 화면 오류 없음',!p.errs.length,p.errs);
    /* MP4 */
    const can=await p.evaluate(async()=>{if(typeof VideoEncoder==='undefined')return null;const M=await loadMb();return {avc:await M.canEncodeVideo('avc',{width:1080,height:1920}),aac:await M.canEncodeAudio('aac')}});log.push('  (H.264·AAC 만들기: '+JSON.stringify(can)+')');
    if(can&&can.avc){
      await p.evaluate(()=>{applyKit({cards:[{type:'cover',title:'가'},{type:'body',text:'나'},{type:'body',text:'다'}]});while(S.cards.length>3)S.cards.pop();showPub();$('reelBox').hidden=false;$('reelGo').click()});
      await p.waitForFunction(()=>!reelBusy,null,{timeout:120000});const st=await p.textContent('#reelStatus');t('릴스 MP4',/완성.*MP4/.test(st),st);
      const r=mp4(fs.readFileSync(await get(p,'#reelSave','reel.mp4')));t('릴스 파일 구조와 길이(4.2초)',r.avc&&r.top.indexOf('moov')<r.top.indexOf('mdat')&&!r.top.includes('moof')&&Math.abs(r.sec-4.2)<0.1,r);
      const hasClip=await p.evaluate(async u=>{const b=await(await fetch(u)).blob();return !!await loadMedia(S.cards[0],new File([b],'clip.mp4',{type:'video/mp4'}))},'tests/clip.mp4');
      if(hasClip){const f=await p.evaluate(async()=>{const r=await fileOf(S.cards[0],0),b=new Uint8Array(await r.blob.arrayBuffer());let s='';for(const x of b)s+=String.fromCharCode(x);return {ext:r.ext,sound:r.sound,b:btoa(s)}}),raw=Buffer.from(f.b,'base64');fs.writeFileSync(path.join(OUT,name+'-card.'+f.ext),raw);
        t('영상 카드 저장',raw.length>5000,f.ext);if(can.aac){const q=mp4(raw);t('영상 카드 MP4에 소리와 길이(2초)',f.sound&&q.aac&&Math.abs(q.sec-2)<0.15,q)}else log.push('  (이 브라우저는 AAC를 못 만들어 예전 방식으로 저장: '+f.ext+')')}
      else log.push('  (이 브라우저는 시험 영상을 못 읽어 건너뜀)');
      if(hasClip){const f=await p.evaluate(async()=>{const b=await(await fetch('tests/silent.mp4')).blob();await loadMedia(S.cards[1],new File([b],'silent.mp4',{type:'video/mp4'}));const r=await fileOf(S.cards[1],1),u=new Uint8Array(await r.blob.arrayBuffer());let s='';for(const x of u)s+=String.fromCharCode(x);return {ext:r.ext,b:btoa(s)}}),q=mp4(Buffer.from(f.b,'base64'));fs.writeFileSync(path.join(OUT,name+'-silent.mp4'),Buffer.from(f.b,'base64'));
        t('소리 없는 영상 카드 MP4(2초, 조각 아님)',f.ext==='mp4'&&q.avc&&!q.top.includes('moof')&&Math.abs(q.sec-2)<0.15,{ext:f.ext,...q});
        await p.evaluate(()=>$('reelGo').click());await p.waitForFunction(()=>!reelBusy,null,{timeout:120000});t('영상이 든 릴스 MP4',/완성.*MP4/.test(await p.textContent('#reelStatus')),await p.textContent('#reelStatus'))}
      t('영상 저장 중 오류 없음',!p.errs.length,p.errs)}
    const m=await open({viewport:{width:390,height:844},hasTouch:true,...(name==='firefox'?{}:{isMobile:true})});
    await paste(m,draft);await m.click('#msGo');await m.waitForTimeout(400);
    t('폰: 가로로 넘치지 않음',await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const k of ['photo','text','deco','card'])await m.click(`.tabs button[data-tab=${k}]`);await m.screenshot({path:path.join(OUT,name+'-phone.png')});
    await m.click('#igBtn');await m.waitForTimeout(400);await m.evaluate(()=>igGo(2,true));await m.waitForTimeout(300);await m.click('#igTabs [data-v=profile]');await m.waitForTimeout(300);
    const pr=await m.evaluate(()=>!!$('igGrid').offsetWidth&&!$('igPost').offsetWidth);await m.click('#igTabs [data-v=post]');await m.waitForTimeout(400);
    t('폰 미리보기: 프로필을 보고 와도 보던 장 그대로',pr&&/^3\/6/.test(await m.textContent('#igCnt')),await m.textContent('#igCnt'));
    await m.click('#igClose');t('폰 미리보기: 닫으면 그 장으로',await m.evaluate(()=>cur===2));
    t('폰 화면 오류 없음',!m.errs.length,m.errs);
  }catch(e){fail++;log.push('  실패 멈춤: '+e.message)}
  for(const c of ctxs)await c.close().catch(()=>{});await b.close();return name+'\n'+log.join('\n')}
const res=await Promise.all((process.env.BROWSERS||'chromium').split(',').map(run));console.log(res.join('\n'));console.log(fail?`실패 ${fail}개`:'모두 통과');process.exit(fail?1:0);
