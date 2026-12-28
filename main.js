(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lisse=t=>t*t*(3-2*t);
document.documentElement.classList.add('js');
const prog=z=>{const r=z.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight),0,1)};
/* en-tête */
const hd=$('.hd'),lever=$('.lever');const tete=()=>{hd.classList.toggle('p',!lever||lever.getBoundingClientRect().bottom<90);hd.classList.toggle('haut',!!lever&&scrollY<innerHeight*.75)};addEventListener('scroll',tete,{passive:true});tete();

/* ---- le voile de soie : une vraie photo de satin, mise en mouvement ---- */
function voile(){
  if(!lever)return;const c=$('canvas',lever),sig=$('.sur',lever),des=$('.des',lever),im=$('.soie',lever);if(calme){lever.classList.add('fixe');return}
  const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});
  const place=()=>{const p=prog(lever);sig.style.transform=`translateY(${(-p*135).toFixed(2)}%)`;sig.style.opacity=1-clamp((p-.25)/.35,0,1);des.style.opacity=clamp((p-.42)/.3,0,1);des.style.transform=`translateY(${((1-lisse(clamp((p-.4)/.45,0,1)))*50).toFixed(1)}px)`;des.inert=p<.5;return p};
  if(!gl){const f=()=>{const p=place();im.style.clipPath=`inset(0 0 ${p*100}% 0)`};im.style.opacity=1;addEventListener('scroll',f,{passive:true});f();return}
  const vs='attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}',fs=`precision highp float;varying vec2 u;uniform sampler2D s;uniform vec2 r,ti,m;uniform float t,p,f;
  vec2 plis(vec2 q){float a=sin(q.x*3.1+q.y*2.3+t*.42)+.55*sin(q.x*6.7-q.y*3.9-t*.31)+.3*sin(q.y*9.1+q.x*2.2+t*.53);float b=cos(q.x*2.6-q.y*3.3-t*.36)+.5*cos(q.x*5.2+q.y*6.1+t*.27);return vec2(a,b);}
  void main(){float R=r.x/r.y;vec2 q=vec2(u.x*R,u.y);
   float e=mix(-.25,1.32,p)+(.05*sin(q.x*3.4+t*.5)+.028*sin(q.x*7.9-t*.7)+.012*sin(q.x*17.+t))*(.35+smoothstep(0.,.3,p));
   float d=u.y-e;                                  /* distance au bas du voile */
   vec2 d2=q-vec2(m.x*R,m.y);float g=exp(-dot(d2,d2)*9.)*f;
   vec2 h=plis(q);vec2 w=q+h*.013+d2*g*.10;
   float tas=1.+.9*p*exp(-max(d,0.)*3.2);           /* le tissu se resserre en remontant */
   w.y=(w.y-e)*tas+e*.35;w.x+=.03*p*sin(q.y*11.+q.x*5.);
   float A=ti.x/ti.y;vec2 k=vec2(w.x/A,w.y);k=(k-vec2(R/A*.5,.5))/max(1.,R/A)*.92+.5;k.y=k.y;
   k=abs(mod(k,2.)-1.);k=vec2(1.)-k;k=abs(mod(k+1.,2.)-1.);
   vec3 col=texture2D(s,vec2(k.x,1.-k.y)).rgb;
   float l=dot(plis(q+vec2(.02,0.))-h,vec2(1.))*2.6;col*=1.+l*.55;col+=vec3(.94,.96,1.)*g*.13;
   float v=smoothstep(1.05,.15,length((u-vec2(.5,.52))*vec2(1.05,1.25)));col*=mix(.92,.46,v);
   float al=smoothstep(-.0016,.0016,d);
   col*=1.-.6*exp(-max(d,0.)*26.)*step(.001,p);col+=vec3(.92,.92,.94)*smoothstep(.0085,.006,d)*smoothstep(.0,.0025,d)*.75;
   float om=(1.-al)*.72*exp(d*7.);
   gl_FragColor=vec4(col*al,al+om);}`;
  const S=(ty,x)=>{const o=gl.createShader(ty);gl.shaderSource(o,x);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,S(gl.VERTEX_SHADER,vs));gl.attachShader(P,S(gl.FRAGMENT_SHADER,fs));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(P,n),L={r:U('r'),ti:U('ti'),m:U('m'),t:U('t'),p:U('p'),f:U('f')};let mx=.5,my=.5,tx=.5,ty=.5,fo=0,fc=0,pr=0,ok=false,vu=true;
  const taille=()=>{const d=Math.min(devicePixelRatio||1,1.5);c.width=innerWidth*d;c.height=c.clientHeight*d;gl.viewport(0,0,c.width,c.height)};addEventListener('resize',taille);taille();
  const charge=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform2f(L.ti,im.naturalWidth,im.naturalHeight);ok=true;requestAnimationFrame(tour)};
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth;ty=1-e.clientY/innerHeight;fo=1},{passive:true});new IntersectionObserver(e=>{const a=vu;vu=e[0].isIntersecting;if(vu&&!a&&ok)requestAnimationFrame(tour)}).observe(lever);
  function tour(n){if(!vu)return;const but=place();pr+=(but-pr)*.12;mx+=(tx-mx)*.05;my+=(ty-my)*.05;fc+=(fo-fc)*.03;if(pr<.992){gl.uniform2f(L.r,c.width,c.height);gl.uniform2f(L.m,mx,my);gl.uniform1f(L.t,n/1000);gl.uniform1f(L.p,pr);gl.uniform1f(L.f,fc);gl.drawArrays(gl.TRIANGLES,0,3);c.style.visibility='visible'}else c.style.visibility='hidden';requestAnimationFrame(tour)}
  im.complete&&im.naturalWidth?charge():im.addEventListener('load',charge)}

/* ---- le carton doré : il tourne sur lui-même pendant le défilement ---- */
function carton(){
  const z=$('.carton');if(!z)return;const k=$('.ct',z),pas=$$('.pas',z),n=pas.length;if(calme){z.classList.add('fixe');return}let cur=-1,rx=0,ry=0,cx=0,cy=0,vu=false;
  const pose=()=>{const p=prog(z)*n,a=lisse(clamp((p-.72)/.5,0,1)),b=lisse(clamp((p-2.72)/.5,0,1)),r=(a+b)*180,i=Math.min(n-1,Math.floor(p+.02));if(i!==cur){cur=i;z.dataset.n=i+1;pas.forEach((e,q)=>e.classList.toggle('on',q===i))}k.classList.toggle('verso2',r>180);
    cx+=(rx-cx)*.07;cy+=(ry-cy)*.07;k.style.transform=`rotateX(${(cy*-9).toFixed(2)}deg) rotateY(${(r+cx*13).toFixed(2)}deg)`;k.style.setProperty('--l',(50+cx*70+(r%180)*.6).toFixed(1)+'%');$('.ln',z).style.transform=`scaleX(${prog(z).toFixed(3)})`};
  addEventListener('pointermove',e=>{rx=e.clientX/innerWidth*2-1;ry=e.clientY/innerHeight*2-1},{passive:true});const f=()=>{if(!vu)return;pose();requestAnimationFrame(f)};new IntersectionObserver(e=>{const a=vu;vu=e[0].isIntersecting;if(vu&&!a)f()}).observe(z);pose()}

/* ---- votre nom, doré à chaud ---- */
function dorure(){const z=$('#nom');if(!z)return;const i=$('input',z),n=$('.nm',z),c=$('.cd',z),k=$('.cart',z);
  const code=v=>{const t=v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/^(MAISON|BOUTIQUE|ATELIER|BIJOUTERIE|LES|LE|LA|L')\s*/,'').replace(/[^A-Z]/g,'');return(t||'ELE').slice(0,3).padEnd(3,'X')+' 001'};
  const va=()=>{const v=(i.value.trim()||'Maison Lindell').slice(0,26);n.textContent=v;n.style.fontSize=clamp(118/v.length,4.4,9.6)+'cqw';c.textContent=code(v);k.classList.remove('go');void k.offsetWidth;k.classList.add('go')};
  $('form',z).addEventListener('submit',e=>{e.preventDefault();va()});va();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();va()}},{threshold:.5}).observe(k);
  k.addEventListener('pointermove',e=>{const b=k.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;if(!calme)k.style.transform=`perspective(1100px) rotateY(${x*12}deg) rotateX(${y*-12}deg)`;k.style.setProperty('--l',50+x*110+'%')});k.addEventListener('pointerleave',()=>k.style.transform='')}

/* ---- la collection : un pan s'ouvre, les autres se referment ---- */
function collection(){const z=$('.coll');if(!z)return;const L=$$('.pan',z),ouvre=i=>L.forEach((p,k)=>{p.classList.toggle('on',k===i);$('button',p).setAttribute('aria-expanded',k===i)});L.forEach((p,i)=>{$('button',p).addEventListener('click',()=>ouvre(i));if(matchMedia('(hover:hover) and (min-width:1000px)').matches){let t;p.addEventListener('pointerenter',()=>{t=setTimeout(()=>ouvre(i),130)});p.addEventListener('pointerleave',()=>clearTimeout(t))}})}

function budget(){const f=$('#f');if(!f)return;const i=s=>document.getElementById(s),eur=n=>n.toLocaleString('fr-FR')+'\u00a0€';
  const go=()=>{const[p,j]=f.elements.of.value.split(',').map(Number),b=+i('bu').value,m=b*j,u=j===28;i('bo').textContent=eur(b);i('p1').textContent=eur(m);i('p2').textContent=eur(p);i('t1').textContent='à '+(p>=690?'Facebook, Instagram et Google':'Facebook et Instagram')+(u?', pour quatre semaines':', par mois');i('t2').textContent='à Eleganza Media, '+(u?'une fois':'par mois');i('b1').style.setProperty('--p',m);i('b2').style.setProperty('--p',p);const r=i('bu');r.style.setProperty('--v',(r.value-r.min)/(r.max-r.min)*100+'%')};f.addEventListener('input',go);go();return n=>{f.elements.of[n].checked=true;go()}}
/* ---- les quatre cartons sur la table ---- */
function table(choix){const z=$('.main');if(!z)return;const L=$$('.cz',z),F=$$('.fz');let k=0;
  const va=(n,foc)=>{const N=L.length;k=(n+N)%N;L.forEach((c,i)=>{let d=(i-k+N)%N;if(d>N/2)d-=N;c.style.setProperty('--d',d);c.style.setProperty('--z',Math.abs(d));c.classList.toggle('on',!d);c.setAttribute('aria-selected',!d);c.tabIndex=d?-1:0;F[i].classList.toggle('on',!d)});if(foc)L[k].focus();choix&&choix(k)};
  let x0=null,glisse=false;z.addEventListener('pointerdown',e=>{x0=e.clientX;glisse=false});addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>46){glisse=true;va(k+(d<0?1:-1))}});
  L.forEach((c,i)=>c.addEventListener('click',()=>{if(glisse){glisse=false;return}va(i)}));z.addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();va(k+s,true)}});va(0)}
/* ---- le fil des six semaines ---- */
function fil(){const z=$('.fil ol');if(!z)return;const L=$$('li',z),f=()=>{const r=z.getBoundingClientRect(),p=calme?1:clamp((innerHeight*.86-r.top)/(r.height+innerHeight*.36),0,1);z.style.setProperty('--f',p);L.forEach((l,i)=>l.classList.toggle('ok',p>=i/L.length+.01))};addEventListener('scroll',f,{passive:true});f()}
const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});$$('.rv').forEach(e=>o.observe(e));
function videos(){const o=new IntersectionObserver(L=>L.forEach(e=>e.isIntersecting&&!calme?e.target.play().catch(()=>{}):(e.target.pause(),e.target.parentNode.coupe&&e.target.parentNode.coupe())),{threshold:.35});$$('.pubs video').forEach(v=>{o.observe(v);v.addEventListener('click',()=>v.paused?v.play():v.pause());const b=v.nextElementSibling,son=x=>{v.muted=!x;b.textContent=x?'Couper la voix':'Écouter avec la voix';b.setAttribute('aria-pressed',x)};b.addEventListener('click',()=>{const x=v.muted;$$('.pubs .vid').forEach(d=>d.coupe&&d.coupe());if(x){v.currentTime=0;son(true);v.play()}else son(false)});v.parentNode.coupe=()=>son(false)})}
for(const f of[videos,voile,carton,dorure,collection,()=>table(budget()),fil])try{f()}catch(e){}
})();
