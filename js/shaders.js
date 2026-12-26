// Every shader. The picture: surfaces first (colour, normal, roughness), then each light in turn, then fog, then the lens.
const H = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
`;
export const FACES = [[[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]]]; // right, up, forward
const OCT = `vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.xy;if(n.z<0.)e=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return e;}
vec3 deo(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=vec2(n.x>=0.?-t:t,n.y>=0.?-t:t);return normalize(n);}
`;
const IGN = `float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
// ---- things: static and with bones
const VIN = `layout(location=0)in vec3 aP;layout(location=1)in uvec2 aM;layout(location=2)in vec2 aN;layout(location=3)in vec4 aC;
#ifdef SKIN
layout(location=4)in uvec4 aJ;layout(location=5)in vec4 aW;uniform highp sampler2D uBones;
#endif
layout(location=6)in vec4 i0;layout(location=7)in vec4 i1;layout(location=8)in vec4 i2;layout(location=9)in vec4 iX;layout(location=10)in vec4 iC;
uniform float uSc;
${OCT}
void place(out vec3 rp,out vec3 rn,out vec3 wp,out vec3 wn){rp=aP*uSc;rn=deo(aN);vec4 q=vec4(rp,1.);vec3 n=rn;
#ifdef SKIN
int r=int(iX.y+.5);vec4 a=vec4(0),b=vec4(0),c=vec4(0);for(int k=0;k<4;k++){float w=aW[k];if(w>0.){int j=int(aJ[k])*3;a+=w*texelFetch(uBones,ivec2(j,r),0);b+=w*texelFetch(uBones,ivec2(j+1,r),0);c+=w*texelFetch(uBones,ivec2(j+2,r),0);}}
q=vec4(dot(a,q),dot(b,q),dot(c,q),1.);n=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));
#endif
wp=vec3(dot(i0,q),dot(i1,q),dot(i2,q));wn=normalize(vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n)));}
`;
export const THING_V = d => H + d + VIN + `uniform mat4 uVP;uniform float uTime;uniform vec4 uHero;out vec3 vR,vRN,vW,vN;out vec4 vC;flat out uint vM;out float vG;flat out vec4 vX,vI;
void main(){place(vR,vRN,vW,vN);if(iC.w<0.){float h=max(vR.y,0.);float g=sin(uTime*1.3+vW.x*.55+vW.z*.35)*.5+.5;vec2 w=vec2(.8,.45)*(g*.16+sin(uTime*4.1+vW.x*2.3+vW.z*1.7)*.035)*h;vec2 d=vW.xz-uHero.xy;float l=length(d)+1e-3,k=smoothstep(.85,.15,l);vW.xz+=w+d/l*k*h*.75;vW.y-=k*h*.5;}vC=vec4(aC.rgb*aC.rgb,aC.a);vM=aM.x;vG=float(aM.y)/255.;vX=iX;vI=iC;gl_Position=uVP*vec4(vW,1.);}`;
export const THING_F = H + OCT + IGN + `in vec3 vR,vRN,vW,vN;in vec4 vC;flat in uint vM;in float vG;flat in vec4 vX,vI;
uniform sampler2DArray uA,uB;uniform vec3 uEye;uniform float uTime,uWet;uniform vec4 uCut,uHero;uniform sampler2D uMe2;uniform vec2 uRes;uniform float uMeK;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
const float SC[16]=float[16](.62,.8,.9,1.6,2.2,3.2,5.,3.,3.4,2.6,2.6,3.,2.5,1.1,.9,1.4);const float BU[16]=float[16](.95,.8,.8,.8,.35,.7,.55,.6,.7,.7,.5,.9,.5,1.1,1.1,1.1);const float ME[16]=float[16](0.,0.,0.,.34,1.,0.,0.,0.,0.,0.,1.,0.,0.,0.,0.,0.);
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){int m=int(vM)&15,gr=int(vM)>>4;
#ifdef CUT
float cut=vX.w;if(cut>.001){if(vX.y<.5&&vX.z>=0.&&vX.z<98.){float hc=mix(3.7,.42,clamp(cut/.8,0.,1.));if(vR.y>hc+.10*sin(vR.x*9.+vR.z*7.)+.05*sin(vR.x*23.))discard;}else if(ign(gl_FragCoord.xy)<cut)discard;}
if(uMeK>0.&&vX.y>.5&&vX.z>0.&&dot(vW.xz-uHero.xy,vec2(.7071))>.12){float me=texture(uMe2,gl_FragCoord.xy/uRes).g;if(ign(gl_FragCoord.xy)<me*.94)discard;}
#endif
vec3 rn=normalize(vRN),n=normalize(vN);if(!gl_FrontFacing&&vI.a>=0.){n=-n;rn=-rn;}
float sc=SC[m];vec3 rn0=rn,p=vR;if(gr==1){p=p.yxz;rn=rn.yxz;}else if(gr==2){p=p.xzy;rn=rn.xzy;}p=p*sc+vX.z*vec3(3.1,1.7,5.3);vec3 dx=dFdx(p),dy=dFdy(p),an=abs(rn);
ivec3 a=an.x>an.y&&an.x>an.z?ivec3(0,2,1):an.y>an.z?ivec3(1,0,2):ivec3(2,0,1);ivec3 i=an.x<=an.y&&an.x<=an.z?ivec3(0,2,1):an.y<=an.z?ivec3(1,0,2):ivec3(2,0,1);int e=3-a.x-i.x;ivec3 b=e==0?ivec3(0,2,1):e==1?ivec3(1,0,2):ivec3(2,0,1);
float L=float(m);vec2 w=clamp((vec2(an[a.x],an[b.x])-.5773)/(1.-.5773),0.,1.);w=w*w+1e-4;w/=w.x+w.y;
vec4 ca=textureGrad(uA,vec3(p[a.y],p[a.z],L),vec2(dx[a.y],dx[a.z]),vec2(dy[a.y],dy[a.z])),cb=textureGrad(uA,vec3(p[b.y],p[b.z],L),vec2(dx[b.y],dx[b.z]),vec2(dy[b.y],dy[b.z]));
vec4 na=textureGrad(uB,vec3(p[a.y],p[a.z],L),vec2(dx[a.y],dx[a.z]),vec2(dy[a.y],dy[a.z])),nb=textureGrad(uB,vec3(p[b.y],p[b.z],L),vec2(dx[b.y],dx[b.z]),vec2(dy[b.y],dy[b.z]));
vec4 c=ca*w.x+cb*w.y;float ro=na.z*w.x+nb.z*w.y;vec3 t=vec3(0);na.xy=(na.xy*2.-1.)*w.x;nb.xy=(nb.xy*2.-1.)*w.y;t[a.y]+=na.x;t[a.z]+=na.y;t[b.y]+=nb.x;t[b.z]+=nb.y;
// the bump lives in the thing's own space: carry it over with the turn from its rest normal to where it now faces
if(gr==1)t=t.yxz;else if(gr==2)t=t.xzy;rn=rn0;vec3 ax=cross(rn,n);float cs=dot(rn,n);vec3 tw=cs>-.99?t+cross(ax,t)+cross(ax,cross(ax,t))/(1.+cs):-t;
n=normalize(n+tw*BU[m]*1.25);
vec3 em0=vec3(0);vec3 al=vC.rgb*c.rgb*c.rgb*4.2;if(vX.y>.5&&vX.z>0.){float g=dot(al,vec3(.3,.59,.11));al=mix(vec3(g)*vec3(.98,1.,1.02),al,.66);}al*=vI.rgb;float ao=vC.a,wet=uWet*clamp(n.y*.7+.45,0.,1.);wet*=ME[m]>.5?.3:1.;al*=mix(1.,.55,wet);ro=mix(ro,.16+.35*ro,wet*.85);
// the dead are bruised, veined and torn; everybody's hem has been through mud
if(m==8&&vX.z>0.){vec3 z=vR+vX.z*vec3(1.7,.9,2.3);float q=n3(z*7.)*.6+n3(z*19.)*.4,f=n3(z*47.),ve=abs(n3(z*vec3(24.,11.,24.)+q*2.)*2.-1.)+.30*smoothstep(.35,.75,n3(z*4.+2.))+.12*f,wo=n3(z*4.6+4.)+(q-.5)*.34+(f-.5)*.12;al*=vec3(.84,.74,.68);al*=.78+.44*f;al*=mix(vec3(.30,.20,.24),vec3(1.16,1.06,.96),smoothstep(.30,.62,q));al*=mix(vec3(.44,.32,.44),vec3(1),smoothstep(.0,.15,ve));float op=smoothstep(.72,.84,wo);al*=mix(vec3(1),vec3(.52,.26,.24),smoothstep(.58,.76,wo));al=mix(al,vec3(.050,.007,.005)*(.4+1.2*f),op);ro=mix(ro,.20,op);ro=mix(ro,ro*.55,smoothstep(.45,.7,q));al*=mix(vec3(.42,.34,.28),vec3(1),smoothstep(-.02,.34,vR.y+(q-.5)*.3));}
if(m==6||m==7){vec3 z=vR+vX.z*vec3(1.7,.9,2.3);float q=n3(z*5.)*.6+n3(z*14.)*.4;al*=mix(vec3(.30,.235,.18),vec3(1),smoothstep(.02,.62,vR.y+(q-.5)*.55));al*=mix(vec3(.55,.48,.42),vec3(1.05),smoothstep(.28,.55,q));float f=n3(z*39.);al*=.80+.40*f;if(vX.z>0.){float st=smoothstep(.62,.84,n3(z*3.1+9.)+(q-.5)*.3+(f-.5)*.1);al=mix(al,al*vec3(.30,.13,.10),st*.8);}}
if(m==4&&vX.z<-.5){float d=n3(vR*26.),e=n3(vR*9.);al*=mix(vec3(.40,.34,.28),vec3(.95,.93,.90),smoothstep(.32,.66,e*.7+d*.3));ro=clamp(ro+.20+.25*(1.-e),0.,.85);}
if(vX.y<.5&&vX.z>=0.&&vX.z<98.&&vI.a>=0.&&m!=4&&m!=10){al*=m==9?.45:.74;em0=c.rgb*c.rgb*vec3(.052,.058,.070)*smoothstep(.6,.9,n.y)*smoothstep(1.9,2.6,vW.y);}else if(vX.z>0.&&vX.y>.5&&(m==7||m==6))al*=m==7?.50:.80;else if(vX.z>0.&&vX.y>.5)al*=m==9?.66:1.05;float wfo=0.;if(vX.z>98.){float q=n3(vW*vec3(5.,3.,5.)-vec3(0.,uTime*3.,0.))*.6+n3(vW*13.)*.4;wfo=smoothstep(.16,.42,vC.g+(q-.5)*.34);al=mix(vec3(.010,.034,.036),vec3(.42,.49,.48),wfo);ro=mix(.09,.72,wfo);ao=1.;em0=mix(vec3(.010,.036,.036),vec3(.0),wfo);n=normalize(n+(vec3(n3(vW*9.),n3(vW*9.+4.),n3(vW*9.+8.))-.5)*.55);}float me=ME[m];if(m==3)me=smoothstep(.62,.5,ro)*.67;
float gw=vG;vec3 emT=vec3(0);if(vX.z<-.5){gw=0.;float rk=-1.-vX.z,tk=smoothstep(.55,.85,vG)*.8;if(rk>.5&&tk>0.){float s_=.62+.55*n3(vR*34.)+.35*smoothstep(.25,.0,abs(fract(vR.y*46.+vR.x*46.)-.5));vec3 tc=rk<1.5?vec3(.080,.098,.125):rk<2.5?vec3(.30,.205,.085):vec3(.36,.15,.075);al=mix(al,tc*s_,tk);ro=mix(ro,.34,tk);me=mix(me,.62,tk);emT=tc*tk*(rk<1.5?.015:rk<2.5?.10:.22);if(rk>2.5)emT+=vec3(1.,.24,.05)*tk*1.5*smoothstep(.46,.74,n3(vR*vec3(9.,9.,9.)-vec3(0.,uTime*.45,0.)));}}
vec3 em=em0+emT+al*gw*gw*26.*vec3(1.,.42,.12)*max(vI.a,0.);if(m==12)em=vC.rgb*gw*gw*2.6*vec3(1.,.50,.18)*vI.a;if(m==8||m==9)em=gw*vec3(1.,.55,.2)*6.*vI.a;
float rf=1.-max(dot(n,normalize(uEye-vW)),0.);if(vX.z<-.5)em+=vec3(.50,.66,.95)*pow(rf,3.2)*.20*(.30+.70*max(n.y,0.))+al*vec3(.125,.130,.145);else if(vX.y>.5&&vX.z>0.)em+=vec3(.36,.52,.62)*rf*rf*rf*.25*(.25+.75*max(n.y,0.))+al*vec3(.165,.195,.225)*(.35+.65*clamp(n.y*.6+.5,0.,1.));
float fl=vX.x;if(fl>1.5)em=vec3(4.);al=mix(al,al*1.35+vec3(.02,.016,.012),fl);em+=fl*vec3(.62,.46,.32)*pow(1.-abs(dot(n,normalize(uEye-vW))),2.2);
o0=vec4(sqrt(clamp(al,0.,1.)),ao*mix(.6,1.,c.a));o1=vec4(oct(n)*.5+.5,ro,me);o2=vec4(em,1.);}`;
export const DEPTH_V = d => H + d + VIN + `uniform mat4 uVP;void main(){vec3 a,b,c,e;place(a,b,c,e);gl_Position=uVP*vec4(c,1.);}`;
export const DEPTH_F = H + `void main(){}`;
// where the bearer is on the picture, whatever stands in front; then the same, spread wide
export const ME_F = H + `out vec4 o;void main(){o=vec4(1.);}`;
// how bright the bearer is, and the ground and bodies round about, so that the one can always be set off from the other
export const AVG_F = H + `out vec4 o;uniform sampler2D uH,uMe,uMe2;uniform vec4 uBox;uniform float uA;void main(){float a=0.,b=0.,n=0.,m=0.;for(int j=0;j<20;j++)for(int i=0;i<18;i++){vec2 p=mix(uBox.xy,uBox.zw,(vec2(i,j)+.5)/vec2(18.,20.));float h=texture(uMe,p).r,r=texture(uMe2,p).r;vec3 c=texture(uH,p).rgb;float l=dot(min(c,vec3(3.)),vec3(.2126,.7152,.0722));l=l/(l+.5);if(h>.6){a+=l;n++;}else if(h<.05&&r>.06){b+=l;m++;}}o=vec4(a/max(n,1.),b/max(m,1.),n,uA);}`;
export const HALO_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;void main(){float w=0.,n=0.,z=0.;for(int i=0;i<32;i++){float q=sqrt((float(i)+.5)/32.),a=float(i)*2.39996;vec2 d=vec2(cos(a),sin(a))*q*uPx;float m=texture(uT,uv+d).r;w+=m*(1.2-q);n+=m*step(q,.36);z+=texture(uT,uv+d*2.6+vec2(0.,uPx.y*.35)).r*(1.15-q);}o=vec4(min(w/9.,1.),min(n/3.,1.),min(z/7.,1.),1.);}`;
// ---- the ground
export const GROUND_V = H + `layout(location=0)in vec2 aP;layout(location=6)in vec2 iP;uniform mat4 uVP;uniform highp sampler2D uHt;uniform vec4 uMap;out vec3 vW;void main(){vec2 p=aP+iP;float h=texture(uHt,(p-uMap.xy)*uMap.zw).r;vW=vec3(p.x,h,p.y);gl_Position=uVP*vec4(vW,1.);}`;
export const GROUND_F = H + OCT + `in vec3 vW;uniform sampler2DArray uGA,uGB;uniform sampler2D uSplat,uGrime;uniform highp sampler2D uHt;uniform vec4 uMap;uniform vec3 uLay,uEye;uniform vec3 uTintG[3];uniform float uTime,uRain,uTile,uSolid,uWetK,uDim,uWeed;uniform vec2 uFar;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
vec2 rip(vec2 p){vec2 s=vec2(0);for(int k=0;k<2;k++){vec2 q=p*(1.7+float(k)*.9)+float(k)*7.3;vec2 c=floor(q);float r=hs(c+float(k));float t=fract(uTime*(.9+r*.4)+r*9.);vec2 o=fract(q)-.5-(vec2(hs(c+3.),hs(c+5.))-.5)*.5;float d=length(o);s+=normalize(o+1e-4)*sin((d-t*.42)*60.)*smoothstep(.05,.0,abs(d-t*.42))*(1.-t);}return s;}
void main(){vec2 m=(vW.xz-uMap.xy)*uMap.zw;vec4 sp=texture(uSplat,m);if(sp.a<(uSolid>.5?.45:.02))discard;vec4 gr=texture(uGrime,m);vec2 uv=vW.xz/uTile;
vec3 ba=vec3(1.-sp.r-sp.g,sp.r,sp.g);float br=vn(vW.xz*1.3)*.6+vn(vW.xz*3.7)*.4;if(uSolid>.5){float cb=ba.z*(1.-.92*smoothstep(.62,.40,vn(vW.xz*.31+11.)*.7+br*.3));ba.y+=ba.z-cb;ba.z=cb;float e=uSolid>1.5?0.:smoothstep(.60,.80,vn(vW.xz*.42+2.)*.65+br*.35)*.55;ba=mix(ba,vec3(0,0,1),e);}
vec4 A[3];vec4 B[3];float hh[3];float mx=0.;vec2 dx=dFdx(uv),dy=dFdy(uv);for(int k=0;k<3;k++){float w=ba[k];hh[k]=-1.;if(w>.004){vec3 q=vec3(k==1?uv*1.03+.37:k==2?uv.yx*.97+.61:uv,uLay[k]);A[k]=textureGrad(uGA,q,dx,dy);B[k]=textureGrad(uGB,q,dx,dy);if(uFar.x<.5&&(uLay[k]>4.5||uLay[k]>.5&&uLay[k]<2.5)){vec4 av=textureLod(uGA,q,6.);float z=uLay[k]>4.5?.42:uLay[k]<1.5?.40+.5*smoothstep(.36,.66,vn(vW.xz*.7+3.)):.78*smoothstep(.34,.62,vn(vW.xz*.55+7.));A[k].rgb=mix(A[k].rgb,av.rgb,z);B[k].xy=mix(B[k].xy,vec2(.5),z*.6);}hh[k]=A[k].a*.55+w*1.15+(br-.5)*.25*step(.01,1.-w);mx=max(mx,hh[k]);}}
vec3 c=vec3(0),nr=vec3(0);float hg=0.,s=0.;for(int k=0;k<3;k++)if(hh[k]>0.){float w=max(hh[k]-mx+.14,0.);c+=mix(vec3(dot(A[k].rgb*A[k].rgb,vec3(.3,.6,.1))),A[k].rgb*A[k].rgb,.78)*uTintG[k]*.86*w;nr+=B[k].xyz*w;hg+=A[k].a*w;s+=w;}c/=s;nr/=s;hg/=s;
vec2 bn=nr.xy*2.-1.;float ro=nr.z;vec2 tx=1./vec2(textureSize(uHt,0));float hx=texture(uHt,m+vec2(tx.x,0)).r-texture(uHt,m-vec2(tx.x,0)).r,hz=texture(uHt,m+vec2(0,tx.y)).r-texture(uHt,m-vec2(0,tx.y)).r;vec3 gn=normalize(vec3(-hx*uMap.z/(2.*tx.x),1.,-hz*uMap.w/(2.*tx.y)));
if(uSolid<.5&&uFar.x<.5){float fj=smoothstep(.42,.12,hg)*smoothstep(.25,.65,vn(vW.xz*.6+31.)*.7+br*.4);c=mix(c,vec3(.115,.098,.078)*(.7+.6*br),fj*.62);nr.xy=mix(nr.xy,vec2(.5),fj*.5);}float lum=.72+.62*vn(vW.xz*.35+4.)*(.6+.8*vn(vW.xz*.9));c*=lum*uDim;if(uSolid>.5&&uFar.x<.5){float mc=vn(vW.xz*.060+17.)*.62+vn(vW.xz*.15+5.)*.38;c*=mix(vec3(.58,.62,.78),vec3(1.34,1.12,.80),smoothstep(.30,.68,mc));}c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.22);
// water lies in the low places
float dp=smoothstep(.92,.985,sp.b);c=mix(c,c*vec3(.26,.40,.36)+vec3(.0035,.0085,.0075)*(.6+.8*vn(vW.xz*.5)),dp);float wt=sp.b*uWetK,damp=smoothstep(.05,.7,wt+(.5-hg)*.4)*.9*step(.001,wt);float wl=smoothstep(.02,.10,wt*1.05-.22-hg*.62-.10*br);c*=mix(1.,.52,max(damp,wl));ro=mix(ro,ro*.45+.03,damp);
// blood, r: wet, g: soot, b: dried
float bl=smoothstep(.10,.62,gr.r*1.15-hg*.40*(1.-gr.r)),dr=smoothstep(.1,.7,gr.b);c=mix(c,vec3(.030,.018,.013)+c*.12,dr*.75);{float th=smoothstep(.25,.95,gr.r);c=mix(c,c*vec3(.55,.10,.08)+vec3(.012,.001,.001),bl*(1.-th));c=mix(c,vec3(.036,.0022,.0017)*(.5+.9*hg),bl*th);ro=mix(ro,.10,bl*(.45+.5*th));}c*=1.-.85*smoothstep(0.,.8,gr.g);
vec3 n=normalize(gn+vec3(bn.x,0,bn.y)*1.05*(1.-bl*.6));vec2 rp=uRain>0.?rip(vW.xz)*uRain:vec2(0);vec3 wn=normalize(gn+vec3(rp.x,0,rp.y)*.22+vec3(vn(vW.xz*2.+uTime*.5)-.5,0,vn(vW.xz*2.-uTime*.4+9.)-.5)*(.03+.05*dp)+dp*vec3(vn(vW.xz*.8+uTime*.3)-.5,0,vn(vW.xz*.8-uTime*.24+5.)-.5)*.17);n=normalize(mix(n,wn,wl));n=normalize(n+vec3(rp.x,0,rp.y)*.10*damp);ro=mix(ro,.045,wl);{vec2 wq=vW.xz+vec2(uTime*.05,uTime*.03);float wd=smoothstep(.64,.68,vn(wq*.45+3.)*.62+vn(wq*1.9)*.28+vn(wq*9.)*.16)*smoothstep(.6,1.,dp)*(uSolid>1.5?1.:uSolid>.5?.35:uWeed);c=mix(c,vec3(.030,.040,.014)*(.5+.9*vn(vW.xz*23.)),wd);ro=mix(ro,.72,smoothstep(.0,.12,wd));n=normalize(mix(n,vec3((vn(vW.xz*31.)-.5)*.6,1.,(vn(vW.xz*31.+7.)-.5)*.6),wd*.8));}
o0=vec4(sqrt(clamp(c,0.,1.)),mix(.45+.55*smoothstep(.1,.6,hg),1.,wl));o1=vec4(oct(n)*.5+.5,ro,0.);vec3 E=vec3(0);if(uFar.y>.0){float hz=vn(vW.xz*.17+5.)*.65+vn(vW.xz*.55)*.35-.22*sp.r;float cr=smoothstep(.10,.75,smoothstep(.36,.10,hg))*smoothstep(.44,.64,hz);float q=.45+.6*vn(vW.xz*1.7+vec2(uTime*.22,-uTime*.13));E=mix(vec3(.24,.014,.002),vec3(1.25,.26,.035),cr*cr*q)*cr*q*uFar.y*mix(.05,.62,sp.b*sp.b);c*=1.-.35*smoothstep(.30,.60,hz);}o2=vec4(E,1);}`;
export const QUAD_V = H + `out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const GB = `uniform sampler2D g0,g1;uniform highp sampler2D uD;uniform mat4 uIV;uniform vec3 uEye;
vec3 wpos(vec2 t,float d){vec4 q=uIV*vec4(vec3(t,d)*2.-1.,1.);return q.xyz/q.w;}
`;
const BRDF = `vec3 shade(vec3 al,float ro,float me,vec3 n,vec3 v,vec3 l,vec3 Lc,float sz){float nl=max(dot(n,l),0.),nv=max(dot(n,v),1e-3);vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),vh=max(dot(v,h),0.),a=max(ro*ro,.002),a2=clamp(a+sz,0.,1.);float k=(a/a2);k*=k;a=a2*a2;float d=nh*nh*(a-1.)+1.;float D=a/(3.1416*d*d)*k,g=(ro+1.)*(ro+1.)*.125,G=1./((nl*(1.-g)+g)*(nv*(1.-g)+g)*4.);vec3 f0=mix(vec3(.04),al,me),F=f0+(1.-f0)*pow(1.-vh,5.);return (al*(1.-me)/3.1416*(1.-F.x)+min(D*G,40.)*F)*nl*Lc;}
`;
const FC = `const vec3 FR[6]=vec3[6](${FACES.map(f => `vec3(${f[0]})`)});const vec3 FU[6]=vec3[6](${FACES.map(f => `vec3(${f[1]})`)});
float cube(sampler2DShadow S,vec3 d,vec3 at,vec2 nf,float ks,vec2 off){vec3 a=abs(d);int f=a.x>a.y&&a.x>a.z?(d.x>0.?0:1):a.y>a.z?(d.y>0.?2:3):(d.z>0.?4:5);float w=max(max(a.x,a.y),a.z);vec2 q=vec2(dot(FR[f],d),dot(FU[f],d))/w*ks*.5+.5+off;q=clamp(q,.004,.996);float z=(nf.y+nf.x)/(nf.y-nf.x)-2.*nf.x*nf.y/((nf.y-nf.x)*w);vec2 c=at.xy+(q+vec2(f%3,f/3))*at.z*vec2(1.,ATY);return textureLod(S,vec3(c,z*.5+.5),0.);}
`.replace('ATY', 'uAsp');
// ---- moon and the dark's own light
export const SKY_F = H + OCT + IGN + GB + BRDF + `in vec2 uv;out vec4 o;uniform sampler2D uAO;uniform sampler2DShadow uSun;uniform mat4 uSM;uniform vec3 uSunD,uSunC,uAmbU,uAmbD;uniform vec4 uSpot,uHero,uMap;uniform float uSunOn,uSunTx,uTime;uniform sampler2D uRoom;uniform vec3 uDeep;
float vh0(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vv0(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh0(i),vh0(i+vec2(1,0)),f.x),mix(vh0(i+vec2(0,1)),vh0(i+vec2(1,1)),f.x),f.y);}
vec3 mist(vec2 q,float y){float n=vv0(q*.30+y*.7+uTime*vec2(.05,.03))*.6+vv0(q*.9-uTime*vec2(.04,.07)+y)*.4;return uDeep*(.35+1.3*smoothstep(.25,.85,n));}
float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);}
void main(){float d=texture(uD,uv).r;if(d>=1.){vec3 e=wpos(uv,.9999),z=normalize(e-uEye);vec3 s=vec3(0);for(int i=0;i<3;i++){float y=-1.6-float(i)*1.7;vec2 p=(uEye+z*((uEye.y-y)/max(-z.y,.05))).xz;float n=vv(p*.42+float(i)*7.+uTime*vec2(.05,.03))*.6+vv(p*1.1-uTime*vec2(.04,.07)+float(i)*3.)*.4;float q=length(p-uHero.xy);s+=(min(uAmbU,vec3(.10))*vec3(.50,.62,.80)*.10+vec3(.014,.008,.004)*exp(-q*q*.030))*smoothstep(.34,.85,n)*(1.-float(i)*.25);}if(uDeep.b>0.){float y=-6.;vec2 p=(uEye+z*((uEye.y-y)/max(-z.y,.05))).xz;s=mist(p,-6.);}o=vec4(s,1.);return;}vec4 a=texture(g0,uv),b=texture(g1,uv);vec3 al=a.rgb*a.rgb,n=deo(b.xy*2.-1.),p=wpos(uv,d),v=normalize(uEye-p);float ao=min(a.a,1.)*texture(uAO,uv).r;vec3 am0=vec3(0),rm=texture(uRoom,(p.xz+n.xz*.8-uMap.xy)*uMap.zw).rgb;rm*=rm*8.*smoothstep(-1.6,-.1,p.y);if(p.y<-.05)am0=uDeep*9.*smoothstep(.2,-2.,p.y)*(.75-.25*n.y);vec3 am=am0+mix(uAmbD,uAmbU,n.y*.5+.5)+rm*(.62+.38*n.y)*(.55+.45*exp(-max(p.y,0.)*.3));
vec3 r=reflect(-v,n);float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 c=al*(1.-b.a)*am*ao+mix(uAmbD,uAmbU,smoothstep(-.2,.8,r.y))*mix(vec3(fr),al,b.a)*(1.-b.z)*ao*1.6+rm*mix(vec3(fr),al,b.a)*(1.-b.z)*ao*1.2;
if(uSunOn>.5){vec3 l=uSunD;float k=1.;vec4 q=uSM*vec4(p+n*.05,1.);q.xyz/=q.w;if(uSpot.w>0.){vec3 z=uSpot.xyz-p;l=normalize(z);vec2 e=q.xy*(1.+.10*sin(atan(q.y,q.x)*5.+1.)+.06*sin(atan(q.y,q.x)*11.));k=smoothstep(1.,.72,length(e))*step(0.,q.w);}
if(k>.001&&dot(n,l)>0.){vec3 s=q.xyz*.5+.5;float sh=0.,r0=ign(gl_FragCoord.xy)*6.283;for(int i=0;i<8;i++){float t=r0+float(i)*2.4;sh+=textureLod(uSun,vec3(s.xy+vec2(cos(t),sin(t))*sqrt(float(i)+.5)*uSunTx,s.z-.0006),0.);}sh/=8.;if(uSpot.w<=0.){vec2 cq=p.xz-uSunD.xz/uSunD.y*p.y+uTime*vec2(.42,.20);float cl=vv(cq*.085)*.62+vv(cq*.21+7.)*.38;sh*=.16+1.5*smoothstep(.34,.62,cl);vec2 e=abs(q.xy);sh=mix(sh,1.,smoothstep(.9,1.,max(e.x,e.y)));}c+=shade(al,b.z,b.a,n,v,l,uSunC*sh*k,.02)*(.4+.6*ao);}}
if(p.y<-.3&&uDeep.b>0.){float f=1.-exp((p.y+.3)*.20);c=mix(c,mist(p.xz,p.y),f);}o=vec4(c,1.);}`;
// ---- one flame
export const LIGHT_F = d => H + d + OCT + IGN + GB + BRDF + `in vec2 uv;out vec4 o;uniform sampler2D uAO;uniform vec4 uL;uniform vec3 uLC;uniform float uMin;
#ifdef SHADOW
uniform sampler2DShadow uSh;uniform vec3 uAt;uniform vec2 uNF;uniform float uKs,uAsp,uSoft;${FC}
#endif
void main(){float d=texture(uD,uv).r;if(d>=1.)discard;vec3 p=wpos(uv,d),L=uL.xyz-p;float r=length(L);if(r>uL.w)discard;vec4 a=texture(g0,uv),b=texture(g1,uv);vec3 al=a.rgb*a.rgb,n=deo(b.xy*2.-1.),v=normalize(uEye-p),l=L/r;float x=r/uL.w;x*=x;x=1.-x*x;float at=x*x/(r*r+uMin);float ao=texture(uAO,uv).r*a.a;
float sh=1.;
#ifdef SHADOW
vec3 q=-L+n*(.03+.012*r);float r0=ign(gl_FragCoord.xy)*6.283;sh=0.;for(int i=0;i<TAPS;i++){float t=r0+float(i)*2.4;sh+=cube(uSh,q,uAt,uNF,uKs,vec2(cos(t),sin(t))*sqrt(float(i)+.5)*uSoft);}sh/=float(TAPS);if(sh<=0.)discard;
#endif
o=vec4(shade(al,b.z,b.a,n,v,l,uLC*at*sh,.03/max(r,.3))*(.35+.65*ao),1.);}`;
// ---- soft dark in corners
export const AO_F = H + OCT + IGN + GB + `in vec2 uv;out vec4 o;uniform vec2 uPx;uniform float uRad;uniform mat4 uVP;
void main(){float d=texture(uD,uv).r;if(d>=1.){o=vec4(1);return;}vec3 p=wpos(uv,d),n=deo(texture(g1,uv).xy*2.-1.);float w=(uVP*vec4(p,1.)).w,R=uRad/w,s=0.,r0=ign(gl_FragCoord.xy)*6.283;
for(int i=0;i<10;i++){float t=r0+float(i)*2.4,q=(float(i)+.5)/10.;vec2 e=uv+vec2(cos(t),sin(t))*q*R*vec2(uPx.x/uPx.y,1.);float D=texture(uD,e).r;vec3 z=wpos(e,D)-p;float l=length(z)+1e-4;s+=max(dot(n,z/l)-.12,0.)*smoothstep(1.1,.15,l);}
o=vec4(vec3(clamp(1.-s*.24,0.,1.)),1.);o.r*=o.r;}`;
export const BLUR_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform highp sampler2D uD;uniform vec2 uDir;uniform vec2 uNF;float lz(float d){return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(d*2.-1.)*(uNF.y-uNF.x));}
void main(){float z=lz(texture(uD,uv).r);vec4 s=vec4(0);float w=0.;for(int i=-3;i<=3;i++){vec2 e=uv+uDir*float(i);float k=exp(-float(i*i)*.16)*exp(-abs(lz(texture(uD,e).r)-z)*3.);s+=texture(uT,e)*k;w+=k;}o=s/max(w,1e-4);}`;
// ---- air you can see
export const FOG_F = d => H + d + IGN + `in vec2 uv;out vec4 o;uniform highp sampler2D uD;uniform mat4 uIV,uSM;uniform vec3 uEye,uFogC,uAmbF,uSunD,uSunC;uniform vec4 uFog,uSpot;uniform sampler2D uSplat,uRoom;uniform sampler2DShadow uSun,uSh;uniform vec4 uMap,uLs[8];uniform vec3 uLc[8];uniform int uN;uniform vec3 uAt;uniform vec2 uNF;uniform float uKs,uAsp,uTime,uSunOn,uSolid,uFrame;
${FC}
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float d=texture(uD,uv).r;vec4 q=uIV*vec4(vec3(uv,d)*2.-1.,1.);vec3 e=q.xyz/q.w,v=e-uEye;float T=length(v);v/=T;float top=uFog.z,t0=max((uEye.y-top)/max(-v.y,1e-3),0.),t1=min(T,(uEye.y+.6)/max(-v.y,1e-3));if(t1<=t0){o=vec4(0,0,0,1);return;}
float dt=(t1-t0)/float(STEPS),j=ign(gl_FragCoord.xy+uFrame*5.588);vec3 S=vec3(0);float tr=1.;
for(int i=0;i<STEPS;i++){vec3 p=uEye+v*(t0+(float(i)+j)*dt);float op=uSolid>.5?smoothstep(-.12,.05,p.y):smoothstep(-.12,.05,p.y)*smoothstep(.0,.5,texture(uSplat,(p.xz-uMap.xy)*uMap.zw).a);if(op<=0.)continue;
float w=n3(p*vec3(.55,.8,.55)+vec3(uTime*.10,-uTime*.03,uTime*.07))*.62+n3(p*1.7+vec3(-uTime*.16,0.,uTime*.12))*.38;float de=(uFog.x*exp(-max(p.y,0.)*uFog.y)*smoothstep(.30,.74,w)*2.+uFog.w)*op;
vec3 rm=texture(uRoom,(p.xz-uMap.xy)*uMap.zw).rgb;vec3 L=uAmbF+rm*rm*8.*.16;for(int k=0;k<uN;k++){vec3 l=uLs[k].xyz-p;float r2=dot(l,l),x=r2/(uLs[k].w*uLs[k].w);if(x<1.){float a=(1.-x)*(1.-x)/(r2+(k==0?2.4:.5));
#ifdef HSH
if(k==0)a*=cube(uSh,-l,uAt,uNF,uKs,vec2(0.));
#endif
L+=uLc[k]*a*.08;}}
if(uSunOn>.5){vec4 s=uSM*vec4(p,1.);s.xyz/=s.w;float k=uSpot.w>0.?smoothstep(1.,.7,length(s.xy)):1.;if(k>0.)L+=uSunC*k*.10*textureLod(uSun,s.xyz*.5+.5,0.);}
float a=exp(-de*dt);S+=tr*(1.-a)*L*uFogC;tr*=a;}
o=vec4(S,tr);}`;
export const FOGMIX_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT;void main(){vec4 f=texture(uT,uv);o=vec4(f.rgb,f.a);}`; // blended one, alpha
// ---- light that has already struck something: gathered from what the picture shows
export const GI_F = H + OCT + IGN + GB + `in vec2 uv;out vec4 o;uniform sampler2D uH;uniform vec2 uPx;uniform float uRad;uniform mat4 uVP;
void main(){float d=texture(uD,uv).r;if(d>=1.){o=vec4(0);return;}vec3 p=wpos(uv,d),n=deo(texture(g1,uv).xy*2.-1.);float w=(uVP*vec4(p,1.)).w,R=uRad/w,r0=ign(gl_FragCoord.xy)*6.283;vec3 s=vec3(0);
for(int i=0;i<14;i++){float t=r0+float(i)*2.4,q=(float(i)+.6)/14.;vec2 e=uv+vec2(cos(t),sin(t))*q*R*vec2(uPx.x/uPx.y,1.);if(e.x<0.||e.y<0.||e.x>1.||e.y>1.)continue;float D=texture(uD,e).r;if(D>=1.)continue;vec3 z=wpos(e,D)-p;float l2=dot(z,z)+.12;z/=sqrt(l2);vec3 m=deo(texture(g1,e).xy*2.-1.);float k=max(dot(n,z)+.10,0.)*max(dot(m,-z)+.10,0.)/l2*q;s+=min(texture(uH,e).rgb,vec3(2.5))*k;}
o=vec4(s*1.9,1.);}`;
export const GIMIX_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT,g0,g1,uAO;uniform float uK;void main(){vec4 a=texture(g0,uv);float me=texture(g1,uv).a;o=vec4(a.rgb*a.rgb*(1.-me*.7)*texture(uT,uv).rgb*(.4+.6*texture(uAO,uv).r)*uK,1.);}`;
// ---- wet floors give back what stands behind them
export const SSR_F = H + OCT + IGN + GB + `in vec2 uv;out vec4 o;uniform sampler2D uH;uniform mat4 uVP;uniform vec2 uNF;float lz(float d){return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(d*2.-1.)*(uNF.y-uNF.x));}
void main(){vec4 b=texture(g1,uv);float d=texture(uD,uv).r;if(b.z>.30||d>=1.)discard;vec3 p=wpos(uv,d),n=deo(b.xy*2.-1.),v=normalize(p-uEye),r=reflect(v,n);if(n.y<.6)discard;float k=smoothstep(.30,.08,b.z),fr=.05+.95*pow(1.-max(dot(n,-v),0.),4.);
float t=.12+.16*ign(gl_FragCoord.xy);vec3 c=vec3(0);float hit=0.;for(int i=0;i<22;i++){vec4 q=uVP*vec4(p+r*t,1.);q.xyz/=q.w;vec2 e=q.xy*.5+.5;if(e.x<0.||e.x>1.||e.y>1.||e.y<0.)break;float z=lz(texture(uD,e).r),y=q.w;if(z<y-.02&&z>y-.55-t*.25){c=min(texture(uH,e).rgb,vec3(9.));hit=1.-float(i)/22.;break;}t*=1.22;}
o=vec4(c*hit*k*fr*1.25,1.);}`;
// ---- glow round bright things
export const DOWN_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uFirst;void main(){vec3 a=texture(uT,uv).rgb*4.;a+=texture(uT,uv+uPx*vec2(1,1)).rgb+texture(uT,uv+uPx*vec2(-1,1)).rgb+texture(uT,uv+uPx*vec2(1,-1)).rgb+texture(uT,uv+uPx*vec2(-1,-1)).rgb;a/=8.;if(uFirst>.5){if(!(a.r+a.g+a.b<1e5))a=vec3(0);float l=max(a.r,max(a.g,a.b));a*=clamp((l-.75)/max(l,1e-3),0.,1.);a=min(a,vec3(14.));}o=vec4(a,1.);}`;
export const UP_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uK;void main(){vec3 s=vec3(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=texture(uT,uv+uPx*vec2(i,j)).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(s/16.*uK,1.);}`;
export const LENS_F = H + IGN + `in vec2 uv;out vec4 o;uniform sampler2D uH,uBl,uMe,uMe2,uAvg;uniform float uMeK;uniform float uExp,uTime,uHurt,uSat,uDark;uniform vec3 uLift,uGain,uSh,uHi;uniform vec2 uTone,uRes;uniform vec4 uRip[4];uniform vec4 uRs;
vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
void main(){vec2 w=uv;for(int i=0;i<4;i++){vec4 p=uRip[i];if(p.w<=0.)continue;vec2 d=(uv-p.xy)*vec2(uRs.x,1./uRs.y);float l=max(length(d),1e-4),b=(l-p.z)/(.018+.10*p.z);w-=d/l*vec2(1./uRs.x,uRs.y)*b*exp(-b*b)*p.w;}vec3 hc=texture(uH,w).rgb;if(!(hc.r+hc.g+hc.b<1e5))hc=vec3(0);vec3 c=hc+texture(uBl,w).rgb*.34;if(uMeK>0.){float me=texture(uMe,w).r,ha=smoothstep(.0,.55,texture(uMe2,w).r)*(1.-me);vec2 av=texelFetch(uAvg,ivec2(0),0).rg;av=av*.5/max(1.-av,.02);float K=smoothstep(.0,1.,uMeK),gn=clamp(clamp(av.y*1.25,.050,.30)/max(av.x,.004),.85,2.5),q=dot(c,vec3(.2126,.7152,.0722)),bk=smoothstep(.0,.8,texture(uMe2,w).b)*(1.-me);float ed=clamp(me-texture(uMe,w+vec2(-1.7/uRs.x,2.3)/uRs.w).r,0.,1.);c=mix(c,mix(vec3(q),c,.80)*.80/(1.+1.3*q),K*max(bk,ha*.55));vec3 hc_=max(mix(vec3(q),c,mix(1.14,.94,smoothstep(.25,.85,1.-min(c.r,min(c.g,c.b))/max(max(c.r,max(c.g,c.b)),.001)))),0.)*gn;float r_=q/max(av.x,.004);hc_*=clamp(.60+.42*r_,.60,1.12);hc_/=1.+.9*max(dot(hc_,vec3(.2126,.7152,.0722))-.34,0.);hc_*=1.+ed*vec3(.28,.33,.42);c=mix(c,hc_,K*me);}vec2 q=(uv-.5)*vec2(1.,.92);float v=1.-dot(q,q)*1.05;c*=v*v*uDark;c=aces(c*uExp);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat*(1.+uTone.y*(1.-smoothstep(.0,.55,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))))));c=max(c,0.);c*=mix(uSh,uHi,smoothstep(.015,.42,l));c=mix(c,c*c*(3.-2.*c)*1.12,uTone.x);c=c*uGain+uLift*(1.-l)*(1.-l);c=pow(max(c,0.),vec3(1./2.2));float e=smoothstep(.25,.75,length((uv-.5)*vec2(1.05,1.)));c=mix(c,vec3(.32,.01,.0)*(.4+l),e*uHurt);c+=(ign(gl_FragCoord.xy+fract(uTime)*97.)-.5)*.018;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`;
export const FXAA_F = H + `in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uSharp;
void main(){vec3 m=texture(uT,uv).rgb;float M=texture(uT,uv).a,a=textureOffset(uT,uv,ivec2(-1,-1)).a,b=textureOffset(uT,uv,ivec2(1,-1)).a,c=textureOffset(uT,uv,ivec2(-1,1)).a,d=textureOffset(uT,uv,ivec2(1,1)).a;float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));
if(hi-lo<max(.03,hi*.08)){vec3 s=(textureOffset(uT,uv,ivec2(1,0)).rgb+textureOffset(uT,uv,ivec2(-1,0)).rgb+textureOffset(uT,uv,ivec2(0,1)).rgb+textureOffset(uT,uv,ivec2(0,-1)).rgb)*.25;o=vec4(m+(m-s)*uSharp,1.);return;}
vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.0078),k=1./(min(abs(g.x),abs(g.y))+r);g=clamp(g*k,-8.,8.)*uPx;vec3 A=.5*(texture(uT,uv+g*(1./3.-.5)).rgb+texture(uT,uv+g*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture(uT,uv+g*-.5).rgb+texture(uT,uv+g*.5).rgb);float l=dot(B,vec3(.299,.587,.114));o=vec4(l<lo||l>hi?A:B,1.);}`;
// ---- sparks, blood, smoke, flames: quads that face the lens, or lie along their flight
export const PART_V = H + `layout(location=0)in vec3 aP;layout(location=1)in vec3 aD;layout(location=2)in vec4 aS;layout(location=3)in vec4 aC;layout(location=4)in vec2 aK;uniform mat4 uVP;uniform vec3 uR,uU,uEye;out vec2 vU;out vec4 vC;flat out vec2 vK;flat out vec3 vD;out float vZ;out vec3 vW;
void main(){vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;vec3 w;if(aS.w>.5){vec3 d=aD,f=normalize(uEye-aP);float l=length(d);d=l>1e-5?d/l:uU;vec3 s=normalize(cross(d,f));w=aP+s*c.x*aS.x+d*c.y*(aS.y+l);}else if(aS.w<-.5){float q=cos(aS.z),e=sin(aS.z);vec2 z=c*aS.xy,r=vec2(z.x*q-z.y*e,z.x*e+z.y*q);w=aP+vec3(r.x,0.,r.y);}else{float q=cos(aS.z),e=sin(aS.z);vec2 r=vec2(c.x*aS.x*q-c.y*aS.y*e,c.x*aS.x*e+c.y*aS.y*q);w=aP+uR*r.x+uU*r.y;}
vU=c;vC=aC;vK=aK;vD=aD;vW=w;if(aS.w<-.5)w+=normalize(uEye-w)*.13;gl_Position=uVP*vec4(w,1.);vZ=gl_Position.w;}`;
export const PART_F = H + `in vec2 vU;in vec4 vC;flat in vec2 vK;flat in vec3 vD;in float vZ;in vec3 vW;out vec4 o;uniform highp sampler2D uD;uniform vec2 uRes,uNF;uniform float uTime;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.3+vn(p*4.3+7.)*.2;}
uniform sampler2D uMe;uniform float uMeK;uniform sampler2D uFire;float fire(vec2 q,float s){float f=mod(uTime*27.+s*17.3,64.),i=floor(f);vec2 t=vec2(clamp(q.x*(fract(s*3.71)>.5?.36:-.36)+.5,.01,.99),clamp(.965-q.y*.86,.01,.99));vec2 A=(vec2(mod(i,8.),floor(i/8.))+t)/8.;i=mod(i+1.,64.);vec2 B=(vec2(mod(i,8.),floor(i/8.))+t)/8.;return mix(texture(uFire,A).r,texture(uFire,B).r,fract(f));}
float z0(highp sampler2D t,vec2 p,vec2 n){return 2.*n.x*n.y/(n.y+n.x-(texture(t,p).r*2.-1.)*(n.y-n.x));}
void main(){int k=int(vK.x+.5);float s=vK.y,r=length(vU),a=1.;vec3 c=vC.rgb;
if(k==0){a=smoothstep(1.,.0,r);a*=a;}                                              // soft spot
else if(k==1||k==9){float h=fire(vec2(vU.x,vU.y*.5+.5),s);{float y=vU.y*.5+.5,n=vn(vec2(vU.x*5.+s*9.,uTime*2.));a=smoothstep(.0,.24,y-.14*vU.x*vU.x+.10*(n-.5));}a*=smoothstep(.03,.20,h);c=vec3(1.75*pow(h,.95),.86*pow(h,2.),.36*pow(h,4.4))*1.35*vC.rgb;}  // flame
else if(k==2){float n=fb(vU*1.5+s*11.+vec2(0.,uTime*.12));a=smoothstep(1.,.25,r+(.5-n)*.9)*smoothstep(.2,.75,n+.18);}   // smoke
else if(k==3){float n=vn(vU*2.3+s*17.);a=smoothstep(.92,.74,r+(n-.5)*.7);c*=.6+.7*smoothstep(.5,-.6,vU.x+vU.y);}         // drop of blood
else if(k==4){a=smoothstep(1.,.0,abs(vU.x))*smoothstep(1.,.35,abs(vU.y));}                                         // streak
else if(k==5){a=smoothstep(1.,.975,r)*(smoothstep(.93,.965,r)+.22*smoothstep(.55,1.,r));float q=atan(vU.y,vU.x);a*=.50+.50*vn(vec2(q*5.+s,r*4.));}
else if(k==8){float n=fb(vU*2.6+s*5.),e=fb(vU*5.-s*3.);a=smoothstep(.95,.30,r+(n-.5)*.9)*(.24+.76*smoothstep(.46,.66,e)*(.5+.5*n));}                                                    // embers underfoot                                                         // ring
else if(k==10){a=smoothstep(1.,.15,r);}
else if(k==11){vec2 q=(1.-abs(vU))/max(fwidth(vU),vec2(1e-5));float d=min(q.x,q.y);float n=fb(vW.xz*1.3+3.),v=smoothstep(.10,.0,abs(fb(vW.xz*2.1+7.)-.5));a=.62*smoothstep(3.2,1.4,d)*smoothstep(0.,1.,d)+.11*smoothstep(22.,2.,d)+.008*(.5+n)+.040*v;}
else if(k==14){float n=fb(vW.xz*1.6+uTime*.12);a=(.60+.55*n)*smoothstep(1.,.93,abs(vU.y))*(.55+.45*smoothstep(.55,1.,abs(vU.x)));}
else if(k==15){float n=fb(vW.xz*1.6+uTime*.12);a=(.60+.55*n)*smoothstep(1.,.985,r)*(.45+.55*smoothstep(.55,1.,r));} // a strip of ground about to be struck
else if(k==25){vec2 sz=vD.xy;float u=vC.r,b=vC.g,L=sz.y>0.?0.:1.;vec2 m=vU*(L>.5?sz.xx:sz);float n=fb(vW.xz*1.9+s*3.),n2=fb(vW.xz*5.3+s),e=L>.5?(1.-r)*sz.x:min(sz.x-abs(m.x),sz.y-abs(m.y));float ed=e+(n-.62)*.12+(n2-.5)*.06-.02;if(ed<0.)discard;
float W=vn(vW.xz*3.1+s*7.),c1=abs(fb(vW.xz*1.15+s*5.+n*.35)-.47),c2=abs(fb(vW.xz*2.7-s*3.)-.46),cr=max(smoothstep(.022,.004,c1),.75*smoothstep(.020,.004,c2)*smoothstep(.35,.6,W)),q=L>.5?r:abs(vU.x);float open=smoothstep(q-.10,q+.16,u*1.18+(n-.5)*.22);
float wm=L>.5?1.:clamp(min(sz.x,sz.y)*1.35,.42,1.);float rim=smoothstep(.0,.08*wm,ed)*(.26*smoothstep(.36*wm,.0,ed)+.80*smoothstep(.14*wm,.03*wm,ed))*wm*(.35+1.15*smoothstep(.34,.70,n2*.6+W*.4)),glow=smoothstep(.42*wm,.0,ed)*.16*wm,ho=.75+.5*vn(vec2(uTime*2.3,s)+vW.xz*2.);
float dark=(.34+.30*open)*mix(1.,.45,L*smoothstep(2.4,4.8,sz.x))*smoothstep(0.,.22,ed)*(.7+.6*n);vec3 E=mix(vec3(.09,.006,.004),vec3(.44,.045,.014),cr*open*u);
float em=rim*(.80+.9*u)+glow*(.5+u)+cr*open*(.30+.45*u*u)*ho+open*u*u*u*.10;float dz=z0(uD,gl_FragCoord.xy/uRes,uNF)-vZ,ff=smoothstep(3.4,1.6,dz)*(.10+.90*smoothstep(-.80,-.30,dz))*vC.a;o=vec4(mix(vec3(.25,.0145,.0085),E,smoothstep(.0,.6,cr*open))*em*ff*(1.+b),clamp(max(dark,rim*.75),0.,.88)*ff);return;} // ground about to be struck: it splits, and what is under it shows
else if(k==28){float u=vC.r,R=vD.x,A=vD.y,d=r*R,q=A-abs(atan(vU.x,vU.y));float n=fb(vW.xz*2.1+s*3.),n2=fb(vW.xz*6.1+s),j=(n-.5)*.09+(n2-.5)*.05,sd=d*sin(clamp(q,-1.5,1.5)),e=min(min(R-d,sd),d-.42)+j;if(e<0.)discard;
float bl=smoothstep(.30,.62,n2*.55+n*.6),ro=smoothstep(0.,.07,e)*(.22*smoothstep(.34,.0,R-d+j)+.78*smoothstep(.12,.03,R-d+j))*(.40+.85*bl),rs=smoothstep(0.,.07,e)*smoothstep(.12,.02,sd+j)*smoothstep(.15,.9,d/R)*(.20+.80*bl),f=smoothstep(0.,.10,u*1.12-d/R+(n-.5)*.16),hot=smoothstep(.72,1.,u);
float em=ro*(1.05+1.1*hot)+rs*(.62+.7*hot)+f*(.018+.13*hot*hot)*(.3+1.2*bl),dk=(.26+.26*f)*smoothstep(0.,.16,e)*(.8+.4*n);float dz=z0(uD,gl_FragCoord.xy/uRes,uNF)-vZ,ff=smoothstep(3.4,1.6,dz)*(.10+.90*smoothstep(-.80,-.30,dz))*vC.a;o=vec4(mix(vec3(.30,.018,.010),vec3(.72,.075,.022),hot)*em*ff,clamp(max(dk,max(ro,rs)*.62),0.,.85)*ff);return;} // the reach of a hand that is about to come down
else if(k==27){vec2 e=(1.-abs(vU))*vD.xy;float n=fb(vW.xz*2.3),m=min(e.x,e.y)+(n-.5)*.10,l=smoothstep(.0,.03,m)*smoothstep(.10,.045,m)*smoothstep(.34,.60,vn(vW.xz*3.1)*.6+n*.5);a=smoothstep(0.,.10,m)*(.70+.3*n);c=mix(c,vec3(.26,.225,.165),l*.6);a=max(a,l*.6);} // shade that will hold
else if(k==26){float n=vn(vW.xz*7.),m=vn(vW.xz*vec2(23.,19.)+3.),x=vU.x+(n-.5)*1.1;a=smoothstep(.42,.05,abs(x))*smoothstep(.34,.60,n*.55+m*.45+.16*vU.y)*smoothstep(-1.,-.1,vU.y)*smoothstep(1.,.96,vU.y);} // a scratch in the floor, along an arrow's way
else if(k==12){float n=fb(vW.xz*1.5+vec2(uTime*.7,-uTime*.5)+s*3.),m=fb(vW.xz*3.7-vec2(uTime*.9,uTime*.6)+s);a=smoothstep(1.,.70,max(abs(vU.x)+(n-.5)*.7,abs(vU.y)+(n-.5)*.10));float f=smoothstep(.54,.80,n*.6+m*.5)*.55;c=mix(c*.07,c,f);a*=.62+.25*f;} // water run over the ground
else if(k==13){vec2 q=vec2(vU.x,vU.y*.5+.5);float n=fb(vec2(q.x*2.2+s*7.,q.y*1.4-uTime*2.4+s*3.)),m=vn(vec2(q.x*9.+s*5.,q.y*5.-uTime*5.));float tp=(1.-q.x*q.x)*(.55+.75*n);a=smoothstep(tp,tp*.72,q.y)*smoothstep(0.,.10,q.y+.02)*(.60+.4*m);float f=smoothstep(.55,1.,q.y/max(tp,.05)+.7*(m-.5));c=mix(c*(.16+.20*m),c*1.35,f);a*=.62+.38*f;} // a wall of water
else if(k==6){float q=atan(vU.y,vU.x);a=smoothstep(1.,.2,r)*(.55+.45*sin(q*7.+s*20.)*sin(q*3.-s*9.));}              // burst
else if(k==16){float x=vU.x+.10*vn(vec2(vU.y*1.7+s,uTime*.06)),n=vn(vec2(x*4.+s*3.,uTime*.05))*.6+vn(vec2(x*11.-s,uTime*.08+3.))*.4;a=smoothstep(1.,.25,abs(x))*(.25+1.05*n)*smoothstep(-1.,-.72,vU.y)*smoothstep(1.,.1,vU.y);} // light falling through a broken roof
else if(k==20||k==24){float P=fract(s),d=floor(s)*3.7,q=atan(vU.x,vU.y)*vD.y,A=vD.x,L=vD.z,E=1.-pow(1.-P,2.4),hd=mix(-A,A+L*.55,E),t;if(A>3.){t=mod(hd-q+12.566,6.2832)/L;t+=smoothstep(E*6.6-1.1,E*6.6,t*L)*2.;}else t=(hd-q)/L;float n=vn(vec2(r*24.+d,q*.9+d)),m=vn(vec2(r*61.-d,q*2.1));
a=smoothstep(0.,.10,t+.05*(n-.5))*max(0.,1.-t);a*=a*.55+.45;{float u=clamp(t,0.,1.),b=mix(.95,.66,smoothstep(0.,.26,u));b=mix(b,.95,smoothstep(.34,.92,u));a*=smoothstep(b-.03,b+.20,r+.10*(n-.5))*smoothstep(u*.95-.12,u*.95+.22,n*.55+m*.45+.16);}a*=smoothstep(1.,.965,r)*(.18+1.25*n*n+.35*m);if(A<3.)a*=smoothstep(A+.12,A-.35,abs(q));float g=smoothstep(.86,.955,r)*smoothstep(1.,.965,r)*max(0.,1.-t*1.5);a=(a*.62+g*.55*smoothstep(0.,.05,t))*smoothstep(1.,.55,P);c=k==20?mix(mix(vec3(dot(c,vec3(.33))),c,.55)*.42,c*.80+.20,g):c;}   // a cut, seen as strokes of a wide brush
else if(k==21){float P=fract(s),d=floor(s)*5.3,q=atan(vU.x,vU.y),E=1.-pow(1.-P,2.2),R=.12+.84*E,w=(.030+.055*P)*(1.-.62*vD.x);float n=vn(vec2(q*9.+d,r*2.5-P*3.)),m=vn(vec2(q*31.+d,2.+r*3.)),h=(r-R)/w;a=exp(-h*h)*mix(.10+1.05*n*n+.35*m*n,.62+.7*n,vD.x)*.8+smoothstep(R-.42,R,r)*step(r,R)*(m*m*1.1)*.55*n;a*=pow(1.-P,1.15);if(vD.y>0.)a*=smoothstep(vD.y+.10,vD.y-.18,abs(q)+.12*(n-.5));c=mix(c*.42,c*.72+.05,exp(-h*h*3.)*n);}   // the front of a blow running out over the ground
else if(k==23){float P=fract(s),w=(1.-vU.x*vU.x);w*=.115*(1.-P*.8)*(.7+.6*vn(vec2(vU.x*5.+floor(s),1.)));float h=abs(vU.y)/max(w,.001);a=smoothstep(1.,.0,h)*smoothstep(1.,.6,abs(vU.x))*(1.-P*P);c=mix(c*.5,c*.7+vec3(.34),smoothstep(.5,.0,h));}   // where it landed
else if(k==7){a=smoothstep(1.,.0,abs(vU.x));a*=a*smoothstep(-1.,-.9,vU.y)*smoothstep(1.,-.6,vU.y);}                 // pillar of light
float D=texture(uD,gl_FragCoord.xy/uRes).r,z=2.*uNF.x*uNF.y/(uNF.y+uNF.x-(D*2.-1.)*(uNF.y-uNF.x));float so=k==0||k==2||k==6?.5:k==1||k==9?.12:.03;a*=clamp((z-vZ)/so+(k==0?0.:.0),0.,1.);if(k==5||k==8||k==11||k==12||k==14||k==15||k==21||k==27)a*=smoothstep(3.4,1.6,z-vZ);a*=vC.a;if(uMeK>0.&&k!=0)a*=1.-uMeK*(k==1||k==9?.80:.85)*texture(uMe,gl_FragCoord.xy/uRes).r;if(a<.003)discard;o=vec4(c*a,k==20||k==21?min(a*.50,.7):0.);if(k==3||k==2||k==10||k==12||k==13||k==24||k==27){a=min(a,1.);o=vec4(c*a,a);}}`;
// ---- a blade's path through the air
export const TRAIL_V = H + `layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;layout(location=2)in vec2 aU;uniform mat4 uVP;out vec4 vC;out vec2 vU;void main(){vC=aC;vU=aU;gl_Position=uVP*vec4(aP,1.);}`;
export const TRAIL_F = H + `in vec4 vC;in vec2 vU;out vec4 o;uniform sampler2D uMe;uniform vec2 uRes;uniform float uMeK;void main(){float w=.42+.50*vU.x,e=smoothstep(w,1.,vU.y)*smoothstep(1.,.95,vU.y),l=1.-vU.x;float g=smoothstep(.80,.96,vU.y)*smoothstep(1.,.965,vU.y);float a=(e*1.5+g*.5)*l*(.45+.55*l)*vC.a*(1.-uMeK*.85*texture(uMe,gl_FragCoord.xy/uRes).r);o=vec4(vC.rgb*a,min(a*.30,.6));}`;
// ---- marks left on the floor, painted into the level's own map
export const STAMP_V = H + `layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec2 aK;uniform vec4 uMap;out vec2 vU;out vec4 vC;flat out vec2 vK;void main(){vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;float q=cos(aP.w),e=sin(aP.w);vec2 w=aP.xy+vec2(c.x*q*aK.x-c.y*e,c.x*e*aK.x+c.y*q)*aP.z;vU=c;vC=aC;vK=aK;gl_Position=vec4((w-uMap.xy)*uMap.zw*2.-1.,0.,1.);}`;
export const STAMP_F = H + `in vec2 vU;in vec4 vC;flat in vec2 vK;out vec4 o;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){if(vK.y>20.){float s=vK.y,r=length(vU),q=atan(vU.y,vU.x)+.55*(vn(vU*2.7+s)-.5)*r+.35*(vn(vU*11.+s)-.5)*r,K=8.,g=q/6.2832*K,i=floor(g),d=abs(fract(g)-.5)/K*6.2832*r,l=.45+.55*hs(vec2(i,floor(s))),w=.030*(1.-r/l)+.004;float a=smoothstep(w,w*.35,d)*smoothstep(l,l*.8,r);float e=abs(r-(.34+.10*vn(vec2(q*2.,s))));a=max(a,smoothstep(.030,.008,e)*step(.45,hs(vec2(i,s)))*.8);a=max(a,smoothstep(.10,.02,r));if(a<.02)discard;o=vec4(vC.rgb*a,a);return;}float s=vK.y,r=length(vU),q=atan(vU.y,vU.x),n=vn(vec2(q*2.2+s*9.,s*31.))*.5+vn(vec2(q*5.+s*3.,s*7.))*.3+vn(vU*5.+s*13.)*.4;float a=smoothstep(.74,.18,r-(n-.6)*.6);a=a*a*(3.-2.*a);vec2 c=vU*4.5+s*7.,i=floor(c);vec2 z=fract(c)-.5-(vec2(hs(i),hs(i+3.))-.5)*.6;a=max(a,smoothstep(.22*hs(i+5.),.04,length(z))*step(.55,hs(i+9.))*smoothstep(1.,.6,r));if(a<.01)discard;o=vec4(vC.rgb*a,a);}`;
