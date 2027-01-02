"""Tes alur otomatis: python3 test/alur.py (server harus jalan di :3000)"""
from shot import *
import re
async def start(b,extra='',name='Reza',**k):
    p=await page(b,**k); await p.evaluate("localStorage.setItem('tangsel-life-1',JSON.stringify(Object.assign({v:1,name:'%s',done:['baru'],q:0,uid:'%s'},{%s})))"%(name,name,extra)); await p.reload(); await p.wait_for_selector('#form:not(.hide)',timeout=150000); await p.click('#go'); await p.wait_for_timeout(900); return p
async def idle(p,ms=250): await p.wait_for_timeout(ms)
async def pick(p,pat=None,t=20):
    for _ in range(t*5):
        r=await p.evaluate("""(pat)=>{for(const s of ['#modal:not(.hide)','#dlg:not(.hide)']){const d=document.querySelector(s);if(!d)continue;const q=d.querySelector('p');const b=[...d.querySelectorAll('button:not(.xx)')];if(!b.length){q?.click();return ''}const c=pat?b.find(x=>new RegExp(pat,'i').test(x.textContent)):b[0];if(c){const t=c.textContent;c.click();return t}return ''}return ''}""",pat)
        if r: return r
        await idle(p,200)
    raise Exception('tidak ada pilihan '+str(pat)+' | '+await p.evaluate("(document.querySelector('#dlg').className||'')+document.querySelector('#dlg').innerText+'|M|'+document.querySelector('#modal').innerText"))
async def flush(p,n=8):
    for _ in range(n*3):
        o=await p.evaluate("()=>{const d=document.querySelector('#dlg:not(.hide)');if(!d)return 0;const b=d.querySelectorAll('button:not(.xx)');if(!b.length)d.querySelector('p').click();else b[b.length-1].click();return 1}"); await idle(p,200)
        if not o: return
S=lambda p,js: p.evaluate("async()=>{const t=__tl,{G,P,W,D,vehs,npcs}=t;%s}"%js)
async def step(p): return await S(p,"return [G.mis?.id,G.mis?.s,document.querySelector('#qs').textContent]")
async def main():
    ok=[]; 
    def chk(n,c): ok.append(bool(c)); print(('OK   ' if c else 'GAGAL'),n,'' if c else c)
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=ARGS); p=await start(b,"min:360,done:[]")
        # misi pertama
        await S(p,"t.startMis('baru')")
        async def talk(i,n=None): 
            await S(p,"const n=npcs.find(x=>x.id==='%s');P.area=n.area;P.x=n.x+.8;P.z=n.z+.8;P.y=n.area==='office'?60:0;n.vis=true;t.talk(n)"%i); await idle(p,500); await pick(p,'Lanjut'); await idle(p,400); await flush(p)
        await talk('rani'); await talk('joko'); chk('misi sampai beli galon',(await step(p))[1]==2)
        await S(p,"P.area='out';t.doAct({id:'shop:warung'})"); await idle(p,600); await S(p,"[...document.querySelectorAll('#modal .item')].find(x=>x.textContent.includes('Galon')).querySelector('button').click()"); await pick(p,'Selesai'); chk('beli galon',(await step(p))[1]==3)
        await S(p,"G.min=1000"); await idle(p,600); await talk('sobri'); await talk('rani'); chk('misi Warga Baru selesai',await S(p,"return G.done.includes('baru')&&!G.mis&&!G.inv.galon"))
        # makan, kerja
        await S(p,"G.min=370;P.area='home';t.doAct({id:'makan'})"); await pick(p,'Lanjut'); chk('sarapan',await S(p,"return G.daily.l[0].c===1"))
        # antar dafa
        await S(p,"G.min=380;const n=npcs.find(x=>x.id==='dafa');t.talk(n)"); await pick(p,'Antar sekolah'); await idle(p); await pick(p,'Lanjut'); await S(p,"P.area='out';t.enterVeh(vehs[0])"); await S(p,"const s=W.PLACES.sd;vehs[0].x=s.x;vehs[0].z=s.z;P.x=s.x;P.z=s.z;for(let i=0;i<20;i++)t.sim(.05);G.min=400;t.doAct({id:'sekolah'})"); await pick(p,'Lanjut'); chk('antar sekolah',await S(p,"return G.daily.l[1].c===1&&vehs[0].g.visible"))
        # kerja: selesaikan mini-game lewat klik
        for k in range(4):
            await S(p,"G.min=560;G.energi=90;if(P.veh){P.veh.v=0;t.exitVeh()}P.area='home';t.doAct({id:'kerja'})"); await pick(p,'Kerjakan'); 
            for _ in range(260):
                r=await p.evaluate("""()=>{const m=document.querySelector('#modal:not(.hide)');if(!m)return 'x';const c=m.querySelector('pre.code');if(c){const L=[...c.children].map(x=>x.textContent.replace(/^\\s*\\d+  /,''));const g=__tl.D.BUGS.find(x=>x[1][0]===L[0]&&x[1].length===L.length&&x[1][1]===L[1]);const b=[...m.querySelectorAll('button')].find(x=>x.textContent==='Commit');b?b.click():c.children[g[2]].click();return 'bug'}
                 const u=m.querySelector('.pipe u');if(u){const l=parseFloat(u.style.left),w=parseFloat(u.style.width),p=parseFloat(m.querySelector('.pipe b').style.left);if(p>l+2&&p<l+w-2)m.querySelector('button').click();return 'pipe'}
                 if(m.querySelector('.simon')){window.__s=window.__s||{n:0};const P_=m.querySelector('p:last-child')?.textContent||'';return 'simon'}
                 const t=[...m.querySelectorAll('button')].find(x=>/checkout|bocor|disk|SSO/i.test(x.textContent));if(t){t.click();return 'tiket'}return '?'}""")
                if r=='x': break
                if r=='simon': await p.evaluate("()=>{}"); await p.keyboard.press('Escape'); break
                await idle(p,45)
            await idle(p,1100); await flush(p)
        chk('kerja tugas',await S(p,"return G.daily.l.find(t=>t.e==='kerjaTugas').c>=2"))
        # KRL
        await S(p,"G.min=420;P.area='out';[P.x,P.z]=W.FR.stRabun.w(0,12);t.doAct(W.INTERACT.find(a=>a.st==='stRabun'))"); await pick(p,'Sudirman'); await pick(p,'Dekat tangga'); await idle(p,1800)
        async def maju(f,n=90):
            for _ in range(n):
                if await S(p,"t.maju(10);return %s"%f): return True
                await idle(p,120)
            return False
        uang=await S(p,"return G.money"); chk('war KRL: kereta datang, pintu membuka',await maju("t.war.f==='dorong'"))
        chk('war KRL: tanpa mendorong ketinggalan kereta',await maju("t.war.f==='gagal'")); await maju("t.war.f===''"); await S(p,"t.war.auto=1"); await pick(p,'Coba lagi')
        await idle(p,1500); chk('war KRL: berhasil masuk gerbong',await maju("t.war.f==='kursi'",140)); await maju("t.war.f===''"); await idle(p,2500); chk('di gerbong, skor tercatat',await S(p,"return P.area==='train'&&!!t.trip()&&G.stat.war>200&&document.querySelectorAll('#war').length===0")); await S(p,"t.war.auto=0"); await p.screenshot(path='/tmp/v_krl.png'); await S(p,"t.trip().e=1;t.trip().t=60"); await idle(p,3500); chk('sampai kantor',await S(p,"return P.area==='office'&&P.y===60"))
        await S(p,"t.doAct({id:'rapat'})"); [await pick(p) for _ in range(1)]; await idle(p,900); await pick(p); await idle(p,600); await S(p,"G.min=1050;t.war.auto=1;t.doAct({id:'door:pulang'})"); await idle(p,1800); chk('sore: peron Tanah Abang',await S(p,"return P.area==='tnabang'&&t.war.f==='tunggu'")); await maju("t.war.f==='kursi'",140); await maju("t.war.f===''"); await idle(p,2500); await S(p,"t.war.auto=0"); chk('sore: naik dari Tanah Abang',await S(p,"return P.area==='train'&&t.trip()?.abang&&!t.W.TRAIN.kh"))
        
        for _ in range(8):
            await idle(p,1500); await S(p,"if(t.trip()){t.trip().e=1;t.trip().t=60}")
            if await S(p,"return P.area==='out'&&!t.trip()"): break
        await idle(p,800); chk('pulang KRL',await S(p,"return P.area==='out'&&Math.hypot(P.x-W.FR.stRabun.x,P.z-W.FR.stRabun.z)<30"))
        # laboratorium sekolah: masuk, percobaan kol ungu sampai selesai, keluar
        await S(p,"G.min=600;const i=W.INTERACT.find(a=>a.id==='door:labg');P.area='out';P.x=i.x;P.z=i.z;t.doAct(i)"); await idle(p,2800); await S(p,"const i=W.INTERACT.find(a=>a.id==='kolungu');P.x=i.x;P.z=i.z;t.doAct(i)")
        for _ in range(3): await pick(p,'Netral'); await idle(p,300); await pick(p,'Lanjut|Selesai')
        await idle(p,500); await S(p,"window.__mk=G.min;t.doAct(W.INTERACT.find(a=>a.id==='door:outlabg'))"); await idle(p,2600); chk('percobaan lab',await S(p,"return window.__mk>=614&&P.area==='out'&&Math.hypot(P.x-W.PLACES.labgis.x,P.z-W.PLACES.labgis.z)<6"))
        # tidur
        await S(p,"P.area='home';G.min=1300;t.doAct({id:'tidur'})"); await idle(p,3500); chk('tidur ke hari Selasa WFO',await S(p,"return G.day===1&&G.min<320&&G.daily.l.some(x=>x.e==='krlTiba')"))
        # semua misi punya target & bisa dimulai
        for m in ['macet','down','bakti','oyen','ojek','piknik','demo','krl','angkot','pin','bubur','sound','jejak']:
            r=await S(p,"G.mis=null;P.area='out';P.x=404;P.z=288;t.startMis('%s');let n=0;const id=G.mis.id;while(G.mis&&n++<12){t.advance()}return [n,G.done.includes(id)]"%m); await idle(p,150); chk('rangka misi '+m,r[1])
        await idle(p,3800); await flush(p); await S(p,"G.mis=null")
        # HP: semua aplikasi
        await p.evaluate("()=>document.querySelector('#tP').click()"); await idle(p,300); n=await p.evaluate("()=>document.querySelectorAll('.apps button').length"); bad=[]
        for i in range(n):
            await p.evaluate("()=>{const h=document.querySelector('#hp');if(h.classList.contains('hide'))document.querySelector('#tP').click();[...document.querySelectorAll('#hp footer button')][0].click()}"); t=await p.evaluate("(i)=>{const b=document.querySelectorAll('.apps button')[i];const t=b.textContent;b.click();return t}",i); await idle(p,150)
            if t=='Misi': await p.screenshot(path='/tmp/v_hp.png')
            if t=='Peta': await idle(p,900); await p.screenshot(path='/tmp/v_peta.png'); await p.evaluate("[...document.querySelectorAll('#peta .atas button')].pop().click()"); chk('peta besar',await p.evaluate("!document.querySelector('#peta')"))
        await p.evaluate('()=>__tl.fot.tutup&&__tl.fot.tutup()'); chk('16 aplikasi HP',n==16); await p.evaluate("()=>{const h=document.querySelector('#hp');if(!h.classList.contains('hide'))h.querySelectorAll('footer button')[1].click()}")
        # pesan makan online: pilih menu, kurir jalan, ambil
        r=await p.evaluate("""async()=>{const t=__tl,{P,G,W}=t;P.area='out';const q=W.road('puspitek').curve.getPointAt(.5);P.x=q.x;P.z=q.z+7.4;P.veh=null;G.min=720;const u=G.money;document.querySelector('#tP').click();const B=(s)=>[...document.querySelectorAll('#hp button')].find(b=>b.textContent.includes(s)||(b.getAttribute('aria-label')||'').includes(s));B('Makan').click();[...document.querySelectorAll('#hp .item button')].find(b=>!b.disabled).click();[...document.querySelectorAll('#hp button[aria-label^=Tambah]')][0].click();B('Pesan Rp').click();const k=t.kurir();const lacak=!!document.querySelector('#hp main canvas');[...document.querySelectorAll('#hp footer button')][1].click();G.lapar=30;for(let i=0;i<2600&&t.kurir().f<2;i++)t.sim(.05);const d=Math.hypot(k.x-P.x,k.z-P.z);const f=k.f;t.terima();for(let i=0;i<80&&t.kurir();i++){await new Promise(r=>setTimeout(r,250));document.querySelector('#dlg button:not(.xx)')?.click();}return [u-G.money>0,lacak,f,+d.toFixed(1),t.kurir()===null,G.lapar>32]}"""); print('   makan',r); chk('pesan makan online',r[0] and r[1] and r[2]==2 and r[3]<6 and r[4] and r[5])
        # misi aksi: lompat, foto, copet, balap
        r=await S(p,"P.area='out';P.veh=null;P.x=404;P.z=288;t.sim(.05);t.inp.j=true;let m=0;for(let i=0;i<20;i++){t.sim(.05);m=Math.max(m,P.y)}return m"); chk('lompat',r>.4)
        await S(p,"P.area='out';P.veh=null;P.y=0;P.vy=0;let n=0;for(let i=0;i<9000&&!n;i++){P.x=440+Math.random()*30;P.z=455+Math.random()*30;P.y=0;P.h=Math.random()*6.28;const e=t.tepi();if(e&&e.y>1.2&&e.y<1.6)n=1}P.cy=P.h;t.inp.j=true"); 
        for _ in range(8):
            await idle(p,1500)
            if await S(p,"return P.y>1.2&&!P.pj"): break
        chk('panjat mobil',await S(p,"return P.y>1.2&&!P.pj")); await S(p,"P.x=449;P.z=484;P.y=0")
        r=await S(p,"G.mis=null;t.startMis('konten');const q=W.PLACES.serpongjaya;P.x=q.x+6;P.z=q.z+8;t.kameraFoto();document.querySelector('.jep').click();await new Promise(r=>setTimeout(r,3500));return [G.mis.s,!!document.querySelector('.hsl img'),(G.jel||[]).length]"); print('   foto',r); chk('misi foto',r[0]==1 and r[1])
        r=await S(p,"G.mis=null;G.min=600;t.startMis('copet');const q=W.PLACES.gapura;P.x=q.x;P.z=q.z;for(let i=0;i<30;i++)t.sim(.05);const s0=G.mis.s,A=t.aksi();let d0=0;for(let i=0;i<60;i++)t.sim(.05);const l=A.l[0];d0=Math.hypot(l.x-P.x,l.z-P.z);P.x=l.x;P.z=l.z;for(let i=0;i<4;i++)t.sim(.05);const j=!!l.jatuh;for(let i=0;i<60;i++)t.sim(.05);return [s0,d0,j]"); await pick(p,'Lanjut'); await idle(p,300); r.append(await S(p,"return G.mis&&G.mis.s")); print('   copet',r); chk('misi kejar copet',r[0]==1 and r[1]>5 and r[2] and r[3]==2)
        r=await S(p,"G.mis=null;t.startMis('balap');t.advance();const v=vehs[0],q=W.PLACES.bengkel;v.x=q.x;v.z=568;P.x=v.x;P.z=v.z;t.enterVeh(v);for(let i=0;i<4&&G.mis.s<2;i++)t.advance();t.sim(.05);if(!t.aksi()){P.jt=null;v.x=q.x;v.z=568;v.v=0;P.x=v.x;P.z=v.z;P.y=0;P.veh=null;t.enterVeh(v);t.sim(.05)}for(let i=0;i<140;i++)t.sim(.05);const A=t.aksi(),r0=A.l.map(l=>+l.s.toFixed());let n=0;while(G.mis&&G.mis.s===2&&n++<60){const A=t.aksi();const o=W;const k=A.j;let i=1;while(i<k.d.length-1&&k.d[i]<A.cp)i++;const e=(A.cp-k.d[i-1])/((k.d[i]-k.d[i-1])||1);v.x=P.x=k.p[i-1][0]+(k.p[i][0]-k.p[i-1][0])*e;v.z=P.z=k.p[i-1][1]+(k.p[i][1]-k.p[i-1][1])*e;v.v=0;t.sim(.05)}const z=[r0,Math.round(A.j.L),n,G.mis&&G.mis.s];t.exitVeh();G.mis=null;return z"); print('   balap',r); chk('misi balap',r[0][0]>20 and r[3]==3)
        # tabrakan: motor tidak tembus mobil/tembok, pengendara jatuh lalu bangun
        r=await S(p,"""P.area='out';if(P.veh){P.veh.v=0;t.exitVeh()}const v=vehs[0],cs=t.cars,mob=cs.find(c=>!c.mot);v.rebah=0;v.sl=0;P.jt=null;v.x=P.x=150;v.z=P.z=569;v.h=1.57;v.v=0;v.fuel=50;t.enterVeh(v);let tem=0,js=0;const pp=mob.p;mob.p={at:(q,o)=>{o.x=162;o.z=569;o.h=1.57},len:9};mob.s=mob.sd=mob.sT=mob.side=0;
          for(let i=0;i<50;i++){for(const e of cs)if(e!==mob)e.x=-900;mob.x=162;mob.z=569;mob.h=1.57;mob.v=0;mob.kaget=9;if(P.veh)v.v=16;t.sim(.05);if(Math.abs(v.x-162)<mob.len-.1&&Math.abs(v.z-569)<mob.g.userData.r-.2)tem++;if(P.jt)js=1}mob.p=pp;mob.kaget=0;for(let i=0;i<120;i++)t.sim(.05);v.rebah=0;return [tem,js,!P.jt]"""); chk('tabrakan motor '+str(r),r==[0,1,True])
        # mengemudi + nyelip
        r=await S(p,"const r=W.road('buaran');P.area='out';t.go;const v=vehs[0];const q=r.curve.getPointAt(.3),g=r.curve.getTangentAt(.3);v.x=q.x+.2;v.z=q.z;v.h=Math.atan2(g.x,g.z);P.x=v.x;P.z=v.z;G.min=430;G.day=0;t.enterVeh(v);for(let i=0;i<500;i++)t.sim(.05);const a=t.NY.on;t.inp.jy=.6;let mx=0;for(let i=0;i<400;i++){t.sim(.05);mx=Math.max(mx,v.v)}t.inp.jy=0;return [a,mx,t.NY.n,t.NY.d,t.NY.p]"); print('   nyelip',r); chk('mode nyelip',r[0] and r[1]>3 and r[3]>15)
        # online
        p2=await start(b,name='Budi',extra=''); await idle(p,1500); await S(p2,"P.area='out';P.x=404;P.z=289"); await S(p,"if(P.veh){P.veh.v=0;t.exitVeh()}P.x=405.5;P.z=288;P.cy=-.9"); await idle(p,2500); chk('dua pemain saling lihat',(await S(p,"return t.others.size")==1) and (await S(p2,"return t.others.size")==1))
        await S(p,"t.setRain(0)"); await idle(p,600); await p.evaluate("()=>{const m=document.querySelector('#modal:not(.hide) button.p');m&&m.click()}"); await idle(p,400)
        # kejadian acak (ditabrak lalu ganti rugi) boleh muncul: selesaikan dulu dialognya
        for _ in range(8):
            if not await p.evaluate("()=>{const d=document.querySelector('#dlg:not(.hide)');if(!d)return false;const b=d.querySelectorAll('button:not(.xx)');b.length?b[0].click():d.querySelector('p')?.click();return true}"): break
            await idle(p,500)
        await p.keyboard.press('t'); await p.keyboard.type('halo dari Buaran'); await p.keyboard.press('Enter'); t0=time.time(); sampai=False; di=''
        while time.time()-t0<12 and not sampai:
            await idle(p2,300); sampai=' halo dari Buaran' in await p2.inner_text('#chat')
        di=await p.evaluate("()=>[document.querySelector('#chat').innerText.slice(-80),document.activeElement&&document.activeElement.id,[...document.querySelectorAll('#modal:not(.hide)')].map(e=>e.innerText.slice(0,80)).join()]")
        print('chat detik',round(time.time()-t0,1),di); chk('chat',sampai)
        await S(p,"const [id,o]=[...t.others][0];t.talkPeer(id,o)"); print('   kamera teman ok',await S(p,"return true")); await pick(p,'berteman'); await pick(p2,'Terima'); t1=time.time(); jadi=False
        while time.time()-t1<12 and not jadi:
            await idle(p,300); jadi=await S(p,"return G.friends.length===1") and await S(p2,"return G.friends.length===1")
        print('berteman detik',round(time.time()-t1,1)); chk('berteman',jadi); await p.screenshot(path='/tmp/v_online.png'); r=await S(p,"const n=[...document.querySelectorAll('.tag')].map(e=>e.textContent);return n"); await S(p,"const c=W.CLHOUSE;return c.length"); await p2.close(); await idle(p,3000); chk('pemain keluar',await S(p,"return t.others.size")==0)
        await b.close(); print(sum(ok),'/',len(ok)); sys.exit(0 if all(ok) else 1)
asyncio.run(main())
