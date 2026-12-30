'use strict';
const app=document.getElementById('app'),raf=requestAnimationFrame;
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const i in a){const v=a[i];if(v==null||v===false)continue;if(i=='cl')e.className=v;else if(i.startsWith('on'))e[i]=v;else if(i=='html')e.innerHTML=v;else e.setAttribute(i,v)}for(const c of k.flat())if(c!=null&&c!==false)e.append(typeof c=='string'?c.replace(/'/g,'’'):c);return e};
const svg=(p,w=1.6)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const COCHE=svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2.4);
/* ---- stockage : tout reste sur le téléphone ---- */
const bd=new Promise((ok,ko)=>{const r=indexedDB.open('nectar',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const op=async(m,f)=>{const b=await bd;return new Promise((ok,ko)=>{const t=b.transaction('k',m),r=f(t.objectStore('k'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>ko(t.error)})};
const lire=k=>op('readonly',s=>s.get(k)),ecrire=(k,v)=>op('readwrite',s=>s.put(v,k));
let E={theme:'sombre',faits:[],obj:{},regle:{},ratés:0,attente:0};
try{Object.assign(E,JSON.parse(localStorage.getItem('etat')||'{}'))}catch(e){}
const garde=()=>localStorage.setItem('etat',JSON.stringify(E));
/* ---- chiffrement ---- */
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function cle(mot,sel,it){const b=await crypto.subtle.importKey('raw',new TextEncoder().encode(mot),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:sel,iterations:it,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const ouvrir=async(c,mot)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:c.iv},await cle(mot,c.sel,c.it),c.d)));
async function sceller(o,mot){const sel=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=600000;return{sel,iv,it,d:await crypto.subtle.encrypt({name:'AES-GCM',iv},await cle(mot,sel,it),new TextEncoder().encode(JSON.stringify(o)))}}
/* ---- dates : la journée change à 4 h ---- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const auj=()=>iso(new Date(Date.now()-4*36e5));
const jourN=()=>Math.round(Date.parse(auj()+'T12:00:00Z')/864e5);
const MOIS='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
const beau=d=>{const[j,m,a]=d.split('/');return`${+j==1?'1er':+j} ${MOIS[m-1]} ${a}`};
const soir=()=>{const h=new Date().getHours();return h>=18||h<4};
const melange=l=>{l=[...l];for(let i=l.length;i>1;){const j=Math.random()*i--|0;[l[i],l[j]]=[l[j],l[i]]}return l};
const taille=t=>t.length<=44?' g':t.length<=100?' m':'';

let O=null,I=null,pages,onglets=[],lune=0; // O : ouvert, I : intime (déverrouillé, en mémoire seulement)
function theme(){const t=E.theme=='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'clair':'sombre'):E.theme;document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t=='clair'?'#e4e3f4':'#05040d';Ciel.tout()}
matchMedia('(prefers-color-scheme:light)').addEventListener('change',()=>E.theme=='auto'&&theme());

/* ---- défi : un jour réussi fait avancer, un jour raté ne fait rien perdre ---- */
const defiFait=()=>E.faits.includes(auj());
const defiJour=()=>Math.min(29,E.faits.length-(defiFait()?1:0));
const bascule=(l,v)=>{const i=l.indexOf(v);i<0?l.push(v):l.splice(i,1)};
const rond=(on,nom,f)=>{const b=el('button',{cl:'rond','aria-pressed':String(!!on),'aria-label':nom,html:COCHE});b.onclick=()=>{const v=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',String(v));navigator.vibrate?.(12);f(v)};return b};
const phase=()=>Ciel.phase(Math.min(30,E.faits.length)/30);

function blocJour(){
 const z=el('div',{cl:'jour'}),j=auj(),fini=E.faits.length>=30&&!defiFait(),n=defiJour(),d=O.defi[n];
 z.append(fini?el('div',{cl:'ligne'},el('button',{cl:'txt',onclick:vueDefi},el('b',{},'Défi terminé'),el('small',{},'La lune est pleine. Regarde ton suivi.'))):
  el('div',{cl:'ligne'},el('button',{cl:'txt',onclick:()=>vueDefi()},el('b',{},d[0]),el('small',{},defiFait()?`Jour ${n+1} sur 30, c'est fait`:`Défi, jour ${n+1} sur 30`)),
   rond(defiFait(),'Défi du jour fait',()=>{bascule(E.faits,j);garde();phase();refaire()})));
 const o=E.obj[j];
 z.append(el('div',{cl:'ligne'},el('button',{cl:'txt',onclick:vueObjectif},el('b',{},o?.t||'Écris ton objectif'),el('small',{},'Ton objectif du jour')),
  o?.t&&rond(o.ok,'Objectif du jour fait',v=>{o.ok=v;garde()})));
 if(soir()){const r=O.regles[jourN()%10];z.append(el('div',{cl:'ligne'},el('button',{cl:'txt',onclick:()=>va(0,jourN()%10)},el('b',{},r.t),el('small',{},"Tu l'as appliquée aujourd'hui ?")),rond(E.regle[j],"Règle appliquée aujourd'hui",v=>{v?E.regle[j]=1:delete E.regle[j];garde()})))}
 return z}
function refaire(){const a=document.querySelector('.accueil .jour');a&&a.replaceWith(blocJour())}

const lireNote=n=>el('button',{onclick:()=>avecCode(()=>vueNote(n))},'Lire la note');
const carte=(q,...av)=>el('section',{cl:'carte'},...av,el('p',{cl:'phrase'+taille(q.t)},q.t),el('div',{cl:'pied'},el('span',{},beau(q.d)),lireNote(q.n)));
const mot=(t,s)=>el('section',{cl:'carte'},el('p',{cl:'phrase m'},t),el('p',{cl:'origine'},s));

function pageRegles(){return el('div',{cl:'page'},O.regles.map((r,i)=>el('section',{cl:'carte'},el('div',{cl:'num'},String(i+1)),el('h2',{cl:'phrase'+taille(r.t)},r.t),r.s?el('p',{cl:'origine'},`« ${r.s} »`):null,r.n?el('div',{cl:'pied'},el('span',{},beau(r.d)),lireNote(r.n)):el('div',{cl:'pied'}))))}
function pageNectar(){
 const pos=O.nectar.filter(q=>q.a&&q.t!=E.vu),h=pos[Math.random()*pos.length|0];E.vu=h.t;garde();
 const p=el('div',{cl:'page'},el('section',{cl:'carte accueil'},el('p',{cl:'phrase'+taille(h.t)},h.t),blocJour()));
 melange(O.nectar.filter(q=>q!==h)).forEach((q,i)=>{p.append(carte(q));if(i==9)p.append(mot("C'est bon, tu as ta dose.","Pose le téléphone et applique une seule chose de ce que tu viens de lire. Le reste sera là ce soir."))});
 p.append(mot('Tu as tout lu.',"L'ordre change à chaque ouverture."));return p}
function pageOublies(){
 const p=el('div',{cl:'page'});
 if(!I){p.append(clavier('Tes passages intimes','Entre ton code',async c=>{I=await deverrouille(c);if(!I)return false;remplaceOublies();return true}));return p}
 const ou=[];p.append(el('section',{cl:'carte'},el('p',{cl:'origine'},'À qui tu penses ?'),el('div',{cl:'noms'},I.gens.map((g,i)=>el('button',{onclick:()=>p.scrollTo({top:ou[i]*p.clientHeight,behavior:'smooth'})},g.nom)))));
 let k=1;I.gens.forEach(g=>{ou.push(k);g.l.forEach(q=>{k++;p.append(carte(q,el('button',{cl:'qui','aria-label':g.nom+', revenir aux noms',onclick:()=>p.scrollTo({top:0,behavior:'smooth'})},g.nom)))})});
 return p}
function suit(p){p.addEventListener('scroll',bouge,{passive:true});return p}
function remplaceOublies(){const n=suit(pageOublies());pages.children[2].replaceWith(n)}
let prevu;function bouge(){if(prevu)return;prevu=raf(()=>{prevu=0;if(!pages)return;const w=pages.clientWidth,x=pages.scrollLeft/w,i=Math.round(x);Ciel.bouge(x,pages.children[i]?.scrollTop||0);onglets.forEach((b,k)=>b.setAttribute('aria-current',String(k==i)))})}
function va(i,c){pages.scrollTo({left:i*pages.clientWidth,behavior:'smooth'});if(c!=null){const p=pages.children[i];p.scrollTo({top:c*p.clientHeight})}}

function principal(){
 onglets=['Règles','Nectar','Oubliés'].map((t,i)=>el('button',{onclick:()=>{const p=pages.children[i];if(Math.round(pages.scrollLeft/pages.clientWidth)==i)p.scrollTo({top:0,behavior:'smooth'});va(i)}},t));
 pages=el('div',{cl:'pages'},suit(pageRegles()),suit(pageNectar()),suit(pageOublies()));
 app.replaceChildren(pages,el('nav',{'aria-label':'Écrans'},onglets,el('button',{cl:'plus','aria-label':'Notes, défi et réglages',onclick:menu,html:svg('<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4a8.6 8.6 0 0 1 0 17.2 11 11 0 0 0 0-17.2z" fill="currentColor"/>')})));
 pages.scrollLeft=pages.clientWidth;pages.addEventListener('scroll',bouge,{passive:true});phase();bouge();lune=auj()+soir()}
addEventListener('resize',()=>{if(pages){const i=onglets.findIndex(b=>b.getAttribute('aria-current')=='true');pages.scrollLeft=i*pages.clientWidth}});

/* ---- code ---- */
async function deverrouille(c){try{const r=await ouvrir(await lire('coffre'),c);E.ratés=0;garde();r.notes.forEach(n=>n.r=plat(n.t+' '+n.x));return r}catch(e){E.ratés++;if(E.ratés>=5)E.attente=Date.now()+Math.min(36e5,3e4*2**(E.ratés-5));garde();return null}}
function clavier(titre,sous,valide){
 let v='',occ=false;const p=el('p',{role:'status'},sous),pts=el('div',{cl:'points'},Array.from({length:6},()=>el('i')));
 const maj=()=>[...pts.children].forEach((d,i)=>d.classList.toggle('on',i<v.length));
 const tape=async k=>{if(occ)return;const r=E.attente-Date.now();if(r>0){p.textContent=`Trop d'essais. Réessaie dans ${r>6e4?Math.ceil(r/6e4)+' min':Math.ceil(r/1e3)+' s'}.`;return}
  if(k=='<')v=v.slice(0,-1);else if(v.length<6)v+=k;maj();if(v.length<6)return;occ=true;p.textContent='Un instant…';const ok=await valide(v);v='';occ=false;
  if(ok===false){p.textContent='Ce code ne marche pas. Réessaie.';pts.classList.add('secoue');setTimeout(()=>pts.classList.remove('secoue'),320)}else if(typeof ok=='string')p.textContent=ok;maj()};
 return el('section',{cl:'code'},el('h2',{},titre),p,pts,el('div',{cl:'touches'},[1,2,3,4,5,6,7,8,9].map(n=>el('button',{onclick:()=>tape(n)},String(n))),el('span'),el('button',{onclick:()=>tape(0)},'0'),el('button',{cl:'nu',onclick:()=>tape('<')},'Effacer')))}
function avecCode(f){if(I)return f();const z=feuille('');z.corps.append(clavier('Tes notes sont verrouillées','Entre ton code',async c=>{I=await deverrouille(c);if(!I)return false;remplaceOublies();z.ferme();f();return true}));z.corps.firstChild.style.height='100%'}
function verrouille(){if(!I)return;I=null;document.querySelectorAll('.feuille.secret').forEach(f=>f.remove());if(pages)remplaceOublies()}
let parti=0;
document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('cache',document.hidden&&!!I);
 if(document.hidden)parti=Date.now();else{if(Date.now()-parti>6e4)verrouille();if(pages&&(lune!==auj()+soir()||Date.now()-parti>18e5)&&!document.querySelector('.feuille'))principal()}});

/* ---- feuilles ---- */
function feuille(titre,o={}){
 const avant=document.activeElement,corps=el('div',{cl:'corps'}),f=el('div',{cl:'feuille'+(o.secret?' secret':''),role:'dialog','aria-modal':'true','aria-label':titre||'Code'});
 const ferme=()=>{f.remove();o.fin?.();avant?.isConnected&&avant.focus({preventScroll:true})};
 f.append(el('div',{cl:'tete'},el('button',{onclick:ferme},o.retour||'Fermer'),o.droite||null),corps);if(titre)corps.append(el('h1',{tabindex:'-1'},titre));
 app.append(f);(corps.querySelector('h1')||f.querySelector('button')).focus({preventScroll:true});return{corps,ferme,f}}
addEventListener('keydown',e=>{if(e.key=='Escape'){const m=document.querySelector('.menu');if(m)return m.remove();[...document.querySelectorAll('.feuille')].pop()?.querySelector('.tete button').click()}});
function menu(){const m=el('div',{cl:'menu',onclick:e=>e.target==m&&m.remove()}),b=(t,f)=>el('button',{onclick:()=>{m.remove();f()}},t);m.append(el('div',{role:'dialog','aria-label':'Menu'},b('Mes notes',()=>avecCode(vueNotes)),b('Mon suivi',()=>vueDefi()),b('Réglages',vueReglages)));app.append(m);m.querySelector('button').focus({preventScroll:true})}

function vueObjectif(){const z=feuille("L'objectif du jour"),j=auj(),i=el('input',{cl:'champ',maxlength:'60',placeholder:'Une seule chose, faisable aujourd’hui','aria-label':'Objectif du jour',enterkeyhint:'done',autocomplete:'off'});i.value=E.obj[j]?.t||'';
 const ok=()=>{const t=i.value.trim();if(t)E.obj[j]={t,ok:E.obj[j]?.t==t&&E.obj[j].ok};else delete E.obj[j];garde();refaire();z.ferme()};i.onkeydown=e=>e.key=='Enter'&&ok();
 z.corps.append(i,el('p',{},'Petit et précis. Une petite victoire cochée vaut mieux qu’un grand plan.'),el('button',{cl:'gros',onclick:ok},'Garder cet objectif'));i.focus()}

function vueDefi(){
 const z=feuille('30 jours pour retrouver ton souffle'),c=z.corps,act=defiJour(),nb=E.faits.length,det=el('div');
 const g=el('div',{cl:'lunes'}),montre=i=>{const d=O.defi[i];[...g.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k==i)));det.replaceChildren(el('h3',{},`Jour ${i+1} : ${d[0]}`),el('p',{cl:'fort'},d[1]))};
 O.defi.forEach((d,i)=>g.append(el('button',{cl:(i<nb?'fait ':'')+(i==act?'auj ':'')+(d[2]?'leger':''),'aria-label':`Jour ${i+1}${i<nb?', fait':''}${d[2]?', léger':''}`,onclick:()=>montre(i)},el('i'),String(i+1))));
 c.append(el('p',{},nb?`${nb} ${nb>1?'jours faits':'jour fait'} sur 30. Un jour raté ne remet rien à zéro, tu reprends où tu en étais.`:'Un jour coché allume un bout de lune. Un jour raté ne remet rien à zéro.'),g,el('p',{},'Les cercles en pointillés sont les jours légers.'),det,el('h3',{},'Avant de commencer'),el('p',{},O.prudence));montre(act);
 const t=new Date(auj()+'T12:00'),l=[];for(let i=29;i>=0;i--){const d=new Date(t);d.setDate(d.getDate()-i);l.push(iso(d))}
 const s=(n,f)=>el('div',{cl:'rang'},n,el('span',{},`${l.filter(f).length} sur 30`));
 c.append(el('h3',{},'Tes 30 derniers jours'),s('Défi',d=>E.faits.includes(d)),s('Objectif du jour',d=>E.obj[d]?.ok),s('Règle appliquée',d=>E.regle[d]));
 if(nb>=30)c.append(el('button',{cl:'gros',onclick:()=>{if(confirm('Recommencer le défi au jour 1 ? La lune repart de zéro.')){E.faits=[];garde();phase();refaire();z.ferme()}}},'Refaire le défi'))}

const plat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'").toLowerCase();
function vueNotes(){
 const z=feuille('Mes notes',{secret:1}),q=el('input',{cl:'champ',type:'search',placeholder:'Chercher un mot','aria-label':'Chercher dans mes notes',autocomplete:'off',autocorrect:'off',enterkeyhint:'search'}),r=el('div',{cl:'liste'});let cat=null,max=60;
 const extrait=(n,ms)=>{const s=n.x.replace(/\s+/g,' '),e=el('small');if(!ms.length){e.textContent=s.slice(0,110);return e}
  const p=plat(s),pareil=p.length==s.length,i=pareil?p.indexOf(ms[0]):-1;if(i<0){e.textContent=s.slice(0,110);return e}const a=Math.max(0,i-45);e.append((a?'…':'')+s.slice(a,i),el('mark',{},s.slice(i,i+ms[0].length)),s.slice(i+ms[0].length,i+80));return e};
 const fais=()=>{const ms=plat(q.value).split(/\s+/).filter(Boolean);r.replaceChildren();
  if(!ms.length&&!cat){for(const k in I.cats){const n=I.notes.filter(x=>x.c==k).length;n&&r.append(el('button',{onclick:()=>{cat=k;max=60;fais();z.corps.scrollTop=0}},I.cats[k],el('span',{},String(n))))}return}
  if(cat)r.append(el('button',{cl:'lien',onclick:()=>{cat=null;fais()}},I.cats[cat],el('span',{},'Toutes les catégories')));
  const l=I.notes.filter(n=>(!cat||n.c==cat)&&ms.every(m=>n.r.includes(m)));
  r.append(el('p',{role:'status'},l.length?`${l.length} ${l.length>1?'notes':'note'}`:'Aucune note avec ces mots. Essaie un seul mot, ou une autre orthographe.'));
  l.slice(0,max).forEach(n=>r.append(el('button',{cl:'note',onclick:()=>vueNote(n.n)},n.t,el('small',{},beau(n.d)),extrait(n,ms))));
  if(l.length>max)r.append(el('button',{onclick:()=>{max+=100;fais()}},'Voir plus'))};
 let tm;q.oninput=()=>{clearTimeout(tm);max=60;tm=setTimeout(fais,120)};z.corps.append(q,r);fais()}
function vueNote(n){const x=I.notes.find(k=>k.n==n);if(!x)return;const z=feuille(x.t,{secret:1,retour:'Retour'});z.corps.append(el('p',{},`${beau(x.d)}, ${I.cats[x.c]}`),el('div',{cl:'texte'},x.x))}

function vueReglages(){
 const z=feuille('Réglages'),c=z.corps,ch=el('div',{cl:'choix',role:'group','aria-label':'Apparence'});
 [['auto','Auto'],['sombre','Sombre'],['clair','Clair']].forEach(([k,t])=>ch.append(el('button',{'aria-pressed':String(E.theme==k),onclick:e=>{E.theme=k;garde();theme();[...ch.children].forEach(b=>b.setAttribute('aria-pressed',String(b==e.currentTarget)))}},t)));
 const b=(t,f,k='')=>el('button',{cl:'rang '+k,onclick:f},t);
 c.append(el('h3',{},'Apparence'),ch,el('h3',{},'Rappels de 9 h et 23 h'),el('ol',{cl:'pas'},["Ouvre l'app Rappels de l'iPhone et crée « 5 minutes pour moi ».",'Touche le i, active la date et l’heure, mets 9:00.','Dans Répéter, choisis Tous les jours.','Fais pareil avec 23:00.'].map(t=>el('li',{},t))),
 el('h3',{},'Tes notes'),b('Verrouiller maintenant',()=>{verrouille();z.ferme()}),b('Changer mon code',()=>avecCode(()=>nouveauCode(I,z.ferme))),b('Importer un nouveau fichier',()=>{z.ferme();accueil(true)}),
 b('Tout effacer de ce téléphone',async()=>{if(!confirm('Effacer tes notes et ton suivi de ce téléphone ? Le suivi ne pourra pas être récupéré.'))return;await op('readwrite',s=>s.clear());localStorage.clear();location.reload()},'danger'),
 el('p',{},'Tes notes sont chiffrées et ne quittent pas ce téléphone. Code oublié : réimporte ton fichier, tu en choisiras un nouveau.'))}

/* ---- premier lancement ---- */
function nouveauCode(intime,suite){
 const z=feuille('');let un=null;const k=clavier('Choisis ton code','6 chiffres, pas ta date de naissance',async v=>{if(!un){if(/^(\d)\1+$|^123456$|^654321$/.test(v))return 'Trop facile à deviner, choisis-en un autre.';un=v;k.querySelector('h2').textContent='Encore une fois';return 'Retape le même code'}
  if(v!==un){un=null;k.querySelector('h2').textContent='Choisis ton code';return 'Les deux codes sont différents. Recommence.'}
  const net={...intime,notes:intime.notes.map(({r,...n})=>n)};await ecrire('coffre',await sceller(net,v));E.ratés=0;E.attente=0;garde();z.ferme();suite();return true});k.style.height='100%';z.corps.append(k)}
function accueil(maj){
 const pose=navigator.standalone||matchMedia('(display-mode:standalone)').matches,ios=/iPhone|iPad/.test(navigator.userAgent);pages=null;
 const d=el('div',{cl:'debut'});app.replaceChildren(d);
 if(ios&&!pose){d.append(el('h1',{},'Ajoute-moi à ton écran d’accueil'),el('ol',{cl:'pas'},['Touche Partager dans Safari.','Choisis « Sur l’écran d’accueil », puis Ajouter.','Ouvre l’appli depuis sa nouvelle icône.'].map(t=>el('li',{},t))));return}
 const f=el('input',{type:'file','aria-label':'Fichier de notes',hidden:'hidden'}),nom=el('button',{cl:'gros',onclick:()=>f.click()},'Choisir mon fichier'),err=el('p',{cl:'err',role:'alert'}),m=el('input',{cl:'champ',type:'text',placeholder:'xxxx-xxxx-xxxx-xxxx','aria-label':'Phrase d’import',autocapitalize:'none',autocomplete:'off',autocorrect:'off',spellcheck:'false'});
 let pk=null;const go=el('button',{cl:'gros',disabled:'disabled'},'Ouvrir mes notes');
 f.onchange=async()=>{err.textContent='';try{const j=JSON.parse(await f.files[0].text());if(j.f!='nectar1')throw 0;pk={it:j.it,sel:b64(j.sel),iv:b64(j.iv),d:b64(j.d)};nom.replaceWith(m);m.after(go);d.querySelector('p').textContent='Tape ta phrase d’import. Elle est à côté du fichier, sur ton Mac.';go.disabled=false;m.focus()}catch(e){err.textContent='Ce n’est pas le bon fichier. Il s’appelle « mes-notes.nectar ».'}};
 go.onclick=async()=>{go.disabled=true;err.textContent='';let P;try{P=await ouvrir(pk,m.value.trim().toLowerCase())}catch(e){err.textContent='La phrase ne correspond pas. Vérifie les tirets.';go.disabled=false;return}
  go.disabled=false;nouveauCode(P.intime,async()=>{await ecrire('ouvert',P.ouvert);navigator.storage?.persist?.();O=P.ouvert;I=null;principal()})};
 d.append(el('h1',{},maj?'Nouveau fichier':'Prêt quand tu l’es'),el('p',{},'Choisis le fichier « mes-notes.nectar ». Il est lu ici, sur ton téléphone, et n’est envoyé nulle part.'),f,nom,err);
 if(maj)d.append(el('button',{cl:'lien',onclick:principal},'Annuler'))}

(async()=>{if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
 theme();await document.fonts.load('300 30px Outfit').catch(()=>{});O=await lire('ouvert');O?principal():accueil()})();
