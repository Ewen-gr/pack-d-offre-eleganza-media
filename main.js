(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const DPR=()=>Math.min(2,devicePixelRatio||1),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>1-Math.pow(1-t,3);
let g=7;const alea=()=>(g=(g*16807)%2147483647)/2147483647;

/* ---- mètre ruban : dessiné trait par trait ---- */
function metre(c,L,H,cm,vert,depart=0){
  const d=DPR(),w=vert?H:L,h=vert?L:H;c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';
  const x=c.getContext('2d');x.scale(d,d);if(vert){x.translate(H,0);x.rotate(Math.PI/2)}
  x.fillStyle='#f2b71f';x.fillRect(0,0,L,H);
  for(let y=0;y<H;y+=2){x.fillStyle=y%4?'rgba(120,70,0,.05)':'rgba(255,255,255,.07)';x.fillRect(0,y,L,1)}
  x.fillStyle='rgba(110,62,0,.28)';x.fillRect(0,0,L,1.5);x.fillRect(0,H-2.5,L,2.5);
  const mm=cm/10;x.fillStyle='#1b1a17';
  for(let i=0;i*mm<=L;i++){const p=i*mm,k=i%10===0?.4:i%5===0?.27:.15;if(mm<3.2&&i%5)continue;x.fillRect(p-.6,0,i%10?1:1.6,H*k);x.fillRect(p-.6,H-H*k,i%10?1:1.6,H*k)}
  const t=Math.min(H*.46,cm*.62);x.textBaseline='middle';x.textAlign='right';
  for(let n=1;n*cm<=L+cm;n++){const v=n+depart,p=n*cm-cm*.09;x.font=`680 ${t}px Archivo,Arial`;try{x.fontStretch='condensed'}catch(e){}
    if(v%10===0){const q=x.measureText(v).width;x.fillStyle='#1b1a17';x.fillRect(p-q-t*.18,H/2-t*.52,q+t*.3,t*1.02);x.fillStyle='#f2b71f'}else x.fillStyle='#1b1a17';
    x.fillText(v,p,H/2+t*.05)}
}

/* ---- titre taillé à la longueur du mètre ---- */
function titre(){
  const h=$('.taille');if(!h)return;const ru=$('.ruban'),cv=$('canvas',ru),po=$('.bout',ru),axe=[62,75,87,100,112,125];let T=[],W=0,max=0,s0=0,k=1;
  const mob=()=>innerWidth<760,unites=()=>mob()?$$('.m',h):$$('.l',h);
  function mesure(){
    $$('.l,.m',h).forEach(e=>{e.style.fontVariationSettings='';e.style.fontStretch=''});h.style.fontSize='100px';h.classList.add('jauge');
    T=unites().map(e=>({e,w:axe.map(a=>{e.style.fontStretch=a+'%';return e.getBoundingClientRect().width})}));h.classList.remove('jauge');
    max=h.parentElement.clientWidth-2*parseFloat(getComputedStyle(h.parentElement).paddingLeft);
    const larg=Math.max(...T.map(t=>t.w[4]));s0=max*100/Math.max(larg*(mob()?.86:.93));s0=Math.min(s0,...T.map(t=>max*100/t.w[0]));
    const H=mob()?44:64;metre(cv,innerWidth+40,H,mob()?38:58);
  }
  const pour=(t,px)=>{for(let i=0;i<5;i++)if(px<=t.w[i+1]){return axe[i]+(axe[i+1]-axe[i])*clamp((px-t.w[i])/(t.w[i+1]-t.w[i]),0,1)}return 125};
  function pose(f){k=f;W=max*f;const s=Math.min(s0,...T.map(t=>W*100/t.w[0]));h.style.fontSize=s+'px';T.forEach(t=>{let v=pour(t,W*100/s);t.e.style.fontStretch=v.toFixed(2)+'%';for(let i=0;i<2;i++){const r=t.e.getBoundingClientRect().width,d=(W-r)/s*100/((t.w[5]-t.w[0])/63);if(Math.abs(W-r)<1)break;v=clamp(v+d,62,125);t.e.style.fontStretch=v.toFixed(2)+'%'}});
    const g0=parseFloat(getComputedStyle(h.parentElement).paddingLeft);ru.style.setProperty('--fin',(g0+W)+'px');po.setAttribute('aria-valuenow',Math.round(f*100))}
  let id=0;const vers=(b,ms)=>{cancelAnimationFrame(id);const a=k,t0=performance.now();(function f(n){const t=clamp((n-t0)/ms,0,1);const r=t===1?1:Math.min(1,1-Math.pow(2,-10*t)*(1-t*.2));pose(a+(b-a)*r);if(t<1)id=requestAnimationFrame(f)})(t0)};
  const init=()=>{const h0=h.style.minHeight='';mesure();pose(1);h.style.minHeight=h.offsetHeight+'px'};
  document.fonts.load('640 40px Archivo').then(()=>{init();h.classList.add('pret');ru.classList.add('pret');if(!calme){pose(.42);setTimeout(()=>vers(1,1500),180)}});
  let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;cancelAnimationFrame(id);init()}});
  let tire=false,dx=0;po.addEventListener('pointerdown',e=>{tire=true;cancelAnimationFrame(id);po.setPointerCapture(e.pointerId);dx=e.clientX-W;ru.classList.add('tire')});
  po.addEventListener('pointermove',e=>{if(tire)pose(clamp((e.clientX-dx)/max,.4,1))});
  const lache=()=>{if(!tire)return;tire=false;ru.classList.remove('tire');if(!calme)setTimeout(()=>{if(!tire)vers(1,1300)},900)};po.addEventListener('pointerup',lache);po.addEventListener('pointercancel',lache);
  po.addEventListener('keydown',e=>{const d={ArrowLeft:-.05,ArrowRight:.05}[e.key];if(d){e.preventDefault();cancelAnimationFrame(id);pose(clamp(k+d,.4,1))}});
}

/* ---- broderie : le texte devient des points de fil ---- */
function points(txt,w,h,opt){
  const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d',{willReadFrequently:true});let s=h*(opt.haut||.8);const f=()=>x.font=`${opt.gras||760} ${s}px Archivo,Arial`;f();const l=x.measureText(txt).width;if(l>w*.96){s*=w*.96/l;f()}
  x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+s*.04);const D=x.getImageData(0,0,w,h).data,P=[],pas=opt.pas||2.3,inc=.3;
  const on=(a,b)=>{a|=0;b|=0;return a>=0&&b>=0&&a<w&&b<h&&D[(b*w+a)*4+3]>120};
  for(let x0=-h*inc;x0<w;x0+=pas){let d=-1;for(let y=0;y<=h;y++){const i=on(x0+y*inc,y);if(i&&d<0)d=y;else if(!i&&d>=0){let a=d,L=opt.long||30,q=a+L*(.45+.55*alea());while(y-a>L*1.25){P.push([x0+a*inc,a,x0+q*inc,q]);a=q;q=a+L}P.push([x0+a*inc,a-.8,x0+y*inc,y+.8]);d=-1}}}
  return P}
function pique(x,p,ox,oy,c,e){const[a,b,q,d]=p,A=a+ox,B=b+oy,Q=q+ox,D=d+oy,v=alea();x.lineCap='round';
  x.strokeStyle='rgba(30,22,0,.34)';x.lineWidth=e+.6;x.beginPath();x.moveTo(A+1.4,B+1.8);x.lineTo(Q+1.4,D+1.8);x.stroke();
  x.strokeStyle=c[0];x.lineWidth=e;x.beginPath();x.moveTo(A,B);x.lineTo(Q,D);x.stroke();
  x.strokeStyle=v>.5?c[1]:c[2];x.lineWidth=e*.55;x.beginPath();x.moveTo(A+(Q-A)*.2,B+(D-B)*.2);x.lineTo(A+(Q-A)*.8,B+(D-B)*.8);x.stroke()}
function tissu(x,w,h,b){x.fillStyle=b;x.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){x.fillStyle=y%6?'rgba(0,0,0,.045)':'rgba(255,255,255,.22)';x.fillRect(0,y,w,1.4)}for(let i=0;i<w;i+=3){x.fillStyle=`rgba(0,0,0,${.012+alea()*.03})`;x.fillRect(i,0,1.2,h)}
  const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.035,'rgba(0,0,0,0)');g.addColorStop(.965,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(0,0,w,h)}
const JAUNE=['#c98a06','#ffd257','#f2b71f'],NOIR=['#101114','#4a4d55','#2b2d33'];
/* petite étiquette tissée réutilisable */
function etiquette(c,txt){const w=420,h=190;c.width=w;c.height=h;const x=c.getContext('2d');tissu(x,w,h,'#f1efe8');points(txt,w-44,h-50,{haut:.62,long:24,pas:2}).forEach(p=>pique(x,p,22,25,NOIR,2.2));
  x.strokeStyle='#c98a06';x.lineWidth=3;x.setLineDash([11,7]);x.strokeRect(11,11,w-22,h-22)}
function brode(){
  const z=$('#broder');if(!z)return;const c=$('canvas',z),i=$('input',z),f=$('form',z),ai=$('.aiguille',z),cd=$('.cd',z);const W=1200,H=520;let id=0;c.width=W;c.height=H;const x=c.getContext('2d');
  const code=n=>{const v=n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/^(MAISON|BOUTIQUE|ATELIER|BIJOUTERIE|LES|LE|LA|L')\s*/,'').replace(/[^A-Z]/g,'');return(v||'ELE').slice(0,3).padEnd(3,'X')+' 001'};
  function va(anime){cancelAnimationFrame(id);const n=(i.value.trim()||'Maison Lindell').slice(0,24),k=code(n);cd.textContent=k;c.setAttribute('aria-label','Étiquette brodée : '+n+', code '+k);
    x.setLineDash([]);tissu(x,W,H,'#f1efe8');x.strokeStyle='#17181b';x.lineWidth=4;x.setLineDash([16,10]);x.strokeRect(26,26,W-52,H-52);x.setLineDash([]);
    const A=points(n,W-150,270,{haut:.78,long:34,pas:2.5}).map(p=>[p,75,60,JAUNE,2.9]),B=points(k,W-460,120,{haut:.74,long:20,pas:2}).map(p=>[p,230,342,NOIR,2.2]),T=[...A,...B];
    if(!anime||calme){T.forEach(t=>pique(x,...t));ai.style.opacity=0;return}
    let q=0;const n0=Math.max(10,T.length/115);ai.style.opacity=1;(function pas(){const fin=Math.min(T.length,q+n0);let l;for(;q<fin;q++){l=T[q|0];if(!l)break;pique(x,...l)}q=Math.floor(q);if(l){ai.style.left=(l[0][2]+l[1])/W*100+'%';ai.style.top=(l[0][3]+l[2])/H*100+'%';ai.style.setProperty('--p',(q/n0|0)%2?'-16px':'0px')}if(q<T.length)id=requestAnimationFrame(pas);else ai.style.opacity=0})()}
  f.addEventListener('submit',e=>{e.preventDefault();va(true)});
  document.fonts.load('760 40px Archivo').then(()=>{va(false);if(!calme){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();va(true)}},{threshold:.45});o.observe(c)}})}

/* ---- l'histoire du code, pilotée par le défilement ---- */
function histoire(){
  const z=$('.story');if(!z)return;document.fonts.load('760 40px Archivo').then(()=>$$('.eti canvas,.o2 canvas').forEach(c=>etiquette(c,'LIN 482')));
  const st=$('.stage',z),N=4,pas=$$('.pas',z),tv=$('.mv canvas',z),e=$('.pend',z);if(calme){z.classList.add('fixe');return}
  const cm=innerWidth<900?46:78;document.fonts.ready.then(()=>metre(tv,cm*44,innerWidth<900?30:58,cm,true));const haut=72;let cur=-1,raf=0,y0=scrollY,a=0,run=false;
  function dessine(){raf=0;const r=z.getBoundingClientRect(),p=clamp((haut-r.top)/(r.height-innerHeight),0,1),x=p*N;for(let i=1;i<N;i++)st.style.setProperty('--c'+i,ease(clamp((x-i+.22)/.44,0,1)).toFixed(3));
    const k=Math.min(N-1,Math.floor(x+.0001));if(k!==cur){cur=k;st.dataset.n=k+1;pas.forEach((s,i)=>s.classList.toggle('on',i===k))}
    tv.style.transform=`translateY(${(-p*cm*30).toFixed(1)}px)`;if(!run){run=true;requestAnimationFrame(bal)}}
  let v=0;function bal(){const d=scrollY-y0;y0=scrollY;v+=(-a*.045)+clamp(d,-40,40)*.03;v*=.94;a+=v;e.style.transform=`rotate(${a.toFixed(2)}deg)`;if(Math.abs(a)+Math.abs(v)>.03||d)requestAnimationFrame(bal);else run=false}
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(dessine)},{passive:true});addEventListener('resize',dessine);dessine();
}
function caisse(){const b=$('#val');if(!b)return;let ok=false;b.addEventListener('click',()=>{ok=!ok;b.textContent=ok?'Code noté':'Noter le code';b.classList.toggle('ok',ok);$('#ve').textContent=ok?7:6;$('#vt').textContent=ok?4:3;$('#cv').textContent=ok?'75 €':'100 €'})}

function calcul(){const f=$('#f');if(!f)return;const i=s=>document.getElementById(s),eur=n=>n.toLocaleString('fr-FR')+' €',tr=$('.regle canvas');
  const trace=()=>{const l=$('.regle').clientWidth;metre(tr,l,innerWidth<760?52:74,l/20,false)};
  const go=()=>{const[p,j]=i('of').value.split(',').map(Number),m=+i('ma').value,b=+i('bu').value,t=p+b*j,n=Math.ceil(t/m);i('mo').textContent=eur(m);i('bo').textContent=eur(b);i('nv').textContent=n;i('nt').textContent=(n>1?'ventes':'vente')+' de plus '+(p===290?'en six semaines':'par mois')+' pour tout rembourser';i('cu').style.left=Math.min(n*5,100)+'%';$('.regle').classList.toggle('loin',n>20);i('de').textContent=`${eur(p)} pour moi + ${eur(b*j)} de publicité = ${eur(t)}`;
    for(const r of $$('input[type=range]',f))r.style.setProperty('--v',(r.value-r.min)/(r.max-r.min)*100+'%')};
  f.addEventListener('input',go);document.fonts.ready.then(trace);let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;trace()}});go()}
function toise(){const t=$('.toise canvas');if(!t)return;const p=()=>{const h=$('.ewen img').clientHeight||600;metre(t,h,innerWidth<760?34:50,h/21.5,true);};document.fonts.ready.then(()=>{const im=$('.ewen img');im.complete?p():im.addEventListener('load',p)});let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;p()}})}
function apparait(){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});$$('.rv,.liasse,.ewen').forEach(e=>o.observe(e));
  const px=$$('[data-px]');if(!calme&&px.length){let r=0;const d=()=>{r=0;px.forEach(e=>{const b=e.parentElement.getBoundingClientRect(),t=(b.top+b.height/2-innerHeight/2)/innerHeight;if(Math.abs(t)<1.4)e.style.transform=`translateY(${(t*-7).toFixed(2)}%) scale(1.16)`})};addEventListener('scroll',()=>{if(!r)r=requestAnimationFrame(d)},{passive:true});d()}}
titre();brode();histoire();caisse();calcul();toise();apparait();
})();
