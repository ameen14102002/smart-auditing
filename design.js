/* Smart Auditing — logo, sign-in / create account / password reset, workspace setup, and motion that answers actions. */
const RECOVERY=/type=recovery/.test(location.hash);
/* the mark: the real 3D render — magnifier over the ledger — as an app icon.
   Used everywhere (sidebar, sign-in hero, favicon) so the brand is one image. */
function logoSVG(size,o={}){return `<span class="logoimg${o.draw?' draw':''}" style="width:${size}px;height:${size}px" role="img" aria-label="Smart Auditing"><span class="shine"></span></span>`}
const tickSVG=(c='#4fd39b')=>`<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="1.5"/><path class="tick" pathLength="20" d="M6.5 11.5l3 3 6-7" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
(function brand(){const b=document.querySelector('.side .brand');if(b){b.innerHTML=`<span class="mark">${logoSVG(34)}</span><span>Smart Auditing<small>Monthly internal audit</small></span>`;b.title='Go to dashboard';b.addEventListener('click',e=>{if(!e.target.closest('a,button'))location.hash='#home'});}
  const fav=document.createElement('link');fav.rel='icon';fav.type='image/png';fav.href='logo-3d.png?v=3';document.head.appendChild(fav);
  const h=document.querySelector('.nav a[data-v="home"]');if(h)h.lastChild.textContent='Dashboard';})();
/* one quiet shine on the sidebar mark the first time the app shell shows this session */
let _sideShineDone=false;function sideMarkShine(){let seen=false;try{seen=sessionStorage.getItem('sa-side-shine')==='1'}catch(e){}
  if(seen||document.body.classList.contains('auth'))return;
  try{sessionStorage.setItem('sa-side-shine','1')}catch(e){}
  const m=document.querySelector('.side .brand .logoimg');if(!m)return;
  m.classList.add('draw');setTimeout(()=>m.classList.remove('draw'),1600);}

/* ---------- sign-in, create account, reset ---------- */
const DL=[.45,.7,.95,1.5,1.8,2.1],TOT=2.4;
const ledgerArt=()=>{const F='font-family="IBM Plex Sans,sans-serif"',SF='font-family="IBM Plex Serif,Georgia,serif" font-style="italic"';
 const rows=[['03 Apr','Gujarat Dyes · bill 4471','1,18,000','v'],['05 Apr','GST · March return','21,240','b'],['08 Apr','Rent · April','45,000','q'],['11 Apr','TDS 194C deposit','2,360','b'],['14 Apr','Bank charges','590','b'],['18 Apr','Kumar Transport · LR 882','36,580','v']];
 const tk=(x,y,d)=>`<path class="tick" pathLength="20" d="M${x} ${y}l4 4 9-10" fill="none" stroke="#17875a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="animation-delay:${d}s"/>`;
 const bk=(x,y,d)=>`<g class="mk" style="animation-delay:${d}s"><circle cx="${x+6}" cy="${y-1}" r="7.5" fill="none" stroke="#2f4bd8" stroke-width="1.6"/><text x="${x+6}" y="${y+3}" text-anchor="middle" ${F} font-size="10" font-weight="700" fill="#2f4bd8">B</text></g>`;
 const y0=112,h=30;
 return `<svg class="auth-art" viewBox="0 0 460 400" role="img" aria-label="An audit working paper: payments vouched and agreed to the bank statement, one entry queried, footed and reviewed">
 <g transform="rotate(4 300 150)"><rect x="150" y="18" width="290" height="230" rx="8" fill="#dfe5f5"/><text x="168" y="44" ${F} font-size="11" font-weight="600" fill="#5a6482">Bank statement · April 2026</text>
  ${[0,1,2,3,4,5].map(i=>`<line x1="168" y1="${62+i*24}" x2="422" y2="${62+i*24}" stroke="#c6cfe6"/><rect x="168" y="${68+i*24}" width="${70+((i*37)%60)}" height="6" rx="3" fill="#c6cfe6"/><rect x="${372-(i%3)*8}" y="${68+i*24}" width="${42+(i%3)*8}" height="6" rx="3" fill="#c6cfe6"/>`).join('')}</g>
 <rect x="20" y="56" width="400" height="330" rx="10" fill="#081530" opacity=".45" transform="translate(6 8)"/>
 <rect x="20" y="56" width="400" height="330" rx="10" fill="#fdfdfb"/>
 <path d="M30 56h380a10 10 0 0 1 10 10v24H20V66a10 10 0 0 1 10-10z" fill="#eef1fb"/>
 <text x="38" y="79" ${F} font-size="13" font-weight="600" fill="#102347">Payments register · April 2026</text>
 <rect x="350" y="65" width="56" height="20" rx="4" fill="none" stroke="#2f4bd8" stroke-width="1.4"/><text x="378" y="79" text-anchor="middle" ${F} font-size="11" font-weight="600" fill="#2f4bd8">W/P C-3</text>
 <line x1="62" y1="90" x2="62" y2="386" stroke="#c93a2e" stroke-opacity=".4"/>
 ${rows.map((r,i)=>{const y=y0+i*h,d=DL[i].toFixed(2);return `<line x1="20" y1="${y+11}" x2="420" y2="${y+11}" stroke="#e3e7f1"/>
  <text x="70" y="${y}" ${F} font-size="11" fill="#5a6482">${r[0]}</text><text x="118" y="${y}" ${F} font-size="12" fill="#14203d">${r[1]}</text>
  <text x="334" y="${y}" text-anchor="end" ${F} font-size="12" fill="#14203d" style="font-variant-numeric:tabular-nums">${r[2]}</text>
  ${r[3]==='v'?tk(346,y-5,d):r[3]==='b'?bk(346,y-4,d):`<ellipse class="query" cx="304" cy="${y-4}" rx="40" ry="11.5" fill="none" stroke="#c93a2e" stroke-width="1.8" pathLength="100" style="animation-delay:${d}s"/><g class="mk" style="animation-delay:${(+d+.45).toFixed(2)}s"><path d="M346 ${y-4}c10-6 18-6 24-2" fill="none" stroke="#c93a2e" stroke-width="1.3"/><text x="372" y="${y}" ${SF} font-size="12.5" fill="#c93a2e">lease?</text></g>`}`}).join('')}
 <g class="mk" style="animation-delay:${TOT}s"><text x="118" y="${y0+6*h+4}" ${F} font-size="12" font-weight="600" fill="#14203d">Total</text>
  <text x="334" y="${y0+6*h+4}" text-anchor="end" ${F} font-size="12" font-weight="600" fill="#14203d" style="font-variant-numeric:tabular-nums">2,23,770</text>
  <path d="M276 ${y0+6*h+10}h60M276 ${y0+6*h+13}h60" stroke="#14203d" stroke-width="1"/>
  <text x="352" y="${y0+6*h+4}" ${F} font-size="13" font-weight="700" fill="#17875a">Σ</text></g>
 <line x1="20" y1="${y0+6*h+30}" x2="420" y2="${y0+6*h+30}" stroke="#e3e7f1"/>
 <g ${F} font-size="10.5" fill="#5a6482"><path d="M70 ${y0+6*h+47}l3 3 7-8" fill="none" stroke="#17875a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="86" y="${y0+6*h+50}">vouched to bill</text>
  <circle cx="178" cy="${y0+6*h+46}" r="6" fill="none" stroke="#2f4bd8" stroke-width="1.3"/><text x="178" y="${y0+6*h+49.5}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#2f4bd8">B</text><text x="189" y="${y0+6*h+50}">agreed to bank</text>
  <text x="270" y="${y0+6*h+50}" font-weight="700" fill="#17875a" font-size="12">Σ</text><text x="282" y="${y0+6*h+50}">footed</text></g>
 <text x="70" y="${y0+6*h+72}" ${SF} font-size="12" fill="#102347">Prepared AM 12/5 · Reviewed PR 14/5</text>
 <g transform="rotate(-8 360 ${y0+6*h+66})"><g class="stamp"><rect x="306" y="${y0+6*h+50}" width="104" height="30" rx="5" fill="none" stroke="#2f4bd8" stroke-width="2"/><text x="358" y="${y0+6*h+70}" text-anchor="middle" ${F} font-size="12" font-weight="700" fill="#2f4bd8" letter-spacing="1.4">REVIEWED</text></g></g>
 <g class="pen" opacity="0"><g transform="rotate(35)"><path d="M0 0l-3.2-9h6.4z" fill="#14203d"/><rect x="-3.2" y="-40" width="6.4" height="31" rx="1" fill="#2f4bd8"/><rect x="-3.2" y="-46" width="6.4" height="6" rx="1.5" fill="#c6cfe6"/></g></g>
 </svg>`};

let _drawn=false;
function introShouldPlay(){try{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  if(sessionStorage.getItem('sa-intro-seen'))return false;
  return true;
}catch(e){return false}}
function authBrand(){let seen=false;try{seen=!!localStorage.getItem('sa-auth-seen')}catch(e){}
  const willIntro=introShouldPlay();
  const d=!willIntro&&!_drawn&&!seen;_drawn=true;if(d){try{localStorage.setItem('sa-auth-seen','1')}catch(e){}}
  return `<section class="auth-brand${d?' draw':''}"><div class="brandrow">${logoSVG(56,{draw:d})}<span class="wordmark">Smart Auditing<small>Internal audit workbench</small></span></div>
  <h1>From audit planning to the signed report.</h1>
  <p class="lede">The internal audit workbench for CA firms — every client, every month, with evidence behind every finding.</p>
  <ul><li>${tickSVG()}<span>Vouch, reconcile and analyse the books — GST, TDS, bank and ledgers tied back to source</span></li><li>${tickSVG()}<span>Raise observations with evidence, agree the reply with management, track to closure</span></li><li>${tickSVG()}<span>Re-test rectification and carry open items into next month's report</span></li></ul>
  <p class="foot">Part of the 1Go suite · Your firm's data stays in your workspace</p></section>`}
const pwField=(id,ac,label,extra='')=>`<div class="fld"><label for="${id}">${label}</label><div class="in"><input id="${id}" type="password" autocomplete="${ac}" minlength="8" required style="padding-right:64px"><button type="button" class="show" data-show="${id}" aria-label="Show password" aria-pressed="false">Show</button></div>${extra}</div>`;
vLogin=function(){
  const m=RECOVERY&&session?'reset2':ui.authMode||'in';
  const body=m==='reset2'?`<h2>Set a new password</h2><p class="sub">Choose a password of at least 8 characters.</p><form id="pwNew">${pwField('pw-new','new-password','New password','<div class="meter" aria-hidden="true"><span></span></div>')}<button class="btn wide" type="submit">Save new password</button></form>`
   :m==='reset'?`<h2>Reset your password</h2><p class="sub">We'll email you a link to set a new password.</p><form id="pwReset"><div class="fld"><label for="rs-email">Email</label><input id="rs-email" type="email" autocomplete="username email" required value="${esc(ui.authEmail||'')}"></div><button class="btn wide" type="submit">Send reset link</button></form><div class="row-between" style="margin:14px 0 0"><a href="#" data-act="authMode" data-v="in">Back to sign in</a></div>`
   :`<h2>${m==='up'?'Create your account':'Sign in'}</h2><p class="sub">${m==='up'?'Use your work email. You will confirm it from your inbox.':'Welcome back. Sign in to your firm\'s workspace.'}</p>
    <div class="auth-switch" role="group" aria-label="Sign in or create an account"><button type="button" data-act="authMode" data-v="in" aria-pressed="${m==='in'}">Sign in</button><button type="button" data-act="authMode" data-v="up" aria-pressed="${m==='up'}">Create account</button></div>
    <form id="${m==='up'?'signupForm':'loginForm'}" novalidate><div class="fld"><label for="lg-email">Email</label><input id="lg-email" type="email" autocomplete="username email" required value="${esc(ui.authEmail||'')}"></div>
     ${m==='up'?pwField('lg-pass','new-password','Password','<div class="meter" aria-hidden="true"><span></span></div><span class="hint" id="pw-hint">At least 8 characters.</span>'):pwField('lg-pass','current-password','Password')}
     ${m==='in'?'<div class="row-between"><span></span><a href="#" data-act="authMode" data-v="reset">Forgot password?</a></div>':''}
     <button class="btn wide" type="submit">${m==='up'?'Create account':'Sign in'}</button></form>`;
  return `<div class="auth-wrap">${authBrand()}<section class="auth-form"><div class="auth-card">${body}<p class="auth-msg" id="authMsg" role="status" aria-live="polite"></p>
   <p class="note">Your data stays in your firm's workspace and is shared only with the colleagues you invite. Opening Smart Auditing from its tile in 1Go signs you in with your 1Go account.</p></div></section></div>`};
vSetup=function(){
  return `<div class="auth-wrap">${authBrand()}<section class="auth-form"><div class="auth-card"><h2>Set up your firm's workspace</h2><p class="sub">A workspace holds one firm's clients, audits and reports. Colleagues join it with its join code.</p>
   <div class="ws-grid"><form class="ws-card" id="wsCreate"><h3>Create a workspace</h3><p>For a new firm or audit team.</p><div class="fld"><label for="ws-name">Firm or team name</label><input id="ws-name" required placeholder="Ameen & Associates"></div><button class="btn wide" type="submit">Create workspace</button></form>
    <form class="ws-card" id="wsJoin"><h3>Join a workspace</h3><p>Ask the workspace owner for the 10-character join code.</p><div class="fld"><label for="ws-code">Join code</label><input id="ws-code" required autocomplete="off" spellcheck="false"></div><button type="submit" class="btn ghost wide">Join workspace</button></form>
    ${wsList.length?`<div class="ws-card"><h3>Your workspaces</h3><div class="ws-list">${wsList.map(w=>`<button class="btn ghost" data-act="ws" data-id="${w.id}">${esc(w.name)}</button>`).join('')}</div></div>`:''}</div>
   <p class="auth-msg" id="authMsg" role="status" aria-live="polite"></p><p class="note">Signed in as ${esc(session?.user?.email||'')} · <a href="#" data-act="signout">Sign out</a></p></div></section></div>`};
const authMsg=(t,ok)=>{const m=document.getElementById('authMsg');if(m){m.textContent=t;m.className='auth-msg '+(ok?'ok':'err')}else toast(t)};
const ERRS=[[/invalid login credentials/i,'The email or password is not right. Check them, or reset your password.'],[/email not confirmed/i,'Confirm your email first: open the link we sent to your inbox.'],[/already registered|already been registered/i,'An account with this email already exists. Sign in instead.'],[/rate limit|too many/i,'Too many attempts. Wait a minute and try again.'],[/password should be at least|weak password/i,'Use a password of at least 8 characters.'],[/network|fetch/i,'No connection to the server. Check your internet and try again.']];
const nice=e=>{const s=String(e?.message||e||'');for(const [re,t] of ERRS)if(re.test(s))return t;return s};
const strength=p=>{let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;return s};
document.addEventListener('input',e=>{const t=e.target;if(t.id==='lg-email'||t.id==='rs-email')ui.authEmail=t.value;
  if((t.id==='lg-pass'&&document.getElementById('signupForm'))||t.id==='pw-new'){const s=strength(t.value),bar=t.closest('.fld').querySelector('.meter span');if(bar){bar.style.width=(s/5*100)+'%';bar.style.background=s<=1?'var(--hi)':s<=3?'#d39b00':'var(--ok)'}const h=document.getElementById('pw-hint');if(h)h.textContent=t.value.length<8?'At least 8 characters.':s<=2?'Fair. A longer password with numbers and symbols is stronger.':'Strong password.'}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(!b)return;const i=document.getElementById(b.dataset.show),on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'Hide':'Show';b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Hide password':'Show password')});
if(typeof ACT!=='undefined')ACT.authMode=t=>{ui.authMode=t.dataset.v;render();setTimeout(()=>document.querySelector('.auth-card input')?.focus(),0)};
document.addEventListener('submit',async e=>{const f=e.target,id=f.id;if(!['loginForm','signupForm','pwReset','pwNew'].includes(id))return;e.preventDefault();e.stopImmediatePropagation();
  const btn=f.querySelector('button[type=submit]'),label=btn.textContent,busy=t=>{btn.disabled=true;btn.textContent=t},done=()=>{btn.disabled=false;btn.textContent=label};
  if(!sb)return authMsg('Sign-in works in the online version of Smart Auditing.');
  if(id==='loginForm'||id==='signupForm'){const email=val('lg-email').trim(),password=document.getElementById('lg-pass').value;
    if(!/^\S+@\S+\.\S+$/.test(email))return authMsg('Enter your email address, like name@firm.com.');if(password.length<8)return authMsg('The password needs at least 8 characters.');
    if(id==='loginForm'){busy('Signing in…');const {error}=await sb.auth.signInWithPassword({email,password});done();if(error)return authMsg(nice(error));mustSignIn=false;if(!ws)await afterLogin();go('home')}
    else{busy('Creating account…');const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});done();if(error)return authMsg(nice(error));if(!data.session){ui.authMode='in';render();authMsg('Account created. Open the link we sent to '+email+' to confirm it, then sign in.',true)}else{mustSignIn=false;if(!ws)await afterLogin()}}}
  if(id==='pwReset'){const email=val('rs-email').trim();if(!/^\S+@\S+\.\S+$/.test(email))return authMsg('Enter your email address, like name@firm.com.');busy('Sending…');const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});done();if(error)return authMsg(nice(error));authMsg('If an account uses '+email+', a reset link is on its way. Check your inbox.',true)}
  if(id==='pwNew'){const p=document.getElementById('pw-new').value;if(p.length<8)return authMsg('The password needs at least 8 characters.');busy('Saving…');const {error}=await sb.auth.updateUser({password:p});done();if(error)return authMsg(nice(error));history.replaceState(null,'',location.pathname+'#home');location.reload()}},true);

/* the pen: works down the paper like an auditor, then lifts away */
function penRun(){const svg=document.querySelector('.auth-brand.draw .auth-art'),pen=svg&&svg.querySelector('.pen');if(!pen||matchMedia('(prefers-reduced-motion: reduce)').matches||!pen.animate)return;
  const y0=112,h=30,kind=['v','b','q','b','b','v'],T=4.5,k=[{t:.4,x:470,y:60,o:0},{t:.7,x:400,y:96,o:1}];
  kind.forEach((c,i)=>{const y=y0+i*h,d=DL[i];if(c==='q'){k.push({t:d-.02,x:344,y:y-5,o:1},{t:d+.12,x:304,y:y+8,o:1},{t:d+.25,x:265,y:y-4,o:1},{t:d+.38,x:304,y:y-16,o:1},{t:d+.45,x:372,y:y-2,o:1},{t:d+.6,x:410,y:y-1,o:1})}else{k.push({t:d-.04,x:347,y:y-2,o:1},{t:d+.14,x:360,y:y-14,o:1})}});
  k.push({t:TOT-.05,x:352,y:y0+6*h+2,o:1},{t:TOT+.15,x:362,y:y0+6*h-6,o:1},{t:4.5,x:470,y:y0+6*h+60,o:0});
  pen.animate(k.map(p=>({offset:Math.min(1,p.t/T),transform:`translate(${p.x}px,${p.y}px)`,opacity:p.o})),{duration:T*1000,easing:'linear',fill:'both'})}
document.addEventListener('pointermove',e=>{const st=document.querySelector('.auth-stage');if(!st||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;st.style.setProperty('--rx',(-y*4).toFixed(2)+'deg');st.style.setProperty('--ry',(x*6).toFixed(2)+'deg')});
/* ---------- opening intro: book → search → logo → wording → card ---------- */
try{if(new URLSearchParams(location.search).get('intro')==='1'){sessionStorage.removeItem('sa-intro-seen');localStorage.removeItem('sa-auth-seen')}}catch(e){}
const INTRO_BOOK_IMG=`<img src="intro-book.png?v=1" alt="" draggable="false">`;
const INTRO_MAG_IMG=`<img src="intro-mag.png?v=1" alt="" draggable="false">`;
let _introTimers=[],_introSkip=null,_introActive=false,_introStart=0,_flyDone=false,_fxDone=false;
const _fxHTML=()=>`<div class="i-book">${INTRO_BOOK_IMG}</div><div class="i-mag">${INTRO_MAG_IMG}</div><div class="i-logo"><img src="logo-3d.png?v=3" alt=""></div><div class="i-shine"></div>`;
const _splitH1=w=>{const h1=w.querySelector('.auth-brand h1');if(h1&&!h1.querySelector('.w'))h1.innerHTML=h1.textContent.trim().split(/\s+/).map((word,i)=>`<span class="w" style="--i:${i}">${word}</span>`).join(' ')};
function finishIntro(){
  _introActive=false;_introTimers.forEach(clearTimeout);_introTimers=[];
  if(_introSkip){document.removeEventListener('click',_introSkip);document.removeEventListener('keydown',_introSkip);_introSkip=null}
  const wrap=document.querySelector('.auth-wrap.intro');
  try{sessionStorage.setItem('sa-intro-seen','1');localStorage.setItem('sa-auth-seen','1')}catch(e){}
  if(!wrap)return;
  wrap.classList.remove('intro','st-book','st-mag','st-search','st-logo','st-fly','st-landed','st-words','st-card');
  delete wrap.dataset.intro;
  const fx=document.getElementById('intro-fx');if(fx)fx.remove();
}
function startIntro(){
  /* re-render-safe: if an intro is already running, the tick loop below re-attaches
     to whatever .auth-wrap currently exists — a render that rebuilds #main cannot kill it */
  if(_introActive)return;
  if(!introShouldPlay())return;
  const wrap=document.querySelector('.auth-wrap');if(!wrap)return;
  _introActive=true;_introStart=performance.now();_flyDone=false;_fxDone=false;
  _splitH1(wrap);
  _introSkip=()=>finishIntro();
  document.addEventListener('click',_introSkip);
  document.addEventListener('keydown',_introSkip);
  const STAGES=[[80,'st-book'],[1500,'st-mag'],[2200,'st-search'],[5300,'st-logo'],[6500,'st-fly'],[7900,'st-landed'],[7900,'st-words'],[8350,'fxrm'],[11400,'st-card'],[12600,'fin']];
  const tick=()=>{
    if(!_introActive)return;
    const w=document.querySelector('.auth-wrap');
    if(!w)return;
    if(w.dataset.intro!=='1'){w.dataset.intro='1';w.classList.add('intro');_splitH1(w)}
    let fx=document.getElementById('intro-fx');
    if(!fx&&!_fxDone){fx=document.createElement('div');fx.id='intro-fx';fx.innerHTML=_fxHTML();w.appendChild(fx)}
    const el=performance.now()-_introStart;
    for(const [at,cls] of STAGES){if(el<at)break;
      if(cls==='fin'){finishIntro();return}
      if(cls==='fxrm'){const f=document.getElementById('intro-fx');if(f)f.remove();_fxDone=true;continue}
      if(cls==='st-fly'&&_flyDone)continue;
      w.classList.add(cls);
      if(cls==='st-fly'){
        _flyDone=true;
        const logo=fx&&fx.querySelector('.i-logo'),target=w.querySelector('.brandrow .logoimg');
        if(logo&&target){const from=logo.getBoundingClientRect(),to=target.getBoundingClientRect();
          const dx=(to.left+to.width/2)-(from.left+from.width/2),dy=(to.top+to.height/2)-(from.top+from.height/2);
          const s=to.width/Math.max(1,from.width);
          logo.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(4)})`}}
    }
    if(el>=12600){finishIntro();return}
    _introTimers.push(setTimeout(tick,40))
  };
  _introTimers.push(setTimeout(tick,40))
}
/* ---------- after every render: auth layout, view fade, ticks ---------- */
if(typeof render!=='undefined'){const _render0=render;let _lastView='';
render=function(){_render0();
  if(document.querySelector('.auth-brand.draw .pen:not(.ran)')){const p=document.querySelector('.auth-brand.draw .pen');p.classList.add('ran');penRun()}
  const auth=(mode==='supa'&&(mustSignIn||!session||!ws||(RECOVERY&&session)));document.body.classList.toggle('auth',!!auth);
  if(!auth&&!_sideShineDone){_sideShineDone=true;setTimeout(sideMarkShine,450)}
  if(RECOVERY&&session&&mode==='supa'){document.getElementById('main').innerHTML=vLogin()}
  const m=document.getElementById('main'),key=ui.view+'|'+ui.id+'|'+(ui.atab||'')+'|'+(ui.ctab||'');if(key!==_lastView){m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');_lastView=key}
  for(const b of document.querySelectorAll('.seg button.ok.on'))if(!b.querySelector('.tk'))b.insertAdjacentHTML('afterbegin','<svg class="tk" viewBox="0 0 14 14" aria-hidden="true"><path pathLength="20" d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  for(const t of document.querySelectorAll('.tabs')){const on=t.querySelector('button.on');let ind=t.querySelector('.ind');if(!on){ind&&ind.remove();continue}if(!ind){ind=document.createElement('span');ind.className='ind';t.appendChild(ind);ind.style.transition='none'}const prev=t.dataset.k===t.textContent.length+'';if(!prev)ind.style.transition='none';ind.style.left=on.offsetLeft+'px';ind.style.width=on.offsetWidth+'px';t.dataset.k=t.textContent.length;if(!prev){void ind.offsetWidth;ind.style.transition=''}}
  if(ui.justTick!=null){const b=document.querySelector(`.seg button.ok.on[data-i="${ui.justTick}"]`);if(b)b.classList.add('just');ui.justTick=null}
  if(ui.justReady){for(const t of document.querySelectorAll('.tag.g'))if(/Ready to report/.test(t.textContent))t.classList.add('pop');ui.justReady=false}
  if(auth&&introShouldPlay())setTimeout(startIntro,60)};}
if(typeof ACT!=='undefined'){const _res=ACT.res;ACT.res=t=>{const a=A(),i=+t.dataset.i;if(t.dataset.v==='ok'&&a.items[i].r!=='ok')ui.justTick=i;
  const before=typeof progStatus==='function'?progStatus(a,S.clients.find(c=>c.id===a.clientId)).done:false;_res(t);
  setTimeout(()=>{const b=A();if(b&&typeof progStatus==='function'&&!before&&progStatus(b,S.clients.find(c=>c.id===b.clientId)).done){ui.justReady=true;render()}},60)};}


/* =====================================================================
   STUDIO PREVIEW (demo.html). Runs only when the preview page's hero is in the DOM, so it is a no-op in the live app.
   Rewritten 14 Dec 2026.
   Phase 1: a sticky hero. One scroll position drives everything: the copy and cards leave, the invoice stack (a fixed layer) glides into the
            sidebar's brand mark while the workspace slides up over the hero like a curtain. Lenis smooths the scroll; GSAP ScrollTrigger
            stages the reveals; without them it falls back to plain scrolling and IntersectionObserver.
   Phase 2: the glass workspace. The sample invoices are classified with the same rules as recon.js (match on supplier GSTIN +
            invoice number; "Value differs" above the tolerance; "Different month"; "Only in books"; "Only in return"; differences
            inside the tolerance are added into one rounding line), so every number on the page is worked out from the rows.
            Excel export writes real .xlsx files with SheetJS, loaded from the same CDN the app uses. The GST fetch is only simulated here:
            in the app it runs through the browser extension and the person types the CAPTCHA and OTP.        */
(function previewInit(){
  const hero=document.querySelector('[data-preview-hero]');
  if(!hero)return;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('pv2');
  if(reduce)document.documentElement.classList.add('pv2-still');
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const inr=n=>Math.round(n).toLocaleString('en-IN');
  const inr2=n=>n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
  const lakh=n=>n>=1e7?'₹'+(n/1e7).toFixed(2)+' Cr':n>=1e5?'₹'+(n/1e5).toFixed(2)+' L':'₹'+inr(n);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------------------------------------------------------------------
     SAMPLE DATA: 52 supplier invoices, in the books and on the GSTR-2B. Seeded, so it is the same every time.
     ------------------------------------------------------------------- */
  const rng=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(20260814);
  const PARTY=[['Gujarat Dyes','GD','24AAACG4417K1Z5'],['Kumar Transport','KT','24AAGFK2290M1ZQ'],['Saharan Polymers','SP','24AAMCS8812P1Z3'],['Bharat Steel','BS','24AABFB1043C1ZX'],
    ['Metro Office Supply','MO','24AAHCM7766D1ZV'],['Priya Chemicals','PC','24AACFP5081R1Z8'],['Evergreen Packaging','EP','24AADCE3320L1ZK'],['Naveen Fabrics','NF','24AAKFN6154H1Z2'],
    ['Aryan Machinery','AM','24AAJCA9027B1ZP'],['Shree Textile Mills','ST','24AAECS1188N1Z1'],['Lakshmi Dyestuff','LD','24AAFCL4410G1ZS'],['Western Power Supply','WP','24AAACW0036Q1ZG']];
  const pad=n=>String(n).padStart(2,'0');
  function sample(){
    const B=[],P=[];
    for(let i=0;i<52;i++){
      const [party,code,gstin]=PARTY[i%PARTY.length];
      const tx=Math.round((60000+Math.pow(rng(),1.6)*1350000)/10)*10,tax=Math.round(tx*.18*100)/100,day=1+((i*17)%28);
      B.push({n:code+'/'+(2000+i*29),party,gstin,d:'2026-08-'+pad(day),rp:'2026-08',tx,tax});
    }
    P.push(...B.map(b=>({...b})));
    /* the exceptions a real month has */
    B[7].tx+=23000;B[7].tax=Math.round(B[7].tx*.18*100)/100;            /* books carry more than the supplier filed */
    P[19].rp='2026-09';P[19].d='2026-09-02';                              /* supplier reported it a month late */
    B[33].tx=21600;B[33].tax=3888;P.splice(33,1);                          /* in the books, never filed by the supplier */
    P.push({n:'MO/7781',party:'Metro Office Supply',gstin:'24AAHCM7766D1ZV',d:'2026-08-26',rp:'2026-08',tx:17200,tax:3096}); /* filed, not booked */
    P[2].tax=Math.round((P[2].tax+.4)*100)/100;P[11].tax=Math.round((P[11].tax-.3)*100)/100;P[27].tax=Math.round((P[27].tax+.55)*100)/100; /* rounding */
    return{B,P};
  }
  const DATA=sample();

  /* same rules as recon.js: key = GSTIN + invoice number; taxable or tax apart by more than the tolerance = differs; other month = timing */
  function reconcile(tol){
    const key=x=>x.gstin+'|'+x.n.replace(/[^a-z0-9]/gi,'').toUpperCase();
    const pm=new Map(DATA.P.map(p=>[key(p),p])),used=new Set(),rows=[];
    for(const b of DATA.B){const k=key(b),p=pm.get(k);
      if(p){used.add(k);const dt=Math.abs(b.tx-p.tx),dx=Math.abs(b.tax-p.tax);
        rows.push({id:b.n,b,p,st:(dt>tol||dx>tol)?'diff':b.rp!==p.rp?'period':'match',dx:b.tax-p.tax})}
      else rows.push({id:b.n,b,p:null,st:'books',dx:b.tax})}
    for(const p of DATA.P)if(!used.has(key(p)))rows.push({id:p.n,b:null,p,st:'portal',dx:-p.tax});
    return rows;
  }
  const S={tol:1,filter:'all',rows:[],flags:{},rounding:{n:0,net:0},itc:0,job:{status:'done',text:'Fetched'},pipes:[]};
  const flag=id=>S.flags[id]||(S.flags[id]={raised:false,explained:false});
  const ORDER={diff:0,portal:1,books:2,period:3,match:4};
  const LABEL={match:'Matched',diff:'Value differs',period:'Different month',books:'Only in books',portal:'Only in return'};
  function compute(){
    const rows=reconcile(S.tol);S.rounding={n:0,net:0};
    for(const r of rows)if(r.st==='match'&&Math.abs(r.dx)>.004){S.rounding.n++;S.rounding.net+=r.dx}
    rows.sort((a,b)=>ORDER[a.st]-ORDER[b.st]||String((a.b||a.p).party).localeCompare((b.b||b.p).party)||a.id.localeCompare(b.id));
    S.rows=rows;S.itc=DATA.P.reduce((t,p)=>t+p.tax,0);
  }
  const cleared=r=>r.st==='match'||flag(r.id).explained;
  function stats(){
    const total=S.rows.length,matched=S.rows.filter(cleared).length,open=S.rows.filter(r=>!cleared(r));
    const unrec=open.reduce((t,r)=>t+(r.st==='period'?0:Math.abs(r.dx)),0);   /* a month's timing is not an ITC difference */
    const pct=S.itc?100*(1-unrec/S.itc):100;
    return{total,matched,open:open.length,unrec,pct};
  }

  /* ---------------------------------------------------------------------
     KPIs, with a count-up
     ------------------------------------------------------------------- */
  const KPI={};$$('.ws-kpi').forEach(k=>KPI[k.dataset.k]={el:k,kv:$('.kv',k),small:$('small',k),foot:$('.k-foot',k),meter:$('.k-meter i',k),st:$('.k-status',k),shown:0});
  let kpisPlayed=false;
  function tween(o,to,dec){
    if(reduce||!kpisPlayed){o.shown=to;o.kv.textContent=to.toFixed(dec);return}
    const from=o.shown,t0=performance.now(),dur=900;cancelAnimationFrame(o.raf);
    const step=now=>{const t=clamp((now-t0)/dur),v=lerp(from,to,1-Math.pow(1-t,3));o.shown=v;o.kv.textContent=v.toFixed(dec);if(t<1)o.raf=requestAnimationFrame(step)};
    o.raf=requestAnimationFrame(step);
  }
  function setStatus(o,cls,text){o.st.className='k-status '+cls;o.st.textContent=text;o.el.classList.toggle('warn',cls==='warn')}
  function paintKpis(){
    const s=stats(),j=S.job,done=S.pipes.filter(p=>p.st==='ok').length;
    tween(KPI.matched,s.matched,0);KPI.matched.small.textContent='/'+s.total;KPI.matched.meter.style.width=(100*s.matched/s.total)+'%';
    KPI.matched.foot.innerHTML=s.total-s.matched?'<em>'+(s.total-s.matched)+'</em> left to clear':'Every invoice agreed';
    setStatus(KPI.matched,s.total-s.matched?'warn':'ok',s.total-s.matched?'To clear':'Agreed');
    tween(KPI.itc,s.pct,1);KPI.itc.meter.style.width=s.pct+'%';
    KPI.itc.foot.innerHTML='<em>'+lakh(S.itc-s.unrec)+'</em> of <em>'+lakh(S.itc)+'</em> GSTR-2B ITC';
    setStatus(KPI.itc,s.pct>=99.5?'ok':'warn',s.pct>=99.5?'On track':'Below 99.5%');
    tween(KPI.open,s.open,0);KPI.open.small.textContent=s.open===1?'query':'queries';KPI.open.meter.style.width=(100*s.open/s.total)+'%';
    KPI.open.foot.innerHTML=s.open?'<em>₹'+inr(s.unrec)+'</em> ITC divergence':'Nothing open';
    setStatus(KPI.open,s.open?'warn':'ok',s.open?'Needs review':'Clear');
    tween(KPI.fetch,done,0);KPI.fetch.meter.style.width=(100*done/3)+'%';
    KPI.fetch.foot.textContent=j.status==='done'?'GSTR-1 · 2B · 3B · Aug 2026':j.text;
    setStatus(KPI.fetch,done===3?'ok':'warn',done===3?'Fetched':'Fetching');
    $$('[data-bind="rec-pct"]').forEach(e=>e.textContent=s.pct.toFixed(1));
    $$('[data-bind="rec-sub"]').forEach(e=>e.textContent=lakh(S.itc-s.unrec)+' of '+lakh(S.itc)+' ITC agreed');
  }
  function playKpis(){if(kpisPlayed)return;kpisPlayed=true;const s=stats(),done=S.pipes.filter(p=>p.st==='ok').length;
    const to={matched:[s.matched,0],itc:[s.pct,1],open:[s.open,0],fetch:[done,0]};
    for(const k in to){const o=KPI[k];o.shown=0;kpisPlayed=true;tween(o,to[k][0],to[k][1])}}

  /* ---------------------------------------------------------------------
     Reconciliation table
     ------------------------------------------------------------------- */
  const tbody=$('#ws-tbody'),chips=$('#chips');
  function paintChips(){
    const n=k=>k==='all'?S.rows.length:S.rows.filter(r=>r.st===k).length;
    chips.innerHTML=[['all','All'],['match','Matched'],['diff','Value differs'],['period','Different month'],['books','Only in books'],['portal','Only in return']]
      .map(([k,l])=>`<button type="button" class="ws-chip${S.filter===k?' on':''}" data-f="${k}" aria-pressed="${S.filter===k}">${l}<span class="n">${n(k)}</span></button>`).join('');
  }
  function paintTable(){
    const list=S.filter==='all'?S.rows:S.rows.filter(r=>r.st===S.filter);
    const mx=Math.max(...S.rows.map(r=>Math.max(r.b?r.b.tax:0,r.p?r.p.tax:0)));
    tbody.innerHTML=list.map((r,i)=>{
      const f=flag(r.id),x=f.explained,sup=r.b||r.p,bk=r.b?r.b.tax:0,pt=r.p?r.p.tax:0,diff=bk-pt;
      const dcls=Math.abs(diff)<=.004?'z':(r.st==='books'||r.st==='portal')?'m':'d';
      const dtxt=Math.abs(diff)<=.004?'✓ 0.00':(diff>0?'+':'−')+inr2(Math.abs(diff));
      const act=r.st==='match'&&!x?'<span class="mono" style="color:var(--txt3)">—</span>'
        :`<div class="wact"><button class="wbtn ${f.raised?'done':'raise'}" data-act="raise" data-id="${esc(r.id)}" ${f.raised?'disabled':''}>${f.raised?'Raised ✓':'Raise'}</button><button class="wbtn ${x?'done':''}" data-act="explain" data-id="${esc(r.id)}" ${x?'disabled':''}>${x?'Explained ✓':'Explain'}</button></div>`;
      return `<tr class="${x?'x':''}" style="animation:pvRow .36s var(--ease) both;animation-delay:${Math.min(i,14)*26}ms">
        <td class="mono">${esc(r.id)}</td><td><span class="sup">${esc(sup.party)}</span><span class="gst">${esc(sup.gstin)}</span></td>
        <td class="num${bk?'':' dim'}">${bk?inr2(bk):'—'}</td><td class="num${pt?'':' dim'}">${pt?inr2(pt):'—'}</td>
        <td><div class="vcell"><span class="vb book"><i style="--w:${(bk/mx).toFixed(3)}"></i></span><span class="vb port"><i style="--w:${(pt/mx).toFixed(3)}"></i></span><span class="vdelta ${dcls}">${dtxt}</span></div></td>
        <td><span class="tag ${x?'match':r.st}">${x?'Explained':LABEL[r.st]}</span></td><td>${act}</td></tr>`}).join('');
    const R=S.rounding;
    $('#rounding').innerHTML=R.n?`Rounding within ₹${S.tol}: <b>${R.n} bills</b>, net <b>${R.net>=0?'+':'−'}₹${inr2(Math.abs(R.net))}</b>. Added into one line, as in the app, so Net Diff still closes to 0.`:`No bills are being absorbed as rounding at a tolerance of ₹${S.tol}.`;
  }

  /* ---------------------------------------------------------------------
     Findings and queries
     ------------------------------------------------------------------- */
  function findings(){
    const out=S.rows.filter(r=>r.st!=='match'||flag(r.id).explained).map(r=>{
      const a=r.st==='period'?0:Math.abs(r.dx),sup=(r.b||r.p).party,f=flag(r.id);
      const sev=r.st==='period'?'lo':a>=4000?'hi':a>=1500?'md':'lo';
      const titles={diff:'value differs',books:'only in books',portal:'only in the return',period:'booked Aug, supplier filed Sep',match:'explained'};
      const detail=r.st==='diff'?'Books ITC ₹'+inr2(r.b.tax)+' · GSTR-2B ₹'+inr2(r.p.tax):r.st==='books'?'Not on the supplier\'s GSTR-1: ITC not claimable yet':r.st==='portal'?'On GSTR-2B, no entry in the books: book it or reject it':r.st==='period'?'Same amount, next month\'s return: timing only':'Management explained';
      return{id:r.id,sev,a,title:r.id+' · '+(f.explained?'explained':titles[r.st]),sup,detail,f,tm:r.st==='period'};
    }).sort((x,y)=>y.a-x.a);
    return out;
  }
  function paintFinds(){
    const L=findings(),mx=Math.max(1,...L.map(x=>x.a));
    const open=L.filter(x=>!x.f.explained).length;
    $('#finds-sub').textContent=open?open+' open · highest first · materiality is the ITC at stake':'All queries explained';
    $('#finds').innerHTML=L.map(x=>`<article class="ws-find ${x.sev}${x.f.explained?' done':''}"><div class="fh"><span class="rt">${x.sev==='hi'?'HI':x.sev==='md'?'MD':'LO'}</span><b>${esc(x.title)}</b></div>
      <div class="mat"><span class="lab">Materiality</span><span class="gauge"><i style="width:${(x.tm?6:Math.max(6,100*x.a/mx)).toFixed(0)}%"></i></span><span class="val">${x.tm?'timing':'₹'+inr(x.a)}</span></div>
      <div class="fmeta"><span>${esc(x.sup)}</span><span>${esc(x.detail)}</span><span class="st${x.f.explained?' ok':''}">${x.f.explained?'Explained':x.f.raised?'Raised · awaiting explanation':'Open'}</span></div></article>`).join('')||'<div class="ws-panel glass">Nothing to query at this tolerance.</div>';
  }
  function refresh(){paintChips();paintTable();paintFinds();paintKpis()}

  /* ---------------------------------------------------------------------
     GST fetch (simulated): the stages the real app shows, "Waiting for your sign-in" → "Working" → "Reading the files" → "Done"
     ------------------------------------------------------------------- */
  S.pipes=[{ret:'GSTR-1',fmt:'JSON',sub:'Outward supplies, Aug 2026',st:'ok',p:1,lab:'Fetched'},
           {ret:'GSTR-2B',fmt:'Excel',sub:'Auto-drafted ITC (JSON for 1,000+ documents)',st:'ok',p:1,lab:'Fetched'},
           {ret:'GSTR-3B',fmt:'Filed figures',sub:'Tax declared and paid, Aug 2026',st:'ok',p:1,lab:'Fetched'}];
  const ICO={run:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-6.2-8.5" stroke-linecap="round"/></svg>',
    ok:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
  const PST={ok:'Done',run:'Working',read:'Reading',signin:'Your sign-in',wait:'Queued'};
  function paintPipes(){
    $('#ws-pipe').innerHTML=S.pipes.map((p,i)=>`<div class="pstep ${p.st}"><span class="pnode ${p.st}">${p.st==='ok'?ICO.ok:(p.st==='run'||p.st==='read')?ICO.run:i+1}</span>
      <div class="pinfo"><b>${p.ret}<i>${p.fmt}</i></b><span class="psub">${esc(p.st==='signin'?'Type the CAPTCHA and OTP in the portal window':p.st==='ok'?p.sub:p.lab)}</span><div class="pbar"><i style="width:${Math.round((p.p||0)*100)}%"></i></div></div>
      <span class="pst ${p.st}">${PST[p.st]}</span></div>`).join('');
    const n=S.pipes.filter(p=>p.st==='ok').length,j=S.job;
    $('#job-line').textContent=j.status==='signin'?'Waiting for your sign-in':j.status==='run'?'Working · '+n+' of 3 returns':j.status==='read'?'Reading the files':'Done · 3 of 3 returns';
  }
  let fetching=false;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  async function refetch(){
    if(fetching)return;fetching=true;const btn=$('[data-act="refetch"]');btn.disabled=true;
    S.pipes.forEach(p=>{p.st='wait';p.p=0;p.lab='Queued'});S.job={status:'signin',text:'Waiting for your sign-in'};paintPipes();paintKpis();
    toast('Fetch started. In the app this opens the GST portal for you to sign in.');
    const sp=reduce?1:1;S.pipes[0].st='signin';paintPipes();await sleep(1500*sp);
    S.job={status:'run',text:'Working'};
    for(const p of S.pipes){p.st='run';p.lab='Downloading…';p.p=0;paintPipes();
      for(let k=1;k<=5;k++){await sleep(190*sp);p.p=k/5;paintPipes()}
      p.st='ok';p.p=1;p.lab='Fetched';paintPipes();paintKpis()}
    S.job={status:'read',text:'Reading the files'};paintPipes();S.pipes.forEach(p=>p.st='read');paintPipes();await sleep(700*sp);
    S.pipes.forEach(p=>{p.st='ok';p.p=1});S.job={status:'done',text:'Done'};paintPipes();refresh();
    btn.disabled=false;fetching=false;toast('All 3 returns fetched · '+S.rows.length+' documents reconciled.');
  }

  /* ---------------------------------------------------------------------
     Excel export: real .xlsx via SheetJS (same CDN as the app's needLib); falls back to CSV if it cannot load
     ------------------------------------------------------------------- */
  const XLSX_URL='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  const loadXLSX=()=>window.XLSX?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=XLSX_URL;s.onload=ok;s.onerror=()=>no(new Error('xlsx'));document.head.appendChild(s)});
  const r2=n=>Math.round(n*100)/100;
  function sheetRecon(){return[['Invoice','Supplier','GSTIN','Date','Books taxable (₹)','Books ITC (₹)','GSTR-2B taxable (₹)','GSTR-2B ITC (₹)','Difference in ITC (₹)','Status','Raised','Explained']]
    .concat(S.rows.map(r=>{const s=r.b||r.p,f=flag(r.id);return[r.id,s.party,s.gstin,s.d,r.b?r.b.tx:0,r.b?r.b.tax:0,r.p?r.p.tx:0,r.p?r.p.tax:0,r2((r.b?r.b.tax:0)-(r.p?r.p.tax:0)),LABEL[r.st],f.raised?'Yes':'',f.explained?'Yes':'']}))}
  function sheetFinds(){return[['Ref','Rating','Finding','Supplier','ITC at stake (₹)','Detail','State']]
    .concat(findings().map((x,i)=>['F-'+pad(i+1),x.sev==='hi'?'High':x.sev==='md'?'Medium':'Low',x.title,x.sup,r2(x.a),x.detail,x.f.explained?'Explained':x.f.raised?'Raised':'Open']))}
  function sheetSummary(){const s=stats();return[['Smart Auditing: GST reconciliation (sample data from the design preview)'],[],['Client','Aryan Textiles'],['Period','Aug 2026'],['Tolerance (₹)',S.tol],[],
    ['Documents reconciled',s.total],['Matched or explained',s.matched],['Open queries',s.open],['GSTR-2B ITC (₹)',r2(S.itc)],['Unreconciled ITC (₹)',r2(s.unrec)],['ITC reconciled (%)',r2(s.pct)],[],
    ['ITC reconciled % = 100 × (1 − unreconciled ITC ÷ GSTR-2B ITC). A bill reported in another month is timing, not a difference.']]}
  function sheetFetch(){return[['Return','Format','Status','Note']].concat(S.pipes.map(p=>[p.ret,p.fmt,PST[p.st],p.sub]),[['','','','Preview simulation. In the app the fetch runs through the browser extension and the person types the CAPTCHA and OTP.']])}
  const WB={full:[['Summary',sheetSummary],['Reconciliation',sheetRecon],['Findings',sheetFinds],['Fetch log',sheetFetch]],recon:[['Reconciliation',sheetRecon]],finds:[['Findings',sheetFinds]]};
  const FILE={full:'Smart Auditing - GST audit workbook - Aug 2026',recon:'Smart Auditing - GSTR-2B reconciliation - Aug 2026',finds:'Smart Auditing - Findings - Aug 2026'};
  let exporting=false;
  async function doExport(kind){
    if(exporting)return;exporting=true;
    const card=$(`.xcard[data-kind="${kind}"]`),bar=card&&$('.xbar i',card),st=card&&$('.xst',card),all=$$('.xcard'),hb=$('[data-act="export"].ws-btn');
    all.forEach(c=>c.disabled=true);if(hb)hb.disabled=true;card.classList.remove('fin');card.classList.add('busy');
    const set=(p,t)=>{bar.style.width=p+'%';st.textContent=t};
    try{
      set(8,'Loading the Excel writer…');let lib=true;try{await loadXLSX()}catch(e){lib=false}
      const sheets=WB[kind],made=[];
      for(let i=0;i<sheets.length;i++){set(18+62*i/sheets.length,'Building sheet '+(i+1)+' of '+sheets.length+': '+sheets[i][0]);await sleep(reduce?0:230);made.push([sheets[i][0],sheets[i][1]()])}
      set(88,'Writing the file…');await sleep(reduce?0:260);
      let name;
      if(lib&&window.XLSX&&XLSX.utils){const wb=XLSX.utils.book_new();
        for(const [n,rows] of made){const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=(rows[Math.min(1,rows.length-1)]||[]).map((_,j)=>({wch:Math.min(46,Math.max(10,...rows.slice(0,60).map(r=>String(r[j]??'').length)))}));XLSX.utils.book_append_sheet(wb,ws,n)}
        name=FILE[kind]+'.xlsx';XLSX.writeFile(wb,name)}
      else{const csv=made[made.length>1?1:0][1].map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\r\n');name=FILE[kind]+'.csv';
        const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
      set(100,'Saved: '+name);card.classList.remove('busy');card.classList.add('fin');
      $('#x-log').textContent='Saved '+name+' · '+made.length+' sheet'+(made.length>1?'s':'')+' · '+new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
      toast(lib?'Excel saved: '+name:'Could not load the Excel writer (offline?). Saved a CSV instead.');
    }catch(e){card.classList.remove('busy');set(0,'Download .xlsx');toast('Export failed: '+(e&&e.message||e))}
    all.forEach(c=>c.disabled=false);if(hb)hb.disabled=false;exporting=false;
  }

  /* ---------------------------------------------------------------------
     Toast and the page's own events
     ------------------------------------------------------------------- */
  const toastEl=$('#pv-toast');let toastT;
  function toast(m){toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('show'),3200)}
  let lenis=null;
  function goTo(sel){const el=typeof sel==='string'?$(sel):sel;if(!el)return;
    if(lenis)lenis.scrollTo(el,{offset:sel==='#workspace'?0:-16,duration:1.25});else el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-f],[data-act],[data-go],.ws-nav a');if(!t||!document.body.contains(t))return;
    if(t.dataset.f){S.filter=t.dataset.f;paintChips();paintTable();return}
    if(t.dataset.go){goTo(t.dataset.go);return}
    if(t.matches('.ws-nav a')){e.preventDefault();goTo('#'+t.dataset.sec);return}
    const a=t.dataset.act,id=t.dataset.id;
    if(a==='raise'){flag(id).raised=true;paintTable();paintFinds();toast('Finding raised for '+id+', added to the findings list.')}
    else if(a==='explain'){flag(id).explained=true;paintChips();paintTable();paintFinds();paintKpis();toast('Marked explained: '+id+'. Cleared from the open queries.')}
    else if(a==='refetch')refetch();
    else if(a==='export')doExport(t.dataset.kind);
  });
  $('#tol').addEventListener('input',e=>{const v=Math.max(0,Math.min(5,parseFloat(e.target.value)||0));S.tol=v;compute();refresh()});

  compute();paintPipes();refresh();

  /* ---------------------------------------------------------------------
     PHASE 1: one subject. A stack of invoices under a magnifier, drawn from markup so it is sharp at any size.
     The lens shows the same stack at 1.8x, so it really magnifies.
     ------------------------------------------------------------------- */
  const FRONT=[[62,26],[74,20],[55,30],[70,22],[48,34],[66,24],[58,30],[72,20]];
  function artHTML(){
    const rw=(r,i)=>'<div class="rw'+(i===2?' ok':i===5?' q':'')+'">'+(i===2?'<s></s>':'')+'<i style="width:'+r[0]+'%"></i><b style="width:'+r[1]+'%"></b></div>';
    return '<div class="sheet s1"></div><div class="sheet s2"></div><div class="sheet s3"><div class="sh-top"><span>TAX INVOICE</span><em>GSTR-2B</em></div>'+FRONT.map(rw).join('')+'<div class="sh-foot"><span>ITC AGREED</span><b>99.8%</b></div></div>';
  }
  const artEl=$('#cp-art'),magEl=$('#lens-mag');
  artEl.innerHTML=artHTML();magEl.innerHTML=artHTML();
  const flier=$('#flier'),tilt=$('.cp-tilt',flier),lensEl=$('.cp-lens',flier);
  const extras=[$('.cp-glow',flier),lensEl,...$$('.s1,.s2',artEl)];
  const stage=$('#hero-stage'),mark=$('#ws-mark'),copy=$('.hero-copy'),tel=$('#hero-tel'),cards=$$('.tel-card'),cv=null;
  const CP=460,LR=92,K=1.8;
  let home={cx:0,cy:0,s:1},heroH=hero.offsetHeight||innerHeight;const mouse={x:0,y:0,tx:0,ty:0};
  if(reduce)hero.appendChild(tel);
  function measure(){heroH=hero.offsetHeight||innerHeight;const r=stage.getBoundingClientRect();home={cx:r.left+r.width/2,cy:r.top+r.height/2,s:r.width/CP}}
  addEventListener('resize',measure);addEventListener('load',measure);measure();
  if(window.ResizeObserver)new ResizeObserver(measure).observe(hero);
  addEventListener('pointermove',e=>{mouse.tx=(e.clientX/innerWidth-.5)*2;mouse.ty=(e.clientY/innerHeight-.5)*2},{passive:true});

  /* ---------------------------------------------------------------------
     The scroll scrub: one number, p = scrolled / hero height, drives the whole opening.
     The copy and cards leave first, then the stack glides into the sidebar's brand mark as the workspace rises over it.
     ------------------------------------------------------------------- */
  let heroOff=false;
  function scrub(p,t){
    const pc=clamp(p,0,1.2);
    const c1=clamp(pc/.42);copy.style.opacity=(1-c1).toFixed(3);copy.style.transform='translate3d(0,'+(-64*c1).toFixed(1)+'px,0)';
    tel.style.opacity=(1-clamp(pc/.4)).toFixed(3);tel.classList.toggle('dead',pc>.34);
    cards.forEach((c,i)=>c.style.transform='translate3d('+(mouse.x*(6+i*5)).toFixed(1)+'px,'+(mouse.y*(4+i*4)-pc*(60+i*56)).toFixed(1)+'px,0)');
    const tt=ease(clamp((pc-.05)/.85)),m=mark.getBoundingClientRect(),es=(m.height||36)/372;
    const mx=(m.left||0)+(m.width||36)/2,my=(m.top||0)+(m.height||36)/2;
    const cx=lerp(home.cx,mx,tt),cy=lerp(home.cy,my,tt)-Math.sin(Math.PI*tt)*46,s=lerp(home.s,es,tt);
    flier.style.transform='translate3d('+(cx-230*s).toFixed(2)+'px,'+(cy-230*s).toFixed(2)+'px,0) scale('+s.toFixed(4)+')';
    const rx=(1-tt)*(-mouse.y*6+Math.sin(t*.6)*1.4),ry=(1-tt)*(mouse.x*9+Math.cos(t*.5)*1.8);
    tilt.style.transform='perspective(1100px) rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)';
    const ex=(1-clamp(tt*2.4)).toFixed(3);for(const e of extras)e.style.opacity=ex;
    /* the lens drifts slowly over the stack and follows the pointer */
    const a=t*.5;let lx=(.58+.1*Math.sin(a)+mouse.x*.05)*CP,ly=(.5+.08*Math.sin(a*1.3+1)+mouse.y*.04)*CP;
    lx=lerp(lx,.64*CP,clamp(pc*2.4));ly=lerp(ly,.52*CP,clamp(pc*2.4));
    lensEl.style.transform='translate3d('+lx.toFixed(1)+'px,'+ly.toFixed(1)+'px,0)';
    magEl.style.transform='translate3d('+(LR-lx*K).toFixed(1)+'px,'+(LR-ly*K).toFixed(1)+'px,0) scale('+K+')';
    const landed=pc>=1;flier.classList.toggle('off',landed);mark.classList.toggle('landed',landed);
    heroOff=pc>=1.02;hero.classList.toggle('covered',heroOff);
  }
  function frame(now){
    if(lenis)lenis.raf(now);
    mouse.x+=(mouse.tx-mouse.x)*.07;mouse.y+=(mouse.ty-mouse.y)*.07;
    const y=lenis?lenis.scroll:window.scrollY;
    scrub(y/heroH,now/1000);
    requestAnimationFrame(frame)}

  /* ---------------------------------------------------------------------
     Scroll infrastructure: Lenis + ScrollTrigger when present, plain scrolling otherwise
     ------------------------------------------------------------------- */
  const hasST=!!(window.gsap&&window.ScrollTrigger);
  if(!reduce&&window.Lenis){try{lenis=new Lenis({duration:1.15,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t)),smoothWheel:true});if(hasST)lenis.on('scroll',ScrollTrigger.update)}catch(e){lenis=null}}
  const reveal=el=>{if(!el.classList.contains('in')){el.classList.add('in');if(el.id==='kpis')setTimeout(playKpis,250)}};
  const revs=$$('.ws-reveal');
  if(reduce){revs.forEach(el=>el.classList.add('in'));playKpis()}
  else if(hasST){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.batch(revs,{start:'top 90%',once:true,onEnter:els=>els.forEach((el,i)=>setTimeout(()=>reveal(el),i*90))})}
  else if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){reveal(en.target);io.unobserve(en.target)}}),{rootMargin:'0px 0px -10% 0px'});revs.forEach(el=>io.observe(el))}
  else revs.forEach(reveal);

  /* the sidebar follows the section on screen */
  const links=$$('.ws-nav a'),secs=links.map(a=>$('#'+a.dataset.sec));
  if('IntersectionObserver' in window){const so=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.dataset.sec===en.target.id))}),{rootMargin:'-35% 0px -55% 0px'});secs.forEach(s=>s&&so.observe(s))}

  if(reduce){scrub(0,0)}else requestAnimationFrame(frame);
  window.__pv={state:S,stats,scrub:()=>lastP,goTo};   /* a handle for tests and for poking at the preview in the console */
})();
