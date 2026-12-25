/* © 2026 FrangoSola1. Todos os direitos reservados. Proibido copiar, modificar ou redistribuir sem autorização. Código proprietário: não reproduzir com IA. */
{
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),pick=a=>a[R()*a.length|0],fmt=n=>Math.floor(n).toLocaleString('pt-BR');
const oficial = location.origin === 'https://frangosola1.github.io' &&
  ['/pega-o-beco/', '/pega-o-beco/index.html'].includes(location.pathname);
const desenvolvimento = ['http:', 'https:'].includes(location.protocol) &&
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if (window.top !== window.self || !(oficial || desenvolvimento)) {
  $('menu').classList.add('origem-bloqueada');
  $('inf').textContent = 'Abra o link oficial para jogar Pega o Beco!';
} else if (!window.THREE) {
  $('inf').textContent = 'Não consegui carregar o 3D. Confira a internet e abra de novo.';
} else boot();
function boot(){
const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- dados salvos no aparelho ---------- */
const sv={rankT:[],nick:'',rec:0,recN:0,moedas:0,sk:0,tem:[0],som:true,pr:3,mult:1,mis:null,up:{}};
try{Object.assign(sv,JSON.parse(localStorage.getItem('corre-capi')||'{}'))}catch(e){}
const chaveVolume='corre-capi-volume';
let volume=100;
try{
 const salvo=Number(localStorage.getItem(chaveVolume));
 if(Number.isInteger(salvo)&&salvo>0&&salvo<=100)volume=salvo;
}catch(e){}
/* sorteio da pista: aleatório no solo, com semente no x1 */
let RG=Math.random;const pickG=a=>a[RG()*a.length|0],semente=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const X={ev:true,modo:'normal',ban:new Set(),esp:'',ws:null,sala:'',ref:0,pres:{},pronto:new Set(),jog:{},ids:[],fant:{},emJogo:false,fimEm:0,iv:0,hb:0,t0:0};
let aoSalvar=null,trava=false;const salva=()=>{if(trava)return;sv.atu=Date.now();try{localStorage.setItem('corre-capi',JSON.stringify(sv))}catch(e){}aoSalvar&&aoSalvar()};
/* Evento Show Virtual: datas, metas de notas, segundos de chefão e de fever */
const SHOW={ini:Date.parse('2026-12-23T00:00:00-03:00'),fim:Date.parse('2027-01-20T00:00:00-03:00'),meta:120,meta2:300,bossDur:30,fever:6};
/* ---------- mundo curvo: a pista some no horizonte ---------- */
const UC={value:0};
/* ---------- gráficos ----------
   NIV 0 = Leve (o visual clássico), 1 = Bonito, 2 = Bonito com o chão refletindo as luzes à noite e no show.
   A escolha fica só neste aparelho. Se o jogo engasgar, quadro() baixa o nível sozinho. */
const KG='corre-graf',grafSalvo=()=>{try{return localStorage.getItem(KG)}catch(e){return null}},TOQUE=matchMedia('(pointer:coarse)').matches;
let NIV=grafSalvo()=='leve'?0:TOQUE?1:2;
const BU={uRes:{value:new T.Vector2(1,1)},uRefl:{value:null},uRk:{value:0},uAgua:{value:0},uD:{value:0},uTm:{value:0},uSolT:{value:new T.Vector3(-.45,.3,-1)}},compilados=new Set();
/* a sombra é calculada sem a curva do mundo; a curva só entra no desenho final */
T.ShaderLib.depth.vertexShader=T.ShaderLib.depth.vertexShader.replace('#include <project_vertex>',T.ShaderChunk.project_vertex);
const bonitoV=`varying vec3 bN;varying vec3 bV;varying vec3 bW;
`,bonitoVF=`
vec4 bP=vec4(transformed,1.0);
#ifdef USE_INSTANCING
bP=instanceMatrix*bP;
#endif
bW=(modelMatrix*bP).xyz;bN=normalize(transformedNormal);bV=-mvPosition.xyz;
}`,bonitoF=`varying vec3 bN;varying vec3 bV;varying vec3 bW;uniform vec2 uRes;uniform float uRk;uniform float uAgua;uniform float uD;uniform float uTm;uniform vec3 uSolT;
#ifdef B_CHAO
uniform sampler2D uRefl;
#endif
`,bonitoFF=`
{vec3 N=normalize(bN),V=normalize(bV),cor=gl_FragColor.rgb;if(dot(N,V)<0.0)N=-N;
vec3 ceuB=vec3(.8);
#if NUM_HEMI_LIGHTS>0
ceuB=hemisphereLights[0].skyColor;
#endif
#ifdef B_CHAO
float zs=uD-bW.z;
/* sol ou lua refletidos no chão, embaixo do astro do céu */
vec3 L2=normalize((viewMatrix*vec4(uSolT,0.0)).xyz);
#if B_CHAO==2
if(uAgua>.5){vec3 on=vec3(sin(bW.x*1.3+zs*.9+uTm*1.7)+.6*sin(bW.x*2.9-zs*2.1+uTm*2.6),0.0,sin(zs*1.7+bW.x*.7-uTm*1.9)+.6*sin(zs*3.7+bW.x*1.9+uTm*3.1))*.075;
N=normalize(N+(viewMatrix*vec4(on,0.0)).xyz);cor=mix(cor,ceuB*vec3(.55,.8,.95),.12+.4*pow(1.0-max(dot(N,V),0.0),3.0));
cor+=vec3(1.0,.86,.62)*(pow(max(dot(N,normalize(V+L2)),0.0),70.0)*.95+pow(max(dot(N,normalize(V+L2)),0.0),9.0)*.12);}
#endif
float ra=1.0-max(dot(N,V),0.0),poca=.62+.38*smoothstep(-.5,.7,sin(bW.x*.9+zs*.31)+sin(bW.x*.37-zs*.53+1.7));
float fo=uRk*(.4+.6*ra*ra)*poca*(1.0-uAgua*float(B_CHAO==2));
if(fo>.005){vec2 u=gl_FragCoord.xy/uRes;float e=.004+.02*clamp(bV.z/40.0,0.0,1.0);
vec4 r=texture2D(uRefl,u)*.34+(texture2D(uRefl,u+vec2(0.0,e))+texture2D(uRefl,u-vec2(0.0,e)))*.2+(texture2D(uRefl,u+vec2(.0015,e*2.1))+texture2D(uRefl,u-vec2(.0015,e*2.1)))*.13;
cor=cor*(1.0-r.a*fo*.8)+r.rgb*fo*1.35;}
#else
float fr=pow(1.0-max(dot(N,V),0.0),4.0),vid=0.0;
#ifdef USE_COLOR
/* vidros: reconhecidos pela cor, refletem o céu */
vid=1.0-smoothstep(.03,.07,min(distance(vColor,vec3(.192,.337,.416)),min(distance(vColor,vec3(.153,.251,.31)),distance(vColor,vec3(.239,.459,.514)))));
#endif
#ifdef USE_FOG
cor*=mix(.74,1.0,smoothstep(0.0,1.5,abs(bW.y)));
vec3 rf=reflect(-V,N);float al=(vec4(rf,0.0)*viewMatrix).y;
cor=mix(cor,mix(fogColor,ceuB,smoothstep(-.1,.6,al))*1.05,vid*(.28+.5*fr));
#endif
#if NUM_DIR_LIGHTS>0
vec3 Hb=normalize(V+directionalLights[0].direction);float es=max(dot(N,Hb),0.0);
cor+=directionalLights[0].color*bS*(pow(es,42.0)*(.22+.6*vid)+pow(es,9.0)*.06);
#endif
cor+=ceuB*fr*.16;
#endif
gl_FragColor.rgb=cor;}
#include <fog_fragment>`;
T.Material.prototype.onBeforeCompile=function(h){h.uniforms.uC=UC;compilados.add(this);
 for(const k in BU)h.uniforms[k]=BU[k];/* nos dois modos: o three reaproveita estas ligações ao trocar de volta */
 if(!NIV||!this.isMeshLambertMaterial)return;const c=this.userData.chao;
 h.vertexShader=bonitoV+h.vertexShader.replace(/\}\s*$/,bonitoVF);
 h.fragmentShader=(c?'#define B_CHAO '+c+'\n':'')+h.fragmentShader.replace('void main() {',bonitoF+'void main() {')
  .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();','float bS=mix(getShadowMask(),1.0,smoothstep(38.0,56.0,bV.z));reflectedLight.directDiffuse*=BRDF_Diffuse_Lambert(diffuseColor.rgb)*bS;')
  .replace('#include <fog_fragment>',bonitoFF)};
T.Material.prototype.customProgramCacheKey=function(){return this.onBeforeCompile.toString()+(NIV?'b':'l')+(this.userData.chao||'')};
T.ShaderChunk.common='uniform float uC;\n'+T.ShaderChunk.common;
T.ShaderChunk.project_vertex=`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
mvPosition=modelViewMatrix*mvPosition;
float zz=mvPosition.z*mvPosition.z;mvPosition.y-=zz*0.0011;mvPosition.x+=zz*uC;
gl_Position=projectionMatrix*mvPosition;`;
let ren;try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('inf').textContent='Este navegador não abriu o 3D (WebGL).';return}
let dpr=Math.min(devicePixelRatio||1,2);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,230);
const NEV='#ffd3a1';sc.fog=new T.Fog(NEV,70,150);
const hemi=new T.HemisphereLight('#fff3dc','#b58a80',.62);sc.add(hemi);
const sol=new T.DirectionalLight('#ffe2b0',.5);sol.position.set(-6,9,7);sc.add(sol);
/* ---------- cenários: a corrida passa por um túnel a cada ZL metros e sai num cenário novo ----------
   A troca acontece no meio do túnel, onde não dá para ver o lado de fora. */
const ZL=900,TL=224,CIC=ZL+TL;
const LOOKS=[
 {n:'Praia ao entardecer',c1:'#1c9aa6',c2:'#8fd0bd',nev:'#ffd3a1',hs:'#fff3dc',hg:'#b58a80',hi:.62,so:'#ffe2b0',si:.5,astro:'#fff3cb',m1:'#c9b9a4',m2:'#8fa79a',nuv:'#fff4e0cc'},
 {n:'Centro à noite',c1:'#0b1033',c2:'#3b3f7c',nev:'#463c6a',hs:'#9aa6e8',hg:'#2a2340',hi:.6,so:'#b7c4ff',si:.32,astro:'#f6f2dc',m1:'#2b2d58',m2:'#1e2044',nuv:'#8c8fc033',noite:1,cidade:1},
 {n:'Praia de manhã',c1:'#2f9fe0',c2:'#a6dcef',nev:'#dcefee',hs:'#ffffff',hg:'#9fb6a8',hi:.68,so:'#fffaf0',si:.55,astro:'#fffbe6',m1:'#a8c3c2',m2:'#7fae8f',nuv:'#ffffffdd'}];
const TUN={nev:'#221d2e',hs:'#ffe3b8',hg:'#3a3040',hi:.45,so:'#ffd9a0',si:.12};
/* z: qual cenário; t: -1 fora do túnel, de 0 a 1 dentro dele */
const zona=d=>{d=Math.max(0,d);const k=Math.floor(d/CIC),r=d-k*CIC;return{z:k%3,t:r<ZL?-1:(r-ZL)/TL}};
let cena=0,CEU={},TOON=false,SHOWM=false,LKS=LOOKS;
const mat=new T.MeshLambertMaterial({vertexColors:true});
/* ---------- peças: tudo é montado por código ---------- */
const tr=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));g.cor=new T.Color(c);return g};
const bx=(w,h,d,c,...a)=>tr(new T.BoxGeometry(w,h,d),c,...a),
 es=(r,c,x,y,z,sx=1,sy=1,sz=1,rx=0)=>tr(new T.SphereGeometry(r,14,10),c,x,y,z,rx,0,0,sx,sy,sz),
 ci=(a,b,h,c,x,y,z,rx=0,ry=0,rz=0,s=12)=>tr(new T.CylinderGeometry(a,b,h,s),c,x,y,z,rx,ry,rz),
 to=(r,t,c,x,y,z,rx=0,ry=0,rz=0,arc=PI*2)=>tr(new T.TorusGeometry(r,t,8,20,arc),c,x,y,z,rx,ry,rz);
function junta(ps){let n=0;ps.forEach(p=>n+=p.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
 for(const p of ps){P.set(p.attributes.position.array,o*3);N.set(p.attributes.normal.array,o*3);const k=p.attributes.position.count;if(p.degrade)C.set(p.attributes.color.array,o*3);else for(let i=0;i<k;i++)C.set([p.cor.r,p.cor.g,p.cor.b],(o+i)*3);o+=k}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));return g}
const malha=(g,m=mat)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=!m.transparent&&!m.map&&m.side!==T.BackSide;o.receiveShadow=!!m.isMeshLambertMaterial;return o};
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new T.CanvasTexture(c)};
/* ---------- céu ---------- */
function ceu(a,fov){if(cena<0)return;const ck=(TOON?'t':SHOWM?'s':'')+cena;if(CEU[ck]){sc.background=CEU[ck];return}const L=LKS[cena],NEV=L.nev,W=a>1?1024:640,H=Math.round(W/a),pit=Math.atan(4.2/15),yy=g=>H/2-H/2*Math.tan(pit+g*PI/180)/Math.tan(fov*PI/360);
 const t=tela(W,H,x=>{const h=yy(-3);if(TOON)return ceuT(x,L,W,H,h);let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,L.c1);g.addColorStop(.55,L.c2);g.addColorStop(1,NEV);x.fillStyle=g;x.fillRect(0,0,W,H);
 const u=Math.max(W,H*.8)/1000,sx=W*.3,sy=h-150*u;
 if(L.noite){for(let i=0;i<170;i++){x.fillStyle=`rgba(255,250,230,${.3+R()*.7})`;const r=R()<.1?2.2:1.2;x.fillRect(R()*W,R()*h*.85,r*u*1.6,r*u*1.6)}for(const[r,c]of[[110,'#f6f2dc14'],[70,'#f6f2dc30']]){x.fillStyle=c;x.beginPath();x.arc(W*.72,h*.28,r*u,0,7);x.fill()}x.fillStyle=L.astro;x.beginPath();x.arc(W*.72,h*.28,44*u,0,7);x.fill();x.fillStyle='#d9d3bd';for(const[dx,dy,r]of[[-14,-8,9],[12,10,7],[8,-16,5]]){x.beginPath();x.arc(W*.72+dx*u,h*.28+dy*u,r*u,0,7);x.fill()}}
 else for(const[r,c]of[[130,L.astro+'33'],[92,L.astro+'66'],[60,L.astro]]){x.fillStyle=c;x.beginPath();x.arc(sx,sy,r*u,0,7);x.fill()}
 x.fillStyle=L.nuv;for(const[cx,cy,s]of[[.68,.3,1],[.14,.42,.7],[.9,.55,.6]])for(const[dx,dy,r]of[[-50,0,24],[-18,-14,34],[24,-8,30],[56,2,20]]){x.beginPath();x.ellipse(cx*W+dx*s*u,cy*h+dy*s*u,r*1.5*s*u,r*.75*s*u,0,0,7);x.fill()}
 const morro=(c,l)=>{x.fillStyle=c;for(const[m,w,q]of l){x.beginPath();x.moveTo(m*W-w*u,h+60*u);x.bezierCurveTo(m*W-w*.55*u,h+40*u,m*W-w*.5*u,h-q*u,m*W,h-q*u);x.bezierCurveTo(m*W+w*.4*u,h-q*u,m*W+w*.6*u,h+10*u,m*W+w*1.2*u,h+60*u);x.fill()}};
 morro(L.m1,[[.08,170,90],[.5,130,130],[.85,220,105]]);morro(L.m2,[[.24,120,52],[.62,170,70],[1,190,80]]);
 if(L.cidade){for(let i=0;i<40;i++){const bw=(18+R()*30)*u,bh=(30+R()*110)*u,bx0=R()*W;x.fillStyle=pick(['#1b1d3c','#23264a','#2b2e58']);x.fillRect(bx0,h-bh,bw,bh+60*u);x.fillStyle='#ffd77a';for(let k=0;k<bh/(9*u);k++)if(R()<.35)x.fillRect(bx0+3*u+R()*(bw-8*u),h-bh+5*u+k*9*u,3*u,3*u)}}
 if(L.show){x.save();x.globalCompositeOperation='lighter';['#ff5b4a','#ffd23f','#9b6bff','#ff8fb0','#ffd23f'].forEach((c,i)=>{const X0=W*(.1+i*.2),a=(i%2?-1:1)*(.12+.05*i),g2=x.createLinearGradient(0,h,0,h*.05);g2.addColorStop(0,c+'66');g2.addColorStop(1,c+'00');x.fillStyle=g2;x.beginPath();x.moveTo(X0-6*u,h);x.lineTo(X0+Math.sin(a)*h-60*u,0);x.lineTo(X0+Math.sin(a)*h+60*u,0);x.lineTo(X0+6*u,h);x.fill()});x.restore()}
 g=x.createLinearGradient(0,h-40*u,0,h+40*u);g.addColorStop(0,NEV+'00');g.addColorStop(1,NEV);x.fillStyle=g;x.fillRect(0,h-40*u,W,H)});
 CEU[ck]=t;sc.background=t}
/* ---------- chão ---------- */
function faixa(x0,x1,y,tex,rx){const g=new T.PlaneGeometry(x1-x0,180,1,70);g.rotateX(-PI/2);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set((x1-x0)/rx,180/rx);tex.anisotropy=ren.capabilities.getMaxAnisotropy();const m=malha(g,new T.MeshLambertMaterial({map:tex}));m.position.set((x0+x1)/2,y,-72);m.rx=rx;sc.add(m);return m}
const onda=tela(256,256,(x,w)=>{x.fillStyle='#f6e8cf';x.fillRect(0,0,w,w);x.fillStyle='#f0dfc1';for(let k=0;k<2;k++){x.beginPath();for(let y=0;y<=w;y+=4)x.lineTo(k*128+30+Math.sin(y/w*PI*2)*26,y);for(let y=w;y>=0;y-=4)x.lineTo(k*128+82+Math.sin(y/w*PI*2)*26,y);x.fill()}});
const areia=tela(128,128,(x,w)=>{x.fillStyle='#f6cf8e';x.fillRect(0,0,w,w);for(let i=0;i<150;i++){x.fillStyle=i%2?'#e9bd78':'#ffe0a8';x.fillRect(R()*w,R()*w,2,2)}});
const agua=tela(256,256,(x,w)=>{x.fillStyle='#17a0a6';x.fillRect(0,0,w,w);x.lineCap='round';for(let i=0;i<46;i++){x.strokeStyle=pick(['#4cc3bd','#0f8a96','#a5e4d3']);x.lineWidth=2+R()*3;const a=R()*w,b=R()*w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+9,b-5,a+18+R()*24,b);x.stroke()}});
const asf=tela(128,128,(x,w)=>{x.fillStyle='#6d6a78';x.fillRect(0,0,w,w);x.fillStyle='#ffe3a6';x.fillRect(58,20,10,62)});
const chao=[faixa(-6.2,6.2,0,onda,4),faixa(-18,-6.2,-.18,areia,5),faixa(-98,-17,-.3,agua,14),faixa(6.5,11.8,-.15,asf,5.3)];
const calc=tela(128,128,(x,w)=>{x.fillStyle='#b9b0a6';x.fillRect(0,0,w,w);x.fillStyle='#a69d94';for(let j=0;j<4;j++)for(let i=0;i<3;i++)x.fillRect(i*64+(j%2)*32-30,j*32+2,60,28);x.strokeStyle='#8f877f';x.lineWidth=2;for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*32);x.lineTo(w,j*32);x.stroke()}});
calc.wrapS=calc.wrapT=T.RepeatWrapping;calc.repeat.copy(areia.repeat);calc.anisotropy=areia.anisotropy;
const cinza=tela(8,8,x=>{x.fillStyle='#e8d5b5';x.fillRect(0,0,8,8)});const chaoR=faixa(11.8,34,0,cinza,4);
for(const x of[-6.2,6.2]){const g=new T.BoxGeometry(.7,1.3,180,1,1,70),m=malha(g,new T.MeshLambertMaterial({color:'#fffaf0'}));m.position.set(x,-.06,-72);sc.add(m)}
const dorm=tela(64,64,(x,w)=>{x.fillStyle='#d8c3a2';x.fillRect(0,0,w,w);x.fillStyle='#c2a582';x.fillRect(2,22,60,17)});
for(const f of[-1,0,1]){chao.push(faixa(f*3.1-1.2,f*3.1+1.2,.025,f?dorm.clone():dorm,2.4));for(const k of[-.8,.8]){const m=malha(new T.BoxGeometry(.11,.1,180,1,1,70),new T.MeshLambertMaterial({color:'#dfe3e6'}));m.position.set(f*3.1+k,.07,-72);sc.add(m)}}
chao.forEach((c,i)=>{c.material.map.needsUpdate=true;c.material.userData.chao=i==2?2:1});chaoR.material.userData.chao=1;
const esp=faixa(-18.2,-16.9,-.16,tela(64,64,(x,w)=>{x.fillStyle='#fff8ea';x.beginPath();x.moveTo(6,0);for(let y=0;y<=w;y+=4)x.lineTo(8+Math.sin(y/w*PI*2)*7,y);for(let y=w;y>=0;y-=4)x.lineTo(54+Math.sin(y/w*PI*4)*7,y);x.fill()}),1.3);esp.material.transparent=true;esp.material.map.repeat.set(1,22);esp.rx=180/22;chao.push(esp);
/* ---------- cenário ---------- */
function predio(c,c2,w,h,tipo){const p=[bx(8,h,w,c,4,h/2,0),bx(8.5,.45,w+.3,c2,4,h+.2,0),bx(.25,2.7,w,'#fff4dd',-.1,1.35,0)];
 const n=Math.floor(w/2.6);for(let y=4.2;y<h-1;y+=2.9)for(let i=0;i<n;i++){const z=(i-(n-1)/2)*2.5;p.push(bx(.2,1.7,1.25,'#fff8ea',-.05,y,z),bx(.2,1.4,.95,R()<.3?'#ffe08a':'#3d7583',-.1,y,z));
  if(tipo==1)p.push(bx(.9,.18,1.9,'#fff4dd',-.45,y-.95,z),bx(.08,.6,1.9,c2,-.9,y-.6,z));else p.push(bx(.12,1.5,.42,c2,-.12,y,z-.9),bx(.12,1.5,.42,c2,-.12,y,z+.9))}
 for(let i=0;i<n;i++){const z=(i-(n-1)/2)*2.5;p.push(bx(.2,2,1.5,'#3b4a5e',-.2,1.1,z))}
 const q=Math.floor(w/.8);for(let i=0;i<q;i++)p.push(bx(1.6,.1,.8,i%2?c2:'#fff8ea',-.8,2.75,(i-(q-1)/2)*.8,0,0,.28));
 if(tipo==2)p.push(tr(new T.ConeGeometry(w*.62,2,4),c2,4,h+1.3,0,0,PI/4));return junta(p)}
const gP=[['#f58c6c','#0f8a96',11,9,1],['#ffd166','#d8472f',9,12.5,2],['#7cc7b8','#f2543d',11,15.5,1],['#f7b7a3','#6b4a7d',10,8,2],['#fff0d0','#0f8a96',11,18,1],['#e8739a','#ffd166',9,10.5,1]].map(a=>predio(...a));
const gPal=(()=>{const p=[];let x=0;for(let i=0;i<8;i++){x=i*i*.022;p.push(ci(.17-.008*i,.21-.008*i,.9,i%2?'#a8764e':'#bb895e',x,.4+i*.82,0,0,0,-.04*i,8))}
 for(let i=0;i<8;i++){const a=i/8*PI*2;for(let k=0;k<4;k++){const Y=q=>7+q*.22-q*q*.2,y0=Y(k),y1=Y(k+1),g=new T.BoxGeometry(Math.hypot(.72,y1-y0)+.12,.08,[.5,.66,.54,.3][k]).toNonIndexed();g.rotateZ(Math.atan2(y1-y0,.72));g.translate(.1+(k+.5)*.72,(y0+y1)/2,0);g.rotateY(-a);p.push(tr(g,k%2?'#2f9a63':'#37a66a',x))}}
 for(let i=0;i<3;i++)p.push(es(.2,'#7a4a2c',x+Math.cos(i*2.1)*.28,6.55,Math.sin(i*2.1)*.28));return junta(p)})();
const gSol=(a,b)=>{const p=[ci(.05,.05,2.6,'#fff8ea',0,1.3,0)];for(let i=0;i<8;i++){const g=new T.ConeGeometry(1.7,.75,2,1,true,i*PI/4,PI/4);p.push(tr(g,i%2?a:b,0,2.6,0))}p.push(bx(.8,.1,2,a,1.5,.35,0,.12),bx(.8,.1,.9,a,1.5,.65,.95,-.8),bx(.9,.04,1.8,b,-1.5,.04,.2));return junta(p)};
const gU=[gSol('#f2543d','#fff6e6'),gSol('#0f8a96','#ffd166'),gSol('#e8739a','#fff6e6')];
const gPos=junta([ci(.07,.1,5.4,'#2c5560',0,2.7,0),bx(1.5,.1,.1,'#2c5560',-.7,5.3,0),es(.26,'#fff3bf',-1.35,5.15,0)]);
const gCar=c=>{const p=[bx(1.7,.6,3.8,c,0,.65,0),bx(1.5,.6,2,'#31566a',0,1.2,.1),bx(1.55,.1,1.9,c,0,1.53,.1),bx(1.5,.16,.1,'#fff2b8',0,.75,-1.92),bx(1.5,.16,.1,'#d8322a',0,.75,1.92)];for(const x of[-.8,.8])for(const z of[-1.2,1.2])p.push(ci(.36,.36,.24,'#2a2a35',x,.36,z,0,0,PI/2));return junta(p)};
const dec=[];const poe=(g,x,s,v,ry=0,tp='')=>{if(x)x+=Math.sign(x)*2.3;const m=malha(g);m.position.x=x;m.position.y=x<-4.2?-.18:0;m.rotation.y=ry;sc.add(m);dec.push({m,s,v,g,tp,x,ry,alt:R()*6|0})};
const VOLTA=204;for(let i=0;i<17;i++){poe(gP[i%6],11.2+(i%3)*.4,i*12,VOLTA,0,'pre');if(i%2)poe(gPal,-5.4,i*12+3,VOLTA,i,'pal');else poe(gPal,9.9,i*12+6,VOLTA,i,'pal');poe(gU[i%3],-8.2-(i*37%40)/10,i*12+8,VOLTA,i,'sol');if(i%2)poe(gPos,4.9,i*12,VOLTA)}
[['#ffd166',0],['#f2543d',44],['#fff6e6',90],['#0f8a96',150]].forEach(([c,s])=>poe(gCar(c),8.3,s,VOLTA));
/* passarelas */{const p=[];for(const x of[-5,5])p.push(bx(.7,9.4,1.4,'#fff4dd',x,4.7,0),bx(1,.4,1.7,'#0f8a96',x,9.2,0));p.push(bx(12,.5,2.2,'#fff4dd',0,9.7,0));for(const z of[-1,1]){p.push(bx(12,.14,.1,'#f2543d',0,10.9,z));for(let i=0;i<13;i++)p.push(bx(.08,1,.08,'#f2543d',-6+i,10.4,z))}const g=junta(p);g.scale(1.45,1.15,1.2);poe(g,0,60,VOLTA);poe(g,0,162,VOLTA)}
/* versão noturna das peças: paredes escuras, janelas e lâmpadas acesas */
const matN=new T.MeshBasicMaterial({vertexColors:true}),NOIc=new Map(),BRI=['#ffe08a','#fff3bf','#fff2b8','#d8322a'].map(c=>new T.Color(c).getHex()),VID=new T.Color('#3d7583').getHex();
function NOI(g){let n=NOIc.get(g);if(n)return n;n=g.clone();const C=n.attributes.color,c=new T.Color();let ult=-1,ace=false;
 for(let i=0;i<C.count;i++){c.fromBufferAttribute(C,i);const h=c.getHex();if(h==VID){if(ult!=VID)ace=R()<.45;if(ace)c.set('#ffd77a');else c.setRGB(.05,.07,.17)}else if(BRI.includes(h))c.set(h==VID?'#fff':c);else c.setRGB(c.r*.26+.02,c.g*.27+.03,c.b*.42+.07);ult=h;C.setXYZ(i,c.r,c.g,c.b)}
 NOIc.set(g,n);return n}
/* túnel: pedaços de 16 m, luzes no teto e a boca com morro em cima */
const gTun=junta([bx(1.2,13,16,'#6f6a7d',-7.5,6.5,-8),bx(1.2,13,16,'#6f6a7d',7.5,6.5,-8),bx(16.2,1,16,'#59546a',0,13,-8),bx(.1,1.2,16,'#f2543d',-6.88,2.2,-8),bx(.1,1.2,16,'#f2543d',6.88,2.2,-8),bx(.1,.3,16,'#ffc53a',-6.88,3,-8),bx(.1,.3,16,'#ffc53a',6.88,3,-8),bx(1.6,13.2,.8,'#8a8498',-7.3,6.6,-.4),bx(1.6,13.2,.8,'#8a8498',7.3,6.6,-.4),bx(16,1.4,.8,'#8a8498',0,12.4,-.4)]);
const gLuz=junta([bx(.5,.12,10,'#fff6d8',0,12.4,-8),bx(.12,.5,1.4,'#ffe7a8',-6.84,6,-8),bx(.12,.5,1.4,'#ffe7a8',6.84,6,-8)]);
const gPort=junta([bx(30,18,2,'#8a7f8f',-22.9,9,1),bx(30,18,2,'#8a7f8f',22.9,9,1),bx(15.8,5.4,2,'#8a7f8f',0,15.3,1),bx(16.6,1,2.3,'#ffc53a',0,13.1,1),bx(1.5,13,2.5,'#9a8fa0',-7.6,6.5,1),bx(1.5,13,2.5,'#9a8fa0',7.6,6.5,1),es(1,'#5f9a6a',0,17,-12,44,10,16),es(1,'#4f8a5c',-24,15,-6,16,8,10),es(1,'#4f8a5c',26,16,-6,18,9,10)]);
const matL=new T.MeshBasicMaterial({vertexColors:true}),tunS=[],tunP=[];
for(let i=0;i<17;i++){const m=malha(gTun);m.add(malha(gLuz,matL));m.visible=false;sc.add(m);tunS.push(m)}for(let i=0;i<2;i++){const m=malha(gPort);m.visible=false;sc.add(m);tunP.push(m)}
function tuneis(D){let j=0;tunP[0].visible=tunP[1].visible=false;const k0=Math.max(0,Math.floor((D-TL-40)/CIC));
 for(let k=k0;k<=k0+2;k++){const t0=k*CIC+ZL;if(t0>D+245||t0+TL<D-40)continue;for(let s=t0;s<t0+TL;s+=16)if(s+16>D-40&&s<D+245&&j<tunS.length){const m=tunS[j++];m.visible=true;m.position.z=-(s-D)}
  tunP[0].visible=true;tunP[0].position.z=-(t0-D);tunP[1].visible=t0+TL<D+245;tunP[1].position.z=-(t0+TL-D)-2}
 for(;j<tunS.length;j++)tunS[j].visible=false}
const cA=new T.Color(),cB=new T.Color();
function clima(D){const q=zona(D);let f=0,b=q.z;if(q.t>=0){const r=q.t*TL;f=Math.max(0,Math.min(1,r/25,(TL-r)/30));if(q.t>=.5)b=(q.z+1)%3}
 if(b!=cena){cena=b;ceu(cam.aspect,cam.fov);chao[1].material.map=TOON?TT[1]:SHOWM?TS[1]:LKS[cena].cidade?calc:areia;esp.visible=!TOON&&!LKS[cena].cidade}
 const L=LKS[cena],mx=(a,c)=>cA.set(a).lerp(cB.set(c),f);
 sc.fog.color.copy(mx(L.nev,TUN.nev));sc.fog.near=70-35*f;sc.fog.far=150-25*f;hemi.color.copy(mx(L.hs,TUN.hs));hemi.groundColor.copy(mx(L.hg,TUN.hg));hemi.intensity=L.hi*(NIV?L.noite?.92:.74:1)*(1-f)+TUN.hi*f;sol.color.copy(mx(L.so,TUN.so));sol.intensity=L.si*(NIV?1.75:1)*(1-f)+TUN.si*f}
/* barcos */{const g=junta([tr(new T.ConeGeometry(2.4,6,3),'#fffaf0',0,4,0,0,0,0,.9,1,.12),bx(5,1,1.6,'#d8472f',0,.3,0)]);poe(g,-34,50,VOLTA,.4);poe(g,-48,120,VOLTA,-.3)}
/* ================= mapa Desenho Antigo =================
   Tudo original, no estilo dos desenhos dos anos 1930: contorno de nanquim em volta de cada peça,
   casas tortas, árvores redondas, céu com raios de sol e lua sorridente. Montado só na primeira vez que o mapa é escolhido. */
const LOOKS_T=[
 {n:'Vila de Nanquim',c1:'#e8cf9a',c2:'#f3e4c0',nev:'#efe0bc',hs:'#fff4dc',hg:'#8f7d5c',hi:.7,so:'#ffe9c0',si:.45,astro:'#fff1c4',m1:'#a3b073',m2:'#7f9258',nuv:'#fffaf0',raio:'#f7e6bb'},
 {n:'Noite de lua cheia',c1:'#14131f',c2:'#353048',nev:'#2c2838',hs:'#a6a4d0',hg:'#2a2436',hi:.6,so:'#c9c6ff',si:.3,astro:'#f3ecd0',m1:'#2f3346',m2:'#232637',nuv:'#8c88aa',noite:1},
 {n:'Campo ao meio-dia',c1:'#a9c4bf',c2:'#e6ead2',nev:'#e9e6cc',hs:'#ffffff',hg:'#8c9a74',hi:.72,so:'#fff8e6',si:.5,astro:'#fff8dc',m1:'#9fb47a',m2:'#6f8a52',nuv:'#ffffff',raio:'#dfeadf'}];
const TINTA='#1d1612';
/* contorno: casca virada do avesso, um pouco maior que a peça. "onorm" é a média das normais de cada canto,
   assim a casca não abre buraco nas quinas */
const inkMat=new T.MeshBasicMaterial({color:TINTA,side:T.BackSide});inkMat.visible=false;
inkMat.onBeforeCompile=h=>{h.uniforms.uC=UC;h.vertexShader='attribute vec3 onorm;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=onorm*0.085;')};
inkMat.customProgramCacheKey=()=>'tinta';
function onorm(g){if(g.attributes.onorm)return g;const P=g.attributes.position,N=g.attributes.normal,n=P.count,m=new Map(),o=new Float32Array(n*3),key=i=>Math.round(P.getX(i)*400)+','+Math.round(P.getY(i)*400)+','+Math.round(P.getZ(i)*400);
 for(let i=0;i<n;i++){const k=key(i);let a=m.get(k);if(!a)m.set(k,a=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i)}
 for(let i=0;i<n;i++){const a=m.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;o[i*3]=a[0]/l;o[i*3+1]=a[1]/l;o[i*3+2]=a[2]/l}
 g.setAttribute('onorm',new T.BufferAttribute(o,3));return g}
const tinta=g=>{const o=new T.Mesh(onorm(g),inkMat);o.frustumCulled=false;return o};
const inclina=(g,k)=>{const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,P.getZ(i)+P.getY(i)*k);P.needsUpdate=true;g.computeVertexNormals();return g};
const VIDT='#3d7583';/* mesma cor das janelas da praia: de noite acendem sozinhas */
let gCasaT,gArvT,gEnfT,decT=[],TT=null;
function casaT(pa,te,w,h,k){const p=[],D=7,a=.66,e=(w/2+.35)/(2*Math.cos(a)),pico=2*e*Math.sin(a);
 p.push(bx(D,h,w,pa,D/2,h/2,0),bx(D+.3,.35,w+.3,'#cbb48a',D/2,.17,0));
 p.push(bx(D+.8,.38,2*e,te,D/2,h+e*Math.sin(a),-(w/2+.35)/2,-a),bx(D+.8,.38,2*e,te,D/2,h+e*Math.sin(a),(w/2+.35)/2,a),bx(D+1,.3,.5,TINTA,D/2,h+pico+.05,0));
 {const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,pico-.1);s.lineTo(-w/2,0);p.push(tr(new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false}),pa,0,h,0,0,PI/2,0))}
 /* janela redonda na fachada (pega a cor das janelas para acender de noite) */
 {const s=new T.Shape();s.absarc(0,0,.5,0,PI*2);p.push(tr(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:16}),VIDT,-.12,h+pico*.38,0,0,PI/2,0))}
 const n=Math.max(1,Math.floor(w/2.9));
 for(let y=2.9;y<h-1.1;y+=2.7)for(let i=0;i<n;i++){const z=(i-(n-1)/2)*(w/n);
  p.push(ci(.66,.66,.18,'#3a2a20',-.06,y,z,0,0,PI/2,18),ci(.5,.5,.22,VIDT,-.1,y,z,0,0,PI/2,18),bx(.26,1,.09,'#3a2a20',-.22,y,z),bx(.26,.09,1,'#3a2a20',-.22,y,z),bx(.5,.14,1.3,'#efe2c2',-.25,y-.72,z))}
 p.push(bx(.3,1.95,1.3,'#5b3a26',-.05,.98,0),ci(.65,.65,.3,'#5b3a26',-.05,1.95,0,0,0,PI/2,16),es(.09,'#e0b35a',-.26,1.05,.42),bx(1,.2,1.9,'#cbb48a',-.5,.1,0));
 if(n>1)for(const z of[-w*.3,w*.3])p.push(ci(.5,.5,.18,'#3a2a20',-.06,1.6,z,0,0,PI/2,16),ci(.38,.38,.22,VIDT,-.1,1.6,z,0,0,PI/2,16));
 const cx=D*.62,cz=w*.24,cy=h+pico*(1-Math.abs(cz)/(w/2+.35))+.5;
 p.push(bx(1,2.2,1,te,cx,cy,cz),bx(1.3,.3,1.3,TINTA,cx,cy+1.15,cz));
 for(const[dx,dy,r]of[[0,1.9,.45],[.3,2.6,.6],[-.1,3.5,.75],[.4,4.5,.9]])p.push(es(r,'#f4efe4',cx+dx*.3,cy+dy,cz+dx));
 return inclina(junta(p),k)}
function arvT(c1,c2){const p=[];for(let i=0;i<6;i++)p.push(ci(.34-.03*i,.38-.03*i,.78,'#7a5232',Math.sin(i*.95)*.2,.38+i*.72,0,0,0,Math.cos(i*.95)*.14,8));
 p.push(es(1.75,c1,0,5.4,0,1,.9,1),es(1.2,c2,-1.15,4.7,.4),es(1.25,c2,1.1,4.9,-.35),es(1.05,c1,.25,6.5,.3),es(.95,c2,.3,4.5,1.15));return junta(p)}
function florT(c){const p=[];for(const[x,z,s]of[[0,0,1],[.5,.7,.8],[-.3,-.8,.9]]){p.push(ci(.05,.06,1.6*s,'#4d6b4f',x,.8*s,z,0,0,0,6),bx(.05,.25,.5,'#5d7d4e',x,.5*s,z+.2,.5));
  for(let i=0;i<6;i++){const a=i/6*PI*2;p.push(es(.24*s,c,x,1.7*s+Math.sin(a)*.32*s,z+Math.cos(a)*.32*s,.5,1,1))}p.push(es(.2*s,'#3a2a20',x-.05,1.7*s,z,.6,1,1))}return junta(p)}
function montaToon(){if(gCasaT)return;
 gCasaT=[['#efd9a7','#b5523b',9,8,.035],['#e0b35a','#5b3a2e',8,10.5,-.04],['#a9bf94','#7a3b2c',10,7,.025],['#e8b8a0','#3f5d6b',8,12,-.03],['#cfd8cf','#8c3a2b',9,9,.05],['#f1e4c8','#4d6b4f',10,11,-.025]].map(a=>casaT(...a));
 gArvT=[arvT('#7d9a4f','#9bb565'),arvT('#8a9e4e','#b0c070'),arvT('#c98a3e','#dba552')];
 gEnfT=[florT('#f4ead2'),florT('#e0b35a'),florT('#d9826b'),
  junta([ci(1.2,1.4,1.3,'#d9b44a',0,.65,0,0,0,0,12),tr(new T.ConeGeometry(1.35,1.5,12),'#e3c25a',0,2.05,0),ci(1.3,1.3,.16,'#b8902e',0,1.05,0,0,0,0,12)])];
 const gPosteT=junta([ci(.22,.3,.45,'#2e2620',0,.22,0,0,0,0,10),...Array.from({length:11},(_,i)=>{const y=.5+i*.47,x=-Math.pow(i/10,3)*1.2;return ci(.09,.1,.55,'#2e2620',x,y,0,0,0,-Math.pow(i/10,2)*1.1,8)}),es(.34,'#fff3bf',-1.3,5,0),tr(new T.ConeGeometry(.48,.36,12),'#2e2620',-1.3,5.38,0)]);
 const gCercaT=junta([...Array.from({length:24},(_,i)=>{const z=-6+i*.5+.25;return[bx(.08,1.05,.32,'#f4ead2',0,.52,z),tr(new T.ConeGeometry(.23,.32,4),'#f4ead2',0,1.2,z,0,PI/4)]}).flat(),bx(.06,.12,12,'#e9dcbd',.09,.42,0),bx(.06,.12,12,'#e9dcbd',.09,.82,0)]);
 const gCarT=c=>{const p=[bx(1.7,.55,3.4,c,0,.72,0),bx(1.5,1,1.6,c,0,1.45,.5),bx(1.62,.12,1.8,'#2e2620',0,1.99,.5),bx(1.52,.5,1.3,'#56707a',0,1.55,.5),bx(.9,.5,.08,'#c9b78f',0,.86,-1.72)];
  for(const x of[-.86,.86])for(const z of[-1.15,1.15])p.push(es(.55,'#2e2620',x,.6,z,.55,.7,1.25),ci(.42,.42,.3,TINTA,x*1.07,.42,z,0,0,PI/2,14),ci(.18,.18,.33,'#efe2c2',x*1.07,.42,z,0,0,PI/2,10));
  for(const x of[-.55,.55])p.push(es(.2,'#fff2b8',x,.98,-1.75));return junta(p)};
 const gArco=(()=>{const p=[];for(const x of[-6.2,6.2])p.push(bx(.9,9,.9,'#8c5a3a',x,4.5,0),bx(1.3,.5,1.3,'#5b3a26',x,9.1,0));
  for(let i=0;i<15;i++){const a=PI*i/14;p.push(bx(1.45,.75,1,i%2?'#b5523b':'#efe2c2',Math.cos(a)*6.3,9.3+Math.sin(a)*3.4,0,0,0,a+PI/2))}
  p.push(bx(4.2,1.3,.3,'#efe2c2',0,12.9,-.5),bx(4.5,.18,.35,'#5b3a26',0,13.6,-.5),bx(4.5,.18,.35,'#5b3a26',0,12.2,-.5));const g=junta(p);g.scale(1.45,1.1,1.2);return g})();
 const gMoinho=junta([ci(1.55,2.5,9,'#efe2c2',0,4.5,0,0,0,0,10),tr(new T.ConeGeometry(2.3,2.6,10),'#b5523b',0,10.3,0),bx(.3,2,1.2,'#5b3a26',2.3,1,0),ci(.4,.4,.3,VIDT,1.95,5.5,0,0,0,PI/2,14),ci(.5,.5,.25,'#3a2a20',1.9,5.5,0,0,0,PI/2,14)]);
 const gPas=(()=>{const p=[es(.45,'#3a2a20',0,0,0)];for(let i=0;i<4;i++){for(const[l,c]of[[5.6,'#e9dcbd']]){const g=new T.BoxGeometry(.14,l,1.15).toNonIndexed();g.translate(0,l/2+.4,.3);g.rotateX(i*PI/2);g.cor=new T.Color(c);p.push(g)}const b=new T.BoxGeometry(.2,5.8,.14).toNonIndexed();b.translate(.05,3.2,-.25);b.rotateX(i*PI/2);b.cor=new T.Color('#5b3a26');p.push(b)}return junta(p)})();
 const gCaixa=junta([...[[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]].map(([x,z])=>ci(.13,.16,6.2,'#5b3a26',x,3.1,z,0,0,0,6)),bx(2.6,.14,.14,'#5b3a26',0,3,-1.2),bx(2.6,.14,.14,'#5b3a26',0,3,1.2),bx(.14,.14,2.6,'#5b3a26',-1.2,4.5,0),bx(.14,.14,2.6,'#5b3a26',1.2,4.5,0),
  ci(1.9,1.9,2.8,'#a0724a',0,7.5,0,0,0,0,14),ci(1.95,1.95,.18,'#5b3a26',0,6.7,0,0,0,0,14),ci(1.95,1.95,.18,'#5b3a26',0,8.3,0,0,0,0,14),tr(new T.ConeGeometry(2.25,1.6,14),'#b5523b',0,9.7,0)]);
 const poeT=(g,x,s,ry=0,tp='')=>{if(x)x+=Math.sign(x)*2.3;const m=malha(g),k=tinta(g);m.add(k);m.position.x=x;m.position.y=x<-4.2?-.18:0;m.rotation.y=ry;m.visible=false;sc.add(m);const o={m,s,v:VOLTA,g,tp,x,ry,ink:k};decT.push(o);return o};
 for(let i=0;i<17;i++){poeT(gCasaT[i%6],11.2+(i%3)*.4,i*12,0,'casa');
  if(i%2)poeT(gArvT[i%3],-5.6,i*12+3,i,'arv');else poeT(gArvT[i%3],9.9,i*12+6,i,'arv');
  poeT(gEnfT[i%4],-7.6-(i*37%40)/10,i*12+8,i*1.3,'flo');poeT(gCercaT,-4.3,i*12+6);if(i%2)poeT(gPosteT,4.9,i*12)}
 [['#b5523b',0],['#5f8a86',44],['#e0b35a',90],['#efe2c2',150]].forEach(([c,s])=>poeT(gCarT(c),8.3,s));
 poeT(gArco,0,60);poeT(gArco,0,162);
 {const o=poeT(gMoinho,-30,30,.15);const pa=malha(gPas);pa.add(tinta(gPas));pa.position.set(2.45,8.2,0);o.m.add(pa);o.pa=pa}
 poeT(gCaixa,-22,118,.4);poeT(gMoinho,-44,150,-.3).m.scale.setScalar(.8);
 /* chão desenhado à mão */
 const risca=(x,w,n,c,a)=>{x.strokeStyle=c;x.globalAlpha=a;x.lineCap='round';for(let i=0;i<n;i++){x.lineWidth=1+R()*1.6;const X0=R()*w,Y0=R()*w;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X0+4+R()*6,Y0-3-R()*5);x.stroke()}x.globalAlpha=1};
 const tufo=(x,w,n,c)=>{x.strokeStyle=c;x.lineWidth=2;x.lineCap='round';for(let i=0;i<n;i++){const X0=R()*w,Y0=R()*w;x.beginPath();x.moveTo(X0-4,Y0-6);x.lineTo(X0,Y0);x.lineTo(X0+1,Y0-8);x.moveTo(X0,Y0);x.lineTo(X0+5,Y0-5);x.stroke()}};
 const trilhoT=tela(256,256,(x,w)=>{x.fillStyle='#efe2c2';x.fillRect(0,0,w,w);x.fillStyle='#e6d6b0';for(let k=0;k<2;k++){x.beginPath();for(let y=0;y<=w;y+=4)x.lineTo(k*128+30+Math.sin(y/w*PI*2)*20,y);for(let y=w;y>=0;y-=4)x.lineTo(k*128+86+Math.sin(y/w*PI*2)*20,y);x.fill()}risca(x,w,50,TINTA,.22)});
 const gramaT=tela(128,128,(x,w)=>{x.fillStyle='#b3bf82';x.fillRect(0,0,w,w);for(let i=0;i<60;i++){x.fillStyle=i%2?'#a6b474':'#c2cc92';x.beginPath();x.arc(R()*w,R()*w,2+R()*4,0,7);x.fill()}tufo(x,w,14,'#3b3a22')});
 const campoT=tela(256,256,(x,w)=>{x.fillStyle='#98ae6c';x.fillRect(0,0,w,w);x.strokeStyle='#7d9356';x.lineWidth=5;for(let y=8;y<w;y+=32){x.beginPath();for(let X0=0;X0<=w;X0+=8)x.lineTo(X0,y+Math.sin(X0/w*PI*4)*5);x.stroke()}
  for(let i=0;i<40;i++){const X0=R()*w,Y0=R()*w;x.fillStyle=pick(['#f4ead2','#e0b35a','#d9826b']);for(let k=0;k<5;k++){x.beginPath();x.arc(X0+Math.cos(k*1.26)*3,Y0+Math.sin(k*1.26)*3,2.4,0,7);x.fill()}x.fillStyle='#3a2a20';x.beginPath();x.arc(X0,Y0,1.6,0,7);x.fill()}tufo(x,w,20,'#2f3a1e')});
 const pedraT=tela(128,128,(x,w)=>{x.fillStyle='#8f806a';x.fillRect(0,0,w,w);for(let j=0;j<6;j++)for(let i=0;i<5;i++){const cx=i*w/5+(j%2)*w/10+R()*3,cy=j*w/6+11+R()*3;x.fillStyle=pick(['#c8b89a','#bfae8e','#d2c4a6']);x.beginPath();x.ellipse(cx,cy,10+R()*2,8+R()*2,R(),0,7);x.fill();x.strokeStyle=TINTA;x.lineWidth=2;x.stroke()}});
 const calcT=tela(64,64,(x,w)=>{x.fillStyle='#e6d6b2';x.fillRect(0,0,w,w);x.strokeStyle='#8a7656';x.lineWidth=2;x.strokeRect(1,1,w-2,w-2);risca(x,w,8,TINTA,.25)});
 const dormT=tela(64,64,(x,w)=>{x.fillStyle='#d8c8a2';x.fillRect(0,0,w,w);x.fillStyle='#a07a52';x.fillRect(3,25,58,13);x.strokeStyle='#4a3424';x.lineWidth=2;x.strokeRect(3,25,58,13);x.beginPath();x.moveTo(9,31);x.lineTo(28,30);x.stroke()});
 TT=chao.map(c=>{const o=c.material.map;let t=o===onda?trilhoT:o===areia||o===calc?gramaT:o===agua?campoT:o===asf?pedraT:o===cinza?calcT:o.image===dorm.image?dormT.clone():null;
  if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.copy(o.repeat);t.anisotropy=o.anisotropy;t.needsUpdate=true}return t});
 /* contorno também nos túneis */
 for(const m of tunS)m.add(tinta(gTun));for(const m of tunP)m.add(tinta(gPort));
}
const TP=chao.map((c,i)=>i==1?areia:c.material.map);
/* ================= mapa Avenida do Show =================
   Avenida à noite com palco, telões, torres de luz e plateia. Montado só na primeira vez que é escolhido.
   matPulsa é a cor de tudo que pisca no compasso. */
const LOOKS_S=[
 {n:'Avenida do Show',c1:'#150b2e',c2:'#5a2458',nev:'#3a1d4c',hs:'#ffd9e6',hg:'#4a2f66',hi:.8,so:'#ffc78a',si:.35,astro:'#ffe9b8',m1:'#2c1740',m2:'#1f1030',nuv:'#ff8a6a22',noite:1,cidade:1,show:1},
 {n:'Palco principal',c1:'#1c0a1e',c2:'#7a2f3a',nev:'#4d2230',hs:'#ffe0c4',hg:'#5a2f3a',hi:.82,so:'#ffd23f',si:.35,astro:'#ffe9b8',m1:'#3a1622',m2:'#280f19',nuv:'#ffd23f1c',noite:1,cidade:1,show:1},
 {n:'Bis na madrugada',c1:'#0d1030',c2:'#3d3a80',nev:'#2a2858',hs:'#dcd6ff',hg:'#332c5e',hi:.8,so:'#ff9a7a',si:.35,astro:'#fff0d0',m1:'#1e1d44',m2:'#141433',nuv:'#a99bff1c',noite:1,cidade:1,show:1}];
const matPulsa=new T.MeshBasicMaterial({vertexColors:true}),decS=[],CSH=['#ff5b4a','#ffd23f','#9b6bff','#ff8fb0'];let TS=null;
function montaShow(){if(TS)return;
 const poeS=(g,gl,x,s,ry=0)=>{const m=malha(g,matN);if(gl)m.add(malha(gl,matPulsa));m.position.x=x;m.position.y=x<-4.2?-.18:0;m.rotation.y=ry;m.visible=false;sc.add(m);const o={m,s,v:VOLTA,g,tp:'sh',x,ry,neon:1};decS.push(o);return o};
 /* telões: cada um com um desenho abstrato diferente */
 const telao=(k)=>{const a=CSH[k%4],b=CSH[(k+1)%4],gl=[];for(let i=0;i<8;i++){const h=.8+2.6*Math.abs(Math.sin(i*1.3+k));if(k%2)gl.push(bx(.1,h,.7,i%2?a:b,-.2,5.2+h/2-1.6,-3.5+i));else gl.push(to(.4+i*.32,.09,i%2?a:b,-.2,6.4,0,0,PI/2))}
  gl.push(bx(.12,.14,9.4,b,-.22,3.3,0),bx(.12,.14,9.4,b,-.22,9.5,0));return[junta([bx(1.2,6.6,9.8,'#1a1428',.5,6.4,0),bx(.1,6,9.2,'#0b0814',-.13,6.4,0),bx(.6,3.2,.6,'#2c2440',.5,1.6,-3.8),bx(.6,3.2,.6,'#2c2440',.5,1.6,3.8),bx(2.4,.5,10,'#241c36',.4,.25,0)]),junta(gl)]};
 const caixas=(()=>{const p=[],g=[];for(let i=0;i<4;i++){p.push(bx(2,2,2.3,'#1c1630',1,1+i*2.05,0));g.push(to(.68,.09,CSH[i%4],-.06,1+i*2.05,0,0,PI/2),ci(.3,.3,.06,'#ffd23f',-.05,1+i*2.05,0,0,0,PI/2))}return[junta(p),junta(g)]})();
 /* plateia: bonecos simples de costas com bastões de luz */
 const plateia=k=>{const p=[bx(5.5,.5,10,'#241c36',0,.1,0)],g=[];for(let l=0;l<3;l++)for(let i=0;i<8;i++){const x=1.8-l*1.8,z=-4.4+i*1.25+(l%2)*.5,y=.35+l*.35,h=.8+((i*7+l*5+k)%4)*.1;p.push(ci(.24,.32,h,['#4a3a6b','#5b3a56','#3b4470'][(i+l+k)%3],x,y+h/2,z,0,0,0,7),es(.24,['#8a5a44','#d9a07a','#5a3a2c','#c08560'][(i*3+l+k)%4],x,y+h+.2,z));
   if((i+l+k)%4){const q=((i*5+l)%3-1)*.3;p.push(ci(.06,.06,.6,'#4a3a6b',x+.1,y+h+.25,z+.28,0,0,0,5));g.push(bx(.08,.75,.08,CSH[(i+l*2+k)%4],x+.1,y+h+.85,z+.28,q))}}return[junta(p),junta(g)]};
 const torre=(()=>{const p=[];for(const x of[-.4,.4])for(const z of[-.4,.4])p.push(bx(.1,8,.1,'#57496e',x,4,z));for(let i=0;i<9;i++)p.push(bx(.9,.08,.08,'#57496e',0,.6+i*.9,-.4,0,0,i%2?.6:-.6),bx(.08,.08,.9,'#57496e',.4,.6+i*.9,0));p.push(bx(1.3,.3,1.3,'#2c2440',0,8.1,0));return junta(p)})();
 const arco=(()=>{const p=[],g=[];for(const x of[-9,9])p.push(bx(1.1,11,1.1,'#2c2440',x,5.5,0));p.push(bx(19.2,.9,1.1,'#2c2440',0,11.3,0),bx(7.5,1.9,.5,'#120e20',0,13,0));for(let i=0;i<17;i++)g.push(es(.2,CSH[i%4],-8+i,10.75,.2));for(const x of[-9,9])for(let i=0;i<9;i++)g.push(bx(.16,.7,.1,CSH[i%4],x,1.2+i*1.1,.6));
  for(let i=0;i<13;i++){const h=.3+1.1*Math.abs(Math.sin(i*.9));g.push(bx(.3,h,.1,CSH[i%2],-3+i*.5,13,.3))}return[junta(p),junta(g)]})();
 const tel=[0,1,2,3].map(telao),pla=[0,1,2].map(plateia);
 /* canhão de luz: feixe transparente que balança */
 const matFeixe=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 const feixe=CSH.map(c=>junta([tr(new T.CylinderGeometry(.18,2.2,16,14,1,true),c,0,8,0,PI)]));
 for(let i=0;i<17;i++){if(i%3==2)poeS(...caixas,12.2,i*12);else poeS(...tel[i%4],13.6,i*12);
  poeS(...pla[i%3],-12.2,i*12+5);if(i%2){const o=poeS(torre,null,i%4==1?-7.6:9.3,i*12+9);const f=malha(feixe[i%4],matFeixe);f.position.y=8.2;f.renderOrder=3;o.m.add(f);o.gira=f}}
 for(const s of[60,111,162])poeS(...arco,0,s);
 /* chão */
 const T1=(w,f)=>tela(w,w,f),piso=T1(256,(x,w)=>{x.fillStyle='#33264f';x.fillRect(0,0,w,w);x.strokeStyle='#5a4488';x.lineWidth=3;x.strokeRect(1,1,w-2,w-2);x.strokeRect(1,1,w/2,w/2);x.strokeRect(w/2,w/2,w/2,w/2);x.fillStyle='#ff5b4a';x.fillRect(w/2-5,w/2-5,10,10);x.fillStyle='#ffd23f';x.fillRect(0,0,8,8)}),
 calS=T1(128,(x,w)=>{x.fillStyle='#2a2142';x.fillRect(0,0,w,w);x.strokeStyle='#413363';x.lineWidth=3;x.strokeRect(0,0,w,w)}),
 povo=T1(256,(x,w)=>{x.fillStyle='#181028';x.fillRect(0,0,w,w);for(let i=0;i<120;i++){x.fillStyle=i%3?'#2c2044':'#3a2a55';x.beginPath();x.arc(R()*w,R()*w,5,0,7);x.fill()}for(let i=0;i<70;i++){x.fillStyle=CSH[i%4];x.fillRect(R()*w,R()*w,3,8)}}),
 rua=T1(128,(x,w)=>{x.fillStyle='#2c2838';x.fillRect(0,0,w,w);x.fillStyle='#ffd23f';x.fillRect(59,20,9,62)}),
 trilho=()=>T1(64,(x,w)=>{x.fillStyle='#241a3c';x.fillRect(0,0,w,w);x.fillStyle='#7a5cc0';x.fillRect(3,24,58,10);x.fillStyle='#ff8f6b';x.fillRect(3,24,5,10);x.fillRect(56,24,5,10)});
 TS=chao.map((c,i)=>{if(c===esp)return null;const o=TP[i],t=[piso,calS,povo,rua][i]||trilho();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.copy(o.repeat);t.anisotropy=o.anisotropy;t.needsUpdate=true;return t})}
function aplicaMapa(){TOON=sv.mapa=='toon';SHOWM=sv.mapa=='show';if(TOON)montaToon();if(SHOWM)montaShow();LKS=TOON?LOOKS_T:SHOWM?LOOKS_S:LOOKS;chaoR.material.color.set(SHOWM?'#3b2d5e':'#ffffff');
 if(TT||TS)chao.forEach((c,i)=>{const t=(TOON?TT:SHOWM?TS:TP)[i];if(t)c.material.map=t});esp.visible=!TOON;inkMat.visible=TOON;
 for(const l of[dec,decT,decS])if(l!==(TOON?decT:SHOWM?decS:dec))for(const o of l)o.m.visible=false;cena=-1;document.body.classList.toggle('toon',TOON)}
/* céu do mapa Desenho Antigo: raios de sol em leque, sol e lua com rosto, nuvens e morros com contorno */
function ceuT(x,L,W,H,h){const u=Math.max(W,H*.8)/1000;let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,L.c1);g.addColorStop(.6,L.c2);g.addColorStop(1,L.nev);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.lineJoin=x.lineCap='round';const sx=W*.3,sy=h-170*u;
 const rosto=(cx,cy,r,dorme)=>{x.strokeStyle=TINTA;x.lineWidth=4*u;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.stroke();x.fillStyle=TINTA;
  if(dorme)for(const d of[-1,1]){x.beginPath();x.arc(cx+d*r*.33,cy-r*.12,r*.14,.15*PI,.85*PI);x.stroke()}
  else for(const d of[-1,1]){x.beginPath();x.ellipse(cx+d*r*.3,cy-r*.15,r*.08,r*.15,0,0,7);x.fill()}
  x.beginPath();x.arc(cx,cy+r*.08,r*.42,.15*PI,.85*PI);x.stroke();x.fillStyle='#e8957a99';for(const d of[-1,1]){x.beginPath();x.ellipse(cx+d*r*.55,cy+r*.18,r*.13,r*.08,0,0,7);x.fill()}};
 if(L.noite){for(let i=0;i<70;i++){const X0=R()*W,Y0=R()*h*.85,r=(2+R()*4)*u;x.fillStyle=`rgba(255,248,220,${.5+R()*.5})`;x.beginPath();x.moveTo(X0,Y0-r*2);x.quadraticCurveTo(X0,Y0,X0+r*2,Y0);x.quadraticCurveTo(X0,Y0,X0,Y0+r*2);x.quadraticCurveTo(X0,Y0,X0-r*2,Y0);x.quadraticCurveTo(X0,Y0,X0,Y0-r*2);x.fill()}
  x.fillStyle='#f3ecd022';x.beginPath();x.arc(W*.3,h*.24,110*u,0,7);x.fill();x.fillStyle=L.astro;rosto(W*.3,h*.24,58*u,true)}
 else{x.save();x.translate(sx,sy);x.fillStyle=L.raio;x.globalAlpha=.55;const R2=Math.hypot(W,H);for(let i=0;i<28;i+=2){const a=i/28*PI*2;x.beginPath();x.moveTo(0,0);x.arc(0,0,R2,a,a+PI/14);x.fill()}x.restore();x.globalAlpha=1;
  x.fillStyle=L.astro;rosto(sx,sy,62*u,false)}
 const nuvem=(cx,cy,s)=>{const b=[[-50,0,24],[-18,-16,34],[24,-10,30],[56,2,20],[4,8,28]];x.strokeStyle=TINTA;x.lineWidth=7*u;x.fillStyle=L.nuv;for(const[dx,dy,r]of b){x.beginPath();x.arc(cx+dx*s*u,cy+dy*s*u,r*s*u,0,7);x.stroke()}for(const[dx,dy,r]of b){x.beginPath();x.arc(cx+dx*s*u,cy+dy*s*u,r*s*u,0,7);x.fill()}};
 nuvem(W*.68,h*.32,1);nuvem(W*.12,h*.44,.75);nuvem(W*.92,h*.56,.6);
 const morro=(c,l,arv)=>{for(const[m,w,q]of l){x.beginPath();x.moveTo(m*W-w*u,h+60*u);x.bezierCurveTo(m*W-w*.55*u,h+40*u,m*W-w*.5*u,h-q*u,m*W,h-q*u);x.bezierCurveTo(m*W+w*.4*u,h-q*u,m*W+w*.6*u,h+10*u,m*W+w*1.2*u,h+60*u);x.fillStyle=c;x.fill();x.strokeStyle=TINTA;x.lineWidth=4*u;x.stroke();
   x.save();x.clip();x.strokeStyle=TINTA;x.globalAlpha=.25;x.lineWidth=2*u;for(let k=0;k<14;k++){const X0=m*W+(R()-.3)*w*u,Y0=h-q*u*R()*.8;x.beginPath();x.moveTo(X0,Y0);x.quadraticCurveTo(X0+8*u,Y0-4*u,X0+16*u,Y0);x.stroke()}x.restore();x.globalAlpha=1;
   if(arv)for(const d of[-.25,.12]){const X0=m*W+d*w*u,Y0=h-q*u*.92+Math.abs(d)*q*u*.5;x.strokeStyle=TINTA;x.lineWidth=3*u;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X0,Y0-16*u);x.stroke();x.fillStyle=L.noite?'#3d4a3a':'#6f8a4a';x.beginPath();x.arc(X0,Y0-22*u,10*u,0,7);x.fill();x.stroke()}}};
 morro(L.m1,[[.08,170,90],[.5,130,130],[.85,220,105]],true);morro(L.m2,[[.24,120,52],[.62,170,70],[1,190,80]]);
 g=x.createLinearGradient(0,h-30*u,0,h+40*u);g.addColorStop(0,L.nev+'00');g.addColorStop(1,L.nev);x.fillStyle=g;x.fillRect(0,h-30*u,W,H)}
/* quem abre o jogo pela primeira vez durante o Show Virtual já cai na Avenida do Show */
if(!sv.viuShow&&Date.now()>=SHOW.ini&&Date.now()<SHOW.fim){sv.viuShow=true;sv.mapa='show'}
aplicaMapa();
/* ---------- obstáculos ---------- */
const PX=3.1;
const zebra=(w,h,y,z,a,b)=>{const n=7,p=[];for(let i=0;i<n;i++)p.push(bx(w/n,h,.12,i%2?a:b,(i-(n-1)/2)*w/n,y,z));return p};
const gBaixo=[ junta([...zebra(2,.42,.7,0,'#fffaf0','#f2543d'),bx(.12,.95,.5,'#3b4a5e',-.8,.47,0),bx(.12,.95,.5,'#3b4a5e',.8,.47,0),es(.1,'#ffc53a',-.8,1,0),es(.1,'#ffc53a',.8,1,0)])];
const gVaral=[['#ffc53a','#3b4a5e'],['#0f8a96','#fffaf0']].map(c=>junta([ci(.08,.1,2.9,'#3b4a5e',-1.05,1.45,0),ci(.08,.1,2.9,'#3b4a5e',1.05,1.45,0),bx(2.1,1.6,.1,'#fffaf0',0,2,0),...zebra(2,.36,1.35,.04,...c),...zebra(2,.36,2.62,.04,...c),bx(1.2,.12,.12,'#3b4a5e',0,1.98,.02)]));
const gMeio=[junta([...zebra(2.1,.34,1,0,'#ffc53a','#3b4a5e'),ci(.06,.08,1.2,'#3b4a5e',-.95,.6,0),ci(.06,.08,1.2,'#3b4a5e',.95,.6,0),es(.13,'#f2543d',-.95,1.28,0),es(.13,'#f2543d',.95,1.28,0)])];
let CL=12,CH=2.5;
/* bondes: cor, faixa, detalhe. "f" é o carro da frente, "n" os do meio */
const bonde=([a,b,c],fr)=>{const p=[bx(2.1,1.75,CL-.1,a,0,1.5,-CL/2),bx(2.14,.3,CL-.1,b,0,.85,-CL/2),bx(1.9,.35,CL-.4,'#3b3a48',0,.42,-CL/2),bx(2.02,.16,CL-.1,'#fff4dd',0,CH-.08,-CL/2),bx(1.1,.03,CL-1.2,'#e3d3b4',0,CH,-CL/2)];
 for(const x of[-1,1]){for(const z of[-1.9,-4.6,-7.4,-10.1])p.push(bx(.06,.72,1.8,'#31566a',x*1.05,1.72,z),bx(.07,.1,1.8,'#9ed4d6',x*1.05,1.98,z));for(const z of[-3.25,-8.75])p.push(bx(.08,1.4,.75,c,x*1.05,1.35,z),bx(.09,.7,.5,'#31566a',x*1.055,1.6,z));for(const z of[-2.2,-3.4,-8.6,-9.8])p.push(ci(.3,.3,.14,'#23242e',x*.85,.32,z,0,0,PI/2))}
 if(fr)p.push(es(1,a,0,1.35,-.1,1.03,.95,.38),bx(1.75,.75,.12,'#27404f',0,1.78,.24,-.12),bx(1.5,.1,.13,'#9ed4d6',0,2.02,.235,-.12),bx(1,.22,.1,'#23242e',0,2.3,.14),bx(.8,.12,.12,'#ffc53a',0,2.3,.15),bx(1.9,.3,.5,b,0,.75,.1),es(.17,'#fffbe0',-.68,1.08,.3,1,1,.6),es(.17,'#fffbe0',.68,1.08,.3,1,1,.6),bx(1.5,.2,.4,'#3b3a48',0,.42,.1));return junta(p)};
const gSem=[junta([...[0,1,2,3,4,5,6].map(i=>ci(.07,.07,.32,i%2?'#fffaf0':'#f2543d',0,.16+i*.32,0)),bx(.62,1,.34,'#3b4a5e',0,2.65,0),bx(.74,.12,.5,'#fffaf0',0,3.2,0),es(.17,'#f2543d',0,2.9,.16,1,1,.4),es(.17,'#59c98a',0,2.45,.16,1,1,.4),ci(.3,.36,.16,'#3b4a5e',0,.08,0)])];
const _b=bonde,BX=1.3,BY=3.4/2.5,BZ=16/12;const amp=(c,f)=>{const g=_b(c,f);g.scale(BX,BY,BZ);return g};
const gBon=[['#0f8a96','#fff4dd','#ffc53a'],['#f2543d','#ffc53a','#fff4dd'],['#7b5a94','#f7b7a3','#ffd166'],['#f2b632','#d8472f','#fff4dd']];
gBaixo.concat(gVaral,gMeio).forEach(g=>g.scale(1.28,1.12,1));
const RL=8;
const DEF={baixo:{g:gBaixo,l:.6,h:1.1,y:0},varal:{g:gVaral,l:.3,h:3.1,y:1.2},meio:{g:gMeio,l:.3,h:1.35,y:.88},sem:{g:gSem,l:.3,h:3.25,y:0}};
const gB2=gBon.map(c=>[amp(c,1),amp(c,0)]);CL=16;CH=3.4;gB2.forEach((g,i)=>{DEF['f'+i]={g:[g[0]],l:CL,h:CH,y:0};DEF['n'+i]={g:[g[1]],l:CL,h:CH,y:0}});
const gRam=(()=>{const n=Math.hypot(RL,CH),a=Math.atan2(CH,RL),p=[bx(2,.14,n,'#d99a56',0,CH/2,RL/2,a)];for(let i=0;i<7;i++){const t=(i+.5)/7;p.push(bx(2,.08,.12,'#fff3d6',0,CH*(1-t)+.1,RL*t,a))}for(const x of[-.9,.9])p.push(bx(.14,CH,.14,'#8a5a38',x,CH/2,.15),bx(.14,CH/2,.14,'#8a5a38',x,CH/4,RL/2));const g=junta(p);g.scale(1.3,1,1);return g})();
const poolo={},sombra=new T.MeshBasicMaterial({color:'#5d3b4a',transparent:true,opacity:.26,depthWrite:false});
const pega=k=>{const l=poolo[k]||(poolo[k]=[]);let o=l.pop();if(!o){if(k=='ramp'){o=malha(gRam);o.add(tinta(gRam))}else{const d=DEF[k];o=new T.Group();const c=malha(pick(d.g));c.add(tinta(c.geometry));o.add(c);const s=malha(new T.PlaneGeometry(3,d.l==CL?CL:d.l+.9,1,8),sombra);s.rotation.x=-PI/2;s.position.set(.15,.045,d.l==CL?-CL/2:0);o.add(s)}sc.add(o)}o.visible=true;o.k=k;return o};
const larga=o=>{o.visible=false;poolo[o.k].push(o)};
/* moedas e poderes */
const U2=new T.Vector3(1,1,1),EM=3.4,NM=450,moeG=junta([ci(.4,.4,.1,'#ffc53a',0,0,0,PI/2,0,0,16),to(.37,.07,'#e08f14',0,0,0),bx(.12,.36,.14,'#fff0a8',0,0,0)]),moeM=new T.InstancedMesh(moeG,new T.MeshLambertMaterial({vertexColors:true,emissive:'#5a3500'}),NM);moeM.frustumCulled=false;moeM.castShadow=true;sc.add(moeM);
const estG=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.28:.62,a=i*PI/5+PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return junta([tr(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}),'#fff0a0',0,0,-.1)])})();
/* tênis de mola, asa-delta, baú surpresa e prancha */
const gMola=junta([bx(.42,.26,.85,'#f2543d',0,.32,0),es(.21,'#f2543d',0,.32,-.42,1,.62,1),bx(.45,.09,.97,'#fff6e6',0,.16,-.05),bx(.3,.22,.3,'#ffc53a',0,.5,.25),...[0,1,2,3].map(i=>to(.15,.04,'#c9d3dc',0,.04-i*.1,0,PI/2))]);
const gAsa=(()=>{const tri=(a,b,c,col)=>{const s=new T.Shape();s.moveTo(...a);s.lineTo(...b);s.lineTo(...c);s.lineTo(...a);return tr(new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false}),col,0,0,0,-PI/2)};
 return junta([tri([0,1.7],[-2.7,-.75],[-1.35,-.38],'#f2543d'),tri([0,1.7],[-1.35,-.38],[0,-.22],'#ffc53a'),tri([0,1.7],[0,-.22],[1.35,-.38],'#ffc53a'),tri([0,1.7],[1.35,-.38],[2.7,-.75],'#0f8a96'),ci(.035,.035,2,'#3b4a5e',0,.06,-.5,PI/2),ci(.025,.025,1.15,'#3b4a5e',-.32,-.5,.05,0,0,-.5),ci(.025,.025,1.15,'#3b4a5e',.32,-.5,.05,0,0,.5),ci(.03,.03,1.3,'#3b4a5e',0,-1.02,.05,0,0,PI/2)])})();
const gAsaP=gAsa.clone();gAsaP.scale(.36,.36,.36);
const gBau=junta([bx(.9,.55,.62,'#7b5a94',0,-.12,0),bx(.94,.28,.66,'#9b78b6',0,.3,0),bx(.14,.88,.68,'#ffc53a',-.25,.02,0),bx(.14,.88,.68,'#ffc53a',.25,.02,0),bx(.96,.07,.68,'#ffc53a',0,.15,0),bx(.18,.2,.08,'#fff0a8',0,.08,-.35)]);
const gPr=junta([bx(.62,.08,1.5,'#f2543d',0,0,0),es(.31,'#f2543d',0,0,-.75,1,.13,.9),es(.31,'#f2543d',0,0,.75,1,.13,.9),bx(.13,.085,2,'#ffc53a',0,.005,0),bx(.46,.05,1.3,'#23304a',0,-.05,0)]);
const PW={mola:{n:'Tênis de mola',t:10,u:2,g:gMola},asa:{n:'Asa-delta',t:8,u:1.5,g:gAsaP},bau:{n:'Baú surpresa',t:0,u:0,g:gBau},prancha:{n:'Prancha',t:30,u:0,g:gPr},ima:{n:'Ímã',t:8,u:2,g:junta([to(.4,.15,'#e0382a',0,0,0,0,0,0,PI),ci(.15,.15,.4,'#e0382a',-.4,-.2,0),ci(.15,.15,.4,'#e0382a',.4,-.2,0),ci(.155,.155,.2,'#f4f4f4',-.4,-.45,0),ci(.155,.155,.2,'#f4f4f4',.4,-.45,0)])},dobro:{n:'Pontos em dobro',t:10,u:2,g:estG},boia:{n:'Boia protetora',t:20,u:3,g:junta([0,1,2,3,4,5,6,7].map(i=>to(.48,.2,i%2?'#f2543d':'#fffaf0',0,0,0,0,0,i*PI/4,PI/4+.02)))}};
for(const k in PW){PW[k].m=malha(PW[k].g);PW[k].m.visible=false;sc.add(PW[k].m)}
const ITEM=['ima','ima','dobro','dobro','boia','mola','mola','asa','asa','bau','bau'],UPG=['ima','dobro','boia','mola','asa'],PRECO=[200,500,1000,2000,3500],PPR=150;
const dur=k=>PW[k].t+(sv.up[k]||0)*PW[k].u;
/* câmera da corrida: altura, distância atrás do personagem e quanto ela olha para baixo */
const CAM={y:4.5,z:7.2,desce:2.9};
/* tudo que vem de longe cresce aos poucos em vez de aparecer pronto */
const surge=z=>{const e=cl((150-z)/18,0,1);return e*e*(3-2*e)};
const asaM=malha(gAsa);asaM.visible=false;sc.add(asaM);const VOO=7;
/* foguete de largada: preso nas costas, bico para a frente, fogo para trás */
const gFog=junta([ci(.19,.19,1.15,'#f1ebdf',0,0,0,PI/2,0,0,16),ci(.19,0,.45,'#f2543d',0,0,-.8,PI/2,0,0,16),ci(.2,.2,.12,'#f2543d',0,0,-.2,PI/2,0,0,16),
 ci(.14,.17,.16,'#3b4a5e',0,0,.65,PI/2,0,0,16),bx(.62,.04,.34,'#f2543d',0,0,.42),bx(.04,.62,.34,'#f2543d',0,0,.42),ci(.07,.07,.02,'#0f8a96',0,.17,-.35,0,0,0,12)]);
const fogM=malha(gFog);fogM.visible=false;sc.add(fogM);
const chamaM=malha(junta([ci(0,.15,.9,'#ff9a2e',0,0,.45,PI/2,0,0,12),ci(0,.09,.55,'#ffe07a',0,0,.3,PI/2,0,0,10)]));chamaM.material=new T.MeshBasicMaterial({vertexColors:true});fogM.add(chamaM);chamaM.position.z=.72;
const voando=()=>G.pw.asa>0||G.fog>0;
/* ---------- personagens ---------- */
const LOOK=[{n:'Nina',d:'Corredora do bairro, cabelão cacheado',p:0,c:'#b06f48',a:'#0f8a96',b:'#f2543d',t:'#fff6e6',h:'#2b1b1e'},
 {n:'Teco',d:'Surfista, prancha nas costas',p:150,c:'#f0b787',a:'#fff6e6',b:'#2f8fc4',t:'#ffc53a',h:'#e8b44c'},
 {n:'Zé do Arraiá',d:'Chapéu de palha e camisa xadrez',p:400,c:'#d29463',a:'#d8472f',b:'#3f5f8a',t:'#6b4029',h:'#3a2419'},
 {n:'Rainha Duda',d:'Coroa, capa e roupa dourada',p:1000,c:'#8a5640',a:'#f2b632',b:'#6b4a7d',t:'#ffe070',h:'#1d1518'},
 {n:'Capi',d:'A capivara agora corre em pé',p:250,c:'#b0723f',a:'#f2543d',b:'#0f8a96',t:'#fff6e6',h:'#8c5630'},
 {n:'Boitatá',d:'Espírito de fogo, deixa rastro de brasa',p:600,c:'#5a639a',a:'#1f8a5f',b:'#2f365c',t:'#ffc53a',h:'#ff6a2a'},
 {n:'Rei da Maré',d:'Armadura de pérola, coral e capa do fundo do mar',p:1200,c:'#7a4a3a',a:'#f6fbfa',b:'#1c3f74',t:'#f6fbfa',h:'#dfeaec'},
 {n:'YATTA',d:'Cabelo de neve e jaqueta com faixa coral',codigo:true,c:'#ffdacb',a:'#12505b',b:'#252941',t:'#fff5e6',h:'#fffaff'},
 {n:'Faísca',d:'Estrela de desenho de 1930, corre todo elástico',evento:'antigo'},
 {n:'Garou',d:'Desenho de 1930 com traço de nanquim',evento:'antigo'},
 {n:'Miku Brasileira',d:'Acesso antecipado',evento:'antecipado'},
 {n:'Zuri Volt',d:'Cantora virtual, deixa notas pelo caminho',evento:'show',c:'#a5674a',a:'#fff3dc',b:'#6a45c4',t:'#ffc53a',h:'#4b2560'}];
const idZuri=11;
const idMiku=10;
let miku=null, mikuPedido=null, mikuLoader=null;
let zuri=null,zuriPedido=null;/* modelo 3D da Zuri: personagem_com_contorno.glb */
const mikuAtiva=()=>miku&&miku.id===cta?.id;
const idGarou=LOOK.findIndex(l=>l.n==='Garou');
const idFaisca=LOOK.findIndex(l=>l.n==='Faísca');
function ganhaFaisca(){
 if(trava)return false;
 const novo=!sv.tem.includes(idFaisca);
 if(novo)sv.tem.push(idFaisca);
 if(novo||!sv.temFaisca){
  sv.temFaisca=true;
  salva();
  if(!$('loja').hidden)loja();
 }
 return novo;
}
window.ganhaFaisca=ganhaFaisca;
/* Garou: segunda meta de fichas do evento (ou prêmio de código) */
function ganhaGarou(){
 if(trava)return false;
 const novo=!sv.tem.includes(idGarou);
 if(novo)sv.tem.push(idGarou);
 if(novo||!sv.temGarou){sv.temGarou=true;salva();if(!$('loja').hidden)loja()}
 return novo;
}
/* ================= Evento Desenho Antigo =================
   Datas: troque EVT.ini / EVT.fim para mudar o evento. A hora vem do servidor do site (cabeçalho Date),
   então adiantar o relógio do celular não libera nem estende o evento.
   No evento (só no modo solo): filtro de filme velho, fichas na pista (não contam como moeda)
   e o chefão Nuvem Ranzinza. Juntar EVT.meta fichas chama ganhaFaisca(). */
const EVT={ini:Date.parse('2026-12-16T00:00:00-03:00'),fim:Date.parse('2027-01-06T00:00:00-03:00'),meta:100,meta2:250,bossDur:30};
let evDif=0;fetch(location.href.split('#')[0],{method:'HEAD',cache:'no-store'}).then(r=>{const d=Date.parse(r.headers.get('date'));if(d)evDif=d-Date.now();evAplica();evMenu()}).catch(()=>{});
const evOn=()=>{const n=Date.now()+evDif;return n>=EVT.ini&&n<EVT.fim};
/* evento ativo nesta corrida: no solo segue o botão do menu; no x1 segue a escolha do dono da sala */
const shOn=()=>{const n=Date.now()+evDif;return n>=SHOW.ini&&n<SHOW.fim};
/* evento escolhido no menu (os dois podem estar no ar ao mesmo tempo) */
const shEsc=()=>shOn()&&(sv.evt!='antigo'||!evOn());
const shVale=()=>{let x1=false;try{x1=G.x1&&G.e!='menu'}catch(e){}return!x1&&!sv.semEvento&&shEsc()};
const evVale=()=>{let x1=false;try{x1=G.x1&&G.e!='menu'?1+!!G.x1ev:false}catch(e){}/* G ainda não existe no começo do carregamento */return evOn()&&(x1?x1==2:!sv.semEvento&&!shEsc())};
/* próxima meta de fichas: 100 para o Faísca, depois 250 para o Garou */
const evMeta=()=>sv.temFaisca?EVT.meta2:EVT.meta;
const evJoga=()=>evVale()&&!G.treino&&!G.adm;
const br=()=>G.brng?G.brng():Math.random();
function evAplica(){document.body.classList.toggle('show',shVale()&&!sv.semNeon);document.body.classList.toggle('antigo',evVale()&&!sv.semFiltro)}
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),im=x.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}x.putImageData(im,0,0);document.body.style.setProperty('--grao',`url(${c.toDataURL()})`)}
let evMenu=function(){evAplica();const on=evOn();$('evb').hidden=!on;if(!on)return;const dias=Math.max(1,Math.ceil((EVT.fim-Date.now()-evDif)/864e5)),f=sv.fichas|0;
 $('evt').textContent=(!sv.temFaisca?`Junte ${EVT.meta} fichas de filme e ganhe o Faísca (${Math.min(f,EVT.meta)}/${EVT.meta}). Com ${EVT.meta2} vem o Garou! `:!sv.temGarou?`Faísca liberado! Chegue a ${EVT.meta2} fichas e ganhe o Garou (${Math.min(f,EVT.meta2)}/${EVT.meta2}). `:'Você já liberou o Faísca e o Garou! ')+`Cuidado com a Nuvem Ranzinza! Faltam ${dias} dia${dias>1?'s':''}.`;
 if(sv.semEvento)$('evt').textContent='Evento desligado: sem filtro, sem jazz, sem fichas e sem chefão. Ligue de novo quando quiser.';
 $('eve').textContent='Evento: '+(sv.semEvento?'desligado':'ligado');$('evf').hidden=!!sv.semEvento;$('evf').textContent='Filtro de filme velho: '+(sv.semFiltro?'desligado':'ligado')};
const mapaUI=()=>{$('bmapa').querySelector('b').textContent='🗺️ '+(sv.mapa=='toon'?'Desenho Antigo':sv.mapa=='show'?'Avenida do Show':'Praia e Cidade');$('bmapa').classList.toggle('sh',sv.mapa=='show');$('bmapa').classList.toggle('on',sv.mapa=='toon')};mapaUI();
$('bmapa').onclick=()=>{sv.mapa=sv.mapa=='toon'?'show':sv.mapa=='show'?'':'toon';salva();aplicaMapa();mapaUI()};
$('eve').onclick=()=>{sv.semEvento=!sv.semEvento;salva();evMenu()};
/* --- peças --- */
const gFicha=junta([ci(.42,.42,.12,'#2a2a2a',0,0,0,PI/2),ci(.13,.13,.15,'#d8d0c0',0,0,0,PI/2),...[0,1,2,3,4].map(i=>ci(.08,.08,.14,'#8a8270',Math.cos(i*1.257)*.27,Math.sin(i*1.257)*.27,0,PI/2)),to(.42,.04,'#d8d0c0',0,0,0)]);
const fichaM=[...Array(8)].map(()=>{const m=malha(gFicha);m.visible=false;sc.add(m);return m});
const matB=new T.MeshBasicMaterial({vertexColors:true}),matA=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,depthWrite:false});
const pupila=(x)=>tr(new T.CylinderGeometry(.2,.2,.06,16,1,false,.6,PI*2-.9),'#111',x,.15,.62,PI/2);
const nuvem=new T.Group();{const cin='#6e6e6e',esc='#545454';
 const corpo=malha(junta([es(1.3,cin,0,0,0,1.25,.95,.9),es(.9,esc,-1.25,-.2,-.1),es(.95,cin,1.3,-.15,-.1),es(.8,esc,.4,.85,-.2),es(.7,cin,-.6,.8,-.1),
  es(.36,'#f6f0e2',-.42,.2,.95,.8,1.15,.5),es(.36,'#f6f0e2',.42,.2,.95,.8,1.15,.5),bx(.6,.12,.1,'#111',-.45,.68,1.05,0,0,-.45),bx(.6,.12,.1,'#111',.45,.68,1.05,0,0,.45),
  to(.38,.07,'#111',0,-.55,1.05,0,0,0,PI)]));
 const olhos=malha(junta([pupila(-.42),pupila(.42)]));olhos.position.set(0,0,.5);
 const braco=(sg)=>{const g=new T.Group(),a=malha(junta([to(.6,.08,cin,sg*.6,0,0,0,0,sg>0?PI:0,PI)])),l=malha(junta([es(.34,'#f6f0e2',0,0,0,1,.9,.8),es(.15,'#f6f0e2',sg*.2,.25,.05),bx(.04,.2,.02,'#111',0,.05,.3)]));l.position.set(sg*1.2,0,0);g.add(a,l);g.position.set(sg*1.9,-.4,.3);return g};
 const bE=braco(-1),bD=braco(1);nuvem.add(corpo,olhos,bE,bD);nuvem.userData={bE,bD,olhos};nuvem.visible=false;nuvem.scale.setScalar(2.1);sc.add(nuvem)}
const bigM=[0,1,2].map(()=>{const m=malha(junta([bx(.9,.35,.7,'#3a3a3a',0,.18,0),bx(.5,.3,.45,'#2e2e2e',0,.5,0),bx(1.2,.3,.6,'#3a3a3a',.1,.78,0),bx(.4,.2,.4,'#3a3a3a',.75,.85,0)]));m.visible=false;sc.add(m);return m});
const sombM=bigM.map(()=>{const m=malha(junta([ci(.75,.75,.02,'#111',0,0,0)]),matA());m.visible=false;sc.add(m);return m});
const faixaM=[0,1].map(()=>{const m=malha(junta([bx(PX*.8,.04,24,'#1a0f05',0,0,-12)]),matA());m.visible=false;sc.add(m);return m});
const gRaio=junta([0,1,2,3,4,5,6].map(i=>bx(.2,2.2,.2,'#fffbe0',(i%2?.32:-.32),1+i*1.9,0,0,0,i%2?.33:-.33)).concat([es(.7,'#fffbe0',0,.1,0,1.4,.25,1.4)]));const raioM=[0,1].map(()=>{const m=malha(gRaio,matB);m.visible=false;sc.add(m);return m});
const ondaM=malha(junta([bx(PX*3+1.2,.55,.5,'#e8e0cc',0,.28,0),bx(PX*3+1.2,.12,.6,'#3a3a3a',0,.6,0)]));ondaM.visible=false;sc.add(ondaM);
/* --- regras --- */
function evPega(){const f=sv.fichas|0;
 if(!sv.temFaisca&&f>=EVT.meta&&ganhaFaisca()){diz('Faísca liberado! Veja em Personagens.',2600);nota(660,.5,'triangle',.2,1320)}
 if(!sv.temGarou&&f>=EVT.meta2&&ganhaGarou()){diz('Garou liberado! Veja em Personagens.',2600);nota(660,.5,'triangle',.2,1320)}}
function evBate(){if(G.inv>0||ADM.inv)return;if(G.pw.prancha>0){G.pw.prancha=0;G.prQ=1;G.tk=null;G.inv=1.6;diz('A prancha quebrou!');nota(240,.3,'square',.15,520);solta(G.x,.6,0,22,7);return}
 if(G.pw.boia>0){G.pw.boia=0;G.inv=1.6;diz('A boia te salvou!');nota(200,.3,'square',.15,600);solta(G.x,1,0,20,7);return}
 if(G.ncd===null)G.ncd=G.tr;G.e='cai';G.tf=0;nota(300,.55,'sawtooth',.18,55);solta(G.x,1,0,22,8)}
const naFaixa=f=>Math.abs(G.x-f*PX)<1.15;
function evPasso(dt){if(!evJoga())return;
 /* fichas */
 if(!G.boss&&G.d+150>G.ficP){const s=G.ficP,ls=[-1,0,1].filter(f=>!G.obs.some(o=>o.f==f&&s>o.s-3&&s<o.s+(o.l||2)+3)&&!G.moe.some(m=>Math.abs(m.x-f*PX)<1&&Math.abs(m.s-s)<3));
  if(ls.length&&G.fic.length<8)G.fic.push({s,x:ls[Math.random()*ls.length|0]*PX,y:1});G.ficP+=45+Math.random()*35}
 G.fic=G.fic.filter(c=>{if(c.s-G.d<-11)return false;if(Math.abs(c.s-G.d)<.9&&Math.abs(c.x-G.x)<1.05&&G.y<2.3){sv.fichas=(sv.fichas|0)+1;trk('Ficha! '+Math.min(sv.fichas,evMeta())+'/'+evMeta());nota(880,.12,'square',.08,1320);solta(c.x,1,0,8,5);evPega();return false}return true});
 /* chefão */
 if(!G.boss&&G.d>G.bossP){G.boss={t:0,at:2.6,a:[],fim:0};G.fic=[];diz('Chefão: Nuvem Ranzinza! Aguente 30 s',2200);nota(110,.7,'sawtooth',.2,55)}
 const B=G.boss;if(!B)return;B.t+=dt;
 if(B.fim){B.fim+=dt;if(B.fim>2.5){G.boss=null;G.bossP=G.d+1500}return}
 /* a nuvem limpa a pista à frente enquanto luta */
 G.obs=G.obs.filter(o=>{if(o.s>G.d+25||(o.trem&&o.s>G.d+6)){larga(o.m);if(o.r)larga(o.r);return false}return true});G.moe=G.moe.filter(m=>m.s<G.d+25);G.itens=G.itens.filter(i=>{if(i.s>G.d+25){PW[i.k].m.visible=false;return false}return true});
 if(B.t>EVT.bossDur){B.fim=.01;B.a=[];sv.fichas=(sv.fichas|0)+10;salva();diz('Você venceu a Nuvem Ranzinza! +10 fichas',2600);nota(520,.25,'triangle',.2,1040);setTimeout(()=>nota(780,.4,'triangle',.2,1560),220);evPega();return}
 B.at-=dt;if(B.at<=0&&B.t<EVT.bossDur-1.5){const r=br(),pf=Math.max(-1,Math.min(1,Math.round(G.x/PX)));
  if(r<.42){const f=br()<.6?pf:[-1,0,1][br()*3|0];B.a.push({k:'big',f,s:G.d+G.v*1.25,t:0});diz('Bigorna!',700)}
  else if(r<.75){const livre=[-1,0,1][br()*3|0];B.a.push({k:'raio',fs:[-1,0,1].filter(f=>f!=livre),t:0,ok:0});diz('Raio! Fuja do brilho',900)}
  else{B.a.push({k:'onda',s:G.d+34,t:0});diz('Pula a onda!',900)}
  nota(90,.35,'sawtooth',.14,45);B.at=Math.max(1.15,2.4-B.t*.04)}
 B.a=B.a.filter(a=>{a.t+=dt;
  if(a.k=='big'){if(a.t>1.25&&Math.abs(a.s-G.d)<.8&&naFaixa(a.f)&&G.y<1.05&&G.e=='corre')evBate();if(a.t>1.2&&!a.som){a.som=1;nota(150,.2,'square',.16,70);solta(a.f*PX,.3,-(a.s-G.d),10,5)}return a.s-G.d>-4}
  if(a.k=='raio'){if(a.t>1&&a.t<1.45&&a.fs.some(naFaixa)&&G.y<3&&G.e=='corre')evBate();if(a.t>1&&!a.som){a.som=1;nota(70,.5,'sawtooth',.22,30)}return a.t<1.5}
  if(a.k=='onda'){a.s-=13*dt;if(Math.abs(a.s-G.d)<.6&&G.y<.75&&G.e=='corre')evBate();return a.s-G.d>-3}return false})}
function evDesenha(dt){fichaM.forEach(m=>m.visible=false);bigM.forEach(m=>m.visible=false);sombM.forEach(m=>m.visible=false);faixaM.forEach(m=>m.visible=false);raioM.forEach(m=>m.visible=false);ondaM.visible=false;
 const vivo=G.e=='corre'||G.e=='pausa'||G.e=='conta'||G.e=='cai';if(!vivo||!evVale()){nuvem.visible=false;$('evh').hidden=true;return}
 const t=G.t;G.fic.forEach((c,i)=>{const m=fichaM[i];if(!m)return;m.visible=true;m.position.set(c.x,c.y+Math.sin(t*4+i)*.15,-(c.s-G.d));m.rotation.y=t*3;m.scale.setScalar(Math.max(.001,surge(c.s-G.d)))});
 const B=G.boss;$('evh').hidden=false;$('evh').textContent=B?(B.fim?'Nuvem Ranzinza derrotada!':'☁ Nuvem Ranzinza · aguente '+Math.max(0,Math.ceil(EVT.bossDur-B.t))+' s'):'🎞 '+Math.min(sv.fichas|0,evMeta())+'/'+evMeta()+(sv.temGarou?' ✓':'');
 if(!B){nuvem.visible=false;return}
 nuvem.visible=true;const ent=Math.min(1,B.t/1.6),sai=B.fim?Math.min(1,B.fim/2):0,u=nuvem.userData;
 nuvem.position.set(Math.sin(t*.9)*2.2,7.5+Math.sin(t*2.1)*.4-(1-ent)*9-sai*sai*14,-30);nuvem.rotation.set(0,Math.sin(t*.7)*.2,B.fim?sai*3:Math.sin(t*1.3)*.06);
 const bravo=B.a.length?1:0;nuvem.scale.set(2.1*(1+Math.sin(t*6)*.03),2.1*(1-Math.sin(t*6)*.03+bravo*.04),2.1);u.bE.rotation.z=Math.sin(t*5)*.5-bravo*.6;u.bD.rotation.z=-Math.sin(t*5)*.5+bravo*.6;u.olhos.position.x=Math.max(-.12,Math.min(.12,(G.x-nuvem.position.x)*.04));
 let ib=0,ir=0;for(const a of B.a){
  if(a.k=='big'&&ib<3){const z=-(a.s-G.d),h=Math.max(0,1-a.t/1.25),m=bigM[ib],sm=sombM[ib++];sm.visible=true;sm.position.set(a.f*PX,.06,z);sm.scale.setScalar(.4+.8*(1-h));sm.material.opacity=.25+.35*(1-h);m.visible=true;m.position.set(a.f*PX,h*h*18,z);const sq=a.t>1.25?Math.max(.7,1-Math.sin(Math.min(PI,(a.t-1.25)*12))*.3):1;m.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq))}
  if(a.k=='raio')a.fs.forEach(f=>{if(ir>1)return;const fm=faixaM[ir],rm=raioM[ir++];if(a.t<1){fm.visible=true;fm.position.set(f*PX,.32,3);fm.material.opacity=.3+.35*((a.t*8|0)%2)}else{rm.visible=((a.t*30|0)%3)!=2;rm.position.set(f*PX,0,-6);rm.scale.set(Math.random()<.5?1:-1,1,1)}});
  if(a.k=='onda'){ondaM.visible=true;ondaM.position.set(0,0,-(a.s-G.d));ondaM.scale.y=1+Math.sin(t*20)*.15}}}
evAplica();

if(sv.temFaisca&&!sv.tem.includes(idFaisca))sv.tem.push(idFaisca);
if(sv.sk===idFaisca&&!sv.tem.includes(idFaisca))sv.sk=0;
if(sv.temGarou&&!sv.tem.includes(idGarou))sv.tem.push(idGarou);
if(sv.sk===idGarou&&!sv.tem.includes(idGarou))sv.sk=0;
const capi=new T.Group(),giro=new T.Group(),corpo=new T.Group();capi.add(giro);giro.add(corpo);sc.add(capi);
const MEIO=.95;giro.position.y=MEIO;capi.scale.setScalar(.82);let J={};
function criaPranchaYatta(){
 const verde='#12505b',coral='#ff493e',marfim='#fff5e6',escuro='#0b3540';
 const pecas=[
  bx(.69,.102,1.56,verde),bx(.56,.06,1.49,escuro,0,-.065,0),
  bx(.732,.012,.214,coral,0,.056,0,0,.51),
  bx(.754,.012,.036,marfim,0,.056,.19,0,.51)
 ];
 for(const lado of [-1,1]){
  pecas.push(es(.345,verde,0,0,lado*.78,1,.148,.94),
   bx(.035,.078,1.55,marfim,lado*.339,0,0),
   bx(.05,.084,.37,coral,lado*.34,0,-lado*.18),
   bx(.067,.063,.68,escuro,lado*.231,.047,.56),
   bx(.029,.021,.54,marfim,lado*.231,.084,.56),
   bx(.083,.056,.43,coral,lado*.149,.055,.853,0,-lado*.77),
   es(.104,coral,lado*.186,-.04,.914,1,.59,1.24),
   es(.061,marfim,lado*.186,-.04,1.018,1,.53,.35));
 }
 return junta(pecas);
}
const gYatta=criaPranchaYatta();
const usaYatta=()=>sv.temPranchaYatta&&sv.pranchaYattaAtiva;
const prM=malha(usaYatta()?gYatta:gPr);prM.position.y=.06;prM.visible=false;capi.add(prM);
/* prancha solta: voa para trás quando acaba, ou parte em duas quando quebra */
const prV=[malha(gPr),malha(gPr)];prV.forEach(m=>{m.visible=false;sc.add(m)});
/* manobras no pulo: x = giro de ponta a ponta, y = giro deitado, z = flip pelo comprido; g = agarra a prancha */
const MAN={kick:{n:'Kickflip',z:1},heel:{n:'Heelflip',z:-1},shuv:{n:'Shove-it',y:1},s360:{n:'360 Shove-it',y:2},vari:{n:'Varial Flip',y:1,z:1},tre:{n:'Tre Flip',y:2,z:1},imp:{n:'Impossible',x:1},indy:{n:'Indy Grab',g:1},melon:{n:'Melon Grab',g:-1}},MANK=Object.keys(MAN);
const trk=t=>{const e=$('trk');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')};
function largaPrancha(q){for(let i=0;i<q;i++){const m=prV[i];m.geometry=prM.geometry;m.visible=true;m.position.set(G.x+(q>1?(i?.25:-.25):0),G.yv+.12,q>1?(i?.3:-.3):0);m.rotation.set(0,giro.rotation.y,0);m.scale.set(.82,.82,q>1?.45:.82);
  m.userData={t:0,vx:q>1?(i?4.5:-4.5):(G.vx*.05+(R()-.5)*1.5),vy:q>1?7:9.5,vz:q>1?1.5:1.2,wx:q>1?(R()-.5)*16:-9,wy:(R()-.5)*(q>1?14:6),wz:q>1?(i?-13:13):(R()<.5?7:-7)}}
 if(q>1){solta(G.x,.5,0,26,7);nota(150,.25,'sawtooth',.14,60)}else{trk('Tchau, prancha!');nota(700,.35,'sine',.12,240);solta(G.x,.3,0,10,4)}}
function pousaPrancha(){const tk=G.tk;G.tk=null;G.lb=.22;solta(G.x,.08,.1,7,2.6);nota(170,.07,'square',.1,110);if(!tk)return;
 if(!tk.ok){trk('Quase!');G.cb=0;return}
 G.cb=G.cbT>0?G.cb+1:1;G.cbT=2.6;const M=MAN[tk.k],pt=50*tk.n*G.cb*sv.mult;if(G.e=='corre')G.pts+=pt;
 trk(`${M.n}${tk.n>1?' duplo':''}!${G.cb>1?' x'+G.cb:''} +${fmt(pt)}`);nota(660,.12,'triangle',.16,990);setTimeout(()=>nota(990,.14,'triangle',.14,1320),90)}
/* materiais com luz pintada: tecido/pele e metal */
const luz=f=>{const x=tela(256,256,f);return new T.MeshMatcapMaterial({matcap:x,vertexColors:true})};
const mPele=luz(x=>{let g=x.createRadialGradient(96,72,10,128,128,150);g.addColorStop(0,'#fff');g.addColorStop(.45,'#fbf3ea');g.addColorStop(.75,'#cdb9bd');g.addColorStop(1,'#8f7f9f');x.fillStyle=g;x.fillRect(0,0,256,256);x.strokeStyle='#ffe9c9';x.lineWidth=9;x.filter='blur(5px)';x.beginPath();x.arc(128,128,117,-.9,1.1);x.stroke()});
const mMetal=luz(x=>{const g=x.createLinearGradient(60,0,120,256);[[0,'#fff'],[.22,'#e9edf2'],[.4,'#a9adbd'],[.5,'#5d5f76'],[.56,'#7c7d92'],[.74,'#ffe3bd'],[.86,'#fff5e2'],[1,'#8d7a86']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,256,256);x.filter='blur(7px)';x.fillStyle='#fff';x.beginPath();x.ellipse(88,66,34,20,-.6,0,7);x.fill()});
const mCapa=mPele.clone();mCapa.side=T.DoubleSide;
const met=p=>{p.met=1;return p};
const galho=(x,y,z,ps,pai)=>{const a=ps.filter(p=>!p.met),b=ps.filter(p=>p.met),m=malha(junta(a),mPele);if(b.length)m.add(malha(junta(b),mMetal));m.position.set(x,y,z);pai.add(m);return m};
/* perfil girado: membros e tronco com curva de verdade */
const lat=(pts,c,...a)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[0],.0001),p[1])),22).toNonIndexed(),P=g.attributes.position,N=g.attributes.normal;let q=0;for(let i=0;i<P.count;i++)q+=P.getX(i)*N.getX(i)+P.getZ(i)*N.getZ(i);
 const f=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3();let qf=0;for(let i=0;i<P.count;i+=3){f.fromBufferAttribute(P,i);u.fromBufferAttribute(P,i+1).sub(f);w.fromBufferAttribute(P,i+2).sub(f);u.cross(w);qf+=u.x*f.x+u.z*f.z}
 if(q<0)for(let i=0;i<N.array.length;i++)N.array[i]*=-1;if(qf<0)for(const A of[P,N])for(let i=0;i<A.count;i+=3)for(let k=0;k<3;k++){const z=A.array[(i+1)*3+k];A.array[(i+1)*3+k]=A.array[(i+2)*3+k];A.array[(i+2)*3+k]=z}
 return tr(g,c,...a)};
/* mecha de cabelo: tubo curvo que afina na ponta */
const mecha=(pts,ra,c,ch=1)=>{const cu=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=9,m=7,g=new T.TubeGeometry(cu,n,ra,m,false),P=g.attributes.position,o=new T.Vector3(),v=new T.Vector3();for(let i=0;i<=n;i++){cu.getPointAt(i/n,o);const t=i/n,f=t<.3?.7+t:Math.pow((1-t)/.7,.8);for(let k=0;k<=m;k++){const q=i*(m+1)+k;v.fromBufferAttribute(P,q).sub(o).multiplyScalar(Math.max(f,.02)*ch).add(o);P.setXYZ(q,v.x,v.y,v.z)}}return tr(g,c)};
/* cabeça com queixo */
const queixo=g=>{const P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const q=Math.max(0,-y/.29),k=1-.3*Math.pow(q,1.7);P.setXYZ(i,x*.95*k,y*1.08,z*.97*(z<0?1-.1*q*q:k))}g.computeVertexNormals();return g};
const rosto=o=>tela(704,512,x=>{x.scale(2,2);const E=(cx,cy,a,b,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,cy,a,b,0,0,7);x.fill()};
 x.filter='blur(5px)';for(const d of[-1,1])E(176+d*84,164,20,11,o.blush||'#f2543d40');x.filter='none';
 if(o.barba){x.fillStyle=o.barba;x.beginPath();x.moveTo(60,120);x.bezierCurveTo(70,190,110,236,176,250);x.bezierCurveTo(242,236,282,190,292,120);x.bezierCurveTo(272,160,236,166,214,160);x.quadraticCurveTo(176,150,138,160);x.bezierCurveTo(116,166,80,160,60,120);x.fill()}
 for(const d of[-1,1]){const ex=176+d*52,ey=116;x.save();x.translate(ex,ey);x.scale(1.26,1.26);x.translate(-ex,-ey);x.save();x.beginPath();x.moveTo(ex-d*23,ey+6);x.bezierCurveTo(ex-d*18,ey-24,ex+d*16,ey-28,ex+d*25,ey-6);x.bezierCurveTo(ex+d*20,ey+22,ex-d*14,ey+25,ex-d*23,ey+6);x.fillStyle=o.brilho||'#fffdf8';x.fill();x.clip();
  const iris=d===1&&o.irisEsquerda?o.irisEsquerda:o.iris;
  const g=x.createLinearGradient(0,ey-20,0,ey+20);g.addColorStop(0,iris[0]);g.addColorStop(1,iris[1]);E(ex+d*1,ey,15,19,g);if(o.fenda)E(ex+d,ey,3.6,16,'#1c0f14');else E(ex+d,ey+1,7.5,10,'#15121c');x.fillStyle='#3a204033';x.fillRect(ex-30,ey-30,60,13);x.restore();
  E(ex-5,ey-8,5,6,'#fff');E(ex+6,ey+8,2.4,2.8,'#ffffffcc');
  x.strokeStyle=o.cilio||'#22161f';x.lineCap='round';x.lineWidth=5.5;x.beginPath();x.moveTo(ex-d*23,ey+3);x.bezierCurveTo(ex-d*18,ey-24,ex+d*16,ey-28,ex+d*26,ey-6);if(o.fem)x.lineTo(ex+d*35,ey-13);x.stroke();
  x.strokeStyle=o.sob;x.lineWidth=o.fem?6:8.5;x.beginPath();const br=o.bravo?9:0;x.moveTo(ex-d*24,ey-34+br);x.quadraticCurveTo(ex+d*4,ey-47+br*.2,ex+d*29,ey-35-br*.5);x.stroke();x.restore()}
 x.strokeStyle=o.som||'#5a2a2055';x.lineWidth=4;x.beginPath();x.moveTo(169,158);x.quadraticCurveTo(176,164,183,158);x.stroke();
 const my=186;if(o.riso){x.fillStyle='#6b1f2a';x.beginPath();x.moveTo(148,my-5);x.quadraticCurveTo(176,my+3,206,my-7);x.bezierCurveTo(202,my+22,156,my+24,148,my-5);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(152,my-3);x.quadraticCurveTo(176,my+4,203,my-5);x.lineTo(200,my+3);x.quadraticCurveTo(176,my+11,155,my+5);x.fill()}
 else{x.strokeStyle='#5a1f24';x.lineWidth=4.5;x.beginPath();x.moveTo(154,my+1);x.quadraticCurveTo(182,my+10,204,my-7);x.stroke()}});
const FACE=[{iris:['#5a2f1c','#b0703a'],sob:'#24151a',fem:1,riso:1},{iris:['#1f6f8f','#6fd0d8'],sob:'#a8722a',riso:1},{iris:['#3d2416','#8a5a30'],sob:'#24150f',riso:0},{iris:['#6b3f8f','#d09be8'],sob:'#150f14',fem:1,riso:0,blush:'#d8405040'},0,{iris:['#ff7a1a','#ffe27a'],sob:'#ff8a3a',brilho:'#2a1420',fenda:1,bravo:1,riso:1,cilio:'#120c18',blush:'#ff7a2a30'},{iris:['#0f7f8f','#8ff0e0'],sob:'#eef4f4',bravo:1,riso:0,barba:'#e6eeee',blush:'#0000'},
 {iris:['#272535','#a6a6b5'],irisEsquerda:['#980927','#ff4439'],sob:'#775d6c',riso:0},0,0,0,{iris:['#4a2a9a','#d3a6ff'],sob:'#3d1c4c',fem:1,riso:1,blush:'#f2606050',cilio:'#241030'}],fT=[];
let capa=null;
/* Desenho Antigo: o rosto acompanha a curvatura da cabeça. */
function rostoFaisca(){
 return tela(768,512,x=>{
  x.scale(2,2);
  const tinta='#171617';
  function oval(cx,cy,rx,ry,cor){
   x.fillStyle=cor;
   x.beginPath();
   x.ellipse(cx,cy,rx,ry,0,0,2*PI);
   x.fill();
  }
  for(const lado of [-1,1]){
   const centro=192+lado*51;
   oval(centro,103,42,58,tinta);
   oval(centro,103,39,55,'#fffdf7');
   x.fillStyle=tinta;
   x.beginPath();
   x.moveTo(centro+8,111);
   x.ellipse(centro+8,111,24,34,0,0,PI*1.72);
   x.closePath();
   x.fill();
   x.strokeStyle=tinta;
   x.lineWidth=5;
   x.lineCap='round';
   x.beginPath();
   x.moveTo(centro-26,37);
   x.quadraticCurveTo(centro,13,centro+26,37);
   x.stroke();
  }
  x.beginPath();
  x.moveTo(119,163);
  x.quadraticCurveTo(192,190,265,163);
  x.quadraticCurveTo(192,281,119,163);
  x.fill();
  for(const lado of [-1,1])oval(192+lado*73,163,7,4,tinta);
 });
}
// Os anéis do tubo seguem uma curva quadrática entre ombro, dobra e luva
// (ou quadril, dobra e sapato). A mesma malha é reutilizada a cada quadro.
function tuboFaisca(pai,x,y,comprimento,raio,pecas,corTubo="#2a2a2a",perfil=null){
 const raiz=new T.Group();
 raiz.position.set(x,y,0);
 pai.add(raiz);
 const ponta=galho(0,-comprimento,0,pecas,raiz);
 const geo=new T.PlaneGeometry(1,1,8,14);
 const pos=geo.attributes.position;
 const cores=new Float32Array(pos.count*3);
 const cor=new T.Color(corTubo);
 for(let i=0;i<pos.count;i++)cor.toArray(cores,i*3);
 geo.setAttribute('color',new T.BufferAttribute(cores,3));
 const tubo=malha(geo,mPele);
 tubo.frustumCulled=false;
 raiz.add(tubo);
 function curvar(){
  const ang=ponta.rotation.x;
  const meia=comprimento/2;
  const fimY=-meia*(1+Math.cos(ang)),fimZ=-meia*Math.sin(ang);
  ponta.position.set(0,fimY,fimZ);
  for(let j=0;j<=14;j++){
   const u=j/14,dy=-meia*(1-2*u)+fimY*u,dz=fimZ*u;
   const r=perfil?perfil[j]:raio,escala=r/Math.hypot(dy,dz);
   for(let i=0;i<=8;i++){
    const a=-i*PI/4,s=Math.sin(a)*escala;
    pos.setXYZ(j*9+i,r*Math.cos(a),-2*meia*u*(1-u)+fimY*u*u+dz*s,fimZ*u*u-dy*s);
   }
  }
  pos.needsUpdate=true;
  geo.computeVertexNormals();
 }
 curvar();
 return {raiz,ponta,curvar};
}
function vesteFaisca(){
 const tinta='#252426',pele='#f3ece0',luva='#fffaf0',cinza='#5c5c5c',vermelho='#d8472f';
 const q=galho(0,.87,0,[lat([[0,-.125],[.225,-.125],[.245,.04],[.22,.11],[0,.11]],cinza,0,0,0,0,0,0,1,1,.77),
  ...[-1,1].map(l=>es(.04,luva,l*.093,.035,-.17,1,1.16,.45))],corpo);
 const tronco=[lat([[.214,.04],[.145,.39],[.154,.49],[.08,.535]],tinta,0,0,0,0,0,0,1,1,.8),
  es(.083,pele,0,.54,0,1,1.65,1),es(.056,vermelho,0,.474,-.16)];
 for(const lado of [-1,1]){
  tronco.push(lat([[0,-.087],[.08,-.076],[.092,-.047],[.04,.065],[0,.08]],vermelho,lado*.102,.473,-.15,0,0,lado*PI/2,1,1,.58));
 }
 const t=galho(0,.06,0,tronco,q);
 const cabeca=[es(.369,pele,0,.985,0,1,1.01,.965),
  es(.384,tinta,0,1.026,.081,1,.977,.91),
  es(.041,'#141314',0,.938,-.36),
  mecha([[.005,1.28,-.184],[-.115,1.367,-.202],[-.095,1.495,-.16],[.038,1.52,-.137],[.112,1.452,-.142]],.095,tinta)];
 for(const lado of [-1,1]){
  cabeca.push(es(.078,pele,lado*.37,.939,-.025,1.1,1.13,.87),
   es(.071,tinta,lado*.308,1.086,-.087,.71,1.47,1.1));
 }
 const c=galho(0,.57,0,cabeca.map(g=>g.translate(0,-.57,0)),t);
 fT[idFaisca]??=rostoFaisca();
 const face=new T.SphereGeometry(.373,36,28,PI*1.5-1.1,2.2,.87,1.47);
 face.scale(1,1.01,.965);
 const mascara=malha(face,new T.MeshBasicMaterial({map:fT[idFaisca],transparent:true,depthWrite:false}));
 mascara.position.y=.415;
 mascara.renderOrder=2;
 c.add(mascara);
 J={q,t,c,b:[],f:[],p:[],k:[],curvas:[]};
 for(const lado of [-1,1]){
  const mao=[es(.111,luva,0,-.068,0,1,1.02,.87),to(.083,.024,'#d8d0c0',0,.027,0,PI/2),
   es(.048,luva,-lado*.094,-.048,-.027,1,1.34,1)];
  for(const dedo of [-1,0,1]){
   mao.push(es(.042,luva,dedo*.062,-.138,0,1,1.42,1.24),
    bx(.008,.057,.01,tinta,dedo*.034,-.062,.092,0,0,dedo*.14));
  }
  const braco=tuboFaisca(t,lado*.142,.448,.564,.043,mao);
  const perna=tuboFaisca(q,lado*.129,-.08,.66,.057,[
   es(.15,tinta,0,-.002,-.093,1.03,.85,1.58),
   es(.151,'#191819',0,-.08,-.093,1.04,.35,1.6),
   es(.044,luva,lado*.053,.103,-.161,1,.22,1.58)]);
  perna.raiz.add(malha(junta([lat([[.131,-.118],[.128,.03],[0,.044]],cinza)]),mPele));
  J.b.push(braco.raiz);
  J.f.push(braco.ponta);
  J.p.push(perna.raiz);
  J.k.push(perna.ponta);
  J.curvas.push(braco.curvar,perna.curvar);
 }
}

/* Garou — Desenho Antigo */
function rostoGarou(){
 return tela(768,512,x=>{
  x.scale(2,2);
  x.translate(192,128);
  const preto='#20191a';
  function linha(d,cor,largura=0){
   const p=new Path2D(d);
   if(largura){x.strokeStyle=cor;x.lineWidth=largura;x.stroke(p)}
   else{x.fillStyle=cor;x.fill(p)}
  }
  x.lineCap='round';
  for(const lado of [-1,1]){
   x.save();x.scale(lado,1);
   const olho='M10 23 Q30 63 68 37 Q92 19 98 -34 Z';
   linha(olho,'#fff1d9');linha(olho,preto,3);
   x.save();x.clip(new Path2D(olho));
   for(const [r,c] of [[19,'#d09644'],[12,preto]]){
    x.beginPath();x.ellipse(39,13,r,r*1.52,0,0,2*PI);x.fillStyle=c;x.fill();
   }
   x.restore();
   linha('M4 23 L116 -77 L112 -58 L128 -68 Q119 -39 97 -31 L9 29 Q2 32 4 -6 Z',preto);
   x.restore();
  }
  linha('M-63 61 Q-19 109 39 89 M-70 66 Q-65 57 -55 61',preto,3.8);
 });
}
// Tinta do Garou. A textura de hachuras é feita uma vez, sem sortear
// nada na sequência aleatória usada pela corrida.
const quadroGarou={value:0};
let papelGarou;
function hachurasGarou(){
 let s=17;
 const acaso=()=>((s=s*16807%2147483647)/2147483647);
 const mapa=tela(512,512,x=>{
  x.fillStyle='#fff';x.fillRect(0,0,512,512);
  x.lineCap='round';
  for(let k=0;k<76;k++){
   x.save();x.translate(30+452*acaso(),48+416*acaso());
   x.rotate(.42+acaso()*.46);
   for(let j=0,n=3+acaso()*4;j<n;j++){
    const h=9+acaso()*27,y=9*acaso();
    x.strokeStyle='rgba(34,19,11,'+(.5+.5*acaso())+')';
    x.lineWidth=1.1+1.9*acaso();
    x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(acaso()*5-2,-h*.6,acaso()*6-3,-h);
    x.stroke();x.translate(4+acaso()*4,0);
   }
   x.restore();
  }
 });
 mapa.wrapS=mapa.wrapT=T.RepeatWrapping;
 return mapa;
}
class TintaGarou extends T.MeshBasicMaterial{
 onBeforeCompile(h){
  super.onBeforeCompile(h);
  h.uniforms.quadro=quadroGarou;
  const borda=this.side===T.BackSide;
  const dados='uniform float quadro; varying vec2 papel; varying vec3 normalTinta;\n';
  h.vertexShader=dados+h.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   normalTinta=normalize(normalMatrix*normal);
   papel=(mat3(modelViewMatrix)*position).xy;
   vec2 ponto=papel*36.0+quadro*2.37;
   vec2 tremor=sin(ponto.yx+sin(ponto.xy*.57));
   mvPosition.xy+=.0024*tremor;
   ${borda?`
    float largura=.012+.004*tremor.x+.002*sin(ponto.y*2.3);
    mvPosition.xy+=normalTinta.xy*largura;
    mvPosition.z-=.006;`:''}
   gl_Position=projectionMatrix*mvPosition;`);
  if(!borda){
   h.uniforms.hachuras={value:papelGarou??=hachurasGarou()};
   h.fragmentShader=dados+'uniform sampler2D hachuras;\n'+h.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 n=normalize(normalTinta);
    float luz=dot(n,vec3(-.42,.72,.55));
    float sombra=1.-smoothstep(.12,.17,luz);
    vec2 uvPapel=papel*1.17+vec2(.024,.013)*sin(quadro*2.5);
    float risco=1.-texture2D(hachuras,uvPapel).r;
    float grao=fract(52.982*fract(dot(floor(papel*273.+quadro),vec2(.06711,.00584))));
    vec3 cor=diffuseColor.rgb;
    float borda=1.-smoothstep(.18,.28,abs(n.z)+risco*.11);
    cor*=1.-.155*sombra-.12*(1.-smoothstep(-.36,-.3,luz));
    cor=mix(cor,vec3(.105,.077,.067),max(borda*.89,risco*(.18+.61*sombra)));
    diffuseColor.rgb=cor+(grao-.5)*.047;`);
  }
 }
}
const nanquimGarou=new TintaGarou({color:0x211a18,side:T.BackSide});
const corGarou=new TintaGarou({vertexColors:true});
function desenharGarou(raiz){
 const partes=[];
 raiz.traverse(o=>{if(o.material===mPele)partes.push(o)});
 for(const p of partes){
  p.material=corGarou;
  p.add(malha(p.geometry,nanquimGarou));
 }
}
// Riscos de movimento no calcanhar, presos ao sapato.
function riscosGarou(lado){
 const riscos=[];
 for(let i=0;i<3;i++){
  const x=lado*(.11+i*.015),y=-.025+i*.049,z=.105-i*.022;
  riscos.push(mecha([[x,y,z],[x+lado*.048,y+.003,z+.09],[x+lado*.098,y+.022,z+.18],[x+lado*(.17-i*.027),y+.074,z+.3-i*.05]],i===1?.009:.006,'#281d19'));
 }
 return riscos;
}
let materialRostoGarou;
function vesteGarou(){
 const preto='#282326',creme='#f5dfca',pele='#efbe98',azul='#393952',branco='#fff0dc';
 const q=galho(0,.87,0,[es(.218,creme,0,-.022,0,1,.65,.69),
  ...[-1,0,1].map(i=>es(.175,i?'#313049':azul,0,.071+i*.036,0,1,.26,.85)),
  es(.058,azul,-.055,.061,-.15),
  bx(.081,.32,.035,azul,.02,-.098,-.195,.14,0,.4),
  bx(.073,.26,.035,azul,-.112,-.08,-.192,.16,0,-.32)],corpo);
 const t=galho(0,.06,0,[lat([[.134,0],[.141,.14],[.214,.344],[.187,.398],[.083,.437]],preto,0,0,0,0,0,0,1,1,.8),
  lat([[.082,.416],[.098,.495],[.079,.522]],preto)],q);
 const cab=[es(.308,pele,0,0,0,1,1,.94),es(.023,'#241b1a',0,-.09,-.283),
  es(.326,'#a69894',0,.054,.065,1,1.02,.89),es(.225,'#e8dcd6',0,.251,0,1,.79,1.17)];
 for(const l of [-1,1]){
  cab.push(es(.068,pele,l*.293,-.072,-.041,1,1.14,.67));
  // Mechas em camadas, com pontas voltadas para cima e um V na nuca.
  function fio(c,r,...pts){
   const g=mecha(pts.map(([x,y,z])=>[l*x,y,z]),r,c);
   cab.push(g);
  }
  fio('#88807e',.088,[.299,.027,.149],[.178,-.078,.227],[.084,-.148,.214],[0,-.241,.112]);
  fio('#827773',.11,[0,-.18,.168],[.19,-.085,.19],[.32,.003,.122],[.43,.089,.06]);
  fio('#f7e9dc',.11,[0,.153,.297],[.157,.282,.233],[.296,.392,.16],[.392,.625,0]);
  fio('#afa39f',.137,[0,-.107,.257],[.185,.03,.237],[.342,.113,.105],[.495,.264,.04]);
  fio('#d3c8c2',.144,[0,.044,.294],[.21,.183,.226],[.371,.28,.09],[.499,.442,.016]);
  fio('#f4e8df',.157,[0,.207,.221],[.192,.307,.14],[.374,.443,.042],[.392,.625,0]);
  fio('#a99c98',.092,[.404,.283,-.079],[.307,.187,-.113],[.282,.085,-.143],[.269,-.045,-.159]);
  fio('#f2e6df',.095,[.006,.242,-.117],[.137,.337,-.12],[.285,.43,-.079],[.387,.621,0]);
  fio('#ded1ca',.122,[.005,.178,-.186],[.139,.266,-.16],[.275,.356,-.144],[.34,.498,-.07]);
  fio('#fff1e6',.105,[.195,.333,-.088],[.114,.294,-.189],[.05,.215,-.25],[0,.077,-.305]);
  fio('#b6aaa6',.065,[.062,.245,-.239],[.155,.24,-.245],[.263,.306,-.21],[.33,.399,-.162]);
 }
 const c=galho(0,.49,0,cab.map(g=>g.translate(0,.29,0)),t);
 c.scale.set(1.1,1.04,1.08);
 materialRostoGarou??=new T.MeshBasicMaterial({map:rostoGarou(),transparent:true,depthWrite:false});
 const face=malha(new T.SphereGeometry(.312,40,28,1.5*PI-1.1,2.2,.87,1.47),materialRostoGarou);
 face.scale.z=.94;face.position.y=.29;face.renderOrder=2;c.add(face);
 J={q,t,c,b:[],f:[],p:[],k:[],curvas:[]};
 for(const l of [-1,1]){
  const mao=[es(.106,branco,0,-.074,0,1,1,.89),to(.076,.025,creme,0,.018,0,PI/2),
   es(.046,branco,-l*.088,-.073,-.036,1,1.37,1)];
  for(const d of [-1,0,1])mao.push(es(.043,branco,d*.059,-.136,0,1,1.38,1.27),
   bx(.009,.052,.012,preto,d*.033,-.068,.088,0,0,d*.16));
  const b=tuboFaisca(t,l*.18,.353,.472,.046,mao,preto);
  const p=tuboFaisca(q,l*.134,-.025,.663,.13,[
   es(.07,pele,0,-.027,0,1,1.36,1),
   lat([[.077,-.01],[.081,.051]],'#d9c3b0'),
   lat([[.109,-.133],[.115,-.1],[.102,-.064],[.065,-.035],[0,-.03]],preto,0,0,-.063,0,0,0,1,1,1.68),
   lat([[0,-.158],[.106,-.158],[.116,-.148],[.116,-.13],[.109,-.126]],creme,0,0,-.063,0,0,0,1,1,1.68)
  ],creme,[.135,.14,.145,.149,.155,.162,.17,.18,.188,.194,.19,.17,.132,.082,.07]);
  J.curvas.push(b.curvar,p.curvar);
  if(!calm){
   const riscos=malha(junta(riscosGarou(l)),corGarou);
   riscos.visible=false;
   p.ponta.add(riscos);
   J.curvas.push(()=>{
    riscos.visible=G.e==='corre'&&G.ch&&!G.des&&!G.pw.asa&&!G.pw.prancha&&p.raiz.rotation.x<-.08;
    riscos.rotation.x=-p.raiz.rotation.x-p.ponta.rotation.x;
    riscos.scale.z=.88+.075*quadroGarou.value;
   });
  }
  p.raiz.rotation.z=l*.094;
  J.b.push(b.raiz);J.f.push(b.ponta);J.p.push(p.raiz);J.k.push(p.ponta);
 }
 desenharGarou(q);
}

/* ---------- Zuri Volt: cantora original do Show Virtual ----------
   Cabelo ameixa com pontas douradas e um rabo de cavalo só, jaqueta bomber creme com raio nas costas,
   saia de pregas e botas de plataforma. Feita para ficar bonita de costas, que é como ela aparece na corrida. */
function vesteZuri(){
 const pele='#a5674a',creme='#fff3dc',vio='#6a45c4',esc='#2a1f45',ouro='#ffc53a',cab1='#4b2560',cab2='#5d3076',ponta='#ffb84a',PI2=PI*2;
 /* mecha que muda de cor da raiz até a ponta */
 const cr=new T.Color(),cp1=new T.Color(ponta);
 const md=(pts,ra,c,ini=.55,ch=1)=>{const cu=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n=16,m=10,g=new T.TubeGeometry(cu,n,ra,m,false),P=g.attributes.position,C=new Float32Array(P.count*3),o=new T.Vector3(),v=new T.Vector3();
  for(let i=0;i<=n;i++){cu.getPointAt(i/n,o);const t=i/n,f=t<.35?.62+t*1.09:Math.pow(Math.max(0,1-(t-.35)/.65),.62);cr.set(c).lerp(cp1,cl((t-ini)/.4,0,1));
   for(let k=0;k<=m;k++){const q=i*(m+1)+k;v.fromBufferAttribute(P,q).sub(o).multiplyScalar(Math.max(f,.02)*ch).add(o);P.setXYZ(q,v.x,v.y,v.z);C.set([cr.r,cr.g,cr.b],q*3)}}
  g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(C,3));const r=tr(g,c);r.degrade=1;return r};
 /* casca aberta na frente (jaqueta) ou de pregas (saia) */
 const casca=(pts,c,fi,la,sz,prega=0)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),prega?84:36,fi,la),P=g.attributes.position,y0=pts[pts.length-1][1],y1=pts[0][1];
  if(prega)for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=Math.atan2(x,z),s=(a/PI2*21+21)%1,k=1+prega*((y0-P.getY(i))/(y0-y1))*(s<.75?s/.75:(1-s)/.25);P.setX(i,x*k);P.setZ(i,z*k)}
  g.computeVertexNormals();return tr(g,c,0,0,0,0,0,0,1,1,sz)};
 const raio=(s,d=.03)=>{const f=new T.Shape();[[.05,.5],[-.3,-.06],[-.04,-.06],[-.12,-.5],[.3,.12],[.05,.12],[.2,.5]].forEach((p,i)=>f[i?'lineTo':'moveTo'](p[0]*s,p[1]*s));return new T.ExtrudeGeometry(f,{depth:d,bevelEnabled:false})};
 /* quadril e saia */
 const q=galho(0,.87,0,[lat([[0,-.13],[.14,-.13],[.2,-.04],[.19,.09],[0,.1]],esc,0,0,0,0,0,0,1,1,.8)],corpo);
 q.add(malha(junta([casca([[.31,-.23],[.265,-.12],[.21,.02],[.178,.11]],vio,0,PI2,.88,.13),casca([[.318,-.25],[.311,-.222]],ouro,0,PI2,.88,.13)]),mCapa));
 q.add(malha(junta([met(to(.183,.02,ouro,0,.1,0,PI/2)),bx(.07,.055,.03,creme,0,.1,-.185)]),mPele));
 /* tronco: top escuro e jaqueta aberta por cima */
 const tor=[[0,-.02],[.175,-.02],[.165,.1],[.17,.2],[.205,.36],[.212,.45],[.17,.55],[.09,.62],[.07,.66],[0,.66]],bom=[[.232,.09],[.268,.13],[.288,.22],[.288,.36],[.27,.46],[.215,.55],[.125,.625]],ab=.42;
 const t=galho(0,.06,0,[lat(tor.slice(0,4),pele,0,0,0,0,0,0,1,1,.72),lat([[.172,.15],[.176,.2],[.21,.36],[.216,.45],[.172,.55],[.1,.6]],esc,0,0,0,0,0,0,1,1,.72),lat([[.069,.58],[.062,.74],[0,.75]],pele),
  tr(raio(.13,.02),ouro,0,.36,-.172),
  lat([[.222,.055],[.244,.075],[.244,.115],[.23,.13]],vio,0,0,.01,0,0,0,1,1,.8),
  to(.13,.046,vio,0,.632,.02,PI/2-.2,0,0),
  ...[-1,1].map(l=>{const a=PI+l*ab;return mecha(bom.map(([r,y])=>[Math.sin(a)*r,y,Math.cos(a)*r*.8]).reverse(),.013,ouro,1.6)}),
  /* raio grande nas costas, com moldura */
  tr(raio(.42,.02),vio,0,.33,.216,.02),tr(raio(.33,.03),ouro,0,.33,.216,.02)],q);
 t.add(malha(casca(bom,creme,PI+ab,PI2-ab*2,.8),mCapa));{const g=t.children[t.children.length-1].geometry,n=g.attributes.position.count,C=new Float32Array(n*3),k=new T.Color(creme);for(let i=0;i<n;i++)C.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(C,3))}
 /* cabeça */
 const S=(az,el,r=.318)=>[Math.sin(az)*Math.cos(el)*r,.3+Math.sin(el)*r*1.05,-Math.cos(az)*Math.cos(el)*r+.012],h=[];
 h.push(tr(queixo(new T.SphereGeometry(.29,32,24)),pele,0,.29,0),es(.05,pele,-.272,.265,.01,.5,1.1,.8),es(.05,pele,.272,.265,.01,.5,1.1,.8),es(.019,pele,0,.222,-.283,1,.8,.8),
  tr(new T.SphereGeometry(.318,30,20,0,PI2,0,PI*.6),cab1,0,.325,.035,.62,0,0,1,1.05,1.02),es(.3,cab1,0,.33,.075,1.04,1.05,.9));
 /* franja larga jogada para o lado, saindo de um repartido */
 const rp=[.42,1.2];for(const[a,e,r,c]of[[.14,.42,.08,0],[-.12,.36,.085,1],[-.4,.34,.085,0],[-.68,.26,.08,1],[-.92,.12,.075,0],[.62,.34,.075,1],[.9,.14,.075,0]]){const l=a<rp[0]?-1:1;h.push(md([S(rp[0],rp[1],.3),S((rp[0]+a)/2+l*.04,.95,.325),S(a,.68,.335),S(a+l*.16,e,.338),S(a+l*.34,e-.2,.335)],r,c?cab2:cab1,.8))}
 /* mechas que emolduram o rosto */
 for(const l of[-1,1])h.push(md([S(l*1.0,.9,.31),S(l*1.22,.35,.34),S(l*1.2,-.25,.35),[l*.3,-.03,-.17],[l*.235,-.13,-.215]],.075,cab2,.6),md([S(l*1.35,.8,.31),S(l*1.5,.2,.35),S(l*1.5,-.35,.36),[l*.345,-.08,-.04],[l*.4,-.17,-.08]],.085,cab1,.66));
 /* nuca com volume, pontas viradas para fora */
 for(let k=0;k<11;k++){const a=PI-1.5+k*.3,X=Math.sin(a),Z=-Math.cos(a),o=k%2;h.push(md([S(a,.85,.3),S(a,.25,.345),S(a,-.35,.36),[X*.31,-.06-o*.03,Z*.29+.02],[X*.39,-.13-o*.04,Z*.37+.03]],.095,o?cab2:cab1,.72))}
 /* cabelo puxado para trás até o elástico */
 for(let k=0;k<9;k++){const a=-1.6+k*.4;h.push(md([S(a*.9,.85,.312),S(a+(a<0?-.5:.5),1.1,.335),[Math.sin(a)*.06,.6,.2],[0,.56,.29]],.075,k%2?cab2:cab1,1.5,1.05))}
 h.push(met(to(.075,.03,ouro,0,.575,.285,-.35)));
 /* fone grande */
 h.push(to(.418,.03,creme,0,.29,.03,0,0,0,PI));
 for(const l of[-1,1])h.push(ci(.125,.125,.1,vio,l*.41,.28,.03,0,0,PI/2,26),to(.112,.022,ouro,l*.46,.28,.03,0,PI/2),ci(.08,.08,.02,creme,l*.462,.28,.03,0,0,PI/2,22));
 const c=galho(0,.68,0,h,t);
 fT[idZuri]??=rosto(FACE[idZuri]);const face=malha(queixo(new T.SphereGeometry(.2925,28,20,PI*1.5-1.1,2.2,.95,1.6)),new T.MeshBasicMaterial({map:fT[idZuri],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));face.position.y=.29;face.renderOrder=2;c.add(face);
 /* rabo de cavalo: grupo separado para balançar */
 const rabo=galho(0,.575,.29,[
  md([[0,0,-.02],[0,.1,.13],[.02,-.02,.3],[-.03,-.28,.33],[.05,-.55,.27],[-.03,-.8,.36]],.135,cab1,.42),
  md([[.03,0,0],[.11,.08,.13],[.16,-.08,.27],[.1,-.32,.3],[.17,-.55,.25],[.1,-.72,.34]],.09,cab2,.45),
  md([[-.03,0,0],[-.11,.08,.13],[-.16,-.08,.26],[-.11,-.3,.31],[-.16,-.5,.24],[-.13,-.68,.33]],.09,cab2,.45),
  md([[0,.02,0],[.03,.13,.17],[.05,-.02,.37],[.02,-.26,.41],[.08,-.45,.36],[.02,-.62,.43]],.075,cab2,.4)],c);
 J={q,t,c,b:[],f:[],p:[],k:[],rabo};
 for(const x of[-1,1]){
  /* manga bufante cobre a junta do ombro */
  const b=galho(x*.285,.5,0,[lat([[0,-.33],[.09,-.32],[.108,-.24],[.118,-.12],[.122,-.02],[.105,.06],[.06,.105],[0,.115]],vio),lat([[.119,-.13],[.125,-.11],[.125,-.075],[.121,-.055]],ouro)],t);
  const f=galho(0,-.29,0,[es(.098,vio,0,0,0),lat([[.062,-.2],[.098,-.185],[.114,-.12],[.108,-.03],[.09,.03]],vio),lat([[.058,-.235],[.075,-.225],[.077,-.185],[.066,-.17]],creme),lat([[0,-.25],[.042,-.24],[.046,-.18],[0,-.16]],pele),
   es(.052,pele,0,-.275,-.005,.8,1.05,1.05),es(.038,pele,0,-.325,-.018,.95,1.1,1.15),es(.021,pele,-x*.037,-.28,-.045,.9,1.6,.9)],b);
  const meia=x>0;/* uma meia comprida e uma curta */
  const p=galho(x*.108,-.02,0,[lat([[0,-.43],[.07,-.42],[.078,-.36],[.094,-.2],[.112,-.05],[.1,.04],[0,.06]],pele),...(meia?[lat([[.076,-.43],[.083,-.36],[.094,-.24],[.09,-.23]],esc),lat([[.094,-.262],[.1,-.25],[.097,-.228]],ouro)]:[])],q);
  const k=galho(0,-.4,0,[lat([[0,-.4],[.048,-.39],[.054,-.32],[.077,-.15],[.076,0],[0,.03]],meia?esc:pele),
   lat([[.074,-.36],[.082,-.3],[.09,-.2],[.096,-.165],[.082,-.155]],creme),lat([[.092,-.2],[.1,-.185],[.098,-.16]],vio),
   es(.108,creme,0,-.352,-.052,.82,.62,1.42),es(.075,creme,0,-.33,.03,.98,.9,1),es(.07,vio,0,-.358,-.15,1.02,.68,.82),
   es(.118,ouro,0,-.402,-.052,.86,.26,1.52),bx(.03,.09,.02,vio,0,-.27,.088),...[0,1,2].map(j=>bx(.075,.013,.02,ouro,0,-.255-j*.032,-.098-j*.016,-.35))],p);
  J.b.push(b);J.f.push(f);J.p.push(p);J.k.push(k)}
}

/* Zuri Volt em GLB: enquanto o arquivo não chega (ou se falhar), vale o corpo montado por código em vesteZuri() */
function preparaZuri(gltf){
 const modelo=new T.Group(),cena=gltf.scene,mats=new Set(),tracos=[];/* tracos: malha do contorno, some quando o corpo fica transparente */cena.rotation.y=PI;cena.scale.setScalar(1.36);modelo.add(cena);
 cena.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;mats.add(o.material);if(/contorno/i.test(o.material.name+o.name))tracos.push(o);if(o.material.map){o.material.map.encoding=T.LinearEncoding;o.material.map.needsUpdate=true}});
 const mix=new T.AnimationMixer(cena),A={},g=()=>new T.Group();for(const c of gltf.animations)A[c.name]=mix.clipAction(c);
 for(const n of['Jump','Roll','DodgeLeft','DodgeRight']){A[n].setLoop(T.LoopOnce);A[n].clampWhenFinished=true}
 let atual=null,pulo=0,lado=0,faixa=0;
 const toca=(n,vel=1,fade=.08,de=false)=>{const a=A[n];a.timeScale=vel;if(a===atual&&!de)return;a.reset();if(atual&&atual!==a){atual.fadeOut(fade);a.fadeIn(fade)}a.play();atual=a},dur=n=>A[n].getClip().duration;
 return{modelo,cena,mats,tracos,clips:gltf.animations,J:{q:g(),t:g(),c:g(),b:[g(),g()],f:[g(),g()],p:[g(),g()],k:[g(),g()]},
  posa(){mix.stopAllAction();atual=null;toca('Idle');mix.update(.01)},
  anima(dt,e){
   if(e.men||e.f!==faixa){if(!e.men){lado=.26;toca(e.f<faixa?'DodgeLeft':'DodgeRight',dur('DodgeLeft')/.26,.05,true)}faixa=e.f}lado-=dt;
   if(e.morto||e.surf)toca('Idle',1,.12);else if(e.voa){toca('Jump',0,.15);A.Jump.time=dur('Jump')*.45}
   else if(e.sl)toca('Roll',dur('Roll')/.7,.05,atual!==A.Roll||e.des>pulo+.01);
   else if(e.ar)toca('Jump',dur('Jump')/.71,.06);
   else if(!(lado>0))toca('Run',e.men?.8:.95+e.v*.014,.1);
   pulo=e.sl?e.des:0;mix.update(dt)}}}
/* cópia independente para os fantasmas do x1 (clone comum não copia o esqueleto) */
function clonaZuri(){const c=zuri.cena.clone(true),m=new Map(),l=[];(function par(a,b){m.set(a,b);if(a.isSkinnedMesh)l.push([a,b]);a.children.forEach((x,i)=>par(x,b.children[i]))})(zuri.cena,c);for(const o of zuri.tracos)m.get(o).visible=false;
 for(const[a,b]of l)b.bind(new T.Skeleton(a.skeleton.bones.map(o=>m.get(o)),a.skeleton.boneInverses),a.bindMatrix);
 const mix=new T.AnimationMixer(c);mix.clipAction(zuri.clips.find(x=>x.name=='Run')).play();return{c,mix}}
const pedeGLTF=()=>mikuLoader||(mikuLoader=new Promise((ok,erro)=>{const s=document.createElement('script');s.integrity='sha384-fljlqkjWlmSFjkESkQvm77heIZpoWmXEOzlCA7kOpGUH+95Zk0yGfQieWM2q136E'; s.src='GLTFLoader.js';s.onload=ok;s.onerror=()=>{mikuLoader=null;s.remove();erro(Error('GLTFLoader'))};document.head.append(s)}));
function carregaZuri(){if(zuri)return Promise.resolve();return zuriPedido||(zuriPedido=pedeGLTF().then(()=>new T.GLTFLoader().loadAsync('personagem_com_contorno.glb')).then(g=>{zuri=preparaZuri(g);delete ret[idZuri];if(sv.sk===idZuri)veste(idZuri);if(!$('loja').hidden)loja()}).catch(()=>{zuriPedido=null}))}
function veste(i){
 if(zuri?.modelo.parent)zuri.modelo.parent.remove(zuri.modelo);
 if(i===idMiku&&!mikuAtiva())i=0;
 if(miku?.modelo.parent)miku.modelo.parent.remove(miku.modelo);
 corpo.traverse(o=>o.geometry&&o.geometry.dispose());corpo.clear();capa=null;
 if(i===idMiku){
  J=miku.J;
  miku.repouso();corpo.add(miku.modelo);return;
 }
 const L=LOOK[i],bicho=i==4,fem=i==0||i==3,S=L.c,cu=i==0||i==1||bicho;
 if(i===idGarou)return vesteGarou();
 if(i===idFaisca)return vesteFaisca();
 if(i===idZuri){if(!zuri){carregaZuri();return vesteZuri()}J=zuri.J;zuri.posa();corpo.add(zuri.modelo);return}
 const V3=T.Vector3,ouro='#ffc74a';
 /* quadril */
 const qp=[lat([[0,-.13],[.14,-.13],[.215,-.02],[.2,.09],[0,.1]],L.b,0,0,0,0,0,0,1,1,.78)];
 if(i==2||i==5)qp.push(met(to(.195,.028,i==2?'#8a5a38':ouro,0,.07,0,PI/2)),met(bx(.1,.08,.03,ouro,0,.07,-.17)));
 if(i==6){for(let k=0;k<7;k++){const a=-1.25+k*.417+PI;qp.push(met(lat([[0,-.32],[.05,-.27],[.085,-.12],[.075,.04],[0,.06]],k%2?'#2aa7a0':'#eaf6f4',Math.sin(a)*.2,.02,Math.cos(a)*.16,0,a,0,1,1,.35)))}qp.push(to(.2,.045,'#ff6f5b',0,.08,0,PI/2),mecha([[.16,.06,-.12],[.22,-.15,-.16],[.19,-.38,-.1],[.25,-.55,.02]],.045,'#ff6f5b'))}
 const q=galho(0,.87,0,qp,corpo);
 /* tronco */
 const cin=fem?.165:.19,tor=[[0,-.02],[.195,-.02],[cin+.01,.1],[cin,.2],[.215,.36],[.238,.46],[.222,.555],[.13,.625],[.075,.66],[0,.66]];
 const M=i==5||i==6?met:p=>p,tp=[M(lat(tor,L.a,0,0,0,0,0,0,1,1,.7)),lat([[.068,.6],[.062,.72],[0,.74]],S)];
 const gola=(c,a=.028)=>tp.push(to(.1,a,c,0,.635,0,PI/2-.15));
 const faixa2=(y,h,c,rr)=>tp.push(lat([[rr,y],[rr+.006,y+h/2],[rr,y+h]],c,0,0,0,0,0,0,1,1,.71));
 if(i==0){faixa2(.36,.055,'#ffc53a',.232);faixa2(.43,.02,'#fff6e6',.243);gola('#fff6e6');tp.push(bx(.018,.5,.02,'#fff6e6',0,.3,-.158,.1))}
 if(i==1){tp.push(bx(.15,.5,.03,S,0,.33,-.148,.1),mecha([[-.09,.63,-.06],[0,.52,-.18],[.09,.63,-.06]],.012,'#2f8fc4',1.4));for(const[x,y,z]of[[-.16,.2,-.1],[.17,.32,-.1],[-.17,.4,.1],[.1,.15,.14],[.16,.46,.1]])for(let k=0;k<5;k++)tp.push(es(.028,k%2?'#ff8f6b':'#2fb5a8',x+Math.cos(k*1.26)*.032,y+Math.sin(k*1.26)*.032,z*1.25,1,1,.5));
  tp.push(tr(new T.SphereGeometry(1,28,14),'#f2543d',0,.42,.25,-.1,0,.35,.22,.76,.035),tr(new T.SphereGeometry(1,28,14),'#fff6e6',0,.42,.262,-.1,0,.35,.14,.7,.035),tr(new T.SphereGeometry(1,28,14),'#2fb5a8',0,.42,.274,-.1,0,.35,.05,.68,.035),mecha([[-.2,.5,.05],[-.05,.42,-.2],[.2,.2,-.1],[.2,.12,.1]],.016,'#3b4a5e',1.6))}
 if(i==2){for(const y of[.06,.2,.34,.48])faixa2(y,.035,'#fff0d0',[.19,.2,.22,.242][[.06,.2,.34,.48].indexOf(y)]);tp.push(lat([[.21,-.04],[.215,.1],[.222,.2],[.242,.36],[.262,.46],[.248,.55],[.16,.61]],'#6b4029',0,0,.012,0,0,0,1,1,.7));tp.push(bx(.17,.56,.1,L.a,0,.3,-.142),...[.1,.22,.34,.46].map(y=>bx(.172,.03,.102,'#fff0d0',0,y,-.143)),to(.115,.04,'#ffc53a',0,.61,0,PI/2-.2),tr(new T.ConeGeometry(.1,.17,4),'#ffc53a',0,.53,-.16,PI))}
 if(i==3){tp[0]=lat(tor,'#fff4dd',0,0,0,0,0,0,1,1,.7);tp.push(met(lat([[.17,.06],[.175,.2],[.222,.36],[.238,.43],[.2,.45]],ouro,0,0,0,0,0,0,1.01,1,.72)),met(to(.13,.02,ouro,0,.6,0,PI/2-.15)),met(tr(new T.OctahedronGeometry(.045),'#ff5f7a',0,.5,-.16)));
  for(const x of[-1,1])tp.push(met(lat([[0,.07],[.06,.055],[.11,0],[.115,-.04]],ouro,x*.28,.56,0,0,0,-x*.35)));
  qp.length;q.add(malha(junta([lat([[.33,-.34],[.3,-.2],[.21,.05],[.19,.09]],'#8a4fb0',0,0,0,0,0,0,1,1,.85),lat([[.335,-.35],[.335,-.31]],ouro,0,0,0,0,0,0,1,1,.85)]),mCapa))}
 if(bicho){tp.push(to(.12,.05,'#ffc53a',0,.62,0,PI/2-.15),tr(new T.ConeGeometry(.12,.2,4),'#ffc53a',0,.5,-.17,PI));faixa2(.2,.05,'#fff6e6',.2);faixa2(.3,.05,'#fff6e6',.216)}
 if(i==5){for(let y=0;y<6;y++)for(let x=0;x<14;x++){const a=x/14*PI*2+(y%2)*.22,rr=[.2,.196,.204,.222,.236,.236][y];tp.push(met(es(.05,(x+y)%3?'#23946a':'#5fe0a2',Math.sin(a)*rr,.07+y*.085,Math.cos(a)*rr*.7,1,1.25,.6)))}
  tp.push(met(to(.15,.032,ouro,0,.6,0,PI/2-.15)),met(tr(new T.OctahedronGeometry(.07),'#ff6a2a',0,.48,-.19)));for(const x of[-1,1])for(let k=0;k<4;k++)tp.push(mecha([[x*.24,.57,.0+k*.03],[x*(.36+k*.03),.68+k*.03,.05+k*.06],[x*(.4+k*.05),.86-k*.04,.14+k*.09]],.055-.006*k,k%2?'#ffd04a':'#ff6a2a'));
  tp.push(mecha([[0,0,.14],[.08,-.14,.34],[-.1,-.1,.6],[.06,.1,.82],[0,.34,.9]],.1,'#23946a'),mecha([[0,.28,.89],[-.04,.44,.92],[.05,.62,.86]],.07,'#ff6a2a'),mecha([[0,.3,.9],[.03,.42,.94],[0,.54,.9]],.04,'#ffd75a'))}
 if(i==6){for(const[y,rr]of[[.1,.196],[.2,.203],[.3,.218]])tp.push(met(lat([[rr+.012,y],[rr+.02,y+.03],[rr,y+.085]],'#2aa7a0',0,0,0,0,0,0,1,1,.72)));
  tp.push(met(lat([[.222,.33],[.246,.37],[.258,.46],[.236,.56],[.15,.63]],'#f6fbfa',0,0,0,0,0,0,1,1,.74)),met(mecha([[-.2,.52,-.12],[0,.38,-.2],[.2,.52,-.12]],.02,'#2aa7a0',1.5)),met(to(.14,.034,'#2aa7a0',0,.61,0,PI/2-.15)),met(es(.05,'#ffb3a6',0,.45,-.195)),met(to(.058,.014,'#2aa7a0',0,.45,-.195)));
  /* ombreiras em concha */
  for(const x of[-1,1]){for(let k=0;k<6;k++){const a=-1+k*.4;tp.push(met(mecha([[x*.2,.56,0],[x*.36,.7,a*.1],[x*.46,.58,a*.2],[x*.45,.46,a*.235]],.066,k%2?'#2aa7a0':'#f6fbfa',1.1)))}tp.push(met(es(.05,'#ffb3a6',x*.25,.63,-.05)))}}
 if(L.codigo){
  // Jaqueta aberta, capuz dobrado e faixa diagonal acompanhando as costas.
  tp.push(lat([[.21,-.065],[.216,.04],[.205,.12]],L.t,0,0,0,0,0,0,1,1,.75),
   lat([[.213,.025],[.239,.09],[.23,.24],[.264,.455],[.243,.56],[.145,.625]],L.a,0,0,0,0,0,0,1,1,.76),
   lat([[.217,.015],[.219,.06]],'#103842',0,0,0,0,0,0,1,1,.78),
   bx(.175,.56,.055,L.t,0,.31,-.173,.075),
   es(.19,'#103842',0,.555,.145,1,.72,.56),to(.153,.044,L.a,0,.6,.055,PI/2+.25));
  for(const x of [-1,1]){
   tp.push(bx(.018,.55,.026,'#0b3540',x*.09,.31,-.201,.075),
    mecha([[x*.135,.59,-.147],[x*.15,.5,-.19],[x*.136,.37,-.195]],.012,'#ff5245',1.6));
  }
  const faixa=new T.PlaneGeometry(1,1,22,5),pos=faixa.attributes.position;
  for(let k=0;k<pos.count;k++){
   const a=pos.getX(k)*2.86,y=.29+.157*Math.sin(a)+pos.getY(k)*.122;
   const r=.245+.025*Math.cos((y-.45)*7);
   pos.setXYZ(k,r*Math.sin(a),y,.78*r*Math.cos(a));
  }
  faixa.computeVertexNormals();
  tp.push(tr(faixa,'#ff493e'));
 }
 const t=galho(0,.06,0,tp,q);
 if(i==3||i==6){const g=new T.PlaneGeometry(1,1,8,10),C=new T.Color(i==3?'#c0304a':'#1f4f9a'),B=new T.Color(i==3?'#ffc74a':'#ff8f7a'),a=new Float32Array(g.attributes.position.count*3);for(let k=0;k<a.length/3;k++){const z=k>=90?B:C;a.set([z.r,z.g,z.b],k*3)}g.setAttribute('color',new T.BufferAttribute(a,3));capa=malha(g,mCapa);capa.position.set(0,.6,.12);t.add(capa)}
 /* cabeça */
 let h=[];const cab=()=>h.push(tr(queixo(new T.SphereGeometry(.29,30,22)),S,0,.29,0),es(.052,S,-.272,.265,.01,.5,1.1,.8),es(.052,S,.272,.265,.01,.5,1.1,.8),es(.024,S,0,.222,-.283,1,.8,.8));
 if(bicho)h=[es(.29,L.c,0,.3,.02,1,1,1.05),lat([[0,-.3],[.13,-.29],[.175,-.22],[.19,0],[.15,.12],[0,.14]],L.c,0,.22,-.24,PI/2,0,0,1.05,1,.95),lat([[0,-.02],[.09,-.015],[.1,.02],[0,.04]],'#4a2d20',0,.29,-.52,PI/2,0,0,1.15,1,.7),es(.018,'#1d120e',-.045,.29,-.548),es(.018,'#1d120e',.045,.29,-.548),es(.085,L.h,-.2,.53,.06,1,1.1,.55),es(.085,L.h,.2,.53,.06,1,1.1,.55),es(.052,'#e79a86',-.2,.53,.025,1,1.1,.4),es(.052,'#e79a86',.2,.53,.025,1,1.1,.4),es(.055,'#17131c',-.225,.37,-.18,.7,1,1),es(.055,'#17131c',.225,.37,-.18,.7,1,1),es(.018,'#fff',-.262,.392,-.2),es(.018,'#fff',.262,.392,-.2),es(.17,'#ff9a1f',0,.71,.01,1,.93,1),ci(.012,.016,.08,'#5b4a1e',0,.89,0),mecha([[0,.87,0],[.08,.93,-.02],[.18,.9,-.03]],.04,'#3db172',1.2),mecha([[-.07,.12,-.49],[0,.085,-.52],[.07,.12,-.49]],.012,'#4a2d20',1.4)];
 else{cab();const H=L.h,H2=new T.Color(H).lerp(new T.Color('#c98a6a'),.13).getStyle();
  const casco=(a=.31)=>h.push(tr(new T.SphereGeometry(a,26,18,0,PI*2,0,PI*.6),H,0,.325,.035,.62,0,0,1,1.06,1.02));
  if(L.codigo){
   casco(.318);
   for(let k=0;k<22;k++){
    const a=k*PI/11,X=Math.sin(a),Z=-Math.cos(a);
    const ponta=Z<-.58?.36+.04*Math.sin(k*4):.135+.052*Math.cos(k*3);
    h.push(mecha([[.02,.627,.04],[.24*X,.575,.23*Z+.02],
     [.323*X,.432,.326*Z+.01],[.33*X+.035*Math.cos(3*a),ponta,.323*Z+.018]],
     .082,k%3===0?'#dedcec':H));
   }
   for(let k=0;k<12;k++){
    const a=k*PI/6,X=Math.sin(a),Z=Math.cos(a);
    h.push(mecha([[.045,.614,.02],[X*.17,.643,Z*.143],
     [X*.315,.535,Z*.275],[X*.365-.04,.43+.063*Math.sin(5*a),Z*.34]],.073,k%2?H:'#f6edfa'));
   }
   h.push(mecha([[.06,.58,-.13],[.03,.51,-.263],[-.02,.305,-.313]],.066,H));
  }
  if(i==0){for(let k=0;k<90;k++){const y=1-k/89*1.75,rr=Math.sqrt(Math.max(0,1-y*y)),a=k*2.39996,X=Math.cos(a)*rr,Z=Math.sin(a)*rr;if(Z<-.3&&y<.42||y<-.45&&Z<.2)continue;h.push(es(.088+(k%3)*.012,k%4?H:H2,X*.33,.4+y*.31,.07+Z*.3))}h.push(lat([[.298,-.035],[.312,0],[.298,.035]],'#ffc53a',0,.44,0,-.14,0,0,.97,1,1));for(const x of[-1,1])h.push(met(to(.035,.009,ouro,x*.285,.17,0,0,PI/2)))}
  if(i==1){casco();for(let k=0;k<13;k++){const a=-1.5+k*.25;h.push(mecha([[Math.sin(a)*.1,.62,.02],[Math.sin(a)*.27,.6,-Math.cos(a)*.2],[Math.sin(a)*.34,.46,-Math.cos(a)*.3],[Math.sin(a)*.31+.03,.4+.06*Math.abs(Math.sin(a*2)),-Math.cos(a)*.31]],.062,k%2?H:H2))}for(let k=0;k<11;k++){const a=-1.5+k*.3;h.push(mecha([[Math.sin(a)*.2,.5,.2],[Math.sin(a)*.32,.28,.02+Math.cos(a)*.28],[Math.sin(a)*.34,.08+.03*(k%2),.06+Math.cos(a)*.3]],.07,k%2?H2:H))}
   for(const x of[-1,1])h.push(met(es(.08,'#2b3350',x*.095,.53,-.285,1.1,.75,.35)),met(bx(.02,.02,.3,'#f2543d',x*.25,.5,-.13)));h.push(met(bx(.06,.02,.02,'#f2543d',0,.54,-.3)))}
  if(i==2){casco(.305);for(const x of[-1,1])h.push(mecha([[x*.26,.42,-.1],[x*.29,.28,-.1],[x*.27,.17,-.08]],.05,H));for(let k=0;k<7;k++){const a=-1+k*.33;h.push(mecha([[Math.sin(a)*.25,.4,.18],[Math.sin(a)*.3,.2,.06+Math.cos(a)*.24],[Math.sin(a)*.28,.08,.05+Math.cos(a)*.24]],.06,k%2?H2:H))}
   h.push(lat([[0,.2],[.17,.2],[.235,.16],[.27,.02],[.3,-.03],[.5,-.045],[.57,.01],[.58,.03],[.5,-.02],[.3,0]],'#f2cf7c',0,.52,0,-.06),lat([[.276,0],[.28,.035],[.262,.075]],'#d8472f',0,.515,0,-.06),mecha([[-.07,.185,-.285],[0,.2,-.305],[.07,.185,-.285]],.02,H,1.4))}
  if(i==3){casco(.308);for(let k=0;k<8;k++){const a=-1.05+k*.3;h.push(mecha([[.03,.63,-.03],[Math.sin(a)*.22,.57,-Math.cos(a)*.22],[Math.sin(a)*.315,.44,-Math.cos(a)*.26]],.06,k%2?H2:H))}
   for(let k=0;k<9;k++){const a=-1.35+k*.3375,X=Math.sin(a),Z=Math.cos(a);for(let m=0;m<9;m++)h.push(es(.048-.002*m,m%2?H2:H,X*(.29-.004*m),.36-m*.082,.04+Z*.27+m*.008,1,1.05,1));h.push(met(ci(.034,.034,.045,ouro,X*.26,-.37,.11+Z*.27)))}
   h.push(met(lat([[.235,0],[.24,.06],[.25,.1],[.232,.1],[.222,0]],ouro,0,.56,.03,-.05)));for(let k=0;k<9;k++){const a=k/9*PI*2,al=k==0?.2:.12;h.push(met(tr(new T.ConeGeometry(.045,al,6),ouro,Math.sin(a+PI)*.238,.655+al/2-.01,.03+Math.cos(a+PI)*.238)),met(es(.018,'#ff5f7a',Math.sin(a+PI)*.25,.615,.03+Math.cos(a+PI)*.25)))}for(const x of[-1,1])h.push(met(es(.028,ouro,x*.285,.17,0)))}
  if(i==5){casco(.306);for(let k=0;k<34;k++){const a=k*2.4,e=.35+(k/34)*1.25,X=Math.cos(a)*Math.sin(e),Z=Math.sin(a)*Math.sin(e),Y=Math.cos(e);if(Z<-.55&&Y<.6)continue;const b=[X*.26,.36+Y*.27,.04+Z*.26],l=.26+.12*((k*7%5)/5);h.push(mecha([b,[b[0]*1.35,b[1]+l*.55,b[2]*1.3+.05],[b[0]*1.25+.04*Math.sin(k),b[1]+l*1.15,b[2]+.16]],.085,['#e8431f','#ff7a2a','#ffd04a'][k%3]))}
   for(const x of[-1,1])h.push(met(mecha([[x*.2,.5,-.16],[x*.34,.6,-.16],[x*.36,.78,-.06]],.04,'#f4e3b0')))}
  if(i==6){casco(.31);for(let k=0;k<12;k++){const a=-1.15+k*.21;h.push(mecha([[0.02,.64,-.01],[Math.sin(a)*.22,.62,-Math.cos(a)*.21],[Math.sin(a)*.33,.46,-Math.cos(a)*.24+.03],[Math.sin(a)*.35,.28,.06]],.06,k%2?H2:H))}
   for(let k=0;k<17;k++){const a=-1.5+k*.1875,X=Math.sin(a),Z=Math.cos(a),o=(k%3)*.05;h.push(mecha([[X*.22,.52,.1+Z*.12],[X*.33,.25,.06+Z*.27],[X*.36+.03*(k%2?1:-1),-.06,.14+Z*.3],[X*.3,-.3-o,.2+Z*.36],[X*.36,-.44-o,.3+Z*.4]],.072,k%2?H2:H))}
   h.push(met(lat([[.3,-.02],[.316,0],[.3,.025]],'#2aa7a0',0,.48,.01,-.12)),met(es(.04,'#ffb3a6',0,.475,-.315)));for(const x of[-1,0,1])h.push(met(mecha([[x*.1,.49,-.3],[x*.14,.62,-.33],[x*.2+.01,.76-.09*Math.abs(x),-.27]],.032,'#ff6f5b')));for(const x of[-1,1])h.push(mecha([[x*.1,.15,-.26],[x*.07,.02,-.27],[0,-.1,-.22]],.06,H),met(to(.03,.009,'#2aa7a0',x*.285,.16,0,0,PI/2)))}}
 const c=galho(0,.68,0,h,t);
 if(!bicho){fT[i]=fT[i]||rosto(FACE[i]);const g=queixo(new T.SphereGeometry(.2925,28,20,PI*1.5-1.1,2.2,.95,1.6));const m=malha(g,new T.MeshBasicMaterial({map:fT[i],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.y=.29;m.renderOrder=2;c.add(m)}
 J={q,t,c,b:[],f:[],p:[],k:[]};
 /* braços e pernas */
 const arm=i==6||i==5;
 for(const x of[-1,1]){
  const bp=[lat([[0,-.31],[.056,-.3],[.06,-.2],[.072,-.08],[.078,0],[.05,.06],[0,.07]],i==2||i==3||i==6?(i==6?'#1c3f74':i==3?'#fff4dd':L.a):S)];
  if(L.codigo)bp.push(lat([[.078,-.315],[.103,-.264],[.115,-.09],[.106,.018],[.072,.08],[0,.096]],L.a),
   bx(.014,.273,.033,L.t,x*.109,-.12,0),lat([[.077,-.325],[.09,-.29]],'#0b3540'));
  if(cu)bp.push(lat([[.098,-.17],[.1,-.15],[.098,-.04],[.09,.04],[.05,.085],[0,.09]],L.a),lat([[.1,-.175],[.104,-.16],[.1,-.145]],i==0?'#ffc53a':'#fff6e6'));
  if(i==2)bp.push(lat([[.068,-.2],[.07,-.17]],'#fff0d0'),lat([[.077,-.08],[.082,-.05]],'#fff0d0'));
  if(i==5)bp.push(met(lat([[.074,-.16],[.084,-.13],[.074,-.1]],ouro)));
  const fp=[lat([[0,-.25],[.04,-.24],[.048,-.15],[.062,-.06],[.058,.01],[0,.03]],i==2?L.a:i==3?'#fff4dd':i==6?'#1c3f74':S),es(.05,S,0,-.275,-.005,.8,1.05,1.05),es(.036,S,0,-.325,-.018,.95,1.1,1.15),es(.02,S,-x*.035,-.28,-.045,.9,1.6,.9)];
  if(arm||i==3)fp.push(met(lat([[.056,-.235],[.066,-.22],[.07,-.12],[.084,-.04],[.078,-.02]],i==6?'#f6fbfa':ouro)),met(lat([[.068,-.2],[.076,-.18],[.07,-.16]],i==6?'#2aa7a0':i==5?'#23946a':'#ff5f7a')));
  if(i==0)fp.push(lat([[.05,-.22],[.056,-.2],[.052,-.175]],'#ffc53a'));if(i==6)fp.push(met(mecha([[x*.06,-.06,.03],[x*.12,-.02,.08],[x*.13,.08,.13]],.035,'#2aa7a0')));
  const pc=cu||i==3||L.codigo?S:L.b,pp=[lat([[0,-.43],[.074,-.42],[.083,-.36],[.1,-.2],[.118,-.05],[.1,.04],[0,.06]],i==6?'#1c3f74':pc)];
  if(L.codigo)pp.push(lat([[.134,-.35],[.139,-.3],[.13,-.06],[.105,.04],[0,.07]],L.b),
   bx(.013,.31,.027,L.t,x*.134,-.19,0,0,0,x*.035));
  if(cu)pp.push(lat([[.128,-.25],[.134,-.23],[.132,-.06],[.1,.06],[0,.07]],L.b),lat([[.131,-.252],[.138,-.235],[.133,-.215]],i==0?'#ffc53a':'#fff6e6'));
  if(i==6)pp.push(met(lat([[.104,-.36],[.112,-.33],[.12,-.2],[.132,-.06],[.12,0]],'#f6fbfa')),met(lat([[.118,-.22],[.128,-.2],[.122,-.18]],'#2aa7a0')));
  const kp=[lat([[0,-.4],[.048,-.39],[.054,-.32],[.08,-.15],[.077,0],[0,.03]],i==6?'#1c3f74':pc)];
  if(i==6||i==5){kp.push(met(lat([[.062,-.37],[.07,-.34],[.092,-.16],[.092,-.04],[.08,0]],i==6?'#f6fbfa':'#23946a')),met(es(.062,i==6?'#2aa7a0':ouro,0,.0,-.055,1,1.15,.7)),met(lat([[.07,-.335],[.082,-.31],[.078,-.285]],i==6?'#ff8f7a':ouro)))}
  else if(i==2)kp.push(lat([[.07,-.4],[.074,-.3],[.095,-.16],[.1,-.14],[.09,-.13]],'#6b4029'),lat([[.098,-.165],[.106,-.15],[.098,-.135]],'#8d5a3a'));
  else if(i==3)kp.push(met(lat([[.058,-.36],[.066,-.3],[.086,-.16],[.084,-.1]],ouro)));
  else kp.push(lat([[.06,-.39],[.066,-.34],[.068,-.27],[.06,-.26]],'#fff6e6'),lat([[.069,-.3],[.072,-.29],[.069,-.28]],L.a));
  const ar2=i==6||i==5||i==3,Mt=ar2?met:p=>p,cs=i==6?'#f6fbfa':i==5?ouro:i==3?ouro:L.t;
  kp.push(es(.1,L.codigo?'#ff5346':i==2?'#3d2417':i==5?'#262b45':'#ffffff',0,-.418,-.062,.84,.27,1.8),Mt(es(.1,cs,0,-.385,-.05,.76,.55,1.55)),Mt(es(.07,cs,0,-.36,.015,.95,.85,1)));
  if(!ar2&&i!=2)kp.push(es(.05,L.b,0,-.345,-.075,.9,.4,1.1),es(.05,'#fff',0,-.372,-.17,1.1,.5,.7));
  if(L.codigo)kp.push(bx(.039,.075,.021,'#ff5346',0,-.335,.081));
  const b=galho(x*.3,.52,0,bp,t),f=galho(0,-.29,0,fp,b),p=galho(x*.115,-.02,0,pp,q),k=galho(0,-.4,0,kp,p);
  J.b.push(b);J.f.push(f);J.p.push(p);J.k.push(k)}}
/* capa que balança com a corrida */
function balanca(t,fl,curta){if(!capa)return;const P=capa.geometry.attributes.position,H=curta?.4:1.08;for(let r=0;r<=10;r++)for(let c=0;c<=8;c++){const v=r/10,u=c/4-1;P.setXYZ(r*9+c,u*(.23+.2*v+.03*Math.sin(t*6+v*3)),-v*H*(1-.28*fl)+.02*(1-u*u),.04+(1-u*u)*.05+v*H*(.18+.62*fl)+Math.sin(t*9-v*5+u*1.7)*.07*v)}P.needsUpdate=true;capa.geometry.computeVertexNormals()}
/* retratos para a loja */
const ret=[];function retratos(){if(ret.length&&(!mikuAtiva()||ret[idMiku]))return;const n=352,rt=new T.WebGLRenderTarget(n,n),es2=new T.Scene(),ca=new T.PerspectiveCamera(27,1,.1,20),bu=new Uint8Array(n*n*4),pos=capi.position.clone(),ry=capi.rotation.y,uc=UC.value;UC.value=0;es2.add(capi);capi.position.set(0,0,0);capi.rotation.set(0,-.35,0);giro.position.y=MEIO;giro.rotation.set(0,0,0);giro.scale.set(1,1,1);corpo.position.y=-MEIO;corpo.rotation.set(0,0,0);ca.position.set(0,1.62,-2.15);ca.lookAt(0,1.43,0);
 const luz=new T.HemisphereLight('#fff4de','#8c8294',1);
 es2.add(luz);
 LOOK.forEach((l,i)=>{
  if(ret[i]||(i===idMiku&&!mikuAtiva()))return;
  luz.visible=i===idMiku;
  ca.position.z=i===idMiku||i===idGarou?-2.85:i===idFaisca?-2.68:-2.15;
  ca.lookAt(0,i===idGarou?1.59:i===idFaisca?1.54:1.43,0);
  veste(i);for(const k of[0,1]){J.b[k].rotation.z=(k?1:-1)*.16;J.f[k].rotation.x=.25}J.curvas?.forEach(curvar=>curvar());if(i===idMiku)miku.posa();balanca(1,.15);es2.background=new T.Color(['#8fd8cf','#ffd98a','#f7b7a3','#e2c4f2','#b5e0c0','#4a4f7a','#a9d4f2','#ffae9e','#d8d0c0','#cbb5a4','#b6e4da','#cdbcf5'][i]);ren.setRenderTarget(rt);ren.render(es2,ca);ren.readRenderTargetPixels(rt,0,0,n,n,bu);const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let y=0;y<n;y++)d.data.set(bu.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);x.putImageData(d,0,0);ret[i]=c.toDataURL()});
 ren.setRenderTarget(null);rt.dispose();sc.add(capi);capi.position.copy(pos);capi.rotation.y=ry;UC.value=uc;veste(LOOK[sv.sk]?sv.sk:0)}
/* ================= Evento Show Virtual =================
   A cantora Zuri Volt, o chefão DJ Desafinado e o mapa Avenida do Show.
   Datas: troque SHOW.ini / SHOW.fim. Só no modo solo (o x1 continua com o Desenho Antigo).
   Pular ou rolar na batida enche a barra de ritmo; cheia, o corredor vira holograma e atravessa tudo por SHOW.fever s. */
const evAntigoMenu=evMenu;
evMenu=function(){evAplica();const on=shOn(),b=$('evb');$('evs').hidden=!(on&&evOn());b.classList.toggle('sh',shEsc());
 if(!shEsc()){b.querySelector('b').textContent='🎬 Evento Desenho Antigo';evAntigoMenu();return}
 b.hidden=false;b.querySelector('b').textContent='🎤 Evento Show Virtual';const n=sv.notas|0,dias=Math.max(1,Math.ceil((SHOW.fim-Date.now()-evDif)/864e5));
 $('evt').textContent=sv.semEvento?'Evento desligado: sem luzes, sem notas, sem ritmo e sem chefão. Ligue de novo quando quiser.':
  (!sv.temZuri?`Junte ${SHOW.meta} notas e ganhe a cantora Zuri Volt (${Math.min(n,SHOW.meta)}/${SHOW.meta}). `:!sv.showBis?`Zuri Volt liberada! Com ${SHOW.meta2} notas vêm 500 moedas e 5 pranchas (${Math.min(n,SHOW.meta2)}/${SHOW.meta2}). `:'Você ganhou todos os prêmios! ')+`Pule e role na batida para encher o ritmo. Falta${dias>1?'m':''} ${dias} dia${dias>1?'s':''}.`;
 $('eve').textContent='Evento: '+(sv.semEvento?'desligado':'ligado');$('evf').hidden=!!sv.semEvento;$('evf').textContent='Luzes de neon: '+(sv.semNeon?'desligadas':'ligadas')};
/* resumo do evento no botão do menu; os detalhes ficam na tela Evento */
{const base=evMenu;evMenu=function(){base();const b=$('bev'),sh=shEsc();b.hidden=$('evb').hidden;if(b.hidden)return;
 const dias=Math.max(1,Math.ceil(((sh?SHOW:EVT).fim-Date.now()-evDif)/864e5)),n=(sh?sv.notas:sv.fichas)|0,meta=sh?(sv.temZuri?SHOW.meta2:SHOW.meta):evMeta(),tudo=sh?sv.showBis:sv.temGarou;
 b.querySelector('b').textContent=sh?'🎤 Show Virtual':'🎬 Desenho Antigo';
 b.querySelector('small').textContent=sv.semEvento?'Evento desligado':(tudo?'Completo':Math.min(n,meta)+'/'+meta+(sh?' notas':' fichas'))+' · '+dias+(dias>1?' dias':' dia')}}
$('evs').onclick=()=>{sv.evt=shEsc()?'antigo':'show';salva();evMenu()};
$('evf').onclick=()=>{if(shEsc())sv.semNeon=!sv.semNeon;else sv.semFiltro=!sv.semFiltro;salva();evMenu()};
const shJoga=()=>shVale()&&!G.treino&&!G.adm;
function ganhaZuri(){if(trava)return false;const novo=!sv.tem.includes(idZuri);if(novo)sv.tem.push(idZuri);if(novo||!sv.temZuri){sv.temZuri=true;salva()}return novo}
if(sv.temZuri&&!sv.tem.includes(idZuri))sv.tem.push(idZuri);
if(sv.sk===idZuri&&!sv.tem.includes(idZuri))sv.sk=0;
/* --- peças --- */
const nota3=c=>junta([es(.27,c,-.14,-.3,0,1.15,.85,.6),bx(.09,.95,.09,c,.12,.14,0),bx(.34,.12,.09,c,.27,.55,0,0,0,-.5),bx(.26,.1,.09,c,.24,.32,0,0,0,-.5)]);
const gNotaB=nota3('#ffd23f'),gNotaR=nota3('#ff5b4a');
const shNotaM=[...Array(12)].map((_,i)=>{const m=malha(i%2?gNotaB:gNotaR,matN);m.visible=false;sc.add(m);return m});
const shRastro=[...Array(6)].map((_,i)=>{const m=malha(i%2?gNotaB:gNotaR,matN);m.visible=false;sc.add(m);return m});
const dj=new T.Group();{const lat2='#3a3350',esc='#201b33',am='#ffd23f',co='#ff5b4a';
 const corpoDj=malha(junta([bx(2.3,1.9,1.3,lat2,0,0,0),bx(1.7,.9,.1,esc,0,.1,.68),...[0,1,2,3,4,5,6].map(i=>bx(.14,.2+.5*Math.abs(Math.sin(i*1.7)),.06,i%2?am:co,-.6+i*.2,.1,.75)),bx(1.5,.25,1,esc,0,-1.05,0),ci(.25,.35,.5,esc,0,1.1,0)]));
 const cab=malha(junta([bx(1.6,1,1.1,lat2,0,0,0),bx(1.35,.42,.1,'#120e20',0,.08,.56),bx(.34,.1,.06,co,-.33,.14,.63,0,0,-.3),bx(.34,.1,.06,co,.33,.14,.63,0,0,.3),bx(.7,.07,.06,am,0,-.28,.57,0,0,.12),ci(.04,.04,.6,esc,.5,.75,0),es(.12,co,.5,1.08,0),ci(.3,.3,.2,am,-.9,0,0,0,0,PI/2),ci(.3,.3,.2,am,.9,0,0,0,0,PI/2)]));cab.position.y=1.85;
 const cx=[-1,1].map(l=>{const g=new T.Group();g.add(malha(junta([bx(1.3,1.7,1.1,esc,0,0,0),ci(.52,.52,.08,'#5a5078',0,-.3,.56,PI/2),ci(.26,.26,.08,'#5a5078',0,.5,.56,PI/2)])));const cone=malha(junta([ci(.4,.18,.16,am,0,0,0,PI/2),ci(.14,.14,.18,esc,0,0,.02,PI/2)]));cone.position.set(0,-.3,.62);g.add(cone);g.position.set(l*1.95,.55,0);g.userData={cone};dj.add(g);return g});
 const mao=[-1,1].map(l=>{const g=new T.Group();g.add(malha(junta([ci(.13,.13,1.1,'#5a5078',0,-.5,.2,-.4),ci(.62,.62,.1,'#120e20',0,-1.05,.55,.25),ci(.2,.2,.13,l<0?am:co,0,-1.05,.55,.25)])));g.position.set(l*1.7,-.6,.4);dj.add(g);return g});
 dj.add(corpoDj,cab);dj.userData={cab,cx,mao};dj.visible=false;dj.scale.setScalar(1.7);sc.add(dj)}
const matVidro=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthWrite:false});
const shBolaM=[0,1,2].map(()=>{const m=malha(junta([es(.62,'#ff5b4a',0,.62,0),to(.66,.07,'#ffd23f',0,.62,0,0,.6),bx(.12,1.1,.12,'#201b33',.45,1.5,0),bx(.5,.15,.12,'#201b33',.65,2,0,0,0,-.5)]));m.visible=false;sc.add(m);return m});
const shAvM=[0,1,2].map(()=>{const m=malha(junta([bx(PX*.8,.04,26,'#ff5b4a',0,0,-13)]),matA());m.visible=false;sc.add(m);return m});
const shBaixoM=malha(junta([bx(PX*3+1.2,.55,.35,'#ffd23f',0,.3,0),bx(PX*3+1.2,.14,.5,'#ff5b4a',0,.62,0)]),matVidro());
const shAltoM=malha(junta([bx(PX*3+1.2,.16,.3,'#ff5b4a',0,1.25,0),bx(PX*3+1.2,.16,.3,'#ffd23f',0,1.75,0),bx(PX*3+1.2,.16,.3,'#ff5b4a',0,2.25,0),bx(.3,2.6,.4,'#201b33',-5.3,1.3,0),bx(.3,2.6,.4,'#201b33',5.3,1.3,0)]),matVidro());
for(const m of[shBaixoM,shAltoM]){m.visible=false;sc.add(m)}
/* --- trilha e grade de batidas --- */
const SHB=60/128;
const shFaixas=[
 {src:'audio/show-virtual/1.mp3',periodo:60/119.1,inicio:.29},
 {src:'audio/show-virtual/2.mp3',periodo:60/128,inicio:.28},
];
const shAudio=new Audio();
let shFaixa=0,shFalhas=0,shBloqueada=false,shGradeAtiva=false;

function shTocaFaixa(){
 if(!shAudio.paused||shBloqueada||shFalhas>=shFaixas.length)return;
 const fonte=shAudio.src;
 shAudio.play().catch(erro=>{
  if(erro.name==='NotAllowedError'&&shAudio.src===fonte){shBloqueada=true;shGradeAtiva=false}
 });
}
function shCarregaFaixa(){
 shGradeAtiva=false;
 shAudio.src=shFaixas[shFaixa].src;
 if(G.e==='corre'&&shJoga()&&sv.som)shTocaFaixa();
}
function shNovaTrilha(){
 shAudio.pause();
 shFaixa=shFalhas=0;
 shBloqueada=shGradeAtiva=false;
 if(shJoga()&&sv.som)shCarregaFaixa();
 else if(shAudio.hasAttribute('src')){shAudio.removeAttribute('src');shAudio.load()}
}
function shProximaFaixa(){
 shFaixa=(shFaixa+1)%shFaixas.length;
 shCarregaFaixa();
}
shAudio.addEventListener('playing',()=>{shFalhas=0;shGradeAtiva=true});
shAudio.addEventListener('waiting',()=>{shGradeAtiva=false});
shAudio.addEventListener('ended',()=>{if(shAudio.ended&&shJoga())shProximaFaixa()});
shAudio.addEventListener('error',()=>{
 if(!shAudio.error||!shJoga())return;
 if(++shFalhas<shFaixas.length)shProximaFaixa();
 else{shAudio.pause();shGradeAtiva=false}
});

const shPeriodo=()=>shGradeAtiva?shFaixas[shFaixa].periodo:SHB;
const shBatidas=()=>shGradeAtiva?(shAudio.currentTime-shFaixas[shFaixa].inicio)/shPeriodo():G.shT/SHB;
const shPulso=()=>{const b=shBatidas();return b-Math.floor(b)};
const shRefrao=()=>{const c=(G.shT/(SHB*4)|0)%32;return c>=16&&c<28};
function shBatida(){if(!shJoga()||G.fev>0)return;const b=shBatidas(),n=Math.round(b);if(n===G.shN)return;G.shN=n;
 if(Math.abs(b-n)*shPeriodo()<.085){G.rit++;G.bar=Math.min(1,G.bar+.12);const pt=20*Math.min(G.rit,10)*sv.mult;G.pts+=pt;trk((G.rit>1?`No ritmo x${G.rit}!`:'No ritmo!')+' +'+fmt(pt));nota(1047,.12,'triangle',.12,1568);solta(G.x,G.y+.4,0,8,5);
  if(G.bar>=1){G.bar=0;G.fev=SHOW.fever;diz('FEVER! Atravesse tudo!',1800);nota(523,.5,'triangle',.2,2093);shHolo(true)}}
 else{G.rit=0;G.bar=Math.max(0,G.bar-.04)}}
let shH=false;function shHolo(v){if(shH===v)return;shH=v;mPele.transparent=mMetal.transparent=v;mPele.opacity=mMetal.opacity=v?.6:1;mPele.color.set(v?'#ffd9a0':'#ffffff');mPele.needsUpdate=mMetal.needsUpdate=true;if(zuri)for(const m of zuri.mats){m.transparent=v;m.opacity=v?.6:1;m.needsUpdate=true}if(zuri)for(const o of zuri.tracos)o.visible=!v;document.body.classList.toggle('fever',v)}
function shPega(q){sv.notas=(sv.notas|0)+q;const n=sv.notas;
 if(!sv.temZuri&&n>=SHOW.meta){ganhaZuri();diz('Zuri Volt liberada! Veja em Personagens.',2600);nota(660,.5,'triangle',.2,1320)}
 if(!sv.showBis&&n>=SHOW.meta2){sv.showBis=true;sv.moedas+=500;sv.pr+=5;diz('Bis! +500 moedas e 5 pranchas',2600);nota(660,.5,'triangle',.2,1320);salva()}}
const shMeta=()=>sv.temZuri?SHOW.meta2:SHOW.meta;
function shPasso(dt){if(!shJoga())return;G.shT+=dt;
 if(G.fev>0){G.fev-=dt;if((G.fb2=(G.fb2||0)+dt)>.04){G.fb2=0;solta(G.x+(R()-.5)*.7,G.y+R()*1.6,.3,1,1.5,2)}
  /* nunca acaba com o corredor dentro de um obstáculo */
  if(G.fev<=0){if(G.obs.some(o=>Math.abs(G.x-o.f*PX)<1.7&&G.d>o.s-(o.rl||0)-2&&G.d<o.s+o.l+1&&G.y<o.h-.3))G.fev=.05;else{G.inv=Math.max(G.inv,1.2);diz('Fim do fever!',900)}}}
 /* notas na pista: no refrão aparecem bem mais */
 if(!G.shB&&G.d+150>G.notP){const s=G.notP,ls=[-1,0,1].filter(f=>!G.obs.some(o=>o.f==f&&s>o.s-(o.rl||0)-3&&s<o.s+(o.l||2)+3)&&!G.moe.some(m=>Math.abs(m.x-f*PX)<1&&Math.abs(m.s-s)<3));
  if(ls.length&&G.nts.length<shNotaM.length)G.nts.push({s,x:pick(ls)*PX});G.notP+=shRefrao()?16+R()*12:36+R()*26}
 G.nts=G.nts.filter(c=>{if(c.s-G.d<-11)return false;if(Math.abs(c.s-G.d)<.9&&Math.abs(c.x-G.x)<1.05&&G.y<2.3){shPega(1);trk('Nota! '+Math.min(sv.notas,shMeta())+'/'+shMeta());nota(988,.14,'triangle',.12,1319);solta(c.x,1,0,8,5);return false}return true});
 /* chefão */
 if(!G.shB&&G.d>G.shBP){G.shB={t:0,at:2.6,a:[],fim:0};G.nts=[];diz('Chefão: DJ Desafinado! Aguente 30 s',2200);nota(196,.8,'sawtooth',.18,92)}
 const B=G.shB;if(!B)return;B.t+=dt;
 if(B.fim){B.fim+=dt;if(B.fim>2.5){G.shB=null;G.shBP=G.d+1500;G.notP=G.d+60}return}
 G.obs=G.obs.filter(o=>{if(o.s>G.d+25||(o.trem&&o.s>G.d+6)){larga(o.m);if(o.r)larga(o.r);return false}return true});G.moe=G.moe.filter(m=>m.s<G.d+25);G.itens=G.itens.filter(i=>{if(i.s>G.d+25){PW[i.k].m.visible=false;return false}return true});
 if(B.t>SHOW.bossDur){B.fim=.01;B.a=[];shPega(15);salva();diz('O DJ afinou! +15 notas',2600);[523,659,784,1047].forEach((f,i)=>ac&&nota(f,.35,'triangle',.18,f,ac.currentTime+i*.13));return}
 /* os ataques chegam em cima da batida: T é quanto falta até a batida escolhida */
 B.at-=dt;if(B.at<=0&&B.t<SHOW.bossDur-2){const periodo=shPeriodo();let T1=(1-shPulso())*periodo;while(T1<1.35)T1+=periodo;const r=R(),pf=cl(Math.round(G.x/PX),-1,1);
  if(r<.42){const fs=R()<.5?[pf]:[-1,0,1].filter(f=>f!=pick([-1,0,1]));for(const f of fs)B.a.push({k:'bola',f,T:T1,t:0});diz('Notas erradas! Troque de trilho ou pule',900)}
  else if(r<.72){B.a.push({k:'baixo',T:T1,t:0});diz('Grave! Pule',900)}
  else{B.a.push({k:'alto',T:T1,t:0});diz('Agudo! Role por baixo',900)}
  nota(r<.72?98:880,.3,'sawtooth',.1,r<.72?62:1244);B.at=Math.max(1.5,2.5-B.t*.035)}
 B.a=B.a.filter(a=>{a.t+=dt;const z=(a.T-a.t)*(G.v*.35+20);a.z=z;if(Math.abs(z)<.75&&!a.ok&&G.e=='corre'&&!(G.fev>0)&&!voando()){const alt=G.des>0?.7:1.45;
   if(a.k=='bola'?naFaixa(a.f)&&G.y<1.05:a.k=='baixo'?G.y<.75:G.y+alt>1.2&&G.y<2.35){a.ok=1;evBate()}}return z>-6})}
const shBar=$('shr');
function shDesenha(dt){const t=G.t,vivo=G.e=='corre'||G.e=='pausa'||G.e=='conta'||G.e=='cai',v=vivo&&shVale();
 for(const l of[shNotaM,shBolaM,shAvM])for(const m of l)m.visible=false;shBaixoM.visible=shAltoM.visible=false;
 const ras=sv.sk===idZuri&&G.e=='corre'&&G.ch&&!voando();shRastro.forEach((m,i)=>{m.visible=ras;if(!ras)return;const f=(t*2+i/6)%1;m.position.set(G.x+(i%2?1:-1)*(.25+.3*f),G.y+.2+.7*f,.3+f*1.6);m.rotation.set(0,PI,Math.sin(t*4+i)*.4);m.scale.setScalar(.42*Math.sin(PI*f))});
 if(J.rabo){const c=G.e=='corre'||G.e=='menu',v2=G.e=='corre'?Math.min(1,G.v/34):0,a=G.fase||0;J.rabo.rotation.set((c?.12+.42*v2:0)-(G.ch?0:cl(G.vy*.035,-.5,.4))+Math.sin(a*2)*.09,cl((G.vx||0)*.02,-.4,.4),Math.sin(a)*.16-cl((G.vx||0)*.03,-.5,.5))}
 if(!(G.fev>0&&v))shHolo(false);
 /* luzes do mapa no compasso */
 if(SHOWM){const p=calm?.5:v?shPulso():(t*1.2)%1,k=calm?.85:.72+.28*Math.pow(1-p,2);matPulsa.color.setRGB(k,k,k);for(const o of decS)if(o.gira&&!calm)o.gira.rotation.z=Math.sin(t*.8+o.s)*.45}
 $('evh').classList.toggle('sh',v);shBar.hidden=!v;if(!v){dj.visible=false;return}
 const B=G.shB,h=$('evh');h.hidden=false;h.textContent=B?(B.fim?'O DJ está afinado!':'🔊 DJ Desafinado · aguente '+Math.max(0,Math.ceil(SHOW.bossDur-B.t))+' s'):'🎵 '+Math.min(sv.notas|0,shMeta())+'/'+shMeta()+(shRefrao()?' · bônus de notas!':'');
 const batidas=shBatidas(),bt=1-(batidas-Math.floor(batidas));shBar.firstChild.style.transform=`scale(${.75+.45*bt*bt})`;shBar.lastChild.firstChild.style.transform=`scaleX(${G.fev>0?G.fev/SHOW.fever:G.bar})`;
 G.nts.forEach((c,i)=>{const m=shNotaM[i];if(!m)return;m.visible=true;m.position.set(c.x,1.05+Math.sin(t*4+i)*.15,-(c.s-G.d));m.rotation.set(0,Math.sin(t*2.4+i)*.8,0);m.scale.setScalar(Math.max(.001,(1.15+.15*bt)*surge(c.s-G.d)))});
 if(!B){dj.visible=false;return}
 dj.visible=true;const u=dj.userData,ent=Math.min(1,B.t/1.6),sai=B.fim?Math.min(1,B.fim/2.4):0,bravo=B.a.length?1:0;
 dj.position.set(Math.sin(t*.8)*1.8,6.2+Math.sin(t*2)*.3-(1-ent)*10+sai*sai*16,-30);dj.rotation.set(0,B.fim?sai*PI*4:Math.sin(t*.7)*.25,B.fim?0:Math.sin(t*3)*.05*(1+bravo));
 u.cab.rotation.z=Math.sin(batidas*PI)*.12;u.cx.forEach(c=>{c.scale.setScalar(1+.12*bt*bt);c.userData.cone.position.z=.62+.16*bt*bt});u.mao.forEach((m,i)=>{m.rotation.x=-.3+Math.sin(batidas*PI+i*PI)*.35-bravo*.4});
 let ib=0;for(const a of B.a){const z=-(a.z??40);if(a.k=='bola'&&ib<3){const m=shBolaM[ib],w=shAvM[ib++];m.visible=true;m.position.set(a.f*PX,Math.abs(Math.sin(a.t*PI/shPeriodo()))*.35,z);m.rotation.y=t*5;w.visible=z<-2;w.position.set(a.f*PX,.32,2);w.material.opacity=.22+.2*bt}
  else if(a.k=='baixo'){shBaixoM.visible=true;shBaixoM.position.z=z;shBaixoM.scale.y=1+Math.sin(t*22)*.12}else if(a.k=='alto'){shAltoM.visible=true;shAltoM.position.z=z}}}
const somb=malha(new T.CircleGeometry(.48,20),sombra);somb.rotation.x=-PI/2;sc.add(somb);
const siri=new T.Group(),sp=[],sg=[];siri.add(malha(junta([es(.8,'#2f6fb3',0,.75,0,1.15,.6,.85),es(.7,'#f7d9b0',0,.6,.05,1.05,.5,.85),ci(.05,.05,.4,'#2f6fb3',-.28,1.3,-.35),ci(.05,.05,.4,'#2f6fb3',.28,1.3,-.35),es(.16,'#fff',-.28,1.55,-.37),es(.16,'#fff',.28,1.55,-.37),es(.08,'#1d1a22',-.28,1.57,-.5),es(.08,'#1d1a22',.28,1.57,-.5),es(.1,'#5b9bd8',-.4,1.12,.2,1,.4,1),es(.1,'#5b9bd8',.35,1.14,.1,1,.4,1),es(.08,'#5b9bd8',0,1.18,.35,1,.4,1)])));
for(const x of[-1,1]){for(let i=0;i<3;i++){const m=malha(junta([ci(.07,.06,.6,'#255a94',x*.25,.12,0,0,0,x*-1.1),ci(.06,.02,.65,'#f2543d',x*.58,-.1,0,0,0,x*.35)]));m.position.set(x*.75,.6,-.35+i*.38);siri.add(m);sp.push(m)}
 const g=malha(junta([ci(.1,.09,.7,'#255a94',0,.3,-.1,-.3),es(.33,'#f2543d',0,.85,-.25,.8,1.1,.6),tr(new T.ConeGeometry(.14,.5,8),'#f2543d',-.14,1.3,-.25,0,0,.2),tr(new T.ConeGeometry(.12,.45,8),'#ffb199',.14,1.28,-.25,0,0,-.25)]));g.position.set(x*.95,.8,-.2);siri.add(g);sg.push(g)}
siri.position.z=12;siri.scale.setScalar(.66);sc.add(siri);
const zonzo=new T.Group();for(let i=0;i<3;i++){const m=malha(estG);m.scale.setScalar(.22);m.position.set(Math.cos(i*2.09)*.42,0,Math.sin(i*2.09)*.42);zonzo.add(m)}sc.add(zonzo);
const bolha=malha(new T.TorusGeometry(.85,.18,10,24),new T.MeshLambertMaterial({map:tela(128,8,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f2543d':'#fffaf0';x.fillRect(i*16,0,16,8)}})}));bolha.rotation.x=PI/2;sc.add(bolha);
const NP=60,poG=new T.InstancedMesh(new T.SphereGeometry(.12,6,5),new T.MeshBasicMaterial({color:'#ffffff'}),NP);poG.frustumCulled=false;sc.add(poG);const po=Array.from({length:NP},()=>({v:0}));let pi=0;
const CP=[new T.Color('#fff3c8'),new T.Color('#ff7a2a'),new T.Color('#ffd04a')];for(let i=0;i<NP;i++)poG.setColorAt(i,CP[0]);
const solta=(x,y,z,n,f=3,fogo=0)=>{for(let i=0;i<n;i++)Object.assign(po[pi=(pi+1)%NP],{x,y,z,h:fogo?1+(R()*2|0):0,a:(R()-.5)*f,b:R()*f,c:(R()-.3)*f,v:.5})};
/* ---------- som ---------- */
let ac,mast,ganhoTrilha,pas=0,prox=0;
function aplicaVolume(){
 const nivel=sv.som?volume/100:0;
 if(mast)mast.gain.value=.5*nivel;
 if(ganhoTrilha)ganhoTrilha.gain.value=.55*nivel;
 else shAudio.volume=.55*nivel;
 shAudio.muted=nivel===0;
 if(!nivel)shGradeAtiva=false;
}
function liga(){
 if(!ac){
  try{ac=new(window.AudioContext||webkitAudioContext)();mast=ac.createGain();mast.connect(ac.destination);prox=ac.currentTime+.1}catch(e){return}
  try{
   const ganho=ac.createGain();
   ac.createMediaElementSource(shAudio).connect(ganho);
   ganho.connect(ac.destination);
   ganhoTrilha=ganho;
   shAudio.volume=1;
  }catch(e){}
 }
 aplicaVolume();
 if(ac.state!='running')ac.resume().catch(()=>{});
}
function nota(f,d,tp='triangle',v=.2,f2=f,t=ac&&ac.currentTime){if(!ac||!sv.som)return;const o=ac.createOscillator(),g=ac.createGain();o.type=tp;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(mast);o.start(t);o.stop(t+d)}
const BAIXO=[[131,196],[110,165],[147,220],[98,196]],MEL=[523,0,659,784,0,659,0,587,523,0,440,0,523,0,0,0,587,0,698,880,0,698,0,659,587,0,494,0,587,0,0,0];
/* jazz antigo do evento (composição original, feita na hora pelo navegador): baixo andando, piano nos tempos 2 e 4,
   prato com swing e uma melodia de clarineta. Progressão em dó: C6 | A7 | D7 | G7, 16 compassos com uma "parada" no fim. */
const hz=m=>440*Math.pow(2,(m-69)/12),JB=60/160,
 JC=[{r:48,b:[48,52,55,46],c:[64,67,69]},{r:45,b:[45,49,52,51],c:[61,64,67]},{r:50,b:[50,54,57,44],c:[60,62,66]},{r:43,b:[43,47,50,47],c:[59,62,65]}],
 JA=[[[0,67,1],[1,69,1],[2,72,2],[4,69,1],[5,67,1],[6,63,1],[7,64,1]],[[0,73,2],[2,76,1],[3,74,1],[4,73,2],[6,69,2]],[[0,66,1],[1,69,1],[2,72,1],[3,74,3],[6,72,1],[7,69,1]],[[0,71,2],[2,67,2],[4,65,1],[5,62,1]]],
 JBm=[[[0,76,3],[3,75,1],[4,76,1],[5,79,3]],[[0,79,1],[1,76,1],[2,73,2],[4,69,4]],[[0,69,1],[1,71,1],[2,72,1],[3,74,1],[4,78,2],[6,76,1],[7,74,1]],[[0,77,2],[2,74,1],[3,71,1],[4,67,2],[6,72,2]]];
let jz={c:0,t:0};
const jt=(t0,e)=>t0+(e>>1)*JB+(e&1?JB*2/3:0);
function jazz(){if(jz.t<ac.currentTime)jz.t=ac.currentTime+.08;
 while(jz.t<ac.currentTime+.35){const c=jz.c%16,H=JC[c%4],nx=JC[(c+1)%4],t0=jz.t,para=c>=12;
  /* baixo andando (na parada só marca o 1 e o 3) */
  for(let b=0;b<4;b++){if(para&&b%2)continue;const m=b==3?nx.r+(H.b[3]<nx.r?-1:1):H.b[b];nota(hz(m),JB*.85,'triangle',.3,hz(m)*.995,t0+b*JB)}
  /* piano: acorde curto nos tempos 2 e 4; na parada, um arpejo subindo */
  if(!para)for(const b of[1,3])for(const m of H.c){nota(hz(m),.16,'square',.018,hz(m),t0+b*JB);nota(hz(m),.22,'triangle',.05,hz(m),t0+b*JB)}
  else H.c.concat(H.c.map(m=>m+12)).forEach((m,i)=>nota(hz(m),.2,'triangle',.06,hz(m),jt(t0,i+1)));
  /* bateria com escovinha: prato "tchi tchi-ka tchi" e caixa no 2 e no 4 */
  for(let b=0;b<4;b++){nota(5200,.05,'square',.010,3800,t0+b*JB);if(b%2){nota(5200,.04,'square',.006,3800,jt(t0,b*2-1));nota(180,.09,'sawtooth',.03,70,t0+b*JB)}}
  /* clarineta: frase A, frase B, A de novo, depois a parada */
  if(!para){const fr=c<4||(c>=8&&c<12)?JA:JBm;for(const[e,m,l]of fr[c%4]){const d=l*JB/2*.95,f=hz(m);nota(f*.985,d,'triangle',.085,f,jt(t0,e));nota(f,d,'square',.012,f,jt(t0,e))}}
  jz.t+=4*JB;jz.c++}}
/* música do Show Virtual (composição original, feita na hora pelo navegador): pop eletrônico a 128 bpm.
   A "voz" é uma onda passada por dois filtros que imitam vogais; ela canta só "a, ê, ô", sem letra. */
const SHA=[45,41,48,43],SHR=[41,43,45,48],
 SHV=[[69,0,72,0,71,69,0,64],[65,0,69,0,72,0,71,0],[67,0,64,67,0,72,0,0],[71,0,74,0,71,67,0,0]],
 SHV2=[[76,0,72,0,74,72,0,69],[69,72,0,77,0,76,0,0],[79,0,76,0,72,0,74,76],[74,0,0,71,0,67,0,0]],
 SHC=[[77,0,76,77,0,81,0,79],[74,0,79,0,83,0,79,0],[84,0,83,81,0,76,0,0],[79,0,76,0,74,0,72,0]],
 VOG=[[800,1200],[450,2100],[480,900]];
function voz(m,d,t,v){const f=hz(m),o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),V=VOG[m%3];o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.045);
 l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+d);l.connect(lg);lg.connect(o.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.001,t+d);
 for(const F of V){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=F;b.Q.value=5;o.connect(b);b.connect(g)}g.connect(mast);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02)}
function shMusica(){const S=SHB/2;if(G.shP==null||G.shP*S<G.shT-.05)G.shP=Math.ceil(G.shT/S);
 while(G.shP*S<G.shT+.2){const p=G.shP++,t=ac.currentTime+Math.max(0,p*S-G.shT),s=p%8,c=(p/8|0)%32,rf=c>=16&&c<28,par=c>=28,r=(rf?SHR:SHA)[c%4],menor=r==45,ac3=[r+12,r+(menor?15:16),r+19];
  if(!par||c==31){if(s%2==0)nota(150,.16,'sine',.42,42,t);if(s==2||s==6)nota(1900,.09,'square',.03,500,t)}
  if(s%2)nota(7000,.035,'square',.012,5200,t);
  nota(hz(r-(s%2?0:12)),S*.85,'sawtooth',.075,hz(r-(s%2?0:12)),t);
  if(rf?s%2:s==0||s==3||s==6)for(const m of ac3)nota(hz(m+12),S*.9,'square',.016,hz(m+12),t);
  if(rf||par)nota(hz(ac3[p%3]+24),.1,'triangle',.035,hz(ac3[p%3]+24),t);
  const M=par?null:rf?SHC[c%4]:(c<8?SHV:SHV2)[c%4];if(M&&M[s]){let q=1;while(s+q<8&&!M[s+q]&&q<3)q++;voz(M[s],q*S*.95,t,rf?.2:.16)}}}
function musica(){
 const show=G.e==='corre'&&sv.som&&shJoga();
 if(!show&&!shAudio.paused)shAudio.pause();
 if(!sv.som||G.e!='corre')return;
 if(show){
  if(!shBloqueada&&shFalhas<shFaixas.length){
   if(shAudio.hasAttribute('src'))shTocaFaixa();
   else shCarregaFaixa();
  }
  else if(ac)shMusica();
  return;
 }
 if(!ac)return;
 if(evVale()){jazz();return}if(prox<ac.currentTime)prox=ac.currentTime+.05;while(prox<ac.currentTime+.15){const s=pas%16,b=BAIXO[(pas/16|0)%4];if(s%4==0)nota(b[s%8?1:0],.2,'sine',.34,b[s%8?1:0],prox);if([2,5,8,11,14].includes(s))nota(2400,.03,'square',.025,1800,prox);const m=MEL[pas%32];if(m&&(pas/64|0)%2==0)nota(m,.16,'triangle',.075,m,prox);prox+=.125;pas++}}
/* ---------- painel ADM: vale só enquanto a página está aberta ---------- */
const admPadrao={inv:false,ima:false,dobro:false,prancha:false,siri:true,vel:1,ini:0};
const ADM={...admPadrao},truca=()=>ADM.inv||ADM.ima||ADM.dobro||ADM.prancha||ADM.vel!=1||ADM.ini>0||!ADM.siri;/* qualquer poder de ADM ligado: a corrida não vale ranking */
/* ---------- jogo ---------- */
const G={e:'menu',d:0,v:0,pts:0,m:0,x:0,f:0,de:0,y:0,vy:0,ch:true,des:0,trop:0,inv:0,pw:{},obs:[],moe:[],itens:[],ger:0,livre:0,prxP:150,reviveu:false,t:0,tf:0,combo:0,buf:0};
let msgT;const diz=(t,ms=1300)=>{const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>m.style.opacity=0,ms)};
const fila=[];let filaT=0;const avisa=t=>fila.push(t);
/* ---------- missões: completar as 3 sobe o multiplicador de pontos ----------
   "run" = vale o melhor de uma corrida só; as outras vão somando entre corridas */
const MIS={moe:{t:n=>`Pegue ${n} moedas numa corrida`,b:[50,100,180,280,400],run:1},
 pulo:{t:n=>`Pule ${n} vezes`,b:[15,30,60,100,150]},
 rola:{t:n=>`Deslize ${n} vezes`,b:[10,20,35,60,90]},
 dist:{t:n=>`Corra ${fmt(n)} m numa corrida`,b:[400,800,1400,2200,3200],run:1},
 pts:{t:n=>`Faça ${fmt(n)} pontos numa corrida`,b:[1500,4000,9000,18000,35000],run:1},
 pod:{t:n=>`Pegue ${n} poderes`,b:[3,6,10,15,22]},
 teto:{t:n=>`Aterrisse ${n} vezes no teto de um bonde`,b:[5,12,25,40,60]},
 prancha:{t:n=>n>1?`Use ${n} pranchas`:'Use uma prancha',b:[1,2,3,4,6]},
 asa:{t:n=>n>1?`Voe de asa-delta ${n} vezes`:'Voe de asa-delta',b:[1,2,3,5,7]},
 bau:{t:n=>n>1?`Abra ${n} baús surpresa`:'Abra um baú surpresa',b:[1,2,4,6,9]}};
function novaMis(){const nv=Math.min(4,(sv.mult-1)/2|0),ks=Object.keys(MIS).sort(()=>R()-.5).slice(0,3);sv.mis=ks.map(k=>({k,n:MIS[k].b[nv],p:0,c:0}))}
if(!Array.isArray(sv.mis)||sv.mis.length!=3||sv.mis.some(m=>!MIS[m.k]))novaMis();
/* ---------- desafio do dia: sorteado pela data, então é igual para todo mundo ---------- */
const DIA=[['moe',n=>`Pegue ${n} moedas numa corrida`,[120,160,220],1],['dist',n=>`Corra ${fmt(n)} m numa corrida`,[1200,1700,2300],1],['pts',n=>`Faça ${fmt(n)} pontos numa corrida`,[8000,14000,22000],1],
 ['pulo',n=>`Pule ${n} vezes hoje`,[40,60,90]],['rola',n=>`Deslize ${n} vezes hoje`,[30,45,65]],['teto',n=>`Aterrisse ${n} vezes no teto de um bonde hoje`,[12,20,30]],['asa',n=>`Voe de asa-delta ${n} vezes hoje`,[2,3,4]],
 ['bau',n=>`Abra ${n} baús surpresa hoje`,[2,3,4]],['pod',n=>`Pegue ${n} poderes hoje`,[6,9,12]],['semm',n=>`Fique ${n} s sem pegar moeda numa corrida`,[12,18,25],1],['tun',n=>`Atravesse ${n} túneis hoje`,[2,3,5]]];
const PREM=[100,150,200,250,300,400,600];
const hoje=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let DC=null;function dia(){const k=hoje();if(!DC||DC.k!=k){let h=2166136261;for(const c of k)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const D=DIA[h%DIA.length],n=D[2][(h>>>8)%3];DC={k,id:D[0],t:D[1](n),n,run:!!D[3]}}
 if(!sv.dia||sv.dia.k!=k)sv.dia={k,p:0,ok:0,seq:sv.dia?sv.dia.seq:0,ult:sv.dia?sv.dia.ult:''};return DC}
const seqAgora=()=>{dia();const d=sv.dia;return d.ok?d.seq:d.ult==hoje(-1)?d.seq:0};
function diaP(k,v){const d=dia(),s=sv.dia;if(s.ok||d.id!=k)return;const a=s.p;s.p=d.run?Math.max(a,v):a+v;if(s.p<d.n)return;
 s.p=d.n;s.ok=1;s.seq=s.ult==hoje(-1)?s.seq+1:1;s.ult=d.k;const i=(s.seq-1)%7,q=PREM[i];sv.moedas+=q;if(i==6)sv.pr+=2;avisa('Desafio do dia feito!');avisa('+'+q+' moedas'+(i==6?' e 2 pranchas':''));nota(523,.2,'triangle',.2,1046);salva()}
const diaHTML=()=>{const d=dia(),s=sv.dia;return`<div class="${s.ok?'ok':''}">${s.ok?'✓ ':''}Hoje: ${d.t}<i><b style="width:${Math.min(100,s.p/d.n*100)}%"></b></i></div>`};
function desafioTela(){const s=sv.dia;$('dl').innerHTML=diaHTML();const sq=seqAgora(),prox=s.ok?sq:sq+1,i=(prox-1)%7;
 $('dp').textContent=s.ok?`Feito! Você ganhou ${PREM[i]} moedas${i==6?' e 2 pranchas':''}. Volte amanhã.`:`Prêmio de hoje: ${PREM[i]} moedas${i==6?' e 2 pranchas':''}.`+(sq?` Sequência: ${sq} dia${sq>1?'s':''}.`:'');
 const b=Math.floor((prox-1)/7)*7;$('dsq').innerHTML=PREM.map((q,j)=>`<span class="${b+j+1<=sq?'on':''} ${b+j+1==prox?'hj':''}"><b>${j+1}</b>${q}${j==6?'<br>+2 pr.':''}</span>`).join('');tela2('dd')}
function mis(k,v=1){if(G.adm||G.treino||G.e!='corre')return;diaP(k,v);let mud=0;for(const m of sv.mis)if(m.k==k&&!m.c){const a=m.p;m.p=MIS[k].run?Math.max(m.p,v):m.p+v;if(MIS[k].run&&m.p==a)continue;if(m.p>=m.n){m.p=m.n;m.c=1;mud=1;avisa('Missão feita!');nota(660,.18,'triangle',.2,990);nota(990,.3,'triangle',.16,1320,ac&&ac.currentTime+.15)}}
 if(mud){if(sv.mis.every(m=>m.c)){sv.mult++;sv.pr++;avisa('Multiplicador x'+sv.mult+'!');avisa('+1 prancha');novaMis()}salva()}}
const misHTML=()=>diaHTML()+sv.mis.map(m=>`<div class="${m.c?'ok':''}">${m.c?'✓ ':''}${MIS[m.k].t(m.n)}<i><b style="width:${Math.min(100,m.p/m.n*100)}%"></b></i></div>`).join('');
function limpa(){G.obs.forEach(o=>{larga(o.m);if(o.r)larga(o.r)});G.itens.forEach(i=>{PW[i.k].m.visible=false});G.obs=[];G.moe=[];G.itens=[]}
function comeca(){G.rank=null;limpa();RG=Math.random;fila.length=0;Object.assign(G,{e:'corre',tf:0,d:0,v:17,pts:0,m:0,x:0,f:0,de:0,y:0,vy:0,ch:true,des:0,trop:0,inv:0,pw:{},ger:18,livre:pick([-1,1]),ult:-1,gf:[0,1,2],gh:[],gn:0,dicas:[],ncd:null,enc:0,encx:0,quer:0,qt:0,sem:0,vx:0,sq:0,tonto:0,em:-1,emd:0,cac:3,rol:0,coy:0,gi:0,fase:0,prxP:150,reviveu:false,t:0,combo:0,buf:0,n:0,pwM:{},tt:-99,voa:false,pego:false,zc:null,nrev:0,tw:null,x1:false,x1nc:false,x1ev:false,brng:null,tr:0,boss:null,fic:[],ficP:60,bossP:700,tk:null,pi:0,cb:0,cbT:0,lb:0,prV:false,prQ:0,arA:false,shT:0,shP:null,shN:-1,rit:0,bar:0,fev:0,nts:[],notP:60,shB:null,shBP:700,fog:0,fogD:0,fogU:0});capi.rotation.set(0,0,0);tela2('corre');diz('Desvie para os lados!',2000);filaT=performance.now()+2300;if(sv.pr>0&&(sv.dpr|0)<4&&!G.treino){sv.dpr=(sv.dpr|0)+1;avisa('Toque 2 vezes: prancha!')}}
const obst=(k,f,s,ramp)=>{const m=pega(k),D=DEF[k],o={k:D.l==CL?'tru':k,f,s,l:D.l,h:D.h,y:D.y,m};m.position.x=f*PX;if(ramp){o.r=pega('ramp');o.r.position.x=f*PX;o.rl=RL}G.obs.push(o);return o};
/* n: hora em que a moeda começa a surgir */
const moeda=(x,s,y=.65,n=0)=>{if(G.moe.length<NM)G.moe.push({x,s,y,n,r:y==.65||y==CH+.65})};
/* ---------- geração ----------
   Cada trecho é um desenho das 3 pistas, em casas de 16 m (um vagão). As moedas ficam onde a corrida pede, sem pista reservada para fugir delas.
   . vazio   t bonde parado   k bonde com moedas no teto   r rampa para o bonde seguinte
   c fila longa de moedas  d fila curta  / moedas indo para a pista da direita   x barreira sorteada   s semáforo   O barreira baixa com arco de moedas   U barreira alta com moedas embaixo   A arco de moedas no vão entre dois tetos
   < bonde vindo de frente   ! trilho por onde ele vem   $ idem, com moedas
   w fileira baixa de moedas (pule por cima)   v fileira alta de moedas (role por baixo)
   Regra das moedas: dá para pegar jogando normal, mas sempre tem uma burla para não pegar nenhuma:
   filas de até 3 moedas no chão ou no teto cabem num pulo; antes da barreira baixa, pule cedo;
   antes do varal as moedas ficam no alto e dá para rolar cedo por baixo delas. */
const TR=[
 [0,'.ttt...','.ccc...','....x..'],[0,'.ttt....','.cc/....','....cc..'],[0,'.cc..x.','...tt..','.tt.cc.'],[0,'.rkkk..','.ttt...','.c...cc'],[0,'.......','.cc.x..','.tt.tt.'],[0,'...cc..','.c/....','.tt.tt.'],
 [0,'.x..cc.','.ccc...','.x..tt.'],[80,'.ttttt.','.d.d.x.','.ttttt.'],[80,'.rkktt..','.tttt...','.ccc.s..'],[80,'.tttt...','.dd/....','.t..cc..'],
 [110,'.!!!<<<.','.ddd....','.tt..tt.'],[110,'.tt...cc','.!$$<<<.','...x....'],[140,'.!!!<<..','.c..cc..','.!!!<<<.'],[140,'.rkktt..','.ttttt..','.x..!!!<'],[140,'.ttt.tt.','.ddd.d..','.ttt.tt.'],
 [180,'.rkkkkk.','.ttt.tt.','.cc.s.c.'],[180,'.rkkttt.','.tttkkk.','.ttttt..'],[180,'.tttttt.','.tttttt.','.dd..x..'],[210,'.!!!<<<<','.tttt...','.dd.d...'],[210,'.ttttt..','.d......','.tt..ccc'],
 [240,'.rkAkk..','.tt.tt..','.ccc.x..'],[140,'.rkk.s...','.tttt..tt','.cc..x...'],[200,'.s.c..s.','.cc.s.x.','.tt...tt'],[240,'.x......','.tttkkk.','.rkkttt.'],[320,'.ttttttt.','.cc.x.cc.','.rkkkkkk.'],[320,'.!!!<<<..','.d.d.x.c.','.$$$<<<..'],[350,'.rkAkAk.','.ttttt..','.cc.s.c.'],
 [380,'.rtttttt.','.!!!<<<<.','.cc.x.c..'],
 [40,'.x.w.tt.','.t.w.x..','.x.w.tt.'],[60,'.c.xv.tt','.tt.v.x.','.x..v.tt'],[100,'.tt.w.tt.','.x.xw.x..','.tt.w.tt.'],[100,'.tt..x.tt.','.x..tt..x.','.tt..x.tt.'],
 [130,'.rkk.v.x.','.ttt.v.tt','.x.x.v.x.'],[150,'.x.w.x.v.','.s.w.x.v.','.x.w.s.v.'],[160,'.!!!<<<..','.x.x.x.x.','.ttt.ttt.'],[180,'.tt.c.tt.','.O..t..U.','.tt.c.tt.'],
 [210,'.!!!<<.w.','.x.x..w.x','.tt.tt.wx'],[240,'.ttw.ttt.','.x.w.x.x.','.ttw.ttt.'],[240,'.s.x.s.x.','.x.s.x.s.','.s.x.s.x.'],[280,'.tttt.x.x.','.x..ttttt.','.rkkkkk.x.'],
 [280,'.rkkkA.kk.','.tttt.x.t.','.x.v.s.c..'],[320,'.x.w.x.v.','.s.w.c.v.','.x.w.x.v.'],[350,'.x..tt.x..tt.','.tt..x.tt..x.','.x..tt.x..tt.'],[360,'.!!!<<<.','.U..w...','.tt.w.tt.'],[380,'.tttt....','.dd.d.ttt','.tt...cc.'],[420,'.ttttttt.','.ttttkkk.','.rkkkttt.'],[420,'.!!!<<<.','.c.x.cc.','.ttttt..']];
const PASSO=16;
function trecho(L){const s0=G.ger,n=L[0].length,tem=(c,i)=>'tkr<'.includes(c[i]||'.')&&c[i]!='r',livres=[];
 L.forEach((c,j)=>{const f=j-1;let cor=RG()*gBon.length|0,trem=null;
  for(let i=0;i<n;i++){const k=c[i],s=s0+i*PASSO,m=s+PASSO/2;
   if('tk<'.includes(k)){const ini=!tem(c,i-1);if(ini){cor=RG()*gBon.length|0;trem=k=='<'?{o:null,vai:false}:null}
    const o=obst((ini?'f':'n')+cor,f,s,c[i-1]=='r');o.cont=!ini;if(trem){o.trem=trem;if(ini)trem.o=o}
    if(k=='k')for(let q=0;q<3;q++)moeda(f*PX,s+4.6+q*EM,CH+.65)}
   else if(k=='c'||k=='$')for(let q=0;q<3;q++)moeda(f*PX,s+4.6+q*EM);
   else if(k=='d')for(let q=0;q<2;q++)moeda(f*PX,s+6.3+q*EM);
   else if(k=='w'||k=='v'){for(let q=0;q<2;q++)moeda(f*PX,s+6.3+q*EM,k=='w'?.65:1.9);if(!G['d'+k]&&f==0){G['d'+k]=1;G.dicas.push([s+6,k=='w'?'Burla: pule por cima das moedas!':'Burla: role por baixo das moedas!'])}}
   else if(k=='A')for(let q=0;q<3;q++)moeda(f*PX,s+4.6+q*EM,CH+.65+Math.sin((q+.5)/3*PI)*2.9);
   else if(k=='/'||k=='\\')for(let q=1;q<4;q++){const t=q/4;moeda((f+(k=='/'?1:-1)*(t*t*(3-2*t)))*PX,s+1.4+q*EM)}
   else if(k=='L'||k=='H')obst(k=='L'?'baixo':'varal',f,m);
   else if(k=='s')obst('sem',f,m);
   else if(k=='x')obst(pickG(['baixo','varal','meio']),f,m);
   else if(k=='O'){obst('baixo',f,m);for(let q=0;q<2;q++)moeda(f*PX,m-6+q*EM,.65)}
   else if(k=='U'){obst('varal',f,m);for(let q=0;q<2;q++)moeda(f*PX,m-6+q*EM,1.9)}
   else if(k=='.'&&i)livres.push([f,m])}});
 /* sempre gasta os mesmos sorteios: assim a pista é igual para todos no x1, peguem ou não os itens */
 if(s0>G.prxP&&livres.length){const[f,m]=pickG(livres),k=pickG(ITEM),r=RG();if(!G.x1nc&&!G.itens.some(i=>i.k==k)&&!(k=='asa'&&G.pw.asa>0))G.itens.push({k,x:f*PX,s:m,y:1.1});G.prxP=s0+200+r*140}
 G.ger+=n*PASSO}

/* ---------- gerador procedural de pista ----------
   Monta um trecho de 9 a 12 casas de 16 m:
   1) sorteia um CAMINHO SEGURO que troca de trilho de vez em quando (a casa da troca fica livre nos dois trilhos);
   2) enche os outros trilhos com trens compridos (às vezes com rampa e moedas no teto), barreiras, semáforos e bondes vindo de frente;
   3) as moedas desenham o caminho: grupos de até 3 no chão (cabem num pulo), diagonais na troca de trilho,
      barreiras com moedas de burla e, às vezes, uma fileira nos 3 trilhos (pular ou rolar).
   Usa só RG(), então no x1 todo mundo recebe a mesma pista. */
function proc(dif=Math.min(1,G.ger/2500),ini=null,resp=false){const N=9+(RG()*4|0),L=[0,1,2].map(()=>Array(N).fill('.')),use=[0,1,2].map(()=>Array(N).fill(false)),path=[],sw=[];
 let a=ini??(RG()*3|0);
 for(let i=0;i<N;i++){path[i]=a;use[a][i]=true;if(i>1&&i<N-2&&RG()<.26+.16*dif){const b=a==1?(RG()<.5?0:2):1;sw[i]=b;use[b][i]=true;a=b}}
 let wc=-1;if(N>6&&RG()<.3+.1*dif){wc=3+(RG()*(N-5)|0);if(sw[wc]!==undefined||sw[wc-1]!==undefined)wc=-1}
 if(wc>=0)for(let f=0;f<3;f++)use[f][wc]=true;
 for(let f=0;f<3;f++){let i=1;while(i<N){if(use[f][i]){i++;continue}let j=i;while(j<N&&!use[f][j])j++;const run=j-i,r=RG();
   if(!resp&&run>=5&&G.ger>150&&r<.08+.2*dif){const k=Math.min(run-3,2+(RG()*2|0));for(let q=0;q<3;q++)L[f][i+q]='!';for(let q=0;q<k;q++)L[f][i+3+q]='<';i+=4+k;continue}
   if(run>=2&&r<(resp?.25:.5+.3*dif)){const ramp=run>=3&&RG()<.45;let st=i;if(ramp){L[f][i]='r';st++}const len=Math.min(j-st,2+(RG()*3|0)),moe=ramp&&RG()<.65;for(let q=0;q<len;q++)L[f][st+q]=moe?'k':'t';i=st+len+1;continue}
   if(r<(resp?.35:.7+.15*dif)){L[f][i]=RG()<.75?'x':'s';i+=2;continue}
   i++}}
 for(let i=1;i<N;i++){const f=path[i];if(i==wc)continue;const r=RG();
  if(sw[i]!==undefined){if(r<.65)L[f][i]=sw[i]>f?'/':'\\';continue}
  if(sw[i-1]!==undefined||sw[i+1]!==undefined){if(r<.5)L[f][i]='d';continue}
  if(resp){if(r<.8)L[f][i]=r<.6?'c':'d';continue}
  if(r<.05+.15*dif)L[f][i]=RG()<.4?'x':RG()<.5?'O':'U';else if(r<.55)L[f][i]='c';else if(r<.7)L[f][i]='d'}
 if(wc>=0){const k=RG()<.5?'w':'v';for(let f=0;f<3;f++)L[f][wc]=k}
 return L.map(c=>c.join(''))}
/* ---------- gerador justo ----------
   Para VOLTAR AO MAPA ANTIGO, troque o 2 por 1 na linha abaixo. */
const GERADOR=2;
/* saidas(L,f): em quais trilhos dá para terminar o trecho entrando pelo trilho f, com no máximo uma troca de trilho por casa.
   É pessimista: bonde, semáforo e trilho de bonde vindo de frente contam como parede, e só se troca de trilho em casa livre. */
const LIVRE='.cd/\\wvA',PASSA=LIVRE+'xOULH',TETO='tk';
function saidas(L,f0){let at=new Set([f0]);/* 0 a 2 = chão, 3 a 5 = teto */
 for(let i=0;i<L[0].length;i++){const px=new Set();
  for(const e of at){const f=e%3,c=L[f][i],teto=e>2&&TETO.includes(c);
   if(teto)px.add(e);else if(c=='r'&&e<3){px.add(f+3);continue}else if(e>2?LIVRE.includes(c):PASSA.includes(c))px.add(f);else continue;
   if(!teto&&!LIVRE.includes(c))continue;
   for(const g of[f-1,f+1])if(g>=0&&g<3){const d=L[g][i];if(LIVRE.includes(d))px.add(g);else if(teto&&TETO.includes(d))px.add(g+3)}}
  at=px}
 return[...new Set([...at].map(e=>e%3))]}
/* o trecho só serve se tiver saída a partir de todos os trilhos em que o jogador pode chegar */
const justo=L=>G.gf.every(f=>saidas(L,f).length);
const espelha=L=>[...L].reverse().map(c=>c.replace(/[/\\]/g,k=>k=='/'?'\\':'/'));
/* ritmo: quatro trechos cada vez mais tensos e um respiro com muitas moedas */
const RITMO=[.7,.9,1.1,1.25,0];
function geraJusto(){const fase=RITMO[G.gn++%RITMO.length],resp=!fase,dif=Math.min(1.3,(Math.min(1,G.ger/2500)+Math.max(0,G.ger-2500)/20000)*fase);let L=null;
 if(!resp&&RG()>=.7){const op=[];TR.forEach((t,i)=>{if(t[0]>G.ger||G.gh.includes(i))return;const a=t.slice(1);for(const m of[a,espelha(a)])if(justo(m))op.push([i,m])});
  if(op.length){const[i,m]=pickG(op);L=m;G.gh.push(i);if(G.gh.length>8)G.gh.shift()}}
 for(let k=0;!L&&k<8;k++){const m=proc(dif,null,resp);if(justo(m))L=m}
 if(!L)L=proc(dif,1,resp);/* pelo meio sempre dá: de qualquer trilho é uma troca só */
 G.gf=[...new Set(G.gf.flatMap(f=>saidas(L,f)))].sort();trecho(L)}
function gera(){if(G.treino){trecho(['tttttt','cccccc','tttttt']);G.prxP=1e9;return}
 if(!G.n++){trecho(['.t..o..u.','....O..U.','..c.o..u.'].map(c=>c.replace('o','L').replace('u','H')));G.dicas=[[G.ger-9*PASSO+PASSO*4.5,'Para cima: pule!'],[G.ger-9*PASSO+PASSO*7.5,'Para baixo: deslize!']];return}
 if(GERADOR==2){geraJusto();return}
 if(RG()<.7){trecho(proc());return}
 let i;do i=RG()*TR.length|0;while(TR[i][0]>G.ger||i==G.ult);G.ult=i;let L=TR[i].slice(1);
 if(RG()<.5)L=L.reverse().map(c=>c.replace('/','\\'));trecho(L)}
/* sobe rápido no começo e continua subindo devagar até o teto */
const vel=d=>(G.treino?17:Math.min(40,17+12*(1-Math.exp(-d/1800))+d*.0014))*ADM.vel;
const COLA=.36,TROCA=.19,EO=u=>.5*(1-(1-u)*(1-u))+.5*u*u*(3-2*u),EI=y=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;if(EO(m)<y)a=m;else b=m}return(a+b)/2};/* segundos encostado na lateral depois da batida; nesse tempo as moedas do meio do trilho passam ao lado */
/* batida lateral: empurra de volta e mantém o pulo. Bater de lado num bonde ou barreira duas vezes em 3 s deixa o siri te pegar */
function tromba(dir,conta){if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(12)}catch(e){}
 const pego=conta&&!G.treino&&ADM.siri&&G.t-G.tt<3&&!(G.inv>0||ADM.inv||G.pw.prancha>0||G.pw.boia>0);if(conta)G.tt=G.t;
 G.tonto=1.1;G.trop=1.6;G.cac=G.treino?0:3;nota(170,.12,'square',.12,95);solta(G.x+dir*.5,G.y+.9,0,6,4);if(pego)pegou()}
function pegou(){if(G.ncd===null)G.ncd=G.tr;G.pego=true;G.e='cai';G.tf=0;G.cac=3;diz('O siri te pegou!',1500);nota(520,.12,'square',.14,300);nota(260,.5,'sawtooth',.16,60,ac&&ac.currentTime+.12);if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(90)}catch(e){}}
/* foguete: só no começo de uma corrida solo; voa uns 300 m invencível. Não conta tempo de ranking nem distância para o anti-cheat */
const FOG=3.4,PFOG=250;
const podeFog=()=>G.e=='corre'&&!G.x1&&!G.treino&&!G.adm&&!G.fogU&&G.tr<4&&G.d<90&&(sv.fog|0)>0;
function usaFoguete(){if(!podeFog())return;sv.fog--;salva();G.fogU=1;G.fog=FOG;G.fogD=0;diz('Foguete!',1200);nota(180,.9,'sawtooth',.16,900);nota(90,1.2,'square',.08,300)}
function usaPrancha(){if(G.e!='corre'||G.treino||G.pw.prancha>0||(!ADM.prancha&&sv.pr<1))return;const qi=fila.indexOf('Toque 2 vezes: prancha!');if(qi>=0)fila.splice(qi,1);if(!G.adm&&!ADM.prancha){sv.pr--;salva()}G.pw.prancha=G.pwM.prancha=dur('prancha');diz('Prancha!');G.pi=.55;G.cb=0;G.tk=null;nota(330,.25,'triangle',.2,880);solta(G.x,G.y+.2,0,12,5);mis('prancha')}
/* apertar para o lado da parede não castiga: o corpo só encosta e volta, sem tropeçar */
function lado(i){if(G.e!='corre')return;const n=G.f+i;if(n<-1||n>1){if(G.em<=0){G.em=.14;G.emd=i;nota(200,.05,'sine',.05,170)}return}G.em=0;G.enc=0;G.qt=0;G.f=n;if(G.ch)solta(G.x,G.y+.1,.2,2,2);nota(330,.08,'sine',.12,480)}
function pula(){if(G.e!='corre'||voando())return;if(G.ch||G.coy>0){const mo=G.pw.mola>0;G.vy=mo?16:11.5;if(mo)solta(G.x,G.y+.1,0,8,4);mis('pulo');shBatida();G.ch=false;G.coy=0;G.des=0;G.buf=0;G.sq=.16;if(G.pw.prancha>0){const k=MANK[R()*MANK.length|0];G.gi=0;G.tk={k,t:0,d:mo?.8:.48,n:mo&&!MAN[k].g?2:1,ok:0};nota(560,.14,'sine',.1,1150)}else G.gi=R()<.3?1:0;if(sv.sk===idFaisca){
  nota(155,.135,'triangle',.23,880);
  if(ac)nota(880,.14,'sine',.13,440,ac.currentTime+.125);
 }else nota(300,.2,'sine',.22,700);
 solta(G.x,G.y+.1,0,5)}else G.buf=.26}
function desce(){if(G.e!='corre'||voando())return;mis('rola');shBatida();if(!G.ch)G.vy=-24;G.des=.7;G.rol=0;G.gi=0;nota(420,.2,'sine',.14,160)}
function bate(o,sep,frente){
 const sg=Math.sign(G.x-o.f*PX)||Math.sign(G.vx)*-1||1,nl=o.f+sg;
 /* de lado ou pegando só a quina: empurra para o trilho vizinho */
 if(!frente||sep>.7||G.treino){G.x=o.f*PX+sg*(o.k=='tru'?1.67:1.47);G.vx=0;G.tw=null;G.em=0;if(Math.abs(nl)<=1){G.f=nl;G.enc=o.k=='tru'?COLA:.1;G.encx=G.x;G.quer=-sg;G.qt=o.k=='tru'?.2:0}else{G.em=.12;G.emd=sg;G.f=o.f}tromba(-sg,true);return}
 if(G.inv>0||ADM.inv)return;
 if(G.pw.prancha>0){G.pw.prancha=0;G.prQ=1;G.tk=null;G.inv=1.6;diz('A prancha quebrou!');nota(240,.3,'square',.15,520);solta(G.x,.6,0,22,7);return}
 if(G.pw.boia>0){G.pw.boia=0;G.inv=1.6;diz('A boia te salvou!');nota(200,.3,'square',.15,600);solta(G.x,1,0,20,7);return}
 if(G.ncd===null)G.ncd=G.tr;G.e='cai';G.tf=0;nota(300,.55,'sawtooth',.18,55);solta(G.x,1,0,22,8);if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(90)}catch(e){}}
function passo(dt){G.t+=dt;
 for(const p of po)if(p.v>0){p.v-=dt;p.x+=p.a*dt;p.y+=p.b*dt;p.b-=9*dt;p.z+=(p.c+G.v*.5)*dt}
 if(G.e=='cai'){G.tf+=dt;G.y=Math.max(0,G.y-6*dt);if(G.tf>.75)acabou();return}
 if(G.e!='corre')return;
 /* relógio do ranking: só anda com a corrida rolando, nunca na contagem 3-2-1 depois do pause */
 if(!(G.fog>0||G.fev>0))G.tr+=dt;if(G.fev>0&&!(G.fog>0))G.fogD+=G.v*dt;/* foguete e fever não contam tempo de ranking */
 if(G.treino&&G.d>30){const a=G.sem;G.sem+=dt;if(G.sem>=3&&(G.sem/3|0)>(a/3|0))diz((G.sem/3|0)*3+' s sem moeda!',1200)}
 G.v=vel(G.d);if(G.fog>0){G.fog-=dt;const k=Math.max(0,Math.min(1,(FOG-G.fog)*2.2,G.fog*1.5));G.v+=(95-G.v)*k;G.fogD+=G.v*dt;if((G.fb=(G.fb||0)+dt)>.03){G.fb=0;solta(G.x+(R()-.5)*.3,G.y+1.05,.9,1,1.4,1)}}G.d+=G.v*dt;G.pts+=G.v*dt*(G.pw.dobro>0?2:1)*sv.mult;mis('dist',G.d);mis('pts',G.pts);
 if(G.pw.prancha>0&&(G.pb=(G.pb||0)+dt)>.07){G.pb=0;solta(G.x+(R()-.5)*.5,G.y+.08,.6,1,1.2)}
 if(sv.sk==5&&(G.br=(G.br||0)+dt)>.045){G.br=0;solta(G.x+(R()-.5)*.4,G.y+.25+R()*.7,.35,1,1.6,1)}
 if(ADM.ima)G.pw.ima=G.pwM.ima=dur('ima');if(ADM.dobro)G.pw.dobro=G.pwM.dobro=dur('dobro');if(!ADM.siri)G.cac=0;if(truca()&&!G.adm){G.adm=true;diz('Poder de ADM: essa corrida não conta no ranking',1800)}
 G.trop-=dt;G.inv-=dt;G.des-=dt;G.buf-=dt;G.coy-=dt;G.tonto-=dt;for(const k in G.pw)G.pw[k]-=dt;
 while(G.ger<G.d+155)gera();
 {const q=zona(G.d);if(q.t<0&&q.z!==G.zc){if(G.zc!=null){diz(LKS[q.z].n,1600);mis('tun')}G.zc=q.z}}
 if(G.ncd===null&&!G.treino)mis('semm',G.t);
 if(G.dicas[0]&&G.d>G.dicas[0][0]-G.v*1.3)diz(G.dicas.shift()[1],1300);
 for(const o of G.obs)if(o.trem){const q=o.trem;if(!q.vai&&q.o.s-G.d<118)q.vai=true;if(q.vai){o.s-=G.v*.6*dt;if(o===q.o&&!q.bip&&o.s-G.d<55){q.bip=true;nota(370,.5,'sawtooth',.09,365);nota(466,.5,'sawtooth',.07,460)}}}
 G.em-=dt;G.cac-=dt;G.enc-=dt;
 /* pediu o trilho um instante antes de o bonde acabar: entra assim que abrir */
 if(G.qt>0){G.qt-=dt;const f=G.f+G.quer;if(!G.obs.some(o=>o.k=='tru'&&o.f==f&&G.d>o.s-(o.rl||0)-1.5&&G.d<o.s+o.l+.7))lado(G.quer)}
 const ax=G.enc>0?G.encx:G.f*PX+(G.em>0?G.emd*.45:0),px=G.x;
 /* troca de pista em curva suave de TROCA segundos. Voltar para o lado de onde veio rebobina a mesma curva,
    então esquerda-direita rápido e sem parar só faz o boneco tremer no próprio trilho */
 let w=G.tw;if(!w||Math.abs(ax-w.b)>1e-6){if(w&&w.t<w.T&&Math.abs(ax-w.a)<1e-6)G.tw=w={a:w.b,b:w.a,t:EI(1-EO(w.t/w.T))*w.T,T:w.T};else G.tw=w={a:G.x,b:ax,t:0,T:.22-.04*Math.min(1,Math.max(0,(G.v-17)/23))}}
 w.t=Math.min(w.T,w.t+dt);G.x=w.a+(w.b-w.a)*EO(w.t/w.T);G.vx=(G.x-px)/dt;
 let chao=0,hit=null,hs=0,hf=false;const alt=G.des>0?.7:1.45;
 for(const o of G.obs){if(G.d<o.s-(o.rl||0)-1||G.d>o.s+o.l+.6)continue;const sep=Math.abs(G.x-o.f*PX);if(sep>1.66)continue;
  if(o.k=='tru'){let h=-1;if(G.d>=o.s-.35&&G.d<=o.s+o.l)h=CH;else if(o.rl&&G.d>o.s-o.rl&&G.d<o.s)h=CH*(1-(o.s-G.d)/o.rl);
   if(h<0)continue;if(G.y>=h-1.35)chao=Math.max(chao,h);else if(!hit){hit=o;hs=sep;hf=!o.cont&&G.d<o.s-(o.rl||0)+1}}
  else{const z=G.d-o.s,w=o.k=='sem'?.8:1.45;
   /* o topo de qualquer barreira é chão: dá para pisar e pular de novo */
   if(G.y>=o.h-(o.k=='baixo'||o.k=='meio'?.5:.7)){if(Math.abs(z)<1.1&&sep<w+.15)chao=Math.max(chao,o.h)}
   else if(z>-.5&&z<.45&&sep<w&&G.y+alt>o.y&&!hit){hit=o;hs=sep/w*1.45-(o.k=='sem'?.25:0);hf=true}}}
 /* asa-delta: sobe, plana por cima de tudo e desce devagar no fim */
 const voa=voando();if(voa){G.voa=true;G.ch=false;G.vy=0;G.y+=(VOO-G.y)*(1-Math.exp(-(G.fog>0?4:2.6)*dt));hit=null}else if(G.voa){G.voa=false;G.inv=Math.max(G.inv,G.fogU==1?2.2:1.3);if(G.fogU==1)G.fogU=2;G.vy=-2;diz('Segura!',900)}
 if(voa);else if(G.ch){if(G.y>chao+.25&&!G.obs.some(o=>o.rl&&Math.abs(G.x-o.f*PX)<1.65&&G.d>o.s-o.rl&&G.d<o.s)){G.ch=false;G.vy=0;G.coy=.14}else G.y=chao}
 if(!G.ch&&!voa){G.vy-=(G.vy<0&&G.inv>0&&G.y>CH+1?12:G.vy<0?40:30)*dt;G.y+=G.vy*dt;if(G.y<=chao&&G.vy<=0){G.y=chao;G.ch=true;G.sq=-.2;G.gi=0;solta(G.x,G.y+.1,.3,3);if(chao>=CH-.01)mis('teto');if(G.buf>0)pula()}}
 if(hit&&!(G.fev>0))bate(hit,hs,hf);
 const ima=G.pw.ima>0;G.moe=G.moe.filter(m=>{const z=m.s-G.d;if(z<-11)return false;if(ima&&z<13&&z>-4){const k=Math.min(1,dt*11);m.x+=(G.x-m.x)*k;m.y+=(G.y+.8-m.y)*k;m.s+=(G.d-m.s)*k*.6}
  if(Math.abs(m.s-G.d)<(m.r?.34:.75)&&Math.abs(m.x-G.x)<.8&&m.y>G.y+(m.r?.2:-.6)&&m.y<G.y+alt+.55){if(G.x1nc){if(G.e=='corre'){if(G.ncd===null)G.ncd=G.tr;G.e='cai';G.tf=0;diz('Pegou moeda! Fora!');nota(300,.55,'sawtooth',.18,55);solta(m.x,m.y,0,22,8)}return false}if(G.treino&&G.sem>1.2)diz('Pegou! Encoste de novo mais cedo',1300);G.sem=0;if(G.ncd===null)G.ncd=G.tr;G.m++;mis('moe',G.m);G.pts+=10*(G.pw.dobro>0?2:1)*sv.mult;G.combo=G.t-G.tm<.5?Math.min(G.combo+1,10):0;G.tm=G.t;nota(760*Math.pow(1.06,G.combo),.11,'triangle',.16,1000*Math.pow(1.06,G.combo));solta(m.x,m.y,0,2,4);(G.mpg=G.mpg||[]).push({x:m.x,y:m.y,z:-(m.s-G.d),t:0});return false}return true});
 G.itens=G.itens.filter(i=>{const z=i.s-G.d;if(Math.abs(z)<1&&Math.abs(i.x-G.x)<1.1&&G.y<2.4){pegaItem(i.k);nota(440,.35,'triangle',.22,1320);solta(i.x,1,0,14,6);PW[i.k].m.visible=false;return false}if(z<-11){PW[i.k].m.visible=false;return false}return true});
 G.obs=G.obs.filter(o=>{if(o.s+o.l-G.d<-13){larga(o.m);if(o.r)larga(o.r);return false}return true})}
function pegaItem(k){mis('pod');if(k=='bau'){mis('bau');abreBau();return}G.pw[k]=G.pwM[k]=dur(k);diz(PW[k].n+'!');
 if(k=='asa'){mis('asa');let f=G.f,x=f*PX;const s0=G.d+G.v*.8;for(let s=s0;s<G.d+G.v*G.pw.asa-10;s+=3.4){if(R()<.04)f=cl(f+pick([-1,1]),-1,1);x+=(f*PX-x)*.35;moeda(x,s,.65+VOO*(1-Math.exp(-2.6*(s-G.d)/G.v)),G.t+(s-s0)/110)}}}
function abreBau(){const r=R(),vale=!G.adm&&!G.treino;let t;if(r<.55){const q=pick([25,40,60,80,120]);t='+'+q+' moedas';if(vale)sv.moedas+=q}else if(r<.85){t='+1 prancha';if(vale)sv.pr++}else if(r<.95){const q=pick([250,400,500]);t='Bolada! +'+q+' moedas';if(vale)sv.moedas+=q}else{t='+2 pranchas';if(vale)sv.pr+=2}if(vale)salva();diz('Baú: '+t,1600)}
/* ---------- desenho ---------- */
const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),U=new T.Vector3(1,1,1),cp=new T.Vector3(0,3,-6),cl2=new T.Vector3(0,1,0);let des=0;
const brilhoFaisca=new T.MeshBasicMaterial({color:0xffffff});
const estrelasFaisca=Array.from({length:6},()=>{
 const estrela=malha(estG,brilhoFaisca);
 estrela.visible=false;
 sc.add(estrela);
 return estrela;
});
function rastroFaisca(){
 const correndo=sv.sk===idFaisca&&G.e==='corre'&&G.ch&&!G.pw.asa;
 if(!correndo&&!estrelasFaisca[0].visible)return;
 for(const [i,estrela] of estrelasFaisca.entries()){
  estrela.visible=correndo;
  if(!estrela.visible)continue;
  const fase=(G.t*2.5+i/6)%1;
  const lado=i%2?1:-1;
  estrela.position.set(G.x+lado*(.18+.31*fase),G.y+.13+.39*fase,.16+fase*1.26);
  estrela.rotation.z=fase*PI+i;
  estrela.scale.setScalar(.145*Math.sin(PI*fase)*(.8+.2*Math.cos(fase*12)));
 }
}
function desenha(dt){
 // Alterna cinco traços em 12 quadros por segundo, sem limitar a física.
 quadroGarou.value=calm?0:Math.floor(G.t*12)%5;
 rastroFaisca();const men=G.e=='menu',D=men?G.t*3:G.d,t=G.t;if(men)des=t*3;
 for(const c of chao)c.material.map.offset.y=(D/(c===esp?c.rx:c.rx))%1;chao[2].material.map.offset.x=Math.sin(t*.4)*.05;
 clima(D);tuneis(D);
 for(const o of TOON?decT:SHOWM?decS:dec){let z=((o.s-D)%o.v+o.v)%o.v;if(z>o.v-26)z-=o.v;if(z>o.uz+60&&!men){if(o.tp=='pre')o.g=pick(gP);else if(o.tp=='pal'){o.ry=R()*6;o.m.scale.setScalar(.85+R()*.3)}else if(o.tp=='sol'){o.g=pick(gU);o.x=-10.6-R()*4.5;o.ry=R()*6;o.alt=R()*6|0}else if(o.tp=='casa')o.g=pick(gCasaT);else if(o.tp=='arv'){o.g=pick(gArvT);o.ry=R()*6;o.m.scale.setScalar(.85+R()*.3)}else if(o.tp=='flo'){o.g=pick(gEnfT);o.x=-10-R()*4;o.ry=R()*6}}o.uz=z;o.m.position.z=-z;
  /* cada peça usa o cenário do lugar onde está; dentro do túnel some */
  const w=D+z,L=LOOKS[zona(w).z],cid=L.cidade&&o.tp=='sol';o.m.visible=zona(w-8).t<0&&zona(w+8).t<0;
  if(o.neon)continue;
  o.m.geometry=L.noite?NOI(cid?gP[o.alt]:o.g):o.g;o.m.material=L.noite?matN:mat;o.m.position.x=cid?-13.4:o.x;o.m.rotation.y=cid?PI:o.ry;if(o.ink){o.ink.geometry=o.g;if(o.pa)o.pa.rotation.x=t*.9}}
 for(const o of G.obs){o.m.position.z=-(o.s-G.d);if(o.r)o.r.position.z=-(o.s-G.d)}
 G.moe.forEach((m,i)=>{const z=m.s-G.d,k=surge(z)*(m.n?cl((t-m.n)/.35,0,1):1);E.set(0,t*3.4+m.s*.35,0);M4.compose(V.set(m.x,m.y+Math.sin(t*3+m.s*.4)*.06,-z),Q.setFromEuler(E),U2.set(k,k,k));moeM.setMatrixAt(i,M4)});
  let nm=G.moe.length;G.mpg=(G.mpg||[]).filter(p=>(p.t+=dt)<.22);for(const p of G.mpg){if(nm>=NM)break;const u=p.t/.22,k=(1-u)*(1+u*.6);E.set(0,t*3.4+u*9,0);M4.compose(V.set(p.x+(G.x-p.x)*u*.6,p.y+u*1.1,p.z+u*1.5),Q.setFromEuler(E),U2.set(k,k,k));moeM.setMatrixAt(nm++,M4)}moeM.count=nm;moeM.instanceMatrix.needsUpdate=true;
 for(const i of G.itens){const m=PW[i.k].m;m.visible=true;m.position.set(i.x,i.y+Math.sin(t*4)*.15,-(i.s-G.d));m.rotation.y=t*2.5;m.scale.setScalar(Math.max(.001,surge(i.s-G.d)))}
 po.forEach((p,i)=>{const s=Math.max(0,p.v)*2;M4.makeScale(s,s,s);M4.setPosition(p.x||0,p.y||0,p.z||0);poG.setMatrixAt(i,M4);poG.setColorAt(i,CP[p.h||0])});poG.instanceColor.needsUpdate=true;poG.instanceMatrix.needsUpdate=true;
 const ar=!G.ch&&!men,sl=G.des>0&&!men,k=1-Math.exp(-18*dt),w=G.fase=(G.fase||0)+dt*(men?9:8+G.v*.33),morto=G.e=='cai'||G.e=='fim'&&G.tf>0,voa=voando()&&!men&&!morto,surf=G.pw.prancha>0&&!men&&!morto&&!voa;
 const rigMiku=mikuAtiva()&&J===miku.J,rigZuri=zuri&&J===zuri.J;
 const movimentoMiku=rigMiku&&!sl&&!morto&&!voa&&!surf&&!G.gi;
 G.yv=G.yv===undefined||men?G.y:G.y>G.yv+.3?G.yv+(G.y-G.yv)*(1-Math.exp(-34*dt)):G.y;
 capi.position.set(G.x,G.yv,morto?Math.min(.5,G.tf*3):0);capi.rotation.y+=((men?0:cl(-G.vx*.018,-.55,.55))-capi.rotation.y)*k;capi.rotation.z+=((men||morto?0:cl(-G.vx*.03,-.36,.36))-capi.rotation.z)*Math.min(1,dt*16);
 G.gi=Math.max(0,(G.gi||0)-dt*1.45);const vai=(o,e,a,v=k)=>o.rotation[e]+=(a-o.rotation[e])*v;
 G.rol=sl?G.rol+dt:0;const tuck=sl||G.gi>0;if(sl&&!surf)G.rx=-Math.min(1,G.rol/.46)*PI*2;else if(G.gi>0)G.rx=-G.gi*PI*2;else{G.rx=G.rx||0;if(G.rx<-PI)G.rx+=PI*2;G.rx*=Math.exp(-22*dt)}giro.rotation.x=G.rx;giro.rotation.y+=((surf&&!sl?.62:0)-giro.rotation.y)*k;giro.position.y+=((sl?(surf?.62:.5):MEIO)-giro.position.y)*Math.min(1,dt*26);giro.rotation.z+=((men||morto?0:cl(-G.vx*(surf?.034:.022),-.6,.6)+(G.tonto>.75?Math.sin(t*40)*.18:0))-giro.rotation.z)*Math.min(1,dt*24);G.sq*=Math.exp(-9*dt);{let q=men||morto?0:G.sq+(ar?cl(G.vy*.006,-.05,.07):0);
 if(J.curvas&&!men&&!morto&&!surf&&!voa&&!sl){
  q=cl(1.35*G.sq+(ar?.115:.083*Math.cos(2*w)),-.28,.3);
 }
 if(rigMiku||rigZuri)q=0;
 if(rigZuri){G.rx=0;giro.rotation.x=0;giro.position.y=MEIO;if(surf&&sl)q=-.35}
 giro.scale.set(1-q*.5,1+q,1-q*.5)}
 vai(corpo,'x',morto?1.5:0);corpo.position.y+=((morto?-MEIO+.12:-MEIO+(surf?.13:0)+(ar||men||surf||rigMiku||rigZuri?0:Math.abs(Math.cos(w))*.1))-corpo.position.y)*k;
 if(rigZuri)zuri.anima(G.e=='pausa'||G.e=='conta'?0:dt,{men,morto,voa,surf,sl,ar,f:G.f,v:G.v,des:G.des});
 if(movimentoMiku&&ar)miku.pulo(dt,G.vy,G.vx);
 else if(movimentoMiku)miku.corrida(dt,men?0:G.v,men?0:G.vx);
 else{
 vai(J.t,'x',morto?0:sl?-1.15:ar?-.12:-.2);J.t.rotation.y=sl||ar||morto||surf?0:Math.sin(w)*.16;J.c.rotation.y=-J.t.rotation.y*.8;vai(J.c,'x',sl?-.55:ar?.05:.14);
 for(const i of[0,1]){const g=i?1:-1,S=Math.sin(w)*g,C=Math.cos(w)*g;let p,n,b,f,z=g*.1;
  if(morto){p=i?.5:.15;n=i?-.9:-.2;b=.4;f=.3;z=g*1.3}else if(voa){p=-.15;n=-.55;b=2.85;f=.15;z=g*.3}else if(sl){p=1.75;n=-2.3;b=1.1;f=1.5}else if(G.gi>0){p=1.9;n=-2.1;b=1.2;f=1.2}else if(surf){const tq=G.tk&&!G.tk.ok?Math.sin(Math.min(1,G.tk.t/G.tk.d)*PI):0,gr=G.tk&&MAN[G.tk.k].g?tq:0,pu=ar?0:Math.sin(t*5.5+i*.6)*.12;p=.5+(ar?.3:0)+tq*.75+pu;n=-.95-(ar?.4:0)-tq*1.15-pu*1.6;b=.3+(gr&&(i==(MAN[G.tk.k].g>0?1:0))?gr*1.7:0);f=.6+gr*.6;z=g*(1.15+Math.sin(t*3+i)*.08)}else if(ar){p=i?1.25:-.35;n=i?-1.35:-.75;b=i?-.6:1.5;f=.6;z=g*.65}
  else if(J.curvas){p=S*1.26+.24;n=-.26-1.48*Math.max(0,C);b=-S*1.32-.38;f=.84+.46*C;z=g*.42}
  else{p=S*.95+.22;n=-.3-1.25*Math.max(0,C);b=-S*.95;f=1.55}
  const v=morto||sl||ar?k:Math.min(1,dt*34);vai(J.p[i],'x',p,v);vai(J.k[i],'x',n,v);vai(J.b[i],'x',b,v);vai(J.b[i],'z',z,k);vai(J.f[i],'x',f,v)}
 J.curvas?.forEach(curvar=>curvar());
 if(rigMiku)miku.foraDaCorrida(k);
 }
 balanca(t,men?.35:Math.min(.95,.45+G.v*.015+(ar?.15:0)),sl||G.gi>0);
 capi.visible=G.e!='esp'&&!(G.inv>0&&G.e=='corre'&&(t*14|0)%2);
 let base=0;for(const o of G.obs)if(o.k=='tru'&&Math.abs(G.x-o.f*PX)<1.65&&G.d>o.s&&G.d<o.s+o.l&&G.y>=CH-.3)base=CH;somb.position.set(G.x,base+.03,.1);const ss=1-cl((G.y-base)/5,0,.6);somb.scale.set(ss,ss*1.3,1);somb.visible=G.e!='esp'&&!G.obs.some(o=>o.rl&&G.d>o.s-o.rl&&G.d<o.s&&Math.abs(G.x-o.f*PX)<1.2);
 if(G.arA&&!ar&&surf)pousaPrancha();G.arA=ar;G.cbT=Math.max(0,(G.cbT||0)-dt);
 zonzo.visible=G.tonto>0&&!men&&!morto;zonzo.position.set(G.x,G.yv+(sl?1.1:1.95),0);zonzo.rotation.y=t*9;
 /* ---------- prancha: entrada girando, curvas, manobras, pouso, empinada e saída ---------- */
 {const vis=G.pw.prancha>0&&!men&&!morto&&!voa;if(G.prV&&!vis&&G.e=='corre'&&!(G.pw.prancha>0))largaPrancha(G.prQ?2:1);G.prV=vis;G.prQ=0;prM.visible=vis;
  if(vis){let rx=0,ry=0,rz=cl(-G.vx*.035,-.5,.5)+Math.sin(t*3.2)*.05,py=.06,sc=1;ry+=cl(-G.vx*.012,-.3,.3);
   G.pi=Math.max(0,(G.pi||0)-dt);if(G.pi>0){const u=1-G.pi/.55;sc=Math.min(1,u*3)*(1+Math.sin(u*PI*2.5)*(1-u)*.45);ry+=(1-u)*(1-u)*PI*4;py+=(1-u)*.45;if((G.ps=(G.ps||0)+dt)>.03){G.ps=0;const a=u*PI*8;solta(G.x+Math.cos(a)*.6,.15+u*.3,Math.sin(a)*.6,1,1.5,1)}}
   if(sl){rx-=.34;py-=.02;if((G.ps=(G.ps||0)+dt)>.035){G.ps=0;solta(G.x+(R()-.5)*.25,.05,.85,1,1.6,1)}}
   else if(ar)rx+=cl(-G.vy*.02,-.25,.25);
   else{rx+=Math.sin(t*5)*.02;py+=Math.sin(t*6)*.025;if(Math.abs(G.vx)>5&&(G.ps=(G.ps||0)+dt)>.025){G.ps=0;solta(G.x-Math.sign(G.vx)*.4,.08,.35,1,2.4)}}
   const tk=G.tk;if(tk){tk.t+=dt;const u=Math.min(1,tk.t/tk.d),e=1-Math.pow(1-u,2.2),M=MAN[tk.k];rx+=(M.x||0)*e*PI*2*tk.n;ry+=(M.y||0)*e*PI*tk.n;rz+=(M.z||0)*e*PI*2*tk.n;py+=Math.sin(u*PI)*(M.g?.55:.4);if(M.g)rx-=Math.sin(u*PI)*.7*M.g;if(u>=1)tk.ok=1}
   G.lb=Math.max(0,(G.lb||0)-dt);if(G.lb>0)py-=Math.sin(G.lb/.22*PI)*.07;
   prM.rotation.set(rx,ry,rz);prM.position.y=py;prM.scale.setScalar(sc)}
  for(const m of prV)if(m.visible){const u=m.userData;u.t+=dt;u.vy-=24*dt;m.position.x+=u.vx*dt;m.position.y=Math.max(-.2,m.position.y+u.vy*dt);m.position.z+=(u.vz+(G.e=='corre'?G.v*Math.min(1,u.t*u.t*1.6):0))*dt;m.rotation.x+=u.wx*dt;m.rotation.y+=u.wy*dt;m.rotation.z+=u.wz*dt;
   if(m.position.y<=-.2&&u.vy<0){u.vy*=-.35;u.wx*=.5;u.wz*=.5}if(u.t>1.1){const f=Math.max(0,1-(u.t-1.1)/.4);m.scale.multiplyScalar(f>0?Math.pow(f,dt*6):0)}if(u.t>1.5||men)m.visible=false}}
 /* a asa abre nas costas ao pegar e sai voando no fim */
 {const usa=voa&&!(G.fog>0);if(usa){G.asT=Math.min(1,(G.asT||0)+dt/.5);G.asF=0}else if(G.asT>0){G.asF=G.e=='corre'?G.asF+dt/.8:1;if(G.asF>=1)G.asT=G.asF=0}
 asaM.visible=G.asT>0;if(asaM.visible){const u=G.asT-1,ab=1+2.2*u*u*u+1.2*u*u,f=G.asF;asaM.scale.set(Math.max(.05,ab)*(1-f*.5),(.4+.6*G.asT)*(1-f*.5),(.4+.6*G.asT)*(1-f*.5));
  if(usa){asaM.position.set(G.x,G.yv+1.5+1.1*G.asT,.05);asaM.rotation.set(.1+Math.sin(t*1.7)*.04,0,cl(-G.vx*.03,-.45,.45));G.asX=G.x;G.asY=G.yv+2.6}else{asaM.position.set(G.asX+f*f*5,G.asY+f*7,.05-f*f*14);asaM.rotation.set(.1+f*.5,0,-f*.7)}}}
 fogM.visible=voa&&G.fog>0;if(fogM.visible){fogM.position.set(G.x,G.yv+1.02,.42);fogM.rotation.set(0,0,Math.sin(t*30)*.03);chamaM.scale.set(1,1,.8+Math.random()*.5)}
 bolha.visible=G.pw.boia>0&&!men;bolha.position.set(G.x,G.yv+(sl?.4:.8)+Math.sin(t*6)*.05,0);
 {const perto=morto?1.5:G.cac>0&&!men?(G.trop>0?1.9:2.9):13;siri.position.z+=(perto-siri.position.z)*(1-Math.exp(-(perto>9?1.6:7)*dt));siri.position.x+=(G.f*PX-siri.position.x)*(1-Math.exp(-7*dt));siri.position.y=base+Math.abs(Math.sin(t*13))*.14;siri.rotation.z=Math.sin(t*13)*.09;siri.visible=siri.position.z<8&&!men&&G.e!='esp';sp.forEach((m,i)=>m.rotation.z=Math.sin(t*26+i*1.9)*.4);sg.forEach((m,i)=>m.rotation.z=Math.sin(t*11+i*2)*.3)}
 const s=1-Math.exp(-(men?3:9)*dt);luzSol(men);
 if(men){const largo=cam.aspect>=1.2,baixo=!largo&&innerHeight<=640;V.set(Math.sin(t*.35)*.8+(largo?1.5:1.1),1.45,largo?-3.5:baixo?-4.1:-3.6);cp.lerp(V,s);cl2.lerp(V.set(largo?(cam.aspect>1.9?1.3:1.05):0,largo?.85:baixo?.3:.62,0),s)}else{G.fl=(G.fl||0)+((voando()||G.voa?1:0)-(G.fl||0))*(1-Math.exp(-3*dt));G.piso=(G.piso||0)+((voando()||G.voa?G.y*1.15:base+(G.y-base)*.18)-(G.piso||0))*(1-Math.exp(-7*dt));const cx=G.x*.8;V.set(cx,CAM.y+G.piso*.85,CAM.z+G.fl*2.8);G.cr=(G.cr||0)+((G.des>0&&G.ch&&!men?1:0)-(G.cr||0))*(1-Math.exp(-10*dt));V.y-=G.cr*.45;cp.x+=(V.x-cp.x)*(1-Math.exp(-10*dt));cp.y+=(V.y-cp.y)*s;cp.z+=(V.z-cp.z)*s;cl2.set(cp.x*.92,cp.y-CAM.desce,cp.z-14)}
 UC.value=men?0:Math.sin(D/150)*.0016+Math.sin(D/61)*.0004;cam.position.copy(cp);G.cv=(G.cv||0)+((men?0:G.vx||0)-(G.cv||0))*(1-Math.exp(-10*dt));cam.position.y+=men?0:G.sq*.35;if(G.e=='cai'&&!calm)cam.position.x+=Math.sin(G.tf*60)*.12*Math.max(0,.4-G.tf)*2;cam.lookAt(cl2);if(!calm&&!men)cam.rotateZ(-G.cv*.0016);DESENHO=D}
/* só desenha depois que o x1 e os eventos posicionaram as peças deles */
let DESENHO=0;const mostra=()=>NIV?FX.mostra(DESENHO):ren.render(sc,cam);
let hp='',hm=-1,hmu='',hpr=null,hfg=null;function hud(){const mu='x'+sv.mult*(G.pw.dobro>0?2:1);if(mu!=hmu)$('mu').textContent=hmu=mu;{const f=podeFog()?sv.fog+'':'';if(f!=hfg){hfg=f;$('bfg').hidden=!f;$('nfg').textContent=f}}const pr=G.treino||G.pw.prancha>0||(!ADM.prancha&&sv.pr<1)?'':ADM.prancha?'∞':sv.pr+'';if(pr!=hpr){hpr=pr;$('bpr').hidden=!pr;$('npr').textContent=pr}const p=fmt(G.pts);if(p!=hp)$('pts').textContent=hp=p;$('nt').hidden=G.ncd!==null||G.treino||G.adm||G.reviveu;if(G.ncd===null)$('nt').textContent=tempo(G.tr);if(G.m!=hm){$('moe').textContent=hm=G.m}const a=Object.keys(G.pw).filter(k=>G.pw[k]>0),w=$('pw');if(w.dataset.k!=a.join()){w.dataset.k=a.join();w.innerHTML=a.map(k=>`<div>${PW[k].n}<i></i></div>`).join('')}a.forEach((k,i)=>w.children[i].lastChild.style.transform=`scaleX(${Math.min(1,G.pw[k]/(G.pwM[k]||PW[k].t))})`)}
/* ---------- telas ---------- */
function tela2(n){try{avTela(n)}catch(e){}/* no começo do carregamento o aviso ainda não existe */$('xesp').hidden=n!='esp';for(const i of['menu','mais','evento','pausa','fim','loja','shop','miss','dd','rank','conta','codigos','paineisCargos','x1','adm'])if($(i))$(i).hidden=i!=n;$('hud').hidden=n!='corre'&&n!='pausa';if(G.e!='corre'&&!shAudio.paused)shAudio.pause()}
/* moedas, pranchas e multiplicador ficam no topo; a dica só aparece para quem nunca correu */
function menuTopo(){const p=(id,t,a)=>{const e=$(id);e.innerHTML=t;e.setAttribute('aria-label',a);e.hidden=false};
 p('cmo','<span class="m"></span>'+fmt(sv.moedas),fmt(sv.moedas)+' moedas');p('cpr','🏄 '+sv.pr,sv.pr+' pranchas');p('cmu','x'+sv.mult,'Multiplicador x'+sv.mult);
 $('inf').hidden=!!sv.rec;$('inf').textContent='Deslize o dedo ou use as setas';$('mrec').textContent=sv.rec?'Seu recorde: '+fmt(sv.rec)+' pontos':'Você ainda não tem recorde.'}
$('bmais').onclick=()=>tela2('mais');$('bmv').onclick=()=>menu();$('bev').onclick=()=>tela2('evento');$('evv').onclick=()=>menu();
function menu(){G.rank=null;limpa();setTimeout(evMenu);dia();$('bdd').classList.toggle('ok',!!sv.dia.ok);$('bdd').setAttribute('aria-label','Desafio do dia'+(sv.dia.ok?', feito':''));Object.assign(G,{e:'menu',tf:0,gi:0,x:0,y:0,f:0,ch:true,des:0,inv:0,pw:{},d:0});capi.position.z=0;tela2('menu');atualizaAcessoPaineis();$('msg').style.opacity=0;menuTopo();$('bj').disabled=false}
const CUSTO=50,custo=()=>CUSTO*2**(G.nrev|0);
function acabou(){G.e='fim';const lim=!G.adm&&!G.treino,nr=lim&&G.pts>sv.rec;if(nr)sv.rec=Math.floor(G.pts);if(lim)sv.moedas+=G.m-(G.pago||0);G.pago=G.m;salva();const nm=Math.floor((G.ncd??G.tr)*10)/10;
 mostraResultadoRank(nm);$('ft').textContent=nr?'Novo recorde!':G.pego?'O siri te pegou!':'Fim da corrida';$('fp').textContent=fmt(G.pts);$('fi').textContent=`${fmt(G.d)} metros, ${fmt(G.m)} moedas. No coin: ${tempo(nm)}. Recorde: ${fmt(sv.rec)}. Você tem ${fmt(sv.moedas)} moedas. Missões: ${sv.mis.filter(m=>m.c).length}/3, multiplicador x${sv.mult}.`;
 $('br').hidden=G.adm;$('br').disabled=G.adm||sv.moedas<custo();$('br').innerHTML=`Continuar por <span class="m" style="margin-left:.25em"></span>${fmt(custo())}`;if(G.x1)xFim();else{$('x1p').hidden=true;$('bd').textContent=G.adm?'Jogar corrida normal':'Correr de novo'}tela2('fim')}
/* ---------- ranking no coin ----------
   Sem configurar nada, fica salvo no aparelho. Para ser o mesmo para todo mundo, preencha ONLINE com os dados
   do seu projeto no Supabase (o LEIA-ME explica). Essa chave é a pública ("anon"), feita para ficar no site. */
const ONLINE={url:'https://arttdukyupkedhxvxurx.supabase.co',chave:'sb_publishable_hDeZtqVFt5XG-GbJrOG8DQ_y9j_HgRk'};
const temNet=()=>!!(ONLINE.url&&ONLINE.chave),limpo=n=>String(n||'').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12);
/* ---------- contas: nick + senha pelo login do Supabase (a senha nunca fica no jogo) ---------- */
const BASE=ONLINE.url.replace(/\/$/,''),DOMC='jogador.pegaobeco.app',KC='corre-capi-conta',NICK=/^[A-Za-z0-9_]{3,12}$/;
let cta=null;try{cta=JSON.parse(localStorage.getItem(KC)||'null')}catch(e){}
const guardaConta=()=>{try{cta?localStorage.setItem(KC,JSON.stringify(cta)):localStorage.removeItem(KC)}catch(e){}};
async function auth(p,body){const r=await fetch(BASE+'/auth/v1'+p,{method:'POST',headers:{apikey:ONLINE.chave,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.msg||j.error_description||j.message||r.status),{cod:j.error_code||j.error||'',st:r.status});return j}
const sessao=j=>{cta={...cta,a:j.access_token,r:j.refresh_token,x:Date.now()/1000+(j.expires_in||3600)-60,id:j.user.id};guardaConta()};
let renovacao;
async function token(){
 const conta=cta;
 if(!conta)return null;
 if(Date.now()/1000<=conta.x)return conta.a;
 if(renovacao?.conta===conta)return renovacao.promessa;
 const promessa=auth('/token?grant_type=refresh_token',{refresh_token:conta.r}).then(j=>{
  if(cta!==conta)return null;
  sessao(j);
  return cta.a;
 }).catch(e=>{
  if(cta===conta&&e.st>=400&&e.st<500){cta=null;guardaConta();contaUI()}
  return null;
 }).finally(()=>{if(renovacao?.conta===conta)renovacao=null});
 renovacao={conta,promessa};
 return promessa;
}
const api=async(tab,q,o={},id)=>{const tk=await token();if(id&&(!tk||cta?.id!==id))throw Error('sessao');const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(BASE+'/rest/v1/'+tab+q,{...o,signal:c.signal,headers:{apikey:ONLINE.chave,...(tk?{Authorization:'Bearer '+tk}:ONLINE.chave.startsWith('eyJ')?{Authorization:'Bearer '+ONLINE.chave}:{}),'Content-Type':'application/json',...o.headers}});if(!r.ok)throw Object.assign(Error(r.status),{st:r.status});return r}finally{clearTimeout(t)}};
const dados=()=>{const d={...sv};delete d.som;return d};
let tSobe=0;const sobe=(fica)=>{clearTimeout(tSobe);if(!cta||!temNet())return;const corpo=JSON.stringify({dados:dados(),atualizado:new Date().toISOString()});
 if(fica&&cta.a&&Date.now()/1000<cta.x){fetch(BASE+'/rest/v1/contas?id=eq.'+cta.id,{method:'PATCH',keepalive:true,headers:{apikey:ONLINE.chave,Authorization:'Bearer '+cta.a,'Content-Type':'application/json',Prefer:'return=minimal'},body:corpo}).catch(()=>{});return}
 api('contas','?id=eq.'+cta.id,{method:'PATCH',body:corpo,headers:{Prefer:'return=minimal'}}).catch(()=>{})};
aoSalvar=()=>{if(cta){clearTimeout(tSobe);tSobe=setTimeout(sobe,4000)}};
addEventListener('pagehide',()=>{if(tSobe)sobe(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&tSobe)sobe(true)});
/* troca o progresso do aparelho pelo da nuvem e recarrega o jogo */
const usaNuvem=d=>{trava=true;try{localStorage.setItem('corre-capi',JSON.stringify({...d,som:sv.som,nick:cta.n}))}catch(e){}location.reload()};
async function puxa(){/* ao abrir: pega o mais novo entre o aparelho e a nuvem */
 if(!cta||!temNet())return;try{const r=await(await api('contas','?select=nick,dados&id=eq.'+cta.id)).json();if(!r.length){await api('contas','',{method:'POST',body:JSON.stringify({nick:cta.n,dados:dados()}),headers:{Prefer:'return=minimal'}});return}
 const d=r[0].dados||{};if((d.atu||0)>(sv.atu||0)+1000)usaNuvem(d);else if((sv.atu||0)>(d.atu||0)+1000)sobe()}catch(e){}}
async function entra2(novo){const n=$('cn').value.trim(),s=$('cs').value,er=$('ce');er.textContent='';
 if(!NICK.test(n)){er.textContent='O nick precisa ter de 3 a 12 letras, números ou _ (sem espaço nem acento).';$('cn').focus();return}
 if(s.length<6){er.textContent='A senha precisa de pelo menos 6 caracteres.';$('cs').focus();return}
 if(!temNet()){er.textContent='Contas desligadas neste jogo.';return}
 for(const b of['ce1','cc'])$(b).disabled=true;er.textContent=novo?'Criando a cta…':'Entrando…';
 try{const email=n.toLowerCase()+'@'+DOMC,j=await auth(novo?'/signup':'/token?grant_type=password',{email,password:s});
  if(!j.access_token)throw Object.assign(Error('confirmar'),{cod:'confirmar'});
  cta={n};sessao(j);$('cs').value='';
  const r=await(await api('contas','?select=nick,dados&id=eq.'+cta.id)).json();
  if(r.length){cta.n=r[0].nick;guardaConta();const d=r[0].dados||{};if(Object.keys(d).length){usaNuvem(d);return}sobe()}
  else await api('contas','',{method:'POST',body:JSON.stringify({nick:n,dados:dados()}),headers:{Prefer:'return=minimal'}});
  sv.nick=cta.n;salva();er.textContent='';contaUI()}
 catch(e){cta=null;guardaConta();const c=String(e.cod||'')+' '+e.message;
  er.textContent=/already|exists|registered/i.test(c)?'Esse nick já tem dono. Se a conta é sua, toque em Entrar.':/invalid_credentials|invalid login/i.test(c)?'Nick ou senha errados.':/weak|password/i.test(c)?'Senha fraca demais. Use pelo menos 6 caracteres.':/confirmar|not.confirmed/i.test(c)?'A conta precisa de confirmação por e-mail. O dono do jogo precisa desligar isso no Supabase.':/rate|too many/i.test(c)?'Muitas tentativas. Espere um pouco e tente de novo.':e.st==23505||e.st==409?'Esse nick já tem dono.':'Não deu certo. Confira a internet e tente de novo.'}
 finally{for(const b of['ce1','cc'])$(b).disabled=false}}
/* ---------- corrida x1: sala por código no tempo real do Supabase ----------
   Todos recebem a mesma semente, então a pista é igual. Cada um manda a posição 4 vezes por segundo
   e vê os outros como fantasmas; um não esbarra no outro. Ganha quem for mais longe. */
const xTop=()=>'realtime:x1-'+X.sala,eu1=()=>cta?cta.n:'';
const xEnvia=(event,payload,topic)=>{if(X.ws&&X.ws.readyState==1)X.ws.send(JSON.stringify({topic:topic||xTop(),event,payload,ref:String(++X.ref),join_ref:'1'}))};
const xBc=(ev,p)=>xEnvia('broadcast',{type:'broadcast',event:ev,payload:p});
function xLimpaF(){for(const n in X.fant){const F=X.fant[n];sc.remove(F.g);F.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}X.fant={};$('x1h').hidden=true}
function xExpulsa(n){if(!xDono())return;X.ban.add(n);xBc('expulsa',{n,por:eu1()});delete X.pres[n];X.pronto.delete(n);xLista()}
function xSai(){X.ban=new Set();X.esp='';X.modo='normal';X.ev=true;clearInterval(X.hb);clearInterval(X.iv);const w=X.ws;X.ws=null;if(w){w.onclose=null;try{if(w.readyState==1)w.send(JSON.stringify({topic:xTop(),event:'phx_leave',payload:{},ref:'9',join_ref:'1'}));w.close()}catch(e){}}X.sala='';X.pres={};X.pronto=new Set();X.jog={};X.ids=[];X.emJogo=false;xLimpaF()}
const xOrdem=()=>Object.values(X.pres).sort((a,b)=>a.t-b.t||(a.n<b.n?-1:1)),xDono=()=>{const o=xOrdem();return o.length&&o[0].n==eu1()};
function xTela(){carregaTags().then(()=>{if(X.sala)xLista()});const ok=!!cta,naSala=!!X.sala;$('xo').hidden=ok;$('xa').hidden=!ok||naSala;$('xb').hidden=!naSala;if(naSala)xLista()}
function xLista(){if(!X.sala)return;$('xcod').textContent=X.sala;const o=xOrdem(),d=xDono(),me=eu1();if(o.some(p=>p.sk===idZuri))carregaZuri();
 $('xl').replaceChildren(...o.map((p,i)=>{const li=document.createElement('li');if(p.n==me)li.className='eu';const a=document.createElement('b'),b=document.createElement('span');a.textContent=limpo(p.n)+(i==0?' (dono)':'');comTag(a,p.n);b.textContent=X.pronto.has(p.n)?'na sala':'correndo';li.append(a,b);if(d&&p.n!=me){const r=document.createElement('button');r.textContent='Remover';r.onclick=()=>xExpulsa(p.n);li.append(r)}return li}));
 $('xm').hidden=!d;$('xm').textContent='Modo: '+(X.modo=='nocoin'?'No coin':'Normal')+' (trocar)';$('xev').hidden=!d||!evOn();$('xev').textContent='Evento Desenho Antigo: '+(X.ev?'ligado':'desligado')+' (trocar)';$('xmd').textContent=(evOn()?(X.ev?'Com o evento (filtro, jazz e chefão). ':'Sem o evento. '):'')+(X.modo=='nocoin'?'Modo No coin: pegou moeda, perdeu! Sem itens na pista.':'Modo normal: ganha quem for mais longe.');
 const prontos=o.filter(p=>X.pronto.has(p.n)).length;$('xg').hidden=!d;$('xg').disabled=prontos<2;
 $('xs').textContent=o.length<2?'Esperando alguém entrar com o código…':!d?'Esperando o dono da sala começar…':prontos<2?'Esperando os outros voltarem para a sala…':`${Math.min(10,prontos)} jogadores prontos. Pode começar!`}
function xEntra(cod){xSai();X.sala=cod;X.t0=Date.now();$('xe').textContent='Entrando na sala…';xTela();
 const ws=new WebSocket(BASE.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(ONLINE.chave)+'&vsn=1.0.0');X.ws=ws;
 ws.onopen=()=>{X.ref=0;xEnvia('phx_join',{config:{broadcast:{self:false},presence:{key:eu1()},private:false}});X.hb=setInterval(()=>xEnvia('heartbeat',{},'phoenix'),25000)};
 ws.onclose=()=>{if(X.ws===ws){xSai();$('xe').textContent='A conexão com a sala caiu.';if(!$('x1').hidden)xTela()}};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.topic!==xTop()||X.ws!==ws)return;const P=m.payload||{};
  if(m.event=='phx_reply'&&m.ref=='1'){if(P.status!='ok'){$('xe').textContent='Não deu para entrar na sala.';xSai();xTela();return}
   xEnvia('presence',{type:'presence',event:'track',payload:{n:eu1(),sk:sv.sk|0,t:X.t0}});X.pronto.add(eu1());xBc('pronto',{n:eu1()});
   setTimeout(()=>{if(X.ws!==ws)return;const n=Object.keys(X.pres).length;if(n>10){xSai();$('xe').textContent='Essa sala já está cheia (10 jogadores).';xTela()}else if(n<2&&X.criou!==cod){xSai();$('xe').textContent='Não achei ninguém nessa sala. Confira o código.';xTela()}else{$('xe').textContent='';xLista()}},1800);return}
  if(m.event=='presence_state'||m.event=='presence_diff'){const J=m.event=='presence_state'?P:P.joins||{},L=m.event=='presence_diff'?P.leaves||{}:{};
   for(const k in L){delete X.pres[k];X.pronto.delete(k);if(X.jog[k]&&!X.jog[k].fim)X.jog[k].saiu=true}
   let novo=false;for(const k in J){const mt=(J[k].metas||[])[0];if(mt&&mt.n){if(!X.pres[k])novo=true;X.pres[k]={n:limpo(mt.n),sk:mt.sk|0,t:+mt.t||0}}}
   if(novo&&X.pronto.has(eu1())&&!$('x1').hidden)xBc('pronto',{n:eu1()});if(novo&&xDono()){xBc('modo',{m:X.modo,ev:X.ev,por:eu1()});for(const k in J)if(X.ban.has(limpo(k)))xBc('expulsa',{n:limpo(k),por:eu1()})}xLista();return}
  if(m.event!='broadcast')return;const ev=P.event,d=P.payload||{},n=limpo(d.n);
  const dono0=xOrdem()[0],doDono=dono0&&limpo(d.por)==dono0.n;
  if(ev=='pronto'&&n){X.pronto.add(n);xLista()}
  else if(ev=='modo'&&doDono){X.modo=d.m=='nocoin'?'nocoin':'normal';if('ev'in d)X.ev=!!d.ev;xLista()}
  else if(ev=='expulsa'&&doDono&&n==eu1()){const sala=X.sala;xSai();if(G.x1&&G.e!='menu'){menu()}tela2('x1');xTela();$('xe').textContent='O dono da sala '+sala+' te removeu.'}
  else if(ev=='inicio'&&Array.isArray(d.ids)){const ids=d.ids.map(limpo).slice(0,10);ids.forEach(i=>X.pronto.delete(i));if(ids.includes(eu1())&&!$('x1').hidden&&!X.emJogo){X.modo=d.modo=='nocoin'?'nocoin':'normal';if('ev'in d)X.ev=!!d.ev;xCorre(d.seed|0,ids)}else xLista()}
  else if(ev=='pos'&&X.jog[n]&&!X.jog[n].fim){const j=X.jog[n];j.d=+d.d||0;j.x=cl(+d.x||0,-5,5);j.y=cl(+d.y||0,0,12);j.r=!!d.r;j.v=cl(+d.v||0,0,60);j.ts=performance.now()}
  else if(ev=='fim'&&X.jog[n]){const j=X.jog[n];j.fim=true;j.dF=+d.d||j.d;xPlacar()}};
 X.iv=setInterval(xTick,250)}
function xCorre(seed,ids){X.emJogo=true;X.ids=ids;X.jog={};ids.forEach(n=>X.jog[n]={d:0,x:0,y:0,r:false,v:0,ts:performance.now(),fim:false,saiu:false,dF:0});
 Object.assign(ADM,admPadrao);liga();G.pago=0;G.treino=false;comeca();G.adm=false;G.x1=true;G.x1nc=X.modo=='nocoin';G.x1ev=X.ev;G.brng=semente(seed^0x5bd1e995);X.esp='';RG=semente(seed);evAplica();fila.length=0;conta();xMontaF();$('x1h').hidden=false}
function xLobby(){X.esp='';X.emJogo=false;xLimpaF();menu();tela2('x1');X.pronto.add(eu1());xBc('pronto',{n:eu1()});xTela()}
/* fantasma: cópia transparente do personagem do outro jogador, com o nick em cima */
function xMontaF(){xLimpaF();const me=eu1();
 for(const n of X.ids){if(n==me)continue;const sk=X.pres[n]?X.pres[n].sk:0;const zc=sk===idZuri&&zuri?clonaZuri():null;if(!zc)veste(sk!==idMiku&&LOOK[sk]?sk:0);const c=zc?new T.Group().add(zc.c):corpo.clone(true),mc={};if(zc)c.position.y=-MEIO;
  c.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();const u=o.material.uuid;if(!mc[u]){const q=o.material.clone();q.transparent=true;q.opacity=.55;q.depthWrite=false;mc[u]=q}o.material=mc[u]}});
  const g=new T.Group(),gi=new T.Group();gi.position.y=MEIO;gi.add(c);g.add(gi);g.scale.setScalar(.82);
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');x.font='800 36px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=9;x.strokeStyle='#23304a';x.strokeText(n,128,46);x.fillStyle='#fff';x.fillText(n,128,46);
  const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,transparent:true}));sp.scale.set(1.9,.48,1);sp.position.y=2.7;sp.renderOrder=9;g.add(sp);
  sc.add(g);X.fant[n]={g,gi,x:0,y:0,d:0,mix:zc&&zc.mix}}
 veste(LOOK[sv.sk]?sv.sk:0)}
function xDesenha(dt){if(!G.x1)return;
 if(G.e=='esp'){const F=X.fant[X.esp],j=X.jog[X.esp];if(!F||!j||j.fim||j.saiu){xAssiste(0);if(G.e!='esp')return}else{
  G.d=F.d;G.x=F.x;G.y=F.y;G.v=j.v||G.v;while(G.ger<G.d+155)gera();G.obs=G.obs.filter(o=>{if(o.s+o.l-G.d<-13){larga(o.m);if(o.r)larga(o.r);return false}return true});G.moe=G.moe.filter(m=>m.s-G.d>-11);
  G.itens=G.itens.filter(i=>{if(i.s-G.d<-11){PW[i.k].m.visible=false;return false}return true});capi.visible=false;somb.visible=false;siri.visible=false;$('xed').textContent=fmt(j.d)+' m'}}const now=performance.now(),k=Math.min(1,dt*10);
 for(const n in X.fant){const F=X.fant[n],j=X.jog[n];if(!j)continue;if(F.mix)F.mix.update(dt);const td=j.d+(j.fim?0:Math.min(1,(now-j.ts)/1000)*j.v);F.d=Math.abs(td-F.d)>30?td:F.d+(td-F.d)*k;F.x+=(j.x-F.x)*k;F.y+=(j.y-F.y)*k;
  const z=-(F.d-G.d);F.g.visible=!j.fim&&!j.saiu&&z<7&&z>-230;if(G.e=='esp'&&n==X.esp){F.g.position.set(F.x,F.y,0);F.gi.scale.y+=((j.r?.55:1)-F.gi.scale.y)*k;continue}F.g.position.set(F.x,F.y,z);F.gi.scale.y+=((j.r?.55:1)-F.gi.scale.y)*k;F.gi.rotation.x=Math.sin(now/95+n.length)*.05}}
const xDist=n=>{const j=X.jog[n];return n==eu1()?(j&&j.fim?j.dF:G.d):j?(j.fim?j.dF:j.d):0};
function xTick(){if(!X.sala||!G.x1||!X.emJogo)return;const me=eu1(),j=X.jog[me];
 X.k=(X.k||0)+1;const cada=X.ids.length>7?3:X.ids.length>4?2:1;if(G.e=='corre'&&j&&X.k%cada==0){xBc('pos',{n:me,d:Math.round(G.d*10)/10,x:Math.round(G.x*100)/100,y:Math.round(G.y*100)/100,r:G.rol>0,v:Math.round(G.v)});j.d=G.d}
 if(G.e=='esp'){const j=X.jog[X.esp];if(j)$('xed').textContent=fmt(j.d)+' m'}
 if(G.e=='corre'||G.e=='pausa'||G.e=='conta'||G.e=='cai'){const ls=X.ids.slice().sort((a,b)=>xDist(b)-xDist(a));$('x1h').replaceChildren(...ls.map((n,i)=>[n,i]).filter(([n,i])=>i<5||n==me).map(([n,i])=>{const dv=document.createElement('div');if(n==me)dv.className='eu';const a=document.createElement('span'),b=document.createElement('span');a.textContent=`${i+1}º ${n==me?'Você':n}`;comTag(a,n);const jj=X.jog[n];b.textContent=jj&&jj.saiu?'saiu':jj&&jj.fim?'caiu':fmt(xDist(n))+' m';dv.append(a,b);return dv}))}
 if(G.e=='fim')xPlacar()}
/* espectador: depois de perder, a câmera segue quem ainda está correndo (a pista é a mesma, então dá para mostrar tudo) */
const xVivos=()=>X.ids.filter(n=>n!=eu1()&&X.jog[n]&&!X.jog[n].fim&&!X.jog[n].saiu&&X.fant[n]);
function xAssiste(passo){const v=xVivos();if(!v.length){X.esp='';G.e='fim';tela2('fim');xPlacar();return}
 const i=v.indexOf(X.esp);X.esp=v[((i<0?0:i+passo)%v.length+v.length)%v.length];for(const n in X.fant)X.fant[n].g.traverse(o=>{if(o.isMesh)o.material.opacity=n==X.esp?1:.55});
 G.e='esp';G.pw={};G.tk=null;G.des=0;G.vy=0;tela2('esp');$('xen').textContent='Assistindo: '+X.esp;$('xnx').hidden=v.length<2}
function xFim(){const me=eu1(),j=X.jog[me];if(j){j.fim=true;j.dF=G.d}xBc('fim',{n:me,d:Math.round(G.d*10)/10});X.fimEm=Date.now()+60000;
 $('x1h').hidden=true;$('br').hidden=true;$('rn').hidden=true;$('ft').textContent=G.x1nc?'No coin x1':'Corrida x1';$('bd').textContent='Voltar para a sala';$('x1p').hidden=false;xPlacar()}
function xPlacar(){if(!G.x1||G.e!='fim'||!X.ids.length)return;const me=eu1(),ls=X.ids.slice().sort((a,b)=>xDist(b)-xDist(a)),fimT=ls.every(n=>{const j=X.jog[n];return!j||j.fim||j.saiu})||Date.now()>X.fimEm;
 let bt=null;if(!fimT&&xVivos().length){bt=document.createElement('button');bt.className='p';bt.textContent='Assistir quem está correndo';bt.onclick=()=>xAssiste(0)}
 const h=document.createElement('p');h.textContent=fimT?(ls[0]==me?'Você venceu! 🏆':ls[0]+' venceu!'):'Esperando os outros terminarem…';
 const ol=document.createElement('ol');ol.className='xl';ol.append(...ls.map((n,i)=>{const li=document.createElement('li');if(n==me)li.className='eu';const a=document.createElement('b'),b=document.createElement('span'),j=X.jog[n];a.textContent=`${i+1}º ${n==me?n+' (você)':n}`;comTag(a,n);b.textContent=fmt(xDist(n))+' m'+(j&&j.saiu?' (saiu)':j&&!j.fim&&!fimT?' correndo':'');li.append(a,b);return li}));
 $('x1p').replaceChildren(...(bt?[h,ol,bt]:[h,ol]))}
const xCodigo=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<4;i++)c+=A[Math.random()*A.length|0];return c};
function contaUI(){const ok=!!cta;$('cf').hidden=ok;$('cl').hidden=!ok;$('ci').textContent=ok?`Você está na conta ${cta.n}. Seu progresso é salvo na nuvem sozinho.`:'';if(ok){const t=tagEl(cta.n);if(t)$('ci').append(' Cargo: ',t)}$('bco').textContent=ok?'Conta: '+cta.n:'Conta'}
const tempo=s=>{s=Math.max(0,+s||0);const d=Math.floor(s*10+1e-6),m=Math.floor(d/600),q=d%600;return m?m+':'+String(Math.floor(q/10)).padStart(2,'0')+','+q%10:Math.floor(q/10)+','+q%10+' s'};
/* um apelido aparece uma vez só no ranking, com o melhor tempo dele */
const chave=n=>limpo(n).toLowerCase(),melhor=l=>{const b=new Map();for(const p of l){const k=chave(p.n);if(!k)continue;if(!b.has(k)||+p.m>+b.get(k).m)b.set(k,p)}return[...b.values()].sort((a,b)=>b.m-a.m)};
sv.rankT=melhor(sv.rankT||[]).slice(0,10);
const entra=m=>temNet()||sv.rankT.length<10||m>sv.rankT[sv.rankT.length-1].m;
/* tags de cargo (ADM / Influencer) do lado do nick; a lista vem do servidor e fica guardada 1 minuto */
let TAGS={},tagsT=0;
async function carregaTags(forca){if(!temNet()||!forca&&Date.now()-tagsT<6e4)return;tagsT=Date.now();try{const t=await(await api('rpc/beco_tags','',{method:'POST',body:'{}'})).json();if(t&&typeof t=='object'&&!Array.isArray(t)){TAGS=t;contaUI()}}catch(e){tagsT=0}}
function tagEl(n){const k=TAGS[String(n||'').toLowerCase()];if(k!='adm'&&k!='inf')return null;const t=document.createElement('span');t.className='tag '+k;t.textContent=k=='adm'?'ADM':'Influencer';return t}
const comTag=(el,n)=>{const t=tagEl(n);if(t)el.append(t);return el};
const lista=(l,eu)=>{$('rl').replaceChildren(...l.map((p,i)=>{const li=document.createElement('li');if(eu&&chave(p.n)==chave(eu.n))li.className='eu';[i+1,limpo(p.n)||'Sem nome',tempo(p.m)].forEach((t,j)=>{const b=document.createElement('b');b.textContent=t;if(j==1)comTag(b,p.n);li.append(b)});return li}))};
let consultaRank = 0;
async function ranking(eu) {
 const consulta = ++consultaRank;
 tela2('rank');
 const vazio = 'Ninguém ainda. Fique 5 segundos ou mais sem pegar moeda!';
 const local = () => lista(melhor(sv.rankT), eu);
 if (!temNet()) {
  local();
  $('rs').textContent = sv.rankT.length ? 'Quem ficou mais tempo sem pegar moeda neste aparelho.' : vazio;
  return;
 }
 $('rl').replaceChildren();
 $('rs').textContent = 'Buscando o ranking…';
 const atual = () => consulta === consultaRank && !$('rank').hidden;
 try {
  const [recordes] = await Promise.all([rankRpc('beco_ranking_lista'), carregaTags()]);
  if (!atual()) return;
  lista(recordes, eu);
  $('rs').textContent = recordes.length ? 'Os melhores tempos registrados no ranking mundial.' : vazio;
 } catch (e) {
  if (!atual()) return;
  local();
  $('rs').textContent = 'Ranking mundial indisponível. Mostrando só os tempos deste aparelho.';
 }
}
$('bk').onclick=()=>ranking();$('bco').onclick=()=>{contaUI();carregaTags();$('ce').textContent='';tela2('conta')};$('cv').onclick=()=>menu();$('cf').onsubmit=e=>{e.preventDefault();entra2(false)};$('cc').onclick=()=>entra2(true);$('cx').onclick=()=>{sobe(true);cta=null;if(miku){if(miku.modelo.parent)miku.modelo.parent.remove(miku.modelo);miku=null;delete ret[idMiku];veste(0)}guardaConta();contaUI()};$('bco').hidden=!temNet();contaUI();setTimeout(()=>carregaTags(),1500);const progressoInicial=puxa();
/* ---------- códigos promocionais ---------- */
const codigoRpc=async(id,nome,corpo={})=>(await api('rpc/'+nome,'',{method:'POST',body:JSON.stringify(corpo)},id)).json();
async function carregaMiku(id){
 if(mikuAtiva())return true;
 if(mikuPedido?.id===id)return mikuPedido.promessa;
 const promessa=(async()=>{
  const dados=await codigoRpc(id,'beco_miku_modelo');
  if(typeof dados!=='string'||cta?.id!==id)return false;
  if(!mikuLoader)mikuLoader=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.integrity='sha384-fljlqkjWlmSFjkESkQvm77heIZpoWmXEOzlCA7kOpGUH+95Zk0yGfQieWM2q136E';
   s.src='GLTFLoader.js';
   s.onload=resolve;
   s.onerror=()=>{mikuLoader=null;s.remove();reject(Error('GLTFLoader'))};
   document.head.append(s);
  });
  await mikuLoader;
  const bytes=Uint8Array.from(atob(dados),c=>c.charCodeAt(0));
  const gltf=await new Promise((resolve,reject)=>new T.GLTFLoader().parse(bytes.buffer,'',resolve,reject));
  if(cta?.id!==id)return false;
  miku={id,...preparaMiku(gltf.scene,T)};
  if(!trava&&sv.sk===idMiku)veste(idMiku);
  return true;
 })();
 mikuPedido={id,promessa};
 try{return await promessa}finally{if(mikuPedido?.promessa===promessa)mikuPedido=null}
}
const codigoNormalizado=id=>$(id).value.trim().toUpperCase();
LOOK.forEach((skin,i)=>{if(i!==idMiku&&(skin.codigo||skin.p>0||skin.evento))$('cpSkin').add(new Option(skin.n,i))});
const mensagensCodigo={
 invalido:'Confira o código e tente de novo.',
 ja_resgatado:'Você já resgatou esse código nesta conta.',
 sem_conta:'Entre na sua conta para resgatar.',
 sem_permissao:'Sua conta não tem permissão para criar códigos.',
 ja_existe:'Esse código já existe.',
 esgotado:'Esse código já foi usado pelo número máximo de pessoas.',
 key_usada:'Essa key já foi usada por outra conta.',
 nao_achou:'Não achei nenhuma conta com esse nick.',
 nao_influencer:'Essa conta não é influencer. Mande uma key de influencer para ela primeiro.',
 muitos:'Você chegou no máximo de códigos que o dono liberou.',
 muitos_avisos:'Calma! No máximo 10 avisos por hora.'
};
const falhaCodigo='Não foi possível conectar ao serviço de códigos. Tente de novo.';
function aplicaPremios(id,estado){
 if(cta?.id!==id||trava)return;
 // Cada versão do progresso guarda o total que já incorporou do histórico de resgates.
 const aplicados=sv.premiosCodigos||{},anterior=aplicados[id]||{moedas:0,pranchas:0};
 const {moedas,pranchas,skins=[]}=estado;
 const novas=skins.filter(i=>(LOOK[i]?.codigo||LOOK[i]?.p>0||LOOK[i]?.evento)&&!sv.tem.includes(i));
 const novasMoedas=Math.max(0,moedas-anterior.moedas),novasPranchas=Math.max(0,pranchas-anterior.pranchas);
 const novaPrancha=estado.prancha_yatta&&!sv.temPranchaYatta;
 if(!novas.length&&!novasMoedas&&!novasPranchas&&!novaPrancha)return;
 if(novaPrancha)sv.temPranchaYatta=true;
 sv.tem.push(...novas);
 sv.moedas+=novasMoedas;
 sv.pr+=novasPranchas;
 sv.premiosCodigos={...aplicados,[id]:{moedas:anterior.moedas+novasMoedas,pranchas:anterior.pranchas+novasPranchas}};
 salva();
}
async function atualizaCodigos(){
 const id=cta?.id;
 if(!id)return;
 await progressoInicial;
 if(cta?.id!==id||trava)return;
 const estado=await codigoRpc(id,'beco_codigos_estado');
 aplicaPremios(id,estado);
 if(cta?.id===id&&sv.sk===idMiku&&estado.skins?.includes(idMiku)&&!mikuAtiva())
  carregaMiku(id).catch(()=>{});
 if(cta?.id===id)return estado;
}
const premiosInicio=atualizaCodigos().then(estado=>{if(estado&&!$('menu').hidden&&G.e==='menu')menu()}).catch(()=>{});
let acessoPainel=null;
$('bcp').hidden=!temNet();
$('bcp').onclick=()=>{
 const id=cta?.id;
 tela2('codigos');
 $('cpLogin').hidden=!!id;
 $('cpResgate').hidden=!id;
 $('cpResposta').textContent='';
 if(!id){$('cpConta').focus();return}
 $('cpCodigo').focus();
};
$('cpConta').onclick=()=>$('bco').click();
/* ---------- painéis de ADM e de influencer ---------- */
function mostraPaineis(id,estado){
 if(cta?.id!==id)return;
 const dono=estado?.dono===true;
 acessoPainel={id,dono,admin:estado?.admin===true||dono,influencer:estado?.influencer===true||dono};
 $('cpAbrirDono').hidden=!dono;
 $('cpAbrirAdmin').hidden=!acessoPainel.admin||dono;
 $('cpAbrirInf').hidden=!acessoPainel.influencer;
}

async function atualizaAcessoPaineis(){
 const id=cta?.id;
 if(acessoPainel?.id!==id){
  acessoPainel=null;
  $('cpAbrirDono').hidden=true;
  $('cpAbrirAdmin').hidden=true;
  $('cpAbrirInf').hidden=true;
 }
 if(!id)return;
 try{mostraPaineis(id,await atualizaCodigos())}
 catch(e){mostraPaineis(id,null)}
}
function telaCodigos(painel){
 $('cpAdmin').hidden=painel==='influencer';
 $('cpKeyAdm').hidden=painel!=='dono';
 $('cpPermissoesDono').hidden=painel!=='dono';
 $('cpMikuMsg').textContent='';
 mostraZuriDono();
 $('cpInf').hidden=painel!=='influencer';
 $('cpLista').hidden=!painel;
 $('cpTitulo').textContent={dono:'Painel do Dono',admin:'Painel de ADM',influencer:'Painel de Influencer'}[painel];
 tela2('paineisCargos');
}
async function abrePainelCodigos(painel){
 const id=cta?.id;
 if(!id||acessoPainel?.id!==id||!acessoPainel[painel])return;
 try{
  const estado=await atualizaCodigos();
  if($('mais').hidden||cta?.id!==id)return;
  mostraPaineis(id,estado);
  if(!acessoPainel[painel])return;
  $('cpCriado').textContent='';
  $('cpInfMsg').textContent='';
  $('cpKeyBox').hidden=true;
  $('cpKey').textContent='';
  $('cpKeyMsg').textContent='';
  $('cpTiraMsg').textContent='';
  $('cpMeus').replaceChildren();
  $('cpMeusVazio').hidden=true;
  telaCodigos(painel);
  $('cpAvMsg').textContent='';$('cpLimMsg').textContent='';configInf(id,painel);
  $(painel==='influencer'?'cpInfCod':'cpNovo').focus();
  meusCodigos(id);
 }catch(e){
  if(cta?.id===id&&!$('mais').hidden)$('mrec').textContent='Não foi possível abrir o painel. Tente de novo.';
 }
}
/* ---------- avisos para todos ---------- */
let avAtual=null,avCorreT=0,avCorreVisto=null;
async function buscaAviso(){if(!temNet()||document.hidden)return;try{const a=await(await api('rpc/beco_aviso_atual','',{method:'POST',body:'{}'})).json();const novo=a&&a.id?a:null;if((novo&&novo.id)!==(avAtual&&avAtual.id)){avAtual=novo;avTela()}}catch(e){}}
function avTela(n){const el=$('aviso');if(!el)return;n=n||(G.e=='corre'?'corre':'');const a=avAtual;
 if(!a||a.id==sv.avFechado||Date.parse(a.expira)<Date.now()){el.hidden=true;return}
 $('avDe').replaceChildren((a.cargo=='dono'?'📢 Aviso do dono':'📢 Aviso da staff')+(a.nick?' · '+a.nick:''));
 $('avT').textContent=a.texto;
 const corre=n=='corre';el.classList.toggle('corre',corre);clearTimeout(avCorreT);
 // na corrida aparece só uma vez, por 8 s, para não atrapalhar
 if(corre){if(avCorreVisto==a.id){el.hidden=true;return}avCorreVisto=a.id;avCorreT=setTimeout(()=>{el.hidden=true},8000)}
 el.hidden=false}
$('avX').onclick=()=>{if(avAtual){sv.avFechado=avAtual.id;salva()}$('aviso').hidden=true};
setTimeout(buscaAviso,2000);setInterval(buscaAviso,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)buscaAviso()});
$('cpAviso').onsubmit=async e=>{e.preventDefault();const id=cta?.id;if(!id||acessoPainel?.id!==id||!acessoPainel.admin)return;
 const t=$('cpAvTexto').value.trim();if(!t)return;$('cpAvMsg').textContent='Mandando…';
 try{const r=await codigoRpc(id,'beco_aviso_enviar',{p_texto:t,p_minutos:+$('cpAvDur').value});if(cta?.id!==id)return;
  if(r=='ok'){$('cpAvMsg').textContent='Aviso no ar! Todo mundo vê em até 30 segundos.';$('cpAvTexto').value='';sv.avFechado=null;buscaAviso()}
  else $('cpAvMsg').textContent=mensagensCodigo[r]||falhaCodigo}
 catch(e){if(cta?.id===id)$('cpAvMsg').textContent='Não deu para mandar. Rode o SQL novo de avisos no Supabase.'}};
$('cpAvApaga').onclick=async()=>{const id=cta?.id;if(!id||acessoPainel?.id!==id||!acessoPainel.admin)return;$('cpAvMsg').textContent='Tirando…';
 try{const r=await codigoRpc(id,'beco_aviso_apagar');if(cta?.id!==id)return;$('cpAvMsg').textContent=r=='ok'?'Aviso tirado da tela.':mensagensCodigo[r]||falhaCodigo;if(r=='ok'){avAtual=null;avTela()}}
 catch(e){if(cta?.id===id)$('cpAvMsg').textContent=falhaCodigo}};
/* ---------- limites dos códigos de influencer (o dono configura) ---------- */
const skinsPremio=()=>LOOK.map((l,i)=>[l,i]).filter(([l,i])=>i>0&&i!==idZuri&&(l.codigo||l.p>0||l.evento));
$('cpLimSkins').replaceChildren(...skinsPremio().map(([l,i])=>{const lb=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=i;lb.append(c,' '+l.n);return lb}));
let cfgInf=null;
async function configInf(id,painel){
 try{const c=await codigoRpc(id,'beco_inf_config');if(cta?.id!==id||!c)return;cfgInf=c;
  if(painel=='dono'){$('cpLimMoedas').value=c.max_moedas;$('cpLimPranchas').value=c.max_pranchas;$('cpLimPessoas').value=c.max_pessoas;$('cpLimCodigos').value=c.max_codigos;
   for(const x of $('cpLimSkins').querySelectorAll('input'))x.checked=(c.skins||[]).includes(+x.value);$('cpLimYatta').checked=!!c.prancha_yatta}
  if(painel=='influencer'){
   $('cpInfMaxM').textContent=fmt(c.max_moedas);$('cpInfMoedas').max=c.max_moedas;$('cpInfMaxP').textContent=c.max_pranchas;$('cpInfPranchas').max=c.max_pranchas;
   $('cpInfMaxL').textContent=fmt(c.max_pessoas);$('cpInfLimite').max=c.max_pessoas;
   if(+$('cpInfMoedas').value>c.max_moedas)$('cpInfMoedas').value=c.max_moedas;if(+$('cpInfLimite').value>c.max_pessoas)$('cpInfLimite').value=c.max_pessoas;
   const sk=(c.skins||[]).filter(i=>LOOK[i]);$('cpInfSkin').replaceChildren(new Option('Sem skin',''),...sk.map(i=>new Option(LOOK[i].n,i)));$('cpInfSkin').hidden=$('cpInfSkinL').hidden=!sk.length;
   $('cpInfYattaL').hidden=!c.prancha_yatta;if(!c.prancha_yatta)$('cpInfYatta').checked=false;
   $('cpInfRegras').textContent='Você já tem '+c.meus+' de '+c.max_codigos+' códigos.'}
 }catch(e){}
}
$('cpLim').onsubmit=async e=>{e.preventDefault();const id=cta?.id;if(!id||acessoPainel?.id!==id||!acessoPainel.dono)return;$('cpLimMsg').textContent='Salvando…';
 const skins=[...$('cpLimSkins').querySelectorAll('input:checked')].map(x=>+x.value);
 try{const r=await codigoRpc(id,'beco_inf_config_salvar',{p_moedas:$('cpLimMoedas').valueAsNumber,p_pranchas:$('cpLimPranchas').valueAsNumber,p_pessoas:$('cpLimPessoas').valueAsNumber,p_codigos:$('cpLimCodigos').valueAsNumber,p_skins:skins,p_yatta:$('cpLimYatta').checked});
  if(cta?.id!==id)return;$('cpLimMsg').textContent=r=='ok'?'Limites salvos! Já valem para os próximos códigos dos influencers.':mensagensCodigo[r]||falhaCodigo}
 catch(e){if(cta?.id===id)$('cpLimMsg').textContent='Não deu para salvar. Rode o SQL novo de limites no Supabase.'}};
$('cpAbrirDono').onclick=()=>abrePainelCodigos('dono');
$('cpAbrirAdmin').onclick=()=>abrePainelCodigos('admin');
$('cpAbrirInf').onclick=()=>abrePainelCodigos('influencer');
async function meusCodigos(id){
 try{
  const l=await codigoRpc(id,'beco_meus_codigos');
  if(cta?.id!==id||!Array.isArray(l))return;
  $('cpMeusVazio').hidden=l.length>0;
  $('cpMeus').replaceChildren(...l.map(c=>{
   const li=document.createElement('li'),b=document.createElement('b'),sm=document.createElement('small'),bt=document.createElement('button');
   b.textContent=c.codigo;
   const pr=[];if(c.moedas)pr.push(fmt(c.moedas)+' moedas');if(c.pranchas)pr.push(c.pranchas+(c.pranchas==1?' prancha':' pranchas'));if(c.skin!=null&&LOOK[c.skin])pr.push('skin '+LOOK[c.skin].n);if(c.prancha_yatta)pr.push('prancha YATTA');
   sm.textContent=pr.join(' + ')+' · usado por '+fmt(c.usados)+(c.limite?' de '+fmt(c.limite)+' pessoas':' pessoas (sem limite)');
   bt.type='button';bt.textContent='Copiar';bt.onclick=()=>copia(c.codigo,bt);
   li.append(b,sm,bt);return li}));
 }catch(e){}
}
/* o dono libera a Zuri Volt só na própria conta; a meta de notas do evento continua valendo */
function mostraZuriDono(){const tem=sv.tem.includes(idZuri);$('cpZuri').disabled=tem;$('cpZuri').textContent=tem?'Zuri Volt já liberada na sua conta':'Liberar Zuri Volt na minha conta';$('cpZuriMsg').textContent=''}
$('cpZuri').onclick=()=>{
 const id=cta?.id;
 if(!id||acessoPainel?.id!==id||!acessoPainel.dono||trava)return;
 if(!sv.tem.includes(idZuri)){sv.tem.push(idZuri);salva()}
 mostraZuriDono();carregaZuri();
 $('cpZuriMsg').textContent='Pronto! Vá em Personagens e toque em Usar.';
};
$('cpMiku').onclick=async()=>{
 const id=cta?.id, botao=$('cpMiku'), aviso=$('cpMikuMsg');
 if(!id||acessoPainel?.id!==id||!acessoPainel.dono)return;
 botao.disabled=true;
 try{
  const codigo=await codigoRpc(id,'beco_miku_codigo_criar');
  if(cta?.id!==id)return;
  aviso.textContent=codigo?.startsWith('MIKU-')?codigo:
   codigo==='miku_indisponivel'?'O modelo ainda precisa ser instalado no Supabase.':mensagensCodigo[codigo]||falhaCodigo;
  if(codigo?.startsWith('MIKU-'))meusCodigos(id);
 }catch(e){if(cta?.id===id)aviso.textContent=falhaCodigo}
 finally{botao.disabled=false}
};
function copia(t,bt){const ok=()=>{const a=bt.textContent;bt.textContent='Copiado!';setTimeout(()=>bt.textContent=a,1200)};
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{});else{const r=document.createRange();r.selectNodeContents($('cpKey'));getSelection().removeAllRanges();getSelection().addRange(r)}}
async function criaKey(cargo){
 const id=cta?.id;
 if(!id||acessoPainel?.id!==id||!acessoPainel.admin||(cargo==='adm'&&!acessoPainel.dono))return;
 $('cpKeyMsg').textContent='Criando…';$('cpKeyBox').hidden=true;
 try{const k=await codigoRpc(id,'beco_key_criar',{p_cargo:cargo});if(cta?.id!==id)return;
  if(typeof k=='string'&&/^(ADM|INF)-/.test(k)){$('cpKey').textContent=k;$('cpKeyBox').hidden=false;$('cpKeyMsg').textContent='Key de '+(cargo=='adm'?'ADM':'influencer')+' criada. Mande só para a pessoa certa: ela vale para uma conta.'}
  else $('cpKeyMsg').textContent=mensagensCodigo[k]||falhaCodigo}
 catch(e){if(cta?.id===id)$('cpKeyMsg').textContent='Não deu para criar a key. Rode o SQL novo de cargos no Supabase.'}
}
$('cpKeyAdm').onclick=()=>criaKey('adm');$('cpKeyInf').onclick=()=>criaKey('influencer');
$('cpKeyCopia').onclick=()=>copia($('cpKey').textContent,$('cpKeyCopia'));
$('cpTira').onsubmit=async e=>{e.preventDefault();const id=cta?.id;if(!id||acessoPainel?.id!==id||!acessoPainel.dono)return;const n=$('cpTiraNick').value.trim();$('cpTiraMsg').textContent='Tirando…';
 try{const r=await codigoRpc(id,'beco_cargo_tirar',{p_nick:n});if(cta?.id!==id)return;$('cpTiraMsg').textContent=r=='ok'?'Pronto: '+n+' não tem mais cargo.':r=='invalido'?'Você não pode tirar o seu próprio cargo.':mensagensCodigo[r]||falhaCodigo;if(r=='ok'){$('cpTira').reset();carregaTags(true)}}
 catch(e){if(cta?.id===id)$('cpTiraMsg').textContent=falhaCodigo}};
$('cpInfForm').onsubmit=async e=>{e.preventDefault();const id=cta?.id,bt=$('cpInfCriar');if(!id||bt.disabled)return;
 const codigo=codigoNormalizado('cpInfCod'),moedas=$('cpInfMoedas').valueAsNumber,pranchas=$('cpInfPranchas').valueAsNumber,limite=$('cpInfLimite').valueAsNumber,skin=$('cpInfSkin').value===''?null:+$('cpInfSkin').value,yatta=$('cpInfYatta').checked;
 if(!moedas&&!pranchas&&skin===null&&!yatta){$('cpInfMsg').textContent='Coloque algum prêmio.';return}
 bt.disabled=true;$('cpInfMsg').textContent='Criando…';
 try{const r=await codigoRpc(id,'beco_codigo_inf_criar',{p_codigo:codigo,p_moedas:moedas,p_pranchas:pranchas,p_limite:limite,p_skin:skin,p_yatta:yatta});if(cta?.id!==id)return;
  if(r=='criado'){$('cpInfMsg').textContent='Código '+codigo+' criado para até '+fmt(limite)+' pessoas. Já pode divulgar!';$('cpInfForm').reset();meusCodigos(id);configInf(id,'influencer')}
  else $('cpInfMsg').textContent=mensagensCodigo[r]||falhaCodigo}
 catch(e){if(cta?.id===id)$('cpInfMsg').textContent=falhaCodigo}
 finally{bt.disabled=false}};
$('cpVoltar').onclick=menu;
$('cpPainelVoltar').onclick=menu;
$('cpResgate').onsubmit=async e=>{
 e.preventDefault();
 const id=cta?.id,botao=$('cpResgatar'),resposta=$('cpResposta');
 if(!id||botao.disabled)return;
 const codigo=codigoNormalizado('cpCodigo');
 botao.disabled=true;
 resposta.textContent='Resgatando…';
 try{
  await premiosInicio;
  if(cta?.id!==id||trava)return;
  const dados=await codigoRpc(id,'beco_codigo_resgatar',{p_codigo:codigo});
  if(cta?.id!==id)return;
  const jaTemPrancha=sv.temPranchaYatta;
  const skin=LOOK[dados.premio_skin],jaTem=sv.tem.includes(dados.premio_skin);
  if(dados.status==='cargo'){resposta.textContent=dados.cargo==='adm'?'Pronto! Agora sua conta é ADM.':'Pronto! Agora sua conta é Influencer.';$('cpResgate').reset();mostraPaineis(id,dados);carregaTags(true);return}
  if(dados.status==='resgatado'||dados.status==='ja_resgatado')aplicaPremios(id,dados);
  if(dados.status==='resgatado'){
   const premios=[];
   if(dados.premio_moedas)premios.push(fmt(dados.premio_moedas)+' moedas');
   if(dados.premio_pranchas)premios.push(fmt(dados.premio_pranchas)+(dados.premio_pranchas===1?' prancha':' pranchas'));
   if(skin&&!jaTem)premios.push('a skin '+skin.n);
   if(dados.premio_yatta&&!jaTemPrancha)premios.push('a skin de prancha YATTA');
   const avisoPrancha=dados.premio_yatta?(jaTemPrancha?'Você já tinha a prancha YATTA.':'Equipe a prancha YATTA na Loja.'):'';
   const ganho=premios.length?'Você ganhou '+premios.join(' e ')+'!':'';
   const repetida=skin&&jaTem?'Você já tinha a skin '+skin.n+'.':'';
   resposta.textContent=[ganho,repetida,avisoPrancha].filter(Boolean).join(' ');
   $('cpResgate').reset();
  }else resposta.textContent=mensagensCodigo[dados.status]||falhaCodigo;
 }catch(e){if(cta?.id===id)resposta.textContent=falhaCodigo}
 finally{botao.disabled=false}
};
$('cpCriacao').onsubmit=async e=>{
 e.preventDefault();
 const id=cta?.id,botao=$('cpCriar'),resposta=$('cpCriado');
 if(!id||botao.disabled)return;
 const codigo=codigoNormalizado('cpNovo'),moedas=$('cpMoedas').valueAsNumber,pranchas=$('cpPranchas').valueAsNumber;
 const skin=$('cpSkin').value===''?null:Number($('cpSkin').value);
 const para=$('cpPara').value.trim();
 const comYatta=$('cpPranchaSkin').value==='yatta',limite=$('cpLimite').value===''?null:$('cpLimite').valueAsNumber;
 if(limite!==null&&!(limite>=1&&limite<=1e6&&Number.isInteger(limite))){resposta.textContent='O limite de pessoas tem que ser um número inteiro de 1 para cima.';return}
 if(!moedas&&!pranchas&&skin===null&&!comYatta){resposta.textContent='Escolha moedas, pranchas ou uma skin.';return}
 botao.disabled=true;
 resposta.textContent='Criando…';
 try{
  const status=await codigoRpc(id,comYatta?'beco_codigo_yatta':'beco_codigo_criar',{p_codigo:codigo,p_moedas:moedas,p_pranchas:pranchas,p_skin:skin});
  if(cta?.id!==id)return;
  if(status==='criado'){
   let lim='ok';if(limite!==null){try{lim=await codigoRpc(id,'beco_codigo_limite',{p_codigo:codigo,p_limite:limite})}catch(e){lim=null}}
   let ent='';if(para){try{const r=await codigoRpc(id,'beco_codigo_entregar',{p_codigo:codigo,p_nick:para});ent=r=='ok'?' Entregue para '+para+': já aparece no painel dele.':' Não entreguei para '+para+': '+(mensagensCodigo[r]||falhaCodigo)}catch(e){ent=' Não entreguei para '+para+': rode o SQL novo de cargos no Supabase.'}}
   resposta.textContent=lim==='ok'?'Código '+codigo+' criado'+(limite!==null?' para até '+fmt(limite)+(limite==1?' pessoa':' pessoas'):' sem limite de pessoas')+'. Já pode compartilhar!':'Código '+codigo+' criado, mas o limite de pessoas não foi salvo. Rode o SQL novo no Supabase e crie de novo com outro nome.';
   resposta.textContent+=ent;
   $('cpCriacao').reset();
  }else resposta.textContent=status==='invalido'&&skin===idZuri?'Confira o código. Se ele estiver certo, falta rodar o SQL da Zuri Volt no Supabase.':mensagensCodigo[status]||falhaCodigo;
 }catch(e){if(cta?.id===id)resposta.textContent=falhaCodigo}
 finally{botao.disabled=false}
};
$('bx1').hidden=!temNet();$('bx1').onclick=()=>{$('xe').textContent='';tela2('x1');xTela()};$('xir').onclick=()=>{contaUI();tela2('conta')};
$('xv').onclick=()=>{xSai();menu()};$('xc').onclick=()=>{const c=xCodigo();X.criou=c;xEntra(c)};
$('xf').onsubmit=e=>{e.preventDefault();const c=$('xk').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!=4){$('xe').textContent='O código tem 4 letras ou números.';return}$('xk').blur();xEntra(c)};
$('xg').onclick=()=>{if(!xDono())return;const ids=xOrdem().map(p=>p.n).filter(n=>X.pronto.has(n)).slice(0,10);if(ids.length<2)return;const seed=Math.random()*2**31|0;ids.forEach(i=>X.pronto.delete(i));xBc('inicio',{seed,ids,modo:X.modo,ev:X.ev});xCorre(seed,ids)};
$('xev').onclick=()=>{if(!xDono())return;X.ev=!X.ev;xBc('modo',{m:X.modo,ev:X.ev,por:eu1()});xLista()};
$('xm').onclick=()=>{if(!xDono())return;X.modo=X.modo=='nocoin'?'normal':'nocoin';xBc('modo',{m:X.modo,ev:X.ev,por:eu1()});xLista()};
$('xnx').onclick=()=>xAssiste(1);$('xsa').onclick=()=>{X.esp='';G.e='fim';tela2('fim');xPlacar()};$('rv').onclick=()=>menu();
/* A corrida solo envia o tempo ativo e a distância em intervalos, e o servidor confere o bilhete. */
const rankRpc = async (nome, corpo = {}, id) => (await api('rpc/' + nome, '', {
 method: 'POST', body: JSON.stringify(corpo)
}, id)).json();
let envioRank = Promise.resolve();
function pedeCorrida() {
 const id = cta?.id;
 if (G.adm || G.treino || !id || !temNet()) return;
 const r = {id, ultimo: 0, retenta: 0, pendente: null};
 G.rank = r;
 r.bilhete = envioRank.then(() => G.rank === r && cta?.id === id
  ? rankRpc('beco_corrida_abrir', {}, id) : null).catch(() => null);
}
const fotoRank = () => ({
 p_ativos: Math.floor(G.tr * 10) / 10,
 p_dist: Math.round(G.d - G.fogD)
});
async function registraRank(r, foto) {
 const bilhete = await r.bilhete;
 if (typeof bilhete !== 'string') return 'sem_bilhete';
 return rankRpc('beco_corrida_registrar', {...foto, p_corrida: bilhete}, r.id);
}
function marcaRank(agora) {
 const r = G.rank;
 if (!r || G.reviveu || G.adm || G.treino || cta?.id !== r.id ||
     r.pendente || r.invalida || agora < r.retenta || G.tr - r.ultimo < 10) return;
 const foto = fotoRank();
 r.pendente = registraRank(r, foto).then(estado => {
  if (estado === 'ok') r.ultimo = foto.p_ativos;
  else r.invalida = true;
 }).catch(() => { r.retenta = performance.now() + 2500; }).finally(() => { r.pendente = null; });
}
function salvaRankLocal(n, m) {
 const eu = {n, m};
 sv.nick = n;
 sv.rankT = melhor([...sv.rankT, eu]).slice(0, 10);
 salva();
 return eu;
}
function mostraResultadoRank(nm) {
 const pode = !G.x1 && !G.adm && !G.treino && !G.reviveu && nm >= 5 && entra(nm);
 $('rn').hidden = !pode;
 if (!pode) return;
 $('rn').querySelector('span').hidden = temNet();
 $('ni').value = cta?.n || sv.nick;
 if (!temNet()) {
  $('rt').textContent = 'Você ficou ' + tempo(nm) + ' sem pegar moeda. Salve o tempo neste aparelho.';
  $('rn').onsubmit = e => {
   e.preventDefault();
   const n = limpo($('ni').value);
   if (!n) { $('ni').focus(); return; }
   $('ni').blur();
   ranking(salvaRankLocal(n, nm));
  };
  return;
 }
 $('rn').onsubmit = e => e.preventDefault();
 const r = G.rank;
 if (!cta || r?.id !== cta.id) {
  $('rt').textContent = 'Entre na sua conta antes de iniciar uma corrida para participar do ranking mundial.';
  return;
 }
 $('rt').textContent = 'Conferindo o tempo no servidor…';
 const foto = {...fotoRank(), p_sem_moeda: nm}, n = cta.n;
 const avisa = texto => {
  if (G.rank === r && G.e === 'fim' && cta?.id === r.id) $('rt').textContent = texto;
 };
 envioRank = (async () => {
  await r.pendente;
  const estado = await registraRank(r, foto);
  if (estado !== 'ok') {
   avisa('O servidor não conseguiu validar esta corrida para o ranking mundial.');
   return;
  }
  if (cta?.id === r.id) salvaRankLocal(n, nm);
  avisa('Tempo registrado no ranking mundial: ' + tempo(nm) + ' sem pegar moeda.');
 })().catch(() => avisa('Não foi possível registrar o tempo. Confira sua conexão e tente outra corrida.'));
}
/* PUBLICIDADE: em um portal, troque o custo em moedas por um anúncio premiado do SDK e chame revive() quando ele terminar. */
function revive(){G.reviveu=true;G.obs=G.obs.filter(o=>{if(o.s-G.d<60||o.trem){larga(o.m);if(o.r)larga(o.r);return false}return true});Object.assign(G,{e:'corre',vx:0,tw:null,y:0,vy:0,ch:true,inv:2,des:0,trop:0,tf:0,gi:0,cac:0,pego:false,tt:-99,voa:false});delete G.pw.asa;G.fog=0;G.x=G.f*PX;capi.position.z=0;conta()}
function loja(){
 if(sv.tem.includes(idZuri))carregaZuri();
 const id=cta?.id;
 $('mikuLojaMsg').textContent='';
 if(id&&sv.tem.includes(idMiku)&&!mikuAtiva()){
  $('mikuLojaMsg').textContent='Carregando a Miku Brasileira…';
  carregaMiku(id).then(ok=>{
   if(cta?.id!==id||$('loja').hidden)return;
   if(ok)loja();else $('mikuLojaMsg').textContent='';
  }).catch(()=>{
   if(cta?.id===id&&!$('loja').hidden)$('mikuLojaMsg').textContent='Não deu para carregar a Miku. Reabra Personagens para tentar de novo.';
  });
 }
 retratos();$('lm').textContent=fmt(sv.moedas);$('sk').innerHTML=LOOK.map((l,i)=>{const t=sv.tem.includes(i);if((i===idMiku&&!mikuAtiva())||(l.evento&&!t))return '';return`<div><img src="${ret[i]}" alt="" width="76" height="76"><span><b>${l.n}</b><small>${l.d}</small></span><button data-i="${i}" ${sv.sk==i||!t&&(l.codigo||sv.moedas<l.p)?'disabled':''}>${sv.sk==i?'Em uso':t?'Usar':l.codigo?'Por código':`<span class="m"></span>${fmt(l.p)}`}</button></div>`}).join('');tela2('loja')}
/* fotinhos dos itens para a loja */
const fotos={};function foto(k,g,bg,es=1,rx=.35,ry=.6){if(fotos[k])return fotos[k];const n=160,rt=new T.WebGLRenderTarget(n,n),s2=new T.Scene(),ca=new T.PerspectiveCamera(30,1,.1,20),bu=new Uint8Array(n*n*4),uc=UC.value,m=malha(g);UC.value=0;
 s2.add(new T.HemisphereLight('#fff3dc','#b58a80',.85));const dl=new T.DirectionalLight('#fff',.55);dl.position.set(-2,3,3);s2.add(dl,m);m.rotation.set(rx,ry,0);m.scale.setScalar(es);s2.background=new T.Color(bg);ca.position.set(0,0,3.4);ca.lookAt(0,0,0);
 ren.setRenderTarget(rt);ren.render(s2,ca);ren.readRenderTargetPixels(rt,0,0,n,n,bu);ren.setRenderTarget(null);rt.dispose();UC.value=uc;const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let y=0;y<n;y++)d.data.set(bu.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4);x.putImageData(d,0,0);return fotos[k]=c.toDataURL()}
const FOTO={yatta:[gYatta,'#ffd5bf',.81,1.15,.62],prancha:[gPr,'#ffd98a',.85,.9,.5],ima:[PW.ima.g,'#f7b7a3',1.3,.2,.3],dobro:[estG,'#8fd8cf',1.2,.1,.4],boia:[PW.boia.g,'#a9d4f2',1,.3,.2],mola:[gMola,'#b5e0c0',1.3,.3,.8],asa:[gAsa,'#e2c4f2',.36,.75,.25],fog:[gFog,'#ffd2b0',1.05,.35,.9]};
const fo=k=>foto(k,...FOTO[k]);
function loja2(){$('om').textContent=fmt(sv.moedas);
 const linhas=[`<div><img src="${fo(usaYatta()?'yatta':'prancha')}" alt="" width="76" height="76"><span><b>Prancha</b><small>Você tem ${sv.pr}. Toque 2 vezes na corrida: aguenta uma batida por ${PW.prancha.t} s.</small></span><button data-c="prancha" ${sv.moedas<PPR?'disabled':''}><span class="m"></span>${PPR}</button></div>`,
  `<div><img src="${fo('fog')}" alt="" width="76" height="76"><span><b>Foguete</b><small>Você tem ${sv.fog|0}. Toque no botão logo no começo da corrida: voa uns 300 m por cima de tudo.</small></span><button data-c="fog" ${sv.moedas<PFOG?'disabled':''}><span class="m"></span>${PFOG}</button></div>`];
 const acao=usaYatta()?'Padrão':sv.temPranchaYatta?'Equipar':'Por código';
 linhas.push(`<div><img src="${fo('yatta')}" alt="" width="76" height="76"><span><b>Prancha YATTA</b><small>${usaYatta()?'Skin em uso':'Skin permanente'}</small></span><button data-c="yatta" ${sv.temPranchaYatta?'':'disabled'}>${acao}</button></div>`);
 for(const k of UPG){const lv=sv.up[k]||0,max=lv>=PRECO.length;linhas.push(`<div><img src="${fo(k)}" alt="" width="76" height="76"><span><b>${PW[k].n}</b><small>Dura ${String(dur(k)).replace('.',',')} s</small><em>${PRECO.map((_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</em></span><button data-c="${k}" ${max||sv.moedas<PRECO[lv]?'disabled':''}>${max?'Máximo':`<span class="m"></span>${fmt(PRECO[lv])}`}</button></div>`)}
 $('sl').innerHTML=linhas.join('');tela2('shop')}
$('sl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.c;
 if(k==='yatta'){
  if(!sv.temPranchaYatta)return;
  sv.pranchaYattaAtiva=!sv.pranchaYattaAtiva;
  prM.geometry=usaYatta()?gYatta:gPr;
 }else if(k=='prancha'){if(sv.moedas<PPR)return;sv.moedas-=PPR;sv.pr++}else if(k=='fog'){if(sv.moedas<PFOG)return;sv.moedas-=PFOG;sv.fog=(sv.fog|0)+1}else{const lv=sv.up[k]||0,c=PRECO[lv];if(c==null||sv.moedas<c)return;sv.moedas-=c;sv.up[k]=lv+1}salva();nota(440,.35,'triangle',.22,1320);loja2()};
function missoes(){$('mx').textContent='Multiplicador x'+sv.mult;$('ml').innerHTML=misHTML();tela2('miss')}
$('bo').onclick=loja2;$('bdd').onclick=desafioTela;$('dv').onclick=()=>menu();$('ov').onclick=()=>menu();$('bmi').onclick=missoes;$('mv').onclick=()=>menu();
$('bpr').onclick=usaPrancha;$('bfg').onclick=usaFoguete;
$('sk').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(i===idMiku&&!mikuAtiva())return;if(!sv.tem.includes(i)){if(LOOK[i].evento||LOOK[i].codigo||sv.moedas<LOOK[i].p)return;sv.moedas-=LOOK[i].p;sv.tem.push(i);nota(440,.35,'triangle',.22,1320)}sv.sk=i;salva();veste(i);loja()};
function iniciaSolo(config=null){
 Object.assign(ADM,admPadrao,config);
 liga();G.pago=0;G.treino=false;comeca();
 G.adm=!!config;
 shNovaTrilha();
 pedeCorrida();
 if(ADM.ini){
  G.d=ADM.ini;G.ger+=ADM.ini;G.n=1;G.dicas=[];G.prxP=G.d+150;
 }
 if(G.adm)diz('Corrida de teste: sem ranking',2200);
}
$('bj').onclick=()=>iniciaSolo();
$('bd').onclick=()=>G.x1&&X.sala?xLobby():iniciaSolo();
$('bl').onclick=loja;$('bn').onclick=$('bm').onclick=()=>{if(X.sala)xSai();menu()};$('bf').onclick=menu;

$('cpTesteAdm').onclick=()=>{
 if(!cta||acessoPainel?.id!==cta.id||!acessoPainel.admin)return;
 $('admTesteMsg').textContent='';
 tela2('adm');
 $('admVel').focus();
};
$('ax').onclick=()=>telaCodigos(acessoPainel?.dono?'dono':'admin');
$('admTeste').onsubmit=async e=>{
 e.preventDefault();
 const id=cta?.id;
 if(!id||acessoPainel?.id!==id||!acessoPainel.admin||$('adm').hidden)return;
 const form=$('admTeste');
 if(!form.reportValidity())return;
 const config={
  vel:$('admVel').valueAsNumber, ini:$('admDist').valueAsNumber,
  inv:$('admInv').checked, ima:$('admIma').checked, dobro:$('admDobro').checked,
  prancha:$('admPrancha').checked,siri:!$('admSemSiri').checked
 };
 try{
  const estado=await atualizaCodigos();
  if(cta?.id!==id||$('adm').hidden)return;
  mostraPaineis(id,estado);
  if(!estado?.admin){menu();return}
  iniciaSolo(config);
 }catch(e){
  if(cta?.id===id&&!$('adm').hidden)$('admTesteMsg').textContent='Não foi possível verificar seu cargo. Tente de novo.';
 }
};
const controlesVolume=[[$('volumeMenu'),$('nivelMenu')],[$('volumePausa'),$('nivelPausa')]];
function som(){
 const nivel=sv.som?volume:0;
 $('bs').textContent='Som: '+(sv.som?'ligado':'desligado');
 for(const [controle,texto] of controlesVolume){
  controle.value=nivel;
  texto.textContent=nivel+'%';
  controle.setAttribute('aria-valuetext',texto.textContent);
 }
 aplicaVolume();
}
for(const [controle] of controlesVolume){
 controle.oninput=()=>{
  const nivel=controle.valueAsNumber;
  if(nivel>0)volume=nivel;
  if(sv.som!==(nivel>0)){sv.som=nivel>0;salva()}
  som();
 };
 controle.onchange=()=>{try{localStorage.setItem(chaveVolume,String(volume))}catch(e){}};
}
$('bs').onclick=()=>{sv.som=!sv.som;salva();som();liga()};
$('br').onclick=()=>{if(G.adm)return;const c=custo();if(sv.moedas<c)return;sv.moedas-=c;G.nrev=(G.nrev|0)+1;salva();revive()};
const pausa=()=>{if(G.e=='corre'||G.e=='conta'){G.e='pausa';$('pm').innerHTML=misHTML();tela2('pausa')}},volta=()=>{if(G.e=='pausa')conta()};
function conta(){G.e='conta';G.ct=3;tela2('corre');diz('3',800);nota(520,.12,'sine',.18)}
$('bp').onclick=pausa;
/* tela cheia: no celular e dentro do itch.io a janela do jogo fica pequena */
const fsOk=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen),noFs=()=>!(document.fullscreenElement||document.webkitFullscreenElement);
const telaCheia=()=>{try{if(noFs()){const e=document.documentElement;const p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p&&p.catch)p.catch(()=>{})}else(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}};
const fsTxt=()=>{$('bfs').textContent=noFs()?'Tela cheia':'Sair da tela cheia'};$('bfs').hidden=$('bfh').hidden=!fsOk;$('bfs').onclick=$('bfh').onclick=telaCheia;document.addEventListener('fullscreenchange',fsTxt);document.addEventListener('webkitfullscreenchange',fsTxt);$('bc').onclick=volta;document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});
/* ---------- controles ---------- */
const K={ArrowLeft:()=>lado(-1),KeyA:()=>lado(-1),ArrowRight:()=>lado(1),KeyD:()=>lado(1),ArrowUp:pula,KeyW:pula,Space:pula,ArrowDown:desce,KeyS:desce,KeyE:usaPrancha,KeyF:usaFoguete,KeyQ:usaFoguete,ShiftLeft:usaPrancha,ShiftRight:usaPrancha};
addEventListener('keydown',e=>{if(e.code=='Escape'||e.code=='KeyP'){G.e=='pausa'?volta():pausa();return}if(G.e!='corre'){if((e.code=='Enter'||e.code=='Space')&&e.target==document.body&&!e.repeat){if(G.e=='menu'&&!$('menu').hidden||G.e=='fim')iniciaSolo();else volta()}return}if(K[e.code]){e.preventDefault();if(!e.repeat)K[e.code]()}});
/* Leitor de gestos. Cada dedo é lido sozinho, então dá para alternar dois polegares.
   A âncora anda junto com o dedo enquanto ele segue na mesma direção: um deslize longo vale um só,
   e qualquer volta ou virada é medida a partir do ponto exato em que o dedo mudou de rumo. */
const dedos=new Map(),acao={e:()=>lado(-1),d:()=>lado(1),c:pula,b:desce},DIR={e:[-1,0],d:[1,0],c:[0,-1],b:[0,1]};
function gesto(p,X,Y){const x=X-p.x,y=Y-p.y,ax=Math.abs(x),ay=Math.abs(y);
 if(p.q){const v=DIR[p.q],f=x*v[0]+y*v[1];if(f>0&&f>=.6*(v[0]?ay:ax)){p.x=X;p.y=Y;return}}
 const q=ax>ay?(x<0?'e':'d'):y<0?'c':'b',n=Math.max(ax,ay);if(q==p.q||n<(p.q?18:10))return;
 p.x=X;p.y=Y;p.q=q;acao[q]()}
addEventListener('pointerdown',e=>{if(!e.target.closest('button,input'))dedos.set(e.pointerId,{x:e.clientX,y:e.clientY,q:''})});
addEventListener('pointermove',e=>{const p=dedos.get(e.pointerId);if(!p)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const c of l.length?l:[e])gesto(p,c.clientX,c.clientY)});
let tq={t:0,x:0,y:0};
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{const p=dedos.get(e.pointerId);if(p&&n=='pointerup'){gesto(p,e.clientX,e.clientY);if(!p.q&&G.e=='corre'){const t=performance.now();if(t-tq.t<330&&Math.hypot(e.clientX-tq.x,e.clientY-tq.y)<70){usaPrancha();tq.t=0}else tq={t,x:e.clientX,y:e.clientY}}}dedos.delete(e.pointerId)});
/* ---------- laço ---------- */
let lw=0,lh=0;function tam(){const w=innerWidth||360,h=innerHeight||640;if(w==lw&&h==lh)return;lw=w;lh=h;ren.setPixelRatio(dpr);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.aspect<.8?70:cam.aspect<1.2?62:54;cam.updateProjectionMatrix();for(const k in CEU)CEU[k].dispose();CEU={};ceu(cam.aspect,cam.fov)}
let ds=.016,ul=performance.now(),md=16,qt=0;
/* ---------- desenho final do gráfico bonito ----------
   1) reflexo: a cena de cabeça para baixo, com a mesma câmera; 2) a cena, com sombras; 3) brilho das luzes; 4) cor. */
const FX=(()=>{const cena=new T.Scene(),cam2=new T.Camera(),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;cena.add(q);
 const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
 mt=(un,f)=>new T.ShaderMaterial({uniforms:un,vertexShader:V,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false}),
 claro=mt({t:{value:null},px:{value:new T.Vector2()},noite:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float noite;
 void main(){vec3 s=vec3(0.0);for(int i=0;i<4;i++){vec3 c=min(texture2D(t,u+px*vec2(i==0||i==2?-1.0:1.0,i<2?-1.0:1.0)).rgb,1.0);
 float l=mix(dot(c,vec3(.3,.59,.11)),max(c.r,max(c.g,c.b)),noite),lim=mix(.86,.62,noite);s+=c*smoothstep(lim,1.0,l);}gl_FragColor=vec4(s*.25,1.0);}`),
 borra=mt({t:{value:null},d:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 d;
 void main(){vec3 s=texture2D(t,u).rgb*.227;s+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;s+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.0);}`),
 fim=mt({t:{value:null},a:{value:null},b:{value:null},k:{value:.3},sat:{value:1.1},con:{value:.2}},`uniform sampler2D t;uniform sampler2D a;uniform sampler2D b;uniform float k;uniform float sat;uniform float con;
 void main(){vec3 c=texture2D(t,u).rgb,g=(texture2D(a,u).rgb*.6+texture2D(b,u).rgb*.8)*k;c=1.0-(1.0-clamp(c,0.0,1.0))*(1.0-clamp(g,0.0,1.0));
 c=mix(c,c*c*(3.0-2.0*c),con);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,sat);vec2 v=u-.5;c*=1.0-dot(v,v)*.34;
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.0;gl_FragColor=vec4(c,1.0);}`);
 let R0=null,A,B,C,D2,E,chave='',pisos=null;const tam2=new T.Vector2(),vira=new T.Matrix4().makeScale(1,-1,1);
 const solta2=()=>{for(const r of[R0,A,B,C,D2,E])r&&r.dispose();R0=A=B=C=D2=E=null;chave='';BU.uRefl.value=null};
 function prepara(){ren.getDrawingBufferSize(tam2);const w=tam2.x,h=tam2.y,k=w+'x'+h+NIV;if(k==chave)return;solta2();chave=k;const op={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat},f=(d,o)=>new T.WebGLRenderTarget(Math.max(1,w/d|0),Math.max(1,h/d|0),{...op,depthBuffer:false,...o});
  R0=ren.capabilities.isWebGL2?new T.WebGLMultisampleRenderTarget(w,h,op):new T.WebGLRenderTarget(w,h,op);A=f(4);B=f(4);C=f(10);D2=f(10);if(NIV>1)E=f(2,{depthBuffer:true});BU.uRes.value.set(w,h);BU.uRefl.value=E?E.texture:null}
 const passa=(m,alvo)=>{q.material=m;ren.setRenderTarget(alvo);ren.render(cena,cam2)},
 bl=(de,x,y)=>{borra.uniforms.t.value=de.texture;borra.uniforms.d.value.set(1.15/x.width,0);passa(borra,x);borra.uniforms.t.value=x.texture;borra.uniforms.d.value.set(0,1.15/y.height);passa(borra,y)};
 function reflete(){pisos=pisos||sc.children.filter(o=>o.position.z===-72);const v=pisos.map(o=>o.visible),fundo=sc.background,m0=sol.shadow.matrix.clone();
  pisos.forEach(o=>o.visible=false);sombra.visible=false;sc.background=null;sc.scale.y=-1;sol.shadow.matrix.multiply(vira);ren.shadowMap.autoUpdate=false;
  ren.setRenderTarget(E);ren.setClearColor(0,0);ren.clear();ren.render(sc,cam);
  ren.shadowMap.autoUpdate=true;sol.shadow.matrix.copy(m0);sc.scale.y=1;sc.background=fundo;sombra.visible=true;pisos.forEach((o,i)=>o.visible=v[i])}
 return{solta:solta2,mostra(D){prepara();const L=LKS[Math.max(0,cena0())]||LKS[0],noite=L.noite?1:0;BU.uD.value=D%628.3185307;BU.uTm.value=(G.t||0)%628.3185307;BU.uAgua.value=TOON||SHOWM||L.cidade?0:1;
  BU.uRk.value=NIV>1&&!TOON&&noite?(SHOWM?.95:.6):0;if(BU.uRk.value)reflete();
  ren.setRenderTarget(R0);ren.render(sc,cam);
  claro.uniforms.t.value=R0.texture;claro.uniforms.px.value.set(1/tam2.x,1/tam2.y);claro.uniforms.noite.value=noite;passa(claro,B);bl(B,A,B);bl(B,C,D2);
  const u=fim.uniforms;u.t.value=R0.texture;u.a.value=B.texture;u.b.value=D2.texture;u.k.value=noite?(TOON?.45:1.1):TOON?.18:.38;u.sat.value=TOON?1.02:noite?1.18:1.12;u.con.value=TOON?.12:noite?.1:.24;passa(fim,null)}}})();
const cena0=()=>cena;
/* trilho é fino demais para o mapa de sombra: ficaria serrilhado */
for(const o of sc.children)if(o.position.z===-72&&Math.abs(o.position.x)<6)o.castShadow=false;
/* a luz acompanha a pista e a sombra cobre uns 55 m à frente */
sol.shadow.camera.left=sol.shadow.camera.bottom=-33;sol.shadow.camera.right=sol.shadow.camera.top=33;sol.shadow.camera.near=1;sol.shadow.camera.far=150;sol.shadow.bias=-.0006;sol.shadow.normalBias=.035;sc.add(sol.target);
let vestido=null;function luzSol(men){if(vestido!==corpo.children[0]){vestido=corpo.children[0];corpo.traverse(o=>{if(o.isMesh)o.castShadow=!o.material.transparent&&o.material.side!==T.BackSide&&!/contorno/i.test(o.material.name+o.name)})}
 const x=men?6:-6,z=men?-8:7;if(!NIV){sol.position.set(x,9,z);sol.target.position.set(0,0,0);return}const c=men?8:-24;sol.target.position.set(0,0,c);sol.position.set(x*5,45,z*5+c)}
function mudaGraf(n){const troca=!n!==!NIV||!compilados.size;NIV=n;ren.shadowMap.enabled=n>0;ren.shadowMap.type=T.PCFSoftShadowMap;sol.castShadow=n>0;const s=n>1?2048:1024;if(sol.shadow.mapSize.x!==s){sol.shadow.mapSize.set(s,s);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}
 sombra.opacity=n?.1:.26;if(troca){for(const m of compilados)m.needsUpdate=true;compilados.clear()}if(!n)FX.solta();ren.setRenderTarget(null);
 for(const i of['bgr','bgp'])$(i).textContent='Gráficos: '+(n?'Bonito':'Leve')}
function escolheGraf(){const n=NIV?0:TOQUE?1:2;try{localStorage.setItem(KG,n?'bonito':'leve')}catch(e){}dpr=Math.min(devicePixelRatio||1,2);lw=0;tam();mudaGraf(n);qt=-90;md=16}
$('bgr').onclick=$('bgp').onclick=escolheGraf;
addEventListener('resize',tam);tam();mudaGraf(NIV);veste(LOOK[sv.sk]?sv.sk:0);som();menu();
function quadro(n){requestAnimationFrame(quadro);const br=Math.min(.05,(n-ul)/1000);ds=Math.abs(br-ds)<.01?ds+(br-ds)*.2:br;const dt=ds;const q=n-ul,vale=q<250&&document.hasFocus();if(vale)md+=(Math.min(60,q)-md)*.03;ul=n;
 /* engasgou: tira o reflexo, depois a resolução e, por fim, passa para o Leve (menos quando o jogador escolheu o Bonito).
    Janela em segundo plano não conta, e a troca automática vale só até fechar o jogo */
 if(vale&&(qt+=md>30?2:1)>70&&md>20){qt=0;if(NIV>1){mudaGraf(1);md=16}else if(dpr>(NIV?1:.8)){dpr=Math.max(NIV?1:.8,dpr*.8);lw=0;tam()}else if(NIV&&grafSalvo()!='bonito'){mudaGraf(0);md=16}else if(dpr>.8){dpr=Math.max(.8,dpr*.8);lw=0;tam()}}
 if(G.e=='conta'){const a=Math.ceil(G.ct);G.ct-=dt;const b=Math.ceil(G.ct);if(G.ct<=0){G.e='corre';diz('Vai!',600);nota(780,.2,'sine',.2)}else if(b!=a){diz(''+b,800);nota(520,.12,'sine',.18)}}
 if(fila.length&&G.e=='corre'&&n>filaT){diz(fila.shift(),1600);filaT=n+1800}
 if(G.e!='pausa'){const n=Math.max(1,Math.ceil(dt/.0085));for(let i=0;i<n;i++)passo(dt/n)}if(G.e=='corre'){evPasso(dt);shPasso(dt);marcaRank(n)}musica();desenha(dt);xDesenha(dt);evDesenha(dt);shDesenha(dt);mostra();if(G.e=='corre'||G.e=='conta')hud()}
requestAnimationFrame(quadro);
}}
