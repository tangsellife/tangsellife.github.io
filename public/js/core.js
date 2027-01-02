// Fondasi visual: noise prosedural, bump mapping, subsurface daun, roughness, fresnel rim, emissive.
import * as THREE from 'three';
import { VHEAD, VERT, FHEAD, KULIT, LAMPU } from './wajah.js';
import { VM, VMV, FM, MOBIL, KACA } from './cat_mobil.js';

export const U = { uNoise: { value: null },
  uFok: { value: new THREE.Vector4() }, uPudar: { value: 0 },
  uTime: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 },
  uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSunCol: { value: new THREE.Color(1, 1, 1) },
  uSky: { value: new THREE.Color(0.5, 0.7, 1) },
  uFoto: { value: null }, uDetail: { value: null }, uPrev: { value: null }, uProj: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(1, 1) }, uSSR: { value: 0 }, uBake: { value: null },
};
// foto permukaan asli (CC0) sebagai texture array: warna, normal + roughness
export async function loadFoto(q) {
  const S = q ? 512 : 256, L = 8; const one = async (f, srgb) => {
    const im = new Image(); im.src = f; await im.decode(); const c = document.createElement('canvas'); c.width = S; c.height = S * L; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, S, S * L);
    const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, S, S * L).data.buffer), S, S, L); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = q ? 6 : 1; t.needsUpdate = true; return t; };
  [U.uFoto.value, U.uDetail.value] = await Promise.all([one('tex/foto.webp', true), one('tex/detail.webp', false)]);
}
export const rnd = (seed) => { let s = seed >>> 0; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const angLerp = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };

export const NOISE_TEX = (() => { const n = 64, d = new Uint8Array(n * n * n); let s = 20240517; for (let i = 0; i < d.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; d[i] = s >>> 24; } const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
// lampu yang padam (siang hari) tidak ikut dihitung per piksel
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight, geometryPosition/g, 'if ( directLight.visible ) RE_Direct( directLight, geometryPosition');
export const NOISE = /* glsl */`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
uniform highp sampler3D uNoise;
// kisi acak disimpan di tekstur 64x64x64: satu ambilan menggantikan delapan hash per titik, jauh lebih ringan di HP
float vnoise(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uNoise,(i+f+.5)*.015625).r;}
float fb2(vec3 p){return vnoise(p)*.6+vnoise(p*2.03+7.1)*.34;}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

// jenis permukaan → pola warna, tinggi (untuk bump) dan roughness
const KIND = {
  orang: KULIT, mobil: MOBIL, kacamobil: KACA,
  cat: `C*=.985+.025*vnoise(P*2.3);H=vnoise(P*70.)*.25;`,
  warga: `H=0.;`,
  marmer: `vec2 q=abs(fract(vec2(P.x,P.z)/1.2)-.5);float e=smoothstep(.4985,.4945,max(q.x,q.y));vec3 s=P+vec3(floor(P.x/1.2)*7.,0.,floor(P.z/1.2)*3.);float v=abs(fbm(s*1.1+fbm(s*2.6)*1.6)-.5);C*=mix(vec3(.8,.82,.84),vec3(1.),smoothstep(0.,.05,v)*.45+.55)*mix(.8,1.,e)*(.985+.02*vnoise(P*5.));`,
  plaster: `float n=fbm(P*1.7);float f=vnoise(P*22.);C*=.94+.13*n;
    float grime=smoothstep(.7,0.,vWP.y-uBase)*.2*vnoise(P*3.);C*=1.-grime;
    float streak=smoothstep(.62,.9,vnoise(vec3(P.x*4.,P.y*.35,P.z*4.)));C*=1.-streak*.06;H=f*.5+n*.8;R+=.12*(f-.5);
    if(abs(vWP.x)<950.&&abs(vWN.y)<.5){float us=smoothstep(.3,.72,vnoise(floor(vWP*.085)*3.1+2.)),hu=abs(vWN.x)>abs(vWN.z)?vWP.z:vWP.x;
      float al=vnoise(vec3(hu*3.2,vWP.y*.22,floor(vWP.y/3.6)*7.)),al2=vnoise(vec3(hu*11.,vWP.y*.5,3.));C*=1.-us*.42*smoothstep(.5,.95,al*.7+al2*.4);
      float lm=smoothstep(1.5,0.,vWP.y+vnoise(P*2.2)*1.1-.35);C=mix(C,C*vec3(.50,.53,.40),us*lm*.85);
      float kl=vnoise(P*.9+5.)*.65+vnoise(P*4.3)*.35;float kk=smoothstep(.71,.73,kl)*us;C=mix(C,mix(C*.72,vec3(.33,.31,.28),.5)*(.85+.3*f),kk*.8);H-=kk*1.4;
      float rt=abs(vnoise(P*.62+vnoise(P*2.6)*.8)-.5);C*=1.-us*.5*(1.-smoothstep(.002,.009,rt));}`,
  asphalt: `float n=fb2(P*.55);float g=h13(floor(P*38.));float g2=vnoise(P*16.);
    C*=.8+.26*n+.13*(g-.5);float patch_=smoothstep(.6,.63,vnoise(P*.16+4.));C*=1.-.24*patch_;
    float cr=abs(vnoise(P*.8+vnoise(P*2.6)*1.3)-.5);C*=mix(.66,1.,smoothstep(.0,.011,cr));
    H=g2*.35;R+=.1*(g-.5);
    C*=vec3(1.05,1.,.93);C*=1.-.13*smoothstep(.55,.7,vnoise(vec3(P.x*.05,0.,P.z*.05)+7.));float tr=vnoise(vec3(P.x*.9+P.z*.9,1.,(P.x-P.z)*.03));C*=1.-.1*smoothstep(.6,.8,tr);puddle=smoothstep(.52,.66,vnoise(P*.22+9.))*uWet;`,
  // bata beton pola tulang ikan 10x20 cm; plaza gerbang Serpong Jaya bermotif kipas dua warna
  paving: `vec2 q=vWP.xz*10.,ci=floor(q);float aa=max(length(dFdx(q)),length(dFdy(q))),m=mod(ci.x-ci.y,4.);vec2 bc,hs;
    if(m<1.5){bc=ci+vec2(1.-m,.5);hs=vec2(1.,.5);}else{bc=ci+vec2(.5,m-2.);hs=vec2(.5,1.);}
    vec2 ed=hs-abs(q-bc);float dj=min(ed.x,ed.y),jr=1.-smoothstep(.035,.035+max(.07,aa*.9),dj);jr=mix(jr,.16,smoothstep(.35,1.1,aa));float jd=1.-smoothstep(.3,1.3,aa);
    float bt=mix(.5,h13(vec3(bc*2.,3.)),jd);C*=(.9+.2*bt)*(.78+.36*fb2(P*.35));C=mix(C,C*vec3(1.08,.97,.88),step(.72,bt)*jd*.6);
    if(vWP.z>551.5&&vWP.z<567.&&vWP.x>449.&&vWP.x<480.&&vWP.y<.06){vec2 k=vWP.xz/1.7;float ro=9.;for(int i=0;i<3;i++){float ky=floor(k.y*2.+1.)-float(i);vec2 kc=vec2(floor(k.x+.5*mod(ky,2.))+.5-.5*mod(ky,2.),ky*.5);float rr=length(k-kc);if(rr<.52&&ro>8.)ro=rr;}
      C*=mix(1.13,.74,smoothstep(.31,.34,ro));}
    C*=1.-.34*jr;C*=1.-.12*smoothstep(.52,.66,vnoise(P*.21+3.));float tb=vnoise(vec3(P.x*.7,1.,P.z*.7));C*=1.-.1*smoothstep(.55,.8,tb);H=(1.-jr)*jd*.5+vnoise(P*30.)*.25*jd;
    puddle=smoothstep(.6,.72,vnoise(P*.25+2.))*uWet*.8;`,
  concrete: `float n=fb2(P*1.1);C*=.78+.4*n;H=vnoise(P*18.)*.6+n;R+=.1*(n-.5);puddle=smoothstep(.6,.7,vnoise(P*.3))*uWet*.6;`,
  roof: `float u=abs(vWN.x)>abs(vWN.z)?vWP.z:vWP.x;float row=vWP.y*5.5;vec2 c=vec2(floor(u*3.6+.5*mod(floor(row),2.)),floor(row));
    float w=abs(sin((u*3.6+.5*mod(floor(row),2.))*3.14159));float r=fract(row);float ga=smoothstep(.22,.8,max(fwidth(u)*3.6,fwidth(row)));
    C*=mix((.72+.4*h13(vec3(c,1.)))*(.62+.4*w)*(.75+.35*(1.-r)),.74,ga)*(.8+.4*fbm(P*.7));if(abs(vWP.x)<950.){float us=smoothstep(.35,.65,vnoise(floor(vWP*.08)*2.3+4.));float lm=smoothstep(.45,.7,vnoise(P*1.3)*.7+vnoise(P*6.)*.3)*us;C=mix(C,vec3(.075,.08,.05),lm*.55);C=mix(C,C*vec3(1.35,1.2,1.05),step(.93,h13(vec3(c,8.)))*us);}H=(w+(1.-r))*1.8*(1.-ga);gFt=1.-.7*ga;`,
  bark: `C*=.9;H=0.;`,
  wood: `float g=fbm(vec3(P.x*2.,P.y*14.,P.z*2.));C*=.8+.4*g;H=g*.7;`,
  // tanah tepi jalan: cokelat kemerahan, kerikil, serasah daun, bercak rumput liar
  tanah: `float n=fb2(P*.7);float f=vnoise(P*6.);C*=.74+.46*n+.2*(f-.5);C=mix(C,C*vec3(.74,.64,.57),smoothstep(.55,.75,vnoise(P*.35+3.)));float kr=smoothstep(.93,.97,h13(floor(P*21.)))*step(.42,f)*(1.-smoothstep(.25,.9,fwidth(P.x)*21.+fwidth(P.z)*21.));C=mix(C,vec3(.36,.32,.27),kr*.7);
    float ln=smoothstep(.52,.68,vnoise(P*.5+11.))*smoothstep(.42,.7,vnoise(P*17.));C=mix(C,vec3(.20,.085,.04),ln*.65);float hj=smoothstep(.6,.74,vnoise(P*.8+21.))*smoothstep(.34,.6,vnoise(P*11.));C=mix(C,vec3(.085,.13,.035),hj*.7);H=f+vnoise(P*20.)*.8;puddle=smoothstep(.66,.74,vnoise(P*.25))*uWet*.7;`,
  // marka cat jalan yang aus terlindas; di Jl. Raya Puspiptek nyaris habis
  marka: `float au=vnoise(P*1.7)*.26+vnoise(P*13.)*.32+vnoise(P*43.)*.42;float th=abs(vWP.z-560.)<24.?.47:.37;if(au<th)discard;C*=.5+.32*smoothstep(th,th+.2,au)+.08*vnoise(P*70.);H=0.;`,
  // seng gelombang: lembar 80 cm, alur vertikal, karat turun dari atas dan naik dari tanah
  seng: `vec3 T=normalize(vec3(-vWN.z,0.,vWN.x)+1e-5);float u=dot(vWP,T),aa=smoothstep(.25,.9,fwidth(u)*13.);float rb=sin(u*81.68)*.5+.5,id=floor(u/.8),ih=h13(vec3(id,3.,7.));C*=(.82+.3*ih)*mix(.72+.36*rb,.9,aa)*(.86+.24*vnoise(vec3(u*5.,P.y*.5,1.)));C*=1.-.35*smoothstep(.03,.0,abs(fract(u/.8)-.5)*0.+min(fract(u/.8),1.-fract(u/.8))*.8);
    float kr=vnoise(P*1.5)*.5+vnoise(P*6.)*.2+vnoise(vec3(u*8.,P.y*.7,2.))*.3+(ih-.5)*.42+.12*smoothstep(.7,.0,vWP.y);kr=smoothstep(.5,.72,kr);C=mix(C,mix(vec3(.26,.095,.04),vec3(.13,.05,.03),vnoise(P*15.)),kr*.86);R+=kr*.45;H=rb*1.2*(1.-aa);`,
  grass: `float n=fb2(P*.09);float m=fb2(P*.9);float f=vnoise(P*14.);
    C=mix(C,vec3(.23,.20,.075),smoothstep(.5,.72,n)*.55);C=mix(C,vec3(.30,.155,.075),smoothstep(.60,.72,fb2(P*.21+3.))*.75);
    C*=.55+.65*m+.35*(f-.5);H=f*2.+m*2.;if(abs(vWP.x)<950.&&abs(vWP.z)<950.&&vWP.y<.02&&vWP.y>-.3){float pd=texture2D(uBake,vWP.xz/1900.+.5).b;float ts=smoothstep(.22,.55,pd+(m-.5)*.45);if(ts>.01){
      vec3 tn=mix(vec3(.225,.145,.088),vec3(.25,.195,.145),smoothstep(.45,.6,vnoise(P*.13+7.)+pd*.12))*(.72+.4*m+.2*(f-.5));{float kr=smoothstep(.93,.97,h13(floor(P*21.)))*step(.42,f)*(1.-smoothstep(.25,.9,fwidth(P.x)*21.+fwidth(P.z)*21.));tn=mix(tn,vec3(.36,.32,.27),kr*.6);float ln=smoothstep(.56,.7,vnoise(P*.5+11.))*smoothstep(.42,.7,vnoise(P*17.));tn=mix(tn,vec3(.19,.085,.04),ln*.5);}C=mix(C,tn,ts);H*=1.-ts*.7;gFt=1.-ts*.8;}}puddle=smoothstep(.7,.78,vnoise(P*.2))*uWet*.5;`,
  metal: `float n=vnoise(P*6.);C*=.9+.16*n;H=0.;R+=.15*(n-.5);
    if(abs(vWP.x)<950.&&vWP.y>2.3&&vWN.y>.75){float us=smoothstep(.34,.6,vnoise(floor(vWP*.09)*2.7+9.));float k=vnoise(P*1.1)*.6+vnoise(P*5.)*.4;float kr=smoothstep(.42,.62,k)*us;C=mix(C,mix(vec3(.30,.13,.055),vec3(.17,.085,.05),n),kr*.8);R+=kr*.5;}`,
  tile: `vec2 q=abs(fract(vec2(vWP.x,vWP.z)/.6)-.5);float e=smoothstep(.5,.485,max(q.x,q.y));C*=mix(.6,1.,e)*(.94+.1*h13(vec3(floor(vWP.xz/.6),1.)));H=e*.6;`,
  plain: `C*=.94+.12*vnoise(P*9.);H=0.;`,
  fabric: `float n=vnoise(P*90.);C*=.9+.18*n;H=n*.5;`,
  paint: `float n=h13(floor(P*260.));C*=.97+.07*n;H=0.;C*=.9+.1*smoothstep(-.1,.7,P.y);`,
  leaf: `C*=.42+.6*vnoise(P*1.3);H=0.;`,
  win: `float cell=h13(floor(vWP*.31)+3.);H=0.;winOn=step(.42,cell)*uNight;winCol=mix(vec3(1.,.62,.28),vec3(.75,.88,1.),step(.8,cell));
    if(abs(vWN.y)<.5){vec3 V=normalize(vWP-cameraPosition),T=normalize(vec3(-vWN.z,0.,vWN.x));vec3 d=vec3(dot(V,T),V.y,max(-dot(V,vWN),.02)),S=vec3(3.5,3.25,3.8);vec2 uv=vec2(dot(vWP,T),vWP.y);vec2 id=floor(uv/S.xy);vec3 p=vec3(uv-id*S.xy,0.);float rn=h13(vec3(id,floor(dot(vWP,vWN)))+1.7),r2=fract(rn*37.),r3=fract(rn*91.);
      vec3 tt=(step(vec3(0.),d)*S-p)/(abs(d)+1e-4)*sign(d);float t=min(abs(tt.x),min(abs(tt.y),S.z/d.z));vec3 h=p+d*t;vec3 wl=mix(vec3(.62,.58,.50),mix(vec3(.45,.56,.55),vec3(.66,.50,.42),step(.5,r3)),step(.45,r2)),rm;
      if(h.z>S.z-.02){rm=wl;vec2 b=h.xy;float so=step(b.y,.95+.5*r2)*step(.5+r3,b.x)*step(b.x,2.5+r3*.8);rm=mix(rm,mix(vec3(.30,.20,.13),vec3(.22,.28,.30),step(.5,rn)),so);float pc=step(1.55,b.y)*step(b.y,2.25)*step(1.2,b.x)*step(b.x,2.2);rm=mix(rm,mix(vec3(.75,.62,.35),vec3(.25,.42,.45),r3),pc*step(.35,r2));}
      else if(abs(abs(tt.y)-t)<.001)rm=d.y>0.?vec3(.72):mix(vec3(.42,.36,.30),vec3(.55),r3);else rm=wl*.82;
      rm*=mix(1.,.42,h.z/S.z);float cx=abs(p.x/S.x-.5);float ct=step(.5-.16*r3,cx)*step(.25,r2)*(.8+.2*sin(uv.x*46.));vec3 cu=mix(vec3(.60,.55,.46),vec3(.42,.47,.50),step(.6,rn));rm=mix(rm,cu,step(.01,ct)*ct);
      winOn=step(.42,rn)*uNight;vec3 lc=mix(vec3(1.,.70,.40),vec3(.80,.90,1.),step(.78,r3));winCol=rm*lc*2.1;float fv=pow(1.-clamp(-dot(V,vWN),0.,1.),3.);C=mix(C,rm*.95,.8*(1.-fv)*(1.-.7*uNight));}`,
  emis: `H=0.;`,
};
// jenis → [lapisan foto, skala per meter, kekuatan warna, kekuatan normal, kekuatan roughness]
const FOTO = { asphalt: [0, 1.7, .36, .5, .4], tanah: [4, .8, .3, .7, .3], concrete: [1, .3, .8, .7, .35], plaster: [2, .34, .42, .5, .3], wood: [6, .5, .85, .6, .3], bark: [3, .7, .85, 1, .3], grass: [4, .5, .62, .8, .3], roof: [5, .6, .9, .8, .3], paving: [1, .37, .35, .25, .3], tile: [7, .42, .55, .5, .3] };
const SSR = /* glsl */`
vec4 ssr(vec3 P,vec3 N){vec3 R=normalize(reflect(normalize(P),N));if(R.z>.35)return vec4(0.);float t=.25,st=.22,pt=0.;for(int i=0;i<26;i++){vec3 q=P+R*t;vec4 c=uProj*vec4(q,1.);if(c.w<=0.)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float z=texture2D(uPrev,u).a;float d=-q.z-z;if(d>0.&&d<st*2.2+.25){float a=pt,b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;vec3 e=P+R*m;vec4 ce=uProj*vec4(e,1.);u=ce.xy/ce.w*.5+.5;if(-e.z>texture2D(uPrev,u).a)b=m;else a=m;}
vec2 ed=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);return vec4(min(texture2D(uPrev,u).rgb,vec3(6.)),ed.x*ed.y*(1.-float(i)/30.));}pt=t;t+=st;st*=1.22;}return vec4(0.);}`;
export function enhance(mat, kind, o = {}) {
  const F = o.foto === false ? null : FOTO[kind], wetK = ['asphalt', 'paving', 'concrete'].includes(kind) && !o.local;
  const bk = ['asphalt', 'paving', 'concrete', 'grass', 'plaster', 'cat', 'tile', 'roof', 'tanah'].includes(kind) && !o.local;
  const pudar = !['asphalt', 'paving', 'grass', 'tile', 'marmer', 'tanah', 'marka'].includes(kind) && o.pudar !== false;
  const { bump = 0.02, local = false, rim = 0.12, glow = 0, sss = 0, vert = '' } = o;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uBase: { value: 0 } });
    s.vertexShader = 'varying vec3 vWP;varying vec3 vNP;varying vec3 vWN;uniform float uTime;\n' + (o.vhead || '') + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
      #endif
      vWP=(modelMatrix*wq).xyz;vWN=normalize(mat3(modelMatrix)*wn);vNP=${local ? 'position' : 'vWP'};`);
    s.fragmentShader = (o.fhead || '') + `varying vec3 vWP;varying vec3 vNP;varying vec3 vWN;uniform float uTime,uNight,uWet,uBase;uniform vec3 uSun,uSunCol,uSky;uniform vec4 uFok;uniform float uPudar;
    ${F ? 'uniform sampler2DArray uFoto,uDetail;vec3 gT=vec3(0.),gB=vec3(0.),gD=vec3(.5,.5,.5);' : ''}
    ${bk ? 'uniform sampler2D uBake;' : ''}float gFt=1.,gH=0.,puddle=0.,winOn=0.;vec3 winCol=vec3(0.);${NOISE}
    ${wetK ? 'uniform sampler2D uPrev;uniform mat4 uProj;uniform float uSSR;' + SSR : ''}
    ` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${pudar ? `if(uPudar>0.&&vWP.y>uFok.y-.95){vec3 cw=vWP-cameraPosition,ax=uFok.xyz-cameraPosition;float aL=length(ax);ax/=aL;float at=dot(cw,ax);vec3 rv=cw-ax*at;rv.y*=.6;float pk=(1.-smoothstep(.55,1.05,length(rv)/(uPudar*${['bark', 'leaf', 'metal', 'concrete', 'wood', 'fabric'].includes(kind) ? 'mix(2.5,1.,clamp(at/aL*1.15,0.,1.))' : '1.'})))*step(at,aL-uFok.w)*.94;pk=max(pk,1.-smoothstep(${kind === 'orang' ? '.3,.6' : '.5,1.25'},length(cw)));if(pk>.02&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<pk)discard;}` : ''}
      float gR=0.;{vec3 P=vNP;vec3 C=diffuseColor.rgb;float H=0.,R=0.;${KIND[kind]}
      ${F ? `{vec3 an=abs(vWN);vec2 fu;if(an.y>.62){fu=P.xz;gT=vec3(1.,0.,0.);gB=vec3(0.,0.,1.);}else if(an.x>an.z){fu=P.zy;gT=vec3(0.,0.,1.);gB=vec3(0.,1.,0.);}else{fu=P.xy;gT=vec3(1.,0.,0.);gB=vec3(0.,1.,0.);}
        fu*=${F[1].toFixed(3)};vec3 a=texture(uFoto,vec3(fu,${F[0]}.)).rgb;vec3 b2=texture(uFoto,vec3(fu*.31+.37,${F[0]}.)).rgb;vec3 ph=mix(a,a*b2*4.6,.6)*4.6;C*=mix(vec3(1.),ph,${F[2].toFixed(2)}*gFt);gD=texture(uDetail,vec3(fu,${F[0]}.)).rgb;R+=(gD.z-.6)*${F[4].toFixed(2)};}` : ''}
      diffuseColor.rgb=C*mix(1.,.68,uWet*${local || kind === 'leaf' ? '0.' : 'smoothstep(.2,.9,vWN.y)'});gH=H;gR=R;}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+gR,.03,1.);
      ${local ? '' : 'roughnessFactor=mix(roughnessFactor,roughnessFactor*.55,uWet*smoothstep(.2,.9,vWN.y));roughnessFactor=mix(roughnessFactor,.04,puddle*step(.9,vWN.y));'}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${bump ? `{vec3 vp=-vViewPosition;float fd=smoothstep(45.,4.,length(vp))*(1.-puddle);
        vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;
        vec3 g=sign(det)*(dFdx(gH)*R1+dFdy(gH)*R2);normal=normalize(abs(det)*normal-${bump.toFixed(4)}*fd*g+1e-9);}` : ''}
      ${F ? `{vec2 dn=(gD.xy*2.-1.)*gFt*${F[3].toFixed(2)}*(1.-puddle)*smoothstep(70.,8.,length(vViewPosition));normal=normalize(normal+(viewMatrix*vec4(gT*dn.x+gB*dn.y,0.)).xyz);}` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      ${kind === 'win' ? 'totalEmissiveRadiance+=winCol*winOn*.95;' : ''}
      ${glow ? `totalEmissiveRadiance+=diffuseColor.rgb*(${glow.toFixed(2)}*${o.always ? '1.' : 'mix(.06,1.,uNight)'});` : ''}`)
      .replace('#include <opaque_fragment>', `
      {vec3 V=normalize(cameraPosition-vWP);vec3 NN=inverseTransformDirection(normal,viewMatrix);
      float fr=pow(1.-clamp(dot(V,NN),0.,1.),4.);outgoingLight+=uSky*fr*${rim.toFixed(3)}*(.35+.65*clamp(NN.y*.5+.5,0.,1.));
      ${bk ? `if(abs(vWP.x)<950.&&abs(vWP.z)<950.){vec2 lm=texture2D(uBake,vWP.xz/1900.+.5).rg;float up=clamp(vWN.y,0.,1.);outgoingLight*=1.-lm.r*.5*mix(smoothstep(1.6,.0,vWP.y),1.,step(.6,up)*step(vWP.y,.5));outgoingLight+=diffuseColor.rgb*vec3(1.,.60,.27)*lm.g*uNight*2.1*smoothstep(6.,.3,vWP.y)*(.35+.65*up);}` : ''}
      ${o.lampu || ''}
      ${sss ? `float tr=pow(clamp(dot(-V,uSun),0.,1.),3.)*.9+.22*clamp(dot(-NN,uSun),0.,1.);
        outgoingLight+=diffuseColor.rgb*vec3(1.15,1.25,.45)*uSunCol*tr*${sss.toFixed(2)};` : ''}
      ${wetK ? `if(uSSR>.5&&uWet>.12&&vWN.y>.9){float wk=max(puddle,.3*smoothstep(.12,.7,uWet));vec3 rn=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.82));vec4 rf=ssr(-vViewPosition,rn);float fe=.05+.95*pow(1.-clamp(dot(V,vec3(0.,1.,0.)),0.,1.),3.5);outgoingLight=mix(outgoingLight,rf.rgb,rf.a*wk*clamp(fe*1.35+.12,0.,.9));}` : ''}}
      if(!(dot(outgoingLight,vec3(1.))<9e3))outgoingLight=vec3(.02); // cegah satu piksel rusak (NaN) disebar bloom jadi layar hitam
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => kind + bump + local + rim + glow + sss + vert.length + (o.always ? 'a' : '') + (F ? 'f' : '');
  return mat;
}

const std = (p) => new THREE.MeshStandardMaterial({ vertexColors: true, ...p });
export const M = {
  plaster: enhance(std({ roughness: .92 }), 'plaster', { bump: .012 }),
  asphalt: enhance(std({ roughness: .93, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'asphalt', { bump: .012 }),
  paving: enhance(std({ roughness: .88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'paving', { bump: .006 }),
  concrete: enhance(std({ roughness: .88 }), 'concrete', { bump: .01 }),
  mark: enhance(std({ roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 'marka', { bump: 0 }),
  tanah: enhance(std({ roughness: .97 }), 'tanah', { bump: .012, rim: .04 }),
  seng: enhance(std({ roughness: .46, metalness: .35 }), 'seng', { bump: .004 }),
  rimbun: enhance(std({ roughness: 1, side: THREE.DoubleSide, alphaTest: .42, envMapIntensity: .55 }), 'leaf', { bump: 0, sss: 1, rim: .06 }),
  roof: enhance(std({ roughness: .78 }), 'roof', { bump: .02 }),
  cat: enhance(std({ roughness: .8 }), 'cat', { bump: .0012, rim: .06 }),
  fabric: enhance(std({ roughness: .95 }), 'fabric', { bump: .0015, rim: .1 }),
  marmer: enhance(std({ roughness: .16 }), 'marmer', { bump: 0, rim: .2 }),
  wood: enhance(std({ roughness: .75 }), 'wood', { bump: .01 }),
  grass: enhance(std({ roughness: 1 }), 'grass', { bump: .02, rim: .05 }),
  metal: enhance(std({ roughness: .38, metalness: .75 }), 'metal', { bump: 0 }),
  tile: enhance(std({ roughness: .22 }), 'tile', { bump: .004, rim: .2 }),
  plain: enhance(std({ roughness: .6 }), 'plain', { bump: 0 }),
  win: enhance(std({ roughness: .06, metalness: .55 }), 'win', { bump: 0, rim: .55 }),
  emis: enhance(std({ roughness: .5 }), 'emis', { bump: 0, glow: 2.2 }),
  glow: enhance(std({ roughness: .5 }), 'emis', { bump: 0, glow: 1.2, always: true }),
  paint: enhance(std({ roughness: .26, metalness: .35 }), 'paint', { bump: 0, local: true, rim: .55 }),
  mobil: enhance(std({ roughness: .24, metalness: .35, side: THREE.DoubleSide }), 'mobil', { bump: 0, local: true, rim: .26, vhead: VM, vert: VMV, fhead: FM, lampu: 'outgoingLight+=gEm;' }),
  kacamobil: enhance(std({ roughness: .04, metalness: .55, transparent: true, opacity: .62, side: THREE.DoubleSide }), 'kacamobil', { bump: 0, local: true, rim: .8, vhead: VM, vert: VMV, fhead: FM }),
  skin: enhance(std({ roughness: .78, side: THREE.DoubleSide }), 'orang', { bump: .00042, local: true, rim: .1, vhead: VHEAD, vert: VERT, fhead: FHEAD, lampu: LAMPU }),
  glass: enhance(std({ roughness: .05, metalness: .6, transparent: true, opacity: .72 }), 'plain', { bump: 0, local: true, rim: .8 }),
};
M.sign = null; // diisi atlas papan nama

// ---------- atlas papan nama ----------
const AT = 4096, AH = 6144; const cv = document.createElement('canvas'); cv.width = AT; cv.height = 64; let cx = cv.getContext('2d');
// ukuran atlas mengikuti mutu gambar dan batas kanvas Safari di iPhone/iPad (16,7 juta titik)
export function aturAtlas(q) { const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), k = Math.min([.5, .7, 1][q] ?? .7, ios ? .8 : 1); cv.width = Math.round(AT * k); cv.height = Math.round(AH * k); cx = cv.getContext('2d'); cx.scale(k, k); atlasTex.anisotropy = q ? 8 : 4; for (const a of awal) lukis(...a); awal = null; atlasTex.needsUpdate = true; }
let awal = []; const lukis = (x, y, W2, H2, w, h, draw) => { cx.save(); cx.beginPath(); cx.rect(x, y, W2, H2); cx.clip(); cx.translate(x, y); cx.scale(W2 / w, H2 / h); draw(cx, w, h); cx.restore(); };
const rak = []; let rakY = 0; const cache = new Map();
export const atlasTex = new THREE.CanvasTexture(cv); atlasTex.colorSpace = THREE.SRGBColorSpace; atlasTex.anisotropy = 8;
M.sign = new THREE.MeshStandardMaterial({ map: atlasTex, emissiveMap: atlasTex, emissive: 0xffffff, emissiveIntensity: .15, roughness: .55, alphaTest: .4 });
export const FONT = '"Plus Jakarta Sans",system-ui,sans-serif';
export function signUV(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  // susun per rak setinggi mirip; kalau atlas penuh, papan digambar lebih kecil daripada keluar batas
  w = Math.min(w, AT); let k = 1, r = null, W2 = w, H2 = h;
  for (; k > .12; k *= .7) {
    W2 = Math.max(8, Math.floor(w * k)); H2 = Math.max(8, Math.floor(h * k)); r = null;
    for (const q of rak) if (q.h >= H2 && q.h <= H2 * 1.35 && q.x + W2 <= AT && (!r || q.h < r.h)) r = q;
    if (!r && rakY + H2 <= AH) { r = { y: rakY, h: H2, x: 0 }; rak.push(r); rakY += H2 + 4; }
    if (!r) for (const q of rak) if (q.h >= H2 && q.x + W2 <= AT && (!r || q.h < r.h)) r = q;
    if (r) break;
  }
  if (!r) return [0, 0, 0, 0];
  const x = r.x, y = r.y; r.x += W2 + 4; signUV.kecil = (signUV.kecil || 0) + (k < 1);
  if (awal) awal.push([x, y, W2, H2, w, h, draw]); else lukis(x, y, W2, H2, w, h, draw); atlasTex.needsUpdate = true;
  const uv = [x / AT, 1 - (y + H2) / AH, (x + W2) / AT, 1 - y / AH]; cache.set(key, uv); signUV.used = rakY; if (typeof window !== 'undefined') window.__papan = [rakY, signUV.kecil, cache.size]; return uv;
}
export function textSign(lines, bg = '#1b5e3f', fg = '#fff', aspect = 4, o = {}) {
  lines = [].concat(lines); const h = Math.round((o.h || 128) * (o.h ? .58 : aspect > 8 ? .42 : aspect > 5 ? .5 : .56)), w = Math.round(h * aspect); // papan memanjang hurufnya sudah besar di dunia, jadi cukup lebih kecil di atlas
  return signUV(lines.join('|') + bg + fg + aspect, w, h, (c) => {
    if (bg !== 'polos') { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
    if (o.stripe) { c.fillStyle = o.stripe; c.fillRect(0, h * .84, w, h * .16); }
    if (o.border) { c.strokeStyle = fg; c.lineWidth = h * .04; c.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const H = o.stripe ? h * .84 : h;
    lines.forEach((t, i) => { let fs = (i ? .62 : 1) * H / (lines.length + .35) * .86; do { c.font = `${o.gaya || '800'} ${fs}px ${o.huruf || FONT}`; fs *= .94; } while (c.measureText(t).width > w * .9);
      c.fillText(t, w / 2, H * (i + .5) / lines.length + (lines.length > 1 ? (i ? -H * .03 : H * .03) : 0)); });
  });
}

// ---------- pembangun geometri gabungan ----------
const CH = 90, v3 = new THREE.Vector3(), nm = new THREE.Matrix3(), col = new THREE.Color();
export const boxG = new THREE.BoxGeometry(1, 1, 1), cylG = {}, sphG = new THREE.SphereGeometry(1, 12, 9), sphK = new THREE.SphereGeometry(1, 7, 5);
const cyl = (n, t = 1) => cylG[n + '_' + t] ||= new THREE.CylinderGeometry(t, 1, 1, n);
export const prismG = (() => { const g = new THREE.BufferGeometry(); const a = .5; // atap pelana, puncak di z=0, memanjang x
  const p = [-a, 0, a, a, 0, a, a, 1, 0, -a, 0, a, a, 1, 0, -a, 1, 0, a, 0, -a, -a, 0, -a, -a, 1, 0, a, 0, -a, -a, 1, 0, a, 1, 0, a, 0, a, a, 0, -a, a, 1, 0, -a, 0, -a, -a, 0, a, -a, 1, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; })();
export const hipG = (() => { const g = new THREE.BufferGeometry(); const a = .5, b = .22;
  const q = [[-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a], [-b, 1, 0], [b, 1, 0]], f = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]];
  g.setAttribute('position', new THREE.Float32BufferAttribute(f.flat().flatMap(i => q[i]), 3)); g.computeVertexNormals(); return g; })();

// penampung angka yang membesar sendiri: jauh lebih irit memori daripada larik biasa saat membangun dunia
class Kotak { constructor(T, n = 1536) { this.T = T; this.a = new T(n); this.n = 0; } minta(k) { if (this.n + k > this.a.length) { const b = new this.T(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } const i = this.n; this.n += k; return i; } hasil() { return this.a.slice(0, this.n); } }
// benda kecil (gagang pintu, kemasan, kaki meja) dipisah ke petak sendiri supaya hanya digambar saat dekat
const SEDANG = new Set(['plain', 'metal', 'wood', 'concrete', 'fabric', 'cat']), LUAS = new Set(['plaster', 'roof', 'win', 'cat', 'seng', 'marmer', 'concrete', 'tile', 'sign', 'glass', 'fabric', 'asphalt', 'mark', 'paving', 'emis', 'glow', 'tanah']); // sedikit segitiga: petaknya dibuat lebar supaya jumlah gambar turun
const RINCI = new Set(['plain', 'metal', 'wood', 'concrete', 'fabric', 'cat', 'glow', 'tanah', 'grass', 'rimbun', 'marmer', 'glass', 'tile', 'win']), CR = 60, AMB = { rimbun: .34, grass: .34, win: .4 };
export class Builder {
  constructor(re, rinci) { this.b = new Map(); this.cols = []; this.re = re; this.rinci = rinci; }
  add(mat, geo, mtx, color, uv) { if (this.re) mat = this.re[mat] || mat; const E = mtx.elements, X = E[12], Z = E[14]; let kecil = 0;
    if (this.rinci && !uv && RINCI.has(mat)) { const g = geo.ukr ||= (geo.boundingBox || geo.computeBoundingBox(), (({ min: a, max: b }) => [b.x - a.x, b.y - a.y, b.z - a.z])(geo.boundingBox)); const s = Math.max(Math.hypot(E[0], E[1], E[2]) * g[0], Math.hypot(E[4], E[5], E[6]) * g[1], Math.hypot(E[8], E[9], E[10]) * g[2]); kecil = s < (AMB[mat] || .5) ? 1 : s < 1.5 && SEDANG.has(mat) ? 2 : 0; }
    const c = kecil === 1 ? CR : !kecil && this.rinci && LUAS.has(mat) ? 180 : CH, key = this.utuh ? mat : mat + '|~^'[kecil] + Math.floor(X / c) + '|' + Math.floor(Z / c);
    let k = this.b.get(key); if (!k) this.b.set(key, k = { mat, kecil, p: new Kotak(Float32Array), n: new Kotak(Int8Array, 2048), c: new Kotak(Uint16Array), i: new Kotak(Uint32Array, 2304), uv: new Kotak(Float32Array, 16) });
    const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, base = k.p.n / 3; nm.getNormalMatrix(mtx); col.set(color); const e = nm.elements, r = Math.min(65535, Math.round(col.r * 65535)), gg = Math.min(65535, Math.round(col.g * 65535)), bb = Math.min(65535, Math.round(col.b * 65535)); const ip = k.p.minta(n * 3), nn = k.n.minta(n * 4), ic = k.c.minta(n * 3), pa = k.p.a, na = k.n.a, ca = k.c.a, G = geo.attributes.uv;
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = ip + i * 3; pa[a] = E[0] * x + E[4] * y + E[8] * z + X; pa[a + 1] = E[1] * x + E[5] * y + E[9] * z + E[13]; pa[a + 2] = E[2] * x + E[6] * y + E[10] * z + Z;
      const u = N.getX(i), v = N.getY(i), w = N.getZ(i); let p = e[0] * u + e[3] * v + e[6] * w, q = e[1] * u + e[4] * v + e[7] * w, t = e[2] * u + e[5] * v + e[8] * w; const l = 127 / (Math.sqrt(p * p + q * q + t * t) || 1), b = nn + i * 4; na[b] = Math.round(p * l); na[b + 1] = Math.round(q * l); na[b + 2] = Math.round(t * l); const d = ic + i * 3; ca[d] = r; ca[d + 1] = gg; ca[d + 2] = bb; }
    if (uv) { const iu = k.uv.minta(n * 2), ua = k.uv.a; for (let i = 0; i < n; i++) { ua[iu + i * 2] = lerp(uv[0], uv[2], G.getX(i)); ua[iu + i * 2 + 1] = lerp(uv[1], uv[3], G.getY(i)); } }
    const I = geo.index, m = I ? I.count : n, ii = k.i.minta(m), ia = k.i.a; for (let i = 0; i < m; i++) ia[ii + i] = base + (I ? I.getX(i) : i);
  }
  frame(x, y, z, ry = 0) { return new Frame(this, x, y, z, ry); }
  build(parent) {
    const buang = this.rinci ? function () { this.array = null; } : null; // salinan di memori utama dilepas begitu sudah ada di kartu grafis
    for (const k of this.b.values()) {
      const g = new THREE.BufferGeometry(), n = k.p.n / 3, pasang = (nama, a, z, norm) => { const q = new THREE.BufferAttribute(a, z, norm); g.setAttribute(nama, q); return q; }; const L = [pasang('position', k.p.hasil(), 3), pasang('normal', k.n.hasil(), 4, true), pasang('color', k.c.hasil(), 3, true)];
      if (k.uv.n) L.push(pasang('uv', k.uv.hasil(), 2)); const ix = k.i.hasil(); g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(ix) : ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); if (buang) for (const q of [...L, g.index]) q.onUpload(buang);
      const m = satu(g, M[k.mat]); m.receiveShadow = true; m.castShadow = !['mark', 'asphalt', 'paving', 'tanah', 'emis', 'glow', 'win', 'sign', 'glass'].includes(k.mat) && !(k.kecil === 1 && this.rinci < 110); if (k.kecil) m.userData.jr = k.kecil === 1 ? this.rinci : this.rinci * (this.rinci < 110 ? 2.3 : 2.1); if (m.castShadow && this.rinci && this.rinci < 110 && (k.kecil === 2 || k.mat === 'rimbun')) m.userData.bay = k.kecil === 2 ? 7 : 12; m.matrixAutoUpdate = false; m.name = k.mat; parent.add(m);
    } this.b.clear();
  }
}
// Benda diam digambar sebagai satu salinan instans: shader-nya jadi sama dengan versi berinstans, sehingga kartu grafis
// cukup menyusun satu program per bahan, bukan dua, dan lebih jarang berganti program.
const IM1 = new THREE.InstancedBufferAttribute(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), 16);
const IC1 = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1]), 3);
export function satu(g, mat) { const m = new THREE.InstancedMesh(g, mat, 1); m.instanceMatrix = IM1; if (mat === M.plaster || mat === M.roof || mat === M.paint || mat === M.mobil) m.instanceColor = IC1; if (!g.boundingSphere) g.computeBoundingSphere(); m.boundingSphere = g.boundingSphere; return m; }
const mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
const planeG = new THREE.PlaneGeometry(1, 1);
// gumpalan daun pot: bentuk tidak rata supaya tidak seperti bola mainan
const BOLA = new THREE.SphereGeometry(1, 8, 6), DAUN = (() => { let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647, p = [], n = [], u = [], id = [], m = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(); for (let k = 0; k < 9; k++) { const a = k * 2.4, y = 1 - (k + .5) / 4.5 * .85, l = Math.sqrt(Math.max(0, 1 - y * y)) * .62, c = new THREE.Vector3(Math.cos(a) * l, y * .5, Math.sin(a) * l); m.compose(c, q.setFromEuler(new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28)), v.setScalar(1.25 + r() * .35)); const b = p.length / 3; for (const [x, z] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set(x - .5, z - .5, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); v.y += .45; v.normalize(); n.push(v.x, v.y, v.z); u.push(x, z); } id.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(id); return g; })(), UVD = [0, 0, 1, 1];
export class Frame {
  constructor(B, x, y, z, ry) { this.B = B; this.x = x; this.y = y; this.z = z; this.ry = ry; this.m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); this.c = Math.cos(ry); this.s = Math.sin(ry); }
  w(x, z) { return [this.x + x * this.c + z * this.s, this.z - x * this.s + z * this.c]; }
  sub(x, y, z, ry = 0) { const [a, b] = this.w(x, z); return new Frame(this.B, a, this.y + y, b, this.ry + ry); }
  geo(mat, color, g, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, uv) { mt.compose(p3.set(x, y, z), qt.setFromEuler(eu.set(rx, ry, rz)), s3.set(sx, sy, sz)).premultiply(this.m); this.B.add(mat, g, mt, color, uv); return this; }
  // kotak: x,z pusat; y dasar
  box(mat, color, x, y, z, sx, sy, sz, ry = 0) { return this.geo(mat, color, boxG, x, y + sy / 2, z, sx, sy, sz, 0, ry); }
  cbox(mat, color, x, y, z, sx, sy, sz) { this.box(mat, color, x, y, z, sx, sy, sz); return this.col(x, z, sx, sz, y + sy, y); }
  cyl(mat, color, x, y, z, r, h, n = 10, top = 1) { if (r < .07 && n > 6) n = 6; return this.geo(mat, color, cyl(n, top), x, y + h / 2, z, r, h, r); }
  rod(mat, color, a, b, r, n = 6) { if (r < .022 && n > 4) n = 4; const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); mt.compose(p3.copy(A).addScaledVector(D, .5), qt.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()), s3.set(r, L, r)).premultiply(this.m); this.B.add(mat, cyl(n), mt, color); return this; }
  daun(color, x, y, z, a, b = a) { return this.geo('rimbun', color, DAUN, x, y, z, a, b, a, 0, x * 7 + z * 3, 0, UVD); }
  bola(mat, color, x, y, z, a, b = a, c = a) { return this.geo(mat, color, BOLA, x, y, z, a, b, c); }
  // perdu: inti gelap ditutup kartu daun supaya tidak tampak seperti bola
  sph(mat, color, x, y, z, a, b = a, c = a) { if (mat === 'grass' && a < 3) { this.geo('grass', col.set(color).multiplyScalar(.45).getStyle(), BOLA, x, y, z, a * .74, b * .74, c * .74); this.geo('rimbun', color, DAUN, x, y, z, a * 1.12, b * 1.12, c * 1.12, 0, x * 5 + z, 0, UVD); if (a > .4) this.geo('rimbun', color, DAUN, x, y - b * .15, z, a * 1.12, b, c * 1.12, .5, x * 3 + z * 2 + 2, .4, UVD); return this; } return this.geo(mat, color, Math.max(a, b, c) < .13 ? sphK : sphG, x, y, z, a, b, c); }
  gable(color, x, y, z, sx, h, sz, ry = 0, mat = 'roof') { return this.geo(mat, color, prismG, x, y, z, sx, h, sz, 0, ry); }
  hip(color, x, y, z, sx, h, sz, ry = 0) { return this.geo('roof', color, hipG, x, y, z, sx, h, sz, 0, ry); }
  quad(mat, color, x, y, z, w, h, ry = 0, rx = 0) { return this.geo(mat, color, planeG, x, y, z, w, h, 1, rx, ry); }
  sign(uv, x, y, z, w, h, ry = 0) { return this.geo('sign', '#fff', planeG, x, y, z, w, h, 1, 0, ry, 0, uv); }
  col(x, z, sx, sz, h = 3, y0 = 0) { const [a, b] = this.w(x, z); this.B.cols.push({ x: a, z: b, hx: sx / 2, hz: sz / 2, c: this.c, s: this.s, y0: this.y + y0, y1: this.y + h }); return this; }
}

// ---------- tabrakan ----------
export class Collider {
  constructor(list) { this.g = new Map(); this.S = 12; list.forEach(o => this.add(o)); }
  add(o) { const r = Math.hypot(o.hx, o.hz), S = this.S; for (let i = Math.floor((o.x - r) / S); i <= Math.floor((o.x + r) / S); i++) for (let j = Math.floor((o.z - r) / S); j <= Math.floor((o.z + r) / S); j++) { const k = i * 73856 + j; let a = this.g.get(k); if (!a) this.g.set(k, a = []); a.push(o); } }
  near(x, z) { return this.g.get(Math.floor(x / this.S) * 73856 + Math.floor(z / this.S)) || []; }
  // dorong lingkaran keluar; kembalikan true bila menabrak
  push(p, r, y0, y1) { let hit = false; const seen = new Set();
    for (const [ox, oz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) for (const o of this.near(p.x + ox, p.z + oz)) {
      if (seen.has(o) || y1 < o.y0 || y0 > o.y1 - .05) continue; seen.add(o);
      const dx = p.x - o.x, dz = p.z - o.z, lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c;
      const qx = clamp(lx, -o.hx, o.hx), qz = clamp(lz, -o.hz, o.hz); let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez); if (d >= r) continue;
      let nx, nz; if (d > 1e-5) { nx = qx + ex / d * r; nz = qz + ez / d * r; } else { const a = o.hx - Math.abs(lx), b = o.hz - Math.abs(lz); if (a < b) { nx = Math.sign(lx || 1) * (o.hx + r); nz = lz; } else { nx = lx; nz = Math.sign(lz || 1) * (o.hz + r); } }
      p.x = o.x + nx * o.c + nz * o.s; p.z = o.z - nx * o.s + nz * o.c; hit = true;
    } return hit; }
  // hanya bangunan dan tembok tinggi yang menahan kamera; tiang, pohon, dan pagar rendah memudar lewat shader
  // permukaan datar tertinggi yang bisa diinjak di titik ini (atap mobil, tembok, bak)
  atap(x, z, ymax, pad = .12) { let h = -1; for (const o of this.near(x, z)) { if (o.y1 > ymax || o.y1 <= h || o.hx * o.hz < .012) continue; const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) < o.hx + pad && Math.abs(dx * o.s + dz * o.c) < o.hz + pad) h = o.y1; } return h; }
  tembok(x, y, z, pad = .14) { for (const o of this.near(x, z)) { if (o.y1 - o.y0 < 1.9 || Math.max(o.hx, o.hz) < .6 || y < o.y0 || y > o.y1) continue; const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) < o.hx + pad && Math.abs(dx * o.s + dz * o.c) < o.hz + pad) return true; } return false; }
  inside(x, y, z, pad = .12) { for (const o of this.near(x, z)) { if (y < o.y0 || y > o.y1) continue; const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) < o.hx + pad && Math.abs(dx * o.s + dz * o.c) < o.hz + pad) return true; } return false; }
}
