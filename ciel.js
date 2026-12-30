// Le ciel : nébuleuse, étoiles, astres gravés à l'encre, crête enneigée, neige.
const Ciel=(()=>{
const $=id=>document.getElementById(id),F=$('fond'),A=$('astres'),N=$('neige');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,D,clair,part=0,px=1,sy=0,premier=true,tour=0;
const rnd=s=>()=>(s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296);
const ha=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const li=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
function vn(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z),f=k=>li(li(ha(X,Y,Z+k),ha(X+1,Y,Z+k),u),li(ha(X,Y+1,Z+k),ha(X+1,Y+1,Z+k),u),v);return li(f(0),f(1),w)}
function fbm(x,y,z,o=5){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s}
const taille=(c,w,h)=>{c.width=w*D;c.height=h*D;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.setTransform(D,0,0,D,0,0);return g};
const PF=.25,PA=1; // parallaxe : fond, astres
function fond(){
 const w=Math.ceil(W*(1+2*PF)),h=H+60,g=taille(F,w,h),q=5,nw=Math.ceil(w/q),nh=Math.ceil(h/q),t=document.createElement('canvas');t.width=nw;t.height=nh;
 const c=t.getContext('2d'),im=c.createImageData(nw,nh),d=im.data;
 for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
  const u=x*q/210,v=y*q/210,wx=fbm(u+9,v,1,3)*1.6,n=fbm(u*1.1+wx,v*1.1+wx,4),m=fbm(u*.7,v*.7+wx,11,4),b=y/nh;
  let k=Math.max(0,(n-.42)*3.1)*(1-Math.abs(b-.42)*1.05);k=Math.min(1,k);const vio=Math.min(1,Math.max(0,(m-.3)*2.6)),i=(y*nw+x)*4;
  if(clair){d[i]=232-k*44*(1-vio*.5);d[i+1]=231-k*46;d[i+2]=246-k*8}
  else{d[i]=5+k*li(22,96,vio);d[i+1]=4+k*li(52,44,vio);d[i+2]=13+k*li(128,176,vio)}
  d[i+3]=255}
 c.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(t,0,0,w,h);
 const r=rnd(7),nb=Math.round(w*h/(clair?5200:1500));
 for(let i=0;i<nb;i++){const x=r()*w,y=r()*h,s=Math.pow(r(),5)*1.5+.35;g.globalAlpha=clair?.35*r():.25+.75*r();g.fillStyle=clair?'#4b3fa0':r()<.2?'#b8adff':'#fff';g.beginPath();g.arc(x,y,s,0,7);g.fill()}
 g.globalAlpha=1}
// Astre gravé : des latitudes dont l'épaisseur suit la lumière
function astre(g,cx,cy,R,o){
 const e=clair?'#2a2158':'#e9e6fb',L=o.l,pas=o.pas||3,t=o.t??.5,ro=o.ro??-.35,ct=Math.cos(t),st=Math.sin(t),cr=[],r=rnd(o.g||3);
 for(let i=0;i<(o.cr??30);i++){const a=r()*6.283,z=r()*1.8-.8,s=Math.sqrt(Math.max(0,1-z*z));cr.push([s*Math.cos(a),s*Math.sin(a),z,.035+r()*r()*.17])}
 g.save();g.translate(cx,cy);
 if(o.halo){const h=g.createRadialGradient(0,0,R*.8,0,0,R*2);h.addColorStop(0,clair?'rgba(255,255,255,.75)':'rgba(140,120,255,.34)');h.addColorStop(1,clair?'rgba(255,255,255,0)':'rgba(90,70,220,0)');g.fillStyle=h;g.beginPath();g.arc(0,0,R*2,0,7);g.fill()}
 g.rotate(ro);if(o.anneau)anneau(g,R,e,-1);
 const ov=g.createRadialGradient(L[0]*R*.7,L[1]*R*.7,0,0,0,R*1.25);ov.addColorStop(0,clair?'#fff':'#1c1645');ov.addColorStop(1,clair?'#eceafa':'#070516');g.fillStyle=ov;g.beginPath();g.arc(0,0,R,0,7);g.fill();
 g.strokeStyle=e;g.globalAlpha=clair?.8:.4;g.lineWidth=.8;g.stroke();g.globalAlpha=1;
 const n=Math.round(Math.PI*R/pas),lat=[];for(let i=1;i<n;i++)lat.push(-Math.PI/2+Math.PI*i/n);
 const lx=L[0]*Math.cos(ro)+L[1]*Math.sin(ro),ly=-L[0]*Math.sin(ro)+L[1]*Math.cos(ro),lz=L[2];
 const trace=f=>{const cf=Math.cos(f),y0=Math.sin(f),dl=Math.max(.018,2.2/(R*Math.max(.15,cf)));let av=null;
  for(let a=-1.62;a<=1.62;a+=dl){const x=cf*Math.sin(a),z0=cf*Math.cos(a),y=y0*ct-z0*st,z=y0*st+z0*ct;if(z<.01){av=null;continue}
   let s=Math.max(0,x*lx+y*ly+z*lz);s=Math.pow(s,.7)*(o.bande?.55+.75*fbm(1,f*5,3,3):.5+.95*fbm(x*2.6+o.g,y*2.6,z*2.6,4));
   for(const c of cr){const q=Math.acos(Math.min(1,x*c[0]+y*c[1]+z*c[2]))/c[3];if(q<1)s*=.5+.45*q*q;else if(q<1.2)s*=1.25}
   s=Math.min(1,s);const w=(clair?.92-s*.95:s*.98+.03)*pas*Math.max(.35,z),p=[x*R,y*R];
   if(av&&w>.13){g.lineWidth=w;g.beginPath();g.moveTo(av[0],av[1]);g.lineTo(p[0],p[1]);g.stroke()}av=p}};
 const fin=()=>{if(o.anneau)anneau(g,R,e,1);g.restore()};
 g.strokeStyle=e;g.lineCap='butt';
 if(!o.anime){lat.forEach(trace);fin();return}
 const moi=tour;let i=0;g.restore();
 (function suite(){if(moi!==tour)return;g.save();g.translate(cx,cy);g.rotate(ro);g.strokeStyle=e;for(let k=0;k<Math.ceil(n/48)&&i<lat.length;k++)trace(lat[i++]);g.restore();if(i<lat.length)requestAnimationFrame(suite)})()}
function anneau(g,R,e,s){g.strokeStyle=e;for(let i=0;i<13;i++){if(i==7||i==8)continue;const a=R*(1.32+i*.055);g.globalAlpha=.35+.5*ha(i,2,3);g.lineWidth=.6+1.1*ha(i,5,1);g.beginPath();g.ellipse(0,0,a,a*.2,0,s>0?0:Math.PI,s>0?Math.PI:2*Math.PI);g.stroke()}g.globalAlpha=1}
function perso(g,x,y,h,o={}){g.save();g.translate(x,y);g.fillStyle=g.strokeStyle=clair?'#1b1540':'#020108';
 if(o.lance){g.lineWidth=1.3;g.beginPath();g.moveTo(h*.3,2);g.lineTo(h*.36,-h*1.5);g.stroke();g.beginPath();g.moveTo(h*.31,-h*1.45);g.lineTo(h*.365,-h*1.72);g.lineTo(h*.42,-h*1.45);g.fill()}
 g.beginPath();g.moveTo(-h*.1,-h*.8);g.quadraticCurveTo(-h*.3,-h*.4,-h*(o.lance?.5:.24),2);g.lineTo(h*.22,2);g.quadraticCurveTo(h*.24,-h*.5,h*.1,-h*.8);g.fill();
 g.beginPath();g.arc(0,-h*.89,h*.125,0,7);g.fill();g.restore()}
function astres(){
 tour++;const w=Math.ceil(W*(1+2*PA)),g=taille(A,w,H+4),X=i=>W*(PA*i+.5),R=Math.min(W*.33,H*.155,190),cy=H*.275;
 const a=Math.PI*(1-Math.min(1,(.3+part*.7)));
 astre(g,X(0)+W*.06,cy,R*.66,{l:[-.62,-.45,.64],g:5,cr:0,bande:1,anneau:1,ro:-.42,t:.32,halo:1,pas:2.8});
 astre(g,X(2)-W*.1,cy+R*.1,R*.8,{l:[.8,-.42,.42],g:12,cr:9,ro:.3,halo:1});
 astre(g,X(2)+W*.27,cy-R*.72,R*.2,{l:[.8,-.42,.42],g:21,cr:3,pas:2.2});
 // crêtes
 const cre=(b,am,f,s)=>x=>H-b-am*(fbm(x*f+s,s,2,5)-.45)*2;
 const loin=cre(H*.115,H*.07,.0052,31),pres=cre(H*.06,H*.05,.0075,77);
 const plein=(y,c,li2,al)=>{g.beginPath();g.moveTo(0,H+4);for(let x=0;x<=w;x+=2)g.lineTo(x,y(x));g.lineTo(w,H+4);g.fillStyle=c;g.fill();
  g.strokeStyle=li2;g.lineWidth=1;for(let x=0;x<w;x+=4){const p=y(x+3)-y(x-3),l=(8+26*ha(x,3,9))*(p>0?1:.35);g.globalAlpha=al*(p>0?1:.5)*ha(x,8,1);g.beginPath();g.moveTo(x,y(x));g.lineTo(x+l*.45,y(x)+l);g.stroke()}g.globalAlpha=1};
 plein(loin,clair?'#d6d3ee':'#0d0a26',clair?'#fff':'#9d92e8',clair?.9:.55);
 const x0=X(0)+W*.3;perso(g,x0,loin(x0)+2,H*.034,{lance:1});
 [1,.96,.9,.78,.72,.66,.5].forEach((k,i)=>{const x=X(2)+W*(.12+i*.045);perso(g,x,loin(x)+2,H*.033*k)});
 plein(pres,clair?'#c8c4e7':'#050312',clair?'#fff':'#7d70d6',clair?.8:.4);
 astre(g,X(1),cy,R,{l:[Math.sin(a)*.96,-Math.sin(a)*.28,Math.cos(a)],g:3,halo:1,anime:premier&&!calme});premier=false}
let fl=[],ng,dern=0;
function neige(t){if(!document.hidden&&t-dern>32){dern=t;ng.clearRect(0,0,W,H);ng.fillStyle=clair?'#fff':'#dcd8f8';for(const f of fl){f.y+=f.v;f.x+=Math.sin(t/2600+f.p)*.22-.1;if(f.y>H){f.y=-4;f.x=Math.random()*W}if(f.x<-4)f.x=W;ng.globalAlpha=f.a;ng.beginPath();ng.arc(f.x,f.y,f.r,0,7);ng.fill()}}requestAnimationFrame(neige)}
function place(){F.style.transform=`translate3d(${-px*W*PF}px,${-Math.min(56,sy*.012)}px,0)`;A.style.transform=`translate3d(${-px*W*PA}px,0,0)`}
function tout(){W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);clair=document.documentElement.dataset.theme=='clair';fond();astres();const n=!ng;ng=taille(N,W,H);
 fl=Array.from({length:calme?0:34},()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.3,v:.18+Math.random()*.45,a:.2+Math.random()*.5,p:Math.random()*6}));if(n&&!calme)requestAnimationFrame(neige);place()}
let tm;addEventListener('resize',()=>{if(innerWidth==W&&Math.abs(innerHeight-H)<320)return;clearTimeout(tm);tm=setTimeout(tout,150)});
return{tout,bouge(x,y){px=x;sy=y;place()},phase(p){if(p!==part){part=p;if(W)astres()}}}})();
