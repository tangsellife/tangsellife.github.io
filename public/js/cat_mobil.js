// Shader bodi mobil: semua detail digambar dari koordinat bodi, tanpa tekstur.
export const VM = 'attribute vec4 aP,aQ,aR,aS;varying vec4 vPt,vQ,vR,vS;\n', VMV = 'vPt=aP;vQ=aQ;vR=aR;vS=aS;', FM = `varying vec4 vPt,vQ,vR,vS;vec3 gEm=vec3(0.);
float bx(float a,float b,float x,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
// kaca: 0 bukan, 1 kaca; y = bingkai hitam di sekitarnya
vec2 kaca(vec3 c){float ax=abs(c.x),T=vPt.y,v=vPt.z,B=vQ.y,kd=vS.y,dz=vS.z;float rz=vR.y-(vR.w-vR.y)*-.12;
 float sd=step(.5,v)*step(v,.80);float y1=c.y-B-.045,y2=T-.085-c.y;float zf=vR.z-.16-c.z,zr=c.z-(kd>1.5&&kd<2.5?vR.w+.30:vR.w+.26);float a=min(min(y1,y2),min(zf,zr));float p1=abs(c.z-dz)-.042,p2=abs(c.z-dz+(kd>2.5?1.25:1.02))-.045;float in1=min(a,min(p1,p2));
 float g=sd*step(0.,in1),fr=sd*step(-.03,a);
 float tp=step(.795,v),edge=1.-smoothstep(.0,1.,0.);float wz=min(vR.z-.035-c.z,c.z-vR.x-.045),wx=(vS.w*.955-(T-B)*.27)*.965-.03-ax;float w=min(wz,wx);float rz2=min(vR.y-.05-c.z,c.z-vR.w-.045);float r=min(rz2,wx-.03);
 float g2=tp*(step(0.,w)+step(0.,r)),f2=tp*(step(-.03,w)+step(-.03,r));return clamp(vec2(g+g2,fr+f2),0.,1.);}
`;
export const MOBIL = `int pt=int(vPt.x+.5);
if(pt==5){R=.55;C*=.8+.25*vnoise(P*60.);}
else if(pt==6){R=-.06;C*=.96;}
else{vec3 c=P;float ax=abs(c.x),h=vQ.x,B=vQ.y,wr=vPt.w,y0=vS.x,kd=vS.y,dz=vS.z,W=vS.w,T=vPt.y,v=vPt.z;vec3 cat=C;
 float dw=min(length(vec2(c.z-vQ.z,c.y-wr)),length(vec2(c.z-vQ.w,c.y-wr)));if(dw<wr*1.13&&ax>W*.5&&c.y<B-.02)discard;
 vec2 k=kaca(c);if(k.x>.5)discard;vec3 hit=vec3(.012,.013,.014);
 C*=.92+.08*smoothstep(y0,B,c.y);float fl=vnoise(P*900.);C*=.97+.06*fl;
 float gar=0.;float px=max(length(fwidth(c))*.8,.0022);
 // garis panel
 float rd=max(vQ.w+wr*1.05,dz-1.02+.02);float sisi=step(v,.5)*step(c.z,h-.35)*step(-h+.3,c.z);float dv1=abs(c.z-dz),dv2=abs(c.z-(vR.z-.22)),dv3=abs(c.z-(kd>2.5?dz-1.25:max(dz-1.0,vQ.w+wr*1.16)));float doors=min(dv1,min(dv2,dv3));gar=max(gar,(1.-smoothstep(px*.5,px*1.6,doors))*sisi*step(y0+.09,c.y));
 gar=max(gar,(1.-smoothstep(px*.5,px*1.6,abs(c.y-y0-.09)))*sisi*step(c.z,vR.z-.22)*step(dz-1.0,c.z)*.7);
 float kap=1.-smoothstep(px*.5,px*1.7,abs(v-.60)*1.1);gar=max(gar,kap*step(vR.z+.0,c.z)*step(c.z,h-.16));gar=max(gar,(1.-smoothstep(px*.5,px*1.7,abs(c.z-(h-.16)+.2*ax*ax)))*step(.60,v));gar=max(gar,(1.-smoothstep(px*.5,px*1.7,abs(c.z-vR.z-.01)))*step(.60,v)*.8);
 if(kd>1.5&&kd<2.5){gar=max(gar,(1.-smoothstep(px*.5,px*1.7,abs(v-.66)))*step(c.z,vR.w-.02)*step(-h+.05,c.z));}
 C*=1.-.86*gar;R+=.3*gar;
 // lis bawah, lengkung roda
 float bw=smoothstep(y0+.075,y0+.055,c.y);if(kd>.5&&kd<1.5){bw=max(bw,smoothstep(y0+.17,y0+.15,c.y));bw=max(bw,smoothstep(wr*1.13+.075,wr*1.13+.06,dw)*step(c.y,B-.02));}else bw=max(bw,.6*smoothstep(wr*1.13+.014,wr*1.13+.004,dw)*step(c.y,B));
 // gagang pintu
 vec2 gp=vec2(min(abs(c.z-dz-.16),abs(c.z-(dz-.86))),c.y-(B-.115));float ha=step(.41,v)*0.+step(v,.5)*(1.-smoothstep(.0,.006,max(abs(gp.x)-.075,abs(gp.y)-.014)));C=mix(C,cat*1.12+.03,ha);C*=1.-.55*step(v,.5)*(1.-smoothstep(.0,.012,max(abs(gp.x)-.08,abs(gp.y+.024)-.006)));
 if(kd>2.5){float pt2=bx(B-.30,B-.10,c.y,.004)*step(v,.5);C=mix(C,vec3(.80,.80,.76),pt2);}
 C=mix(C,vec3(.016,.017,.018),bw);R+=.42*bw;
 // bingkai kaca
 C=mix(C,hit,k.y);R=mix(R,-.12,k.y);
 // --- muka depan ---
 float zf=h-c.z;float hy=(kd<.5?B-.255:kd<1.5?B-.27:kd<2.5?B-.305:B-.30);
 if(zf<.62){float mk=step(zf,.62);float tl=c.y-hy-(ax-W*.6)*.08;float lamp=bx(-.066,.060,tl,.003)*step(W*.50+.02*(tl/.05),ax)*step(zf,.50+.12*tl*0.);
  if(lamp>.01){float q=(ax-W*.5)/(W*.42);vec3 lb=mix(vec3(.05,.055,.06),vec3(.30,.32,.34),.5+.5*sin(c.y*420.)*step(.5,fract(q*3.)));float p1=length(vec2((ax-W*.64),tl)),p2=length(vec2((ax-W*.78),tl));float pr=min(p1,p2);lb=mix(lb,vec3(.62,.66,.70),smoothstep(.036,.030,pr));lb=mix(lb,vec3(.10,.12,.15),smoothstep(.026,.020,pr));float drl=bx(-.061,-.046,tl,.002)+step(.93,q)*bx(-.04,.04,tl,.004)*0.;lb=mix(lb,vec3(.95),drl);C=mix(C,lb,lamp);R=mix(R,-.2,lamp);gEm+=lamp*(vec3(1.,.95,.86)*(drl*(.55+1.4*uNight)+smoothstep(.028,.0,pr)*uNight*5.));}
  float gy=c.y-hy;float gw=kd>2.5?W*.62:W*.50+gy*.25;float gr=bx(-.062,.052,gy,.003)*step(ax,gw)*step(zf,.36);float sl=smoothstep(.25,.45,abs(fract(c.y*32.)-.5));vec3 gc=mix(vec3(.008),vec3(.06),sl);float cr=bx(-.066,-.050,gy,.002)+bx(.040,.056,gy,.002)*step(kd,1.5);gc=mix(gc,vec3(.55,.57,.58),cr);float em=1.-smoothstep(.034,.037,length(vec2(c.x,gy+.005)*vec2(.8,1.)));gc=mix(gc,vec3(.62,.64,.66),em);C=mix(C,gc,gr);R=mix(R,cr+em>.5?-.1:.3,gr);
  float ly=c.y-y0;float it=bx(.15,.27,ly,.004)*step(ax,W*.66-(ly-.15)*.5)*step(zf,.45);C=mix(C,mix(vec3(.01),vec3(.045),smoothstep(.2,.4,abs(fract(c.y*26.+c.x*0.)-.5))),it);R=mix(R,.4,it);float lb2=smoothstep(.135,.12,ly)*step(zf,.5);C=mix(C,vec3(.016),lb2);R=mix(R,.4,lb2);
  float fg=1.-smoothstep(.030,.033,length(vec2(ax-W*.76,ly-.21)));C=mix(C,vec3(.7,.72,.74),fg*step(zf,.5));gEm+=fg*step(zf,.5)*vec3(1.,.85,.6)*uNight*.8;
  float pl=step(ax,.215)*bx(.29,.40,ly,.002)*step(zf,.3);C=mix(C,vec3(.80,.80,.77),pl);vec2 tp=vec2(c.x*26.,(ly-.30)*11.);float tx=step(.45,h13(floor(vec3(tp.x*2.2,tp.y*4.,3.))))*step(ax,.18)*bx(.315,.375,ly,.003);C=mix(C,vec3(.02),pl*tx);}
 // --- belakang ---
 float zb=c.z+h;if(zb<.55){float ry=c.y-(B-(kd>1.5&&kd<2.5?.11:.14));float hi=kd<.5||kd>2.5?.13:.07;float tl=bx(-hi,.055,ry,.003)*step(W*.60-(ry+hi)*.2*(kd<1.5?1.:0.),ax)*step(zb,.30)*step(v,.6);float bar=(kd>.5&&kd<2.5)?bx(-.012,.022,ry,.002)*step(ax,W*.62)*step(zb,.2):0.;tl=max(tl,bar);if(tl>.01){float rib=smoothstep(.2,.45,abs(fract((c.y+ax*.3)*24.)-.5));vec3 rc=mix(vec3(.20,.008,.010),vec3(.46,.02,.022),rib);float wh=bx(-hi+.015,-hi+.05,ry,.003)*step(ax,W*.86);rc=mix(rc,vec3(.62,.60,.58),wh);C=mix(C,rc,tl);R=mix(R,-.16,tl);gEm+=tl*(1.-wh)*vec3(1.,.045,.03)*(.10+1.5*uNight*(.35+rib));}
  float ly=c.y-y0;float pr=bx(.40,.545,ly,.004)*step(ax,.30)*step(zb,.3);C=mix(C,cat*.35,pr);float pl=step(ax,.215)*bx(.42,.53,ly,.002)*step(zb,.3);C=mix(C,vec3(.80,.80,.77),pl);vec2 tp=vec2(c.x*26.,(ly-.43)*11.);float tx=step(.45,h13(floor(vec3(tp.x*2.2,tp.y*4.,3.))))*step(ax,.18)*bx(.445,.505,ly,.003);C=mix(C,vec3(.02),pl*tx);
  float lb2=smoothstep(.17,.155,ly);C=mix(C,vec3(.016),lb2);R=mix(R,.4,lb2);float rf=bx(.20,.225,ly,.002)*step(W*.62,ax);C=mix(C,vec3(.4,.02,.02),rf);gar=(1.-smoothstep(px*.5,px*1.7,abs(ax-W*.60)))*step(.30,ly)*step(c.y,B)*step(zb,.2)+(1.-smoothstep(px*.5,px*1.7,abs(ly-.345)))*step(ax,W*.60)*step(zb,.2);C*=1.-.8*clamp(gar,0.,1.)*(1.-tl);}
}H=0.;`;
export const KACA = `if(kaca(P).x<.5)discard;C*=.9;H=0.;`;
