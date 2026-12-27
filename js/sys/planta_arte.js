/* BoboLife — a planta (1 de 3): o desenho. Prefixo fj_. Sem estado e sem sorteio: a mesma história desenha sempre a mesma planta.
   p = { e espécie, sd semente, r história (2 letras por ano: o que você fez + o que aconteceu), ct [anos dos galhos cortados], v [vaso, tamanho], h saúde, md morta }
   Gesto:  . ninguém fez nada · r regou certo · x encharcou · s virou para o sol · p podou · v vaso novo · o outra pessoa regou
   Fato:   . nada · m mudança · q queimou no verão da viagem · g gato · d derrubada · c cadeia · f flor ou fruta · i a primeira · b pulgão · l luto · u muda tirada · h trocou de dono · a vizinha afogou · k deram por morta · t vento · e espaço */
'use strict';
(function(){
const B=window.B;
const A=B.sys.plantaArte={};
const n1=v=>Math.round(v*10)/10,rad=d=>d*Math.PI/180;
const hash=A.hash=s=>{s=String(s);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h^(h>>>13))>>>0;};
const rn=(p,k)=>(hash(p.sd+'/'+k)%1000)/1000;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}"${x}/>`,L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const C=(x,y,r,f,o='')=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}"${o}/>`,EL=(x,y,a,b,f,o='')=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}"${o}/>`,Q=(x,y,w,h,f,r=0,o='')=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${f}"${o}/>`;
const G=(x,y,s,a,t)=>`<g transform="translate(${n1(x)} ${n1(y)})${a?` rotate(${n1(a)})`:''}${s!==1?` scale(${Math.round(s*100)/100})`:''}">${t}</g>`;

// -- as espécies: t = como cresce · alt altura máxima no desenho · tau anos até ficar grande · tg engrossa por ano · f folha · c [folha, folha clara, moita, tronco, tronco escuro]
const ESP=A.ESP={
  feijao:{t:'arv',alt:232,tau:11,tg:0.42,tm:23,f:'cor',fs:0.95,c:['#3f9a3c','#6fc257','#2c7431','#8d6a43','#6a4c2f'],fr:'vagem',trela:4},
  jabuticabeira:{t:'arv',alt:214,tau:19,tg:0.34,tm:21,f:'fina',fs:0.92,c:['#3c8a4b','#6db36a','#28633b','#b08f6e','#866747'],fr:'jabu'},
  abacateiro:{t:'arv',alt:240,tau:9,tg:0.36,tm:19,f:'longa',fs:0.86,c:['#3a8f4a','#74bd62','#2a6a3b','#9a7b57','#74593c'],fr:'abac'},
  manjericao:{t:'arv',alt:128,tau:3.2,tg:0.5,tm:9,f:'larga',fs:0.86,c:['#49a63d','#8bd163','#34812f','#8c8a4c','#66652f'],fr:'espiga'},
  pimenteira:{t:'arv',alt:150,tau:5,tg:0.5,tm:11,f:'fina',fs:1,c:['#2f8a45','#63b85c','#22643a','#8f8252','#695d36'],fr:'pimenta'},
  samambaia:{t:'fro',c:['#4aa348','#83cc62','#2f7a3a']},
  espada:{t:'lam',c:['#3d7a4e','#5d9c62','#e6cf55']},
  jiboia:{t:'cipo',c:['#3f9d4b','#c9dc6a','#2f7a3c']},
  mandacaru:{t:'col',alt:236,tau:15,c:['#4d9458','#79b973','#356d45']},
  orquidea:{t:'orq',c:['#4c9a55','#7fc070','#d765a8']}
};
A.lenhosa=e=>['arv','col'].includes((ESP[e]||{}).t);
const VIG={'.':0.55,r:1.2,x:0.8,s:1.1,p:0.92,v:1.35,o:0.85},VEV={q:0.6,c:0.55,l:0.75,b:0.7,d:0.7,a:0.7,e:0.5};
const anos=A.anos=p=>Math.floor((p.r||'').length/2);
const vigor=A.vigor=(p,i)=>(VIG[p.r[i*2]]||0.55)*(VEV[p.r[i*2+1]]||1);
const ult=p=>{const n=anos(p);return n?p.r[n*2-1]:'.';};

// -- folhas (base em 0,0, apontando para cima)
const FO={
  cor:['M0 0C8 1 11 -7 0 -18C-11 -7 -8 1 0 0Z','M0 0C8 1 11 -7 0 -18Z'],fina:['M0 0C4.500 -3 4.500 -11 0 -16C-4.500 -11 -4.500 -3 0 0Z','M0 0C4.500 -3 4.500 -11 0 -16Z'],
  longa:['M0 0C8 -7 8 -21 0 -30C-8 -21 -8 -7 0 0Z','M0 0C8 -7 8 -21 0 -30Z'],larga:['M0 0C9 -2 10 -12 0 -18C-10 -12 -9 -2 0 0Z','M0 0C9 -2 10 -12 0 -18Z']
};
const folha=(k,a,b)=>P(FO[k][0],a)+P(FO[k][1],b);
const SECA=['#b58a4a','#d3ab66','#8a6636'],MURCHA=['#a3a549','#c9c76c','#80853a'];
const cores=p=>{const c=ESP[p.e].c;return p.md?SECA.concat('#8b7355','#6a563d'):(p.h??70)<34?MURCHA.concat(c.slice(3)):c;};

// -- o tronco: um pedaço por ano
const tronco=p=>{
  const E=ESP[p.e],N=anos(p),w=[];let W=0,S=0;for(let i=0;i<N;i++){const v=vigor(p,i);W+=v;const q=v*(0.12+Math.exp(-i/16));w.push(q);S+=q;}
  const Ht=E.alt*(1-Math.exp(-(W+0.35)/E.tau)),no=[{x:0,y:0,a:0}];let a=0,x=0,y=0;
  for(let i=0;i<N;i++){
    const g=p.r[i*2],v=p.r[i*2+1],sg=rn(p,'l'+i)<0.5?-1:1;a=a*0.6+(rn(p,'a'+i)-0.5)*16;
    if(g==='.')a-=21+rn(p,'e'+i)*24;if(g==='s')a=7;if(v==='m')a+=sg*17;if(v==='d')a+=sg*27;if(v==='t')a+=15;a=Math.max(-52,Math.min(46,a));
    const l=Ht*w[i]/(S||1);x+=Math.sin(rad(a))*l;y-=Math.cos(rad(a))*l;no.push({x,y,a});
  }
  if(!N)no.push({x:0,y:-8,a:0});
  const mx=Math.max(...no.map(q=>Math.abs(q.x))),k=mx>74?74/mx:1;no.forEach(q=>{q.x*=k;});
  return{no,Ht,T:Math.min(E.tm||20,1.8+N*(E.tg||0.4)),N};
};
const noT=(T,t)=>{const n=T.no,i=Math.min(n.length-1.001,Math.max(0,t*(n.length-1))),j=Math.floor(i),f=i-j,a=n[j],b=n[j+1];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:b.a};};
const porAlt=(T,h)=>{const n=T.no,y=-Math.abs(n[n.length-1].y)*h;for(let i=1;i<n.length;i++)if(n[i].y<=y){const f=(y-n[i-1].y)/((n[i].y-n[i-1].y)||1);return{x:n[i-1].x+(n[i].x-n[i-1].x)*f,y,a:n[i].a};}return n[n.length-1];};
const liso=pts=>{let d=`M${n1(pts[0][0])} ${n1(pts[0][1])}`;for(let i=1;i<pts.length-1;i++)d+=`Q${n1(pts[i][0])} ${n1(pts[i][1])} ${n1((pts[i][0]+pts[i+1][0])/2)} ${n1((pts[i][1]+pts[i+1][1])/2)}`;const u=pts[pts.length-1];return d+`L${n1(u[0])} ${n1(u[1])}`;};
// junta os anos do alto, que são finos demais para desenhar um a um
const magro=no=>{const o=[no[0]];for(let i=1;i<no.length;i++){const u=o[o.length-1];if(Math.hypot(no[i].x-u.x,no[i].y-u.y)>=7||i===no.length-1)o.push(no[i]);}return o;};
const galhosDe=A.galhos=p=>{ // o ano em que cada galho nasceu: os tortos são dos anos em que ninguém apareceu
  const N=anos(p),o=[];let tortos=0;for(let i=1;i<N&&o.length<13;i++){const es=p.r[i*2]==='.'&&tortos<5&&!(o.length&&o[o.length-1].i===i-1&&o[o.length-1].es);if(es||i===2||hash(p.sd+'g'+i)%4===0){o.push({i,es,q:p.r[i*2+1]==='q',ct:(p.ct||[]).includes(i)});if(es)tortos++;}}return o;
};
const moita=(p,U,x,y,R,k,o={})=>{
  const c=cores(p),mal=p.md||(p.h??70)<34,n=Math.max(3,Math.min(13,Math.round(3+R*0.42))),q=p.md?Math.ceil(n*0.35):mal?Math.ceil(n*0.7):n;let s=!mal&&R>9?P(bolha(x,y,R*0.86,k,p),c[2]):'';
  for(let j=0;j<q;j++){const t=j*2.4+rn(p,k+'m')*6,d=R*Math.sqrt((j+0.4)/n),fx=x+Math.cos(t)*d,fy=y+Math.sin(t)*d*0.86;let a=Math.atan2(Math.cos(t)*(0.6+d/R),-(Math.sin(t)*d/R)+0.35)*180/Math.PI;if(mal)a=180-a*0.4;s+=`<use href="#${U}${o.q&&j<3?'q':j%3===1?'b':'a'}" transform="translate(${n1(fx)} ${n1(fy)}) rotate(${Math.round(a)}) scale(${n1((ESP[p.e].fs||1)*(0.72+Math.min(1,R/26)*0.42))})"/>`;}
  return s;
};
const bolha=(x,y,R,k,p)=>{const q=[];for(let i=0;i<9;i++){const t=i/9*Math.PI*2,r=R*(0.86+rn(p,k+'b'+i)*0.26);q.push([x+Math.cos(t)*r,y+Math.sin(t)*r*0.88]);}let d='';q.forEach((a,i)=>{const b=q[(i+1)%9],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i){const z=q[8];d=`M${n1((z[0]+a[0])/2)} ${n1((z[1]+a[1])/2)}`;}d+=`Q${n1(a[0])} ${n1(a[1])} ${n1(m[0])} ${n1(m[1])}`;});return d+'Z';};
const FRUTA={
  vagem:(x,y,k)=>G(x,y,1,k*30-15,L('M0 0Q4 9 0 20','#a9cf5a',4.6)+C(1.6,5,1.5,'#86ad3e')+C(2,10,1.5,'#86ad3e')+C(1.2,15,1.5,'#86ad3e')),jabu:(x,y)=>C(x,y,4.4,'#2a1a35')+C(x-1.4,y-1.5,1.2,'#8d7aa3'),
  abac:(x,y)=>P(`M${n1(x)} ${n1(y)}q8 6 7 14t-7 8q-7 0-7-8t7-14Z`,'#4f7a35')+C(x+2,y+13,1.6,'#86ab5c'),espiga:(x,y)=>L(`M${n1(x)} ${n1(y)}v-19`,'#7d9a55',1.8)+[0,1,2,3].map(i=>C(x-2.4,y-5-i*4,1.9,'#fff')+C(x+2.4,y-7-i*4,1.9,'#f4e8ff')).join(''),
  pimenta:(x,y,k)=>G(x,y,1,k*24-12,P('M-2.500 0Q-4 -10 1 -16Q4 -8 2.500 0Z',k%3?'#e2382b':'#f59b23')+L('M0 0v3','#3d7a35',1.8))
};
const DES={};
DES.arv=(p,U,o)=>{
  const E=ESP[p.e],c=cores(p),T=tronco(p),N=T.N,topo=T.no[T.no.length-1],Hs=Math.abs(topo.y),flor='fi'.includes(ult(p))&&!p.md,gs=galhosDe(p);let tras='',gal='',fr='',mar='',hit=[];
  if(N<=1&&!p.md){return{s:L('M0 0Q-1 -10 2 -17','#8fc56a',3)+G(2,-17,0.8,-58,folha('cor',c[0],c[1]))+G(2,-17,0.8,52,folha('cor',c[0],c[1]))+EL(-3,0,6,4,'#b5673f'),topo:-34,hit};}
  const esp=h=>Math.max(1.3,T.T*Math.pow(1-h,0.72));
  gs.forEach((g,z)=>{
    const f0=Math.abs(T.no[g.i].y)/(Hs||1),h=Math.min(0.95,0.27+0.68*Math.pow(f0,0.85)),q=porAlt(T,h),ld=z%2?1:-1,id=N-g.i,cr=1-Math.exp(-(id+0.6)/5),len=(Hs*0.36*(1.12-h*0.62)+9)*cr,an=46+rn(p,'ga'+g.i)*24-h*18,w=Math.max(1.4,esp(h)*0.46*(0.45+cr*0.55)),x0=q.x,y0=q.y;
    if(g.ct){const x=x0+ld*(w+3),y=y0-3;gal+=L(`M${n1(x0)} ${n1(y0)}L${n1(x)} ${n1(y)}`,c[3],w+1.6)+EL(x+ld,y-0.6,w*0.45,w*0.7,'#e9cf9e',` stroke="${c[4]}" stroke-width=".8"`);return;}
    const X=(d,a)=>x0+ld*Math.sin(rad(a))*d,Y=(d,a)=>y0-Math.cos(rad(a))*d;let pts;
    if(g.es)pts=[[x0,y0],[X(len*0.34,an+24),Y(len*0.34,an+24)],[X(len*0.62,an+58),Y(len*0.62,an+58)],[X(len*0.72,an+16),Y(len*0.72,an+16)],[X(len*1.02,an+30),Y(len*1.02,an+30)]];else pts=[[x0,y0],[X(len*0.5,an+9),Y(len*0.5,an+9)],[X(len,an-7),Y(len,an-7)]];
    const u=pts[pts.length-1],m=pts[pts.length-2];gal+=L(liso(pts),z%3?c[3]:c[4],w);
    const R=(g.es?0.72:1)*Math.min(28,7+len*0.27)*(E.alt<160?0.86:1);if(len>30&&!g.es){const t=[X(len*0.72,an+34),Y(len*0.72,an+34)];gal+=L(`M${n1(m[0])} ${n1(m[1])}L${n1(t[0])} ${n1(t[1])}`,c[3],w*0.55);tras+=moita(p,U,t[0],t[1],R*0.66,'t'+g.i,{q:g.q});}
    (z%2?(tras+=moita(p,U,u[0],u[1],R,'g'+g.i,{q:g.q})):(fr+=moita(p,U,u[0],u[1],R,'g'+g.i,{q:g.q})));hit.push({i:g.i,x:u[0],y:u[1],bx:m[0],by:m[1],es:g.es,q:g.q});
    if(flor&&E.fr!=='jabu'&&z%2===0)fr+=FRUTA[E.fr](u[0]+(z%3-1)*6,u[1]+(E.fr==='espiga'||E.fr==='pimenta'?-R*0.6:R*0.45),z);
  });
  const M=magro(T.no),e=[],d=[];M.forEach(q=>{const h=Math.abs(q.y)/(Hs||1),w=esp(h)/2*(h<0.06?1.34:1),t=rad(q.a);e.push([q.x-Math.cos(t)*w,q.y-Math.sin(t)*w]);d.push([q.x+Math.cos(t)*w,q.y+Math.sin(t)*w]);});
  let tr=P(liso(e)+'L'+liso(d.slice().reverse()).slice(1)+'Z',c[3])+P(liso(M.map((q,i)=>[q.x+(d[i][0]-q.x)*0.25,q.y]))+'L'+liso(d.slice().reverse()).slice(1)+'Z',c[4],' opacity=".5"');
  if(E.fr==='jabu')for(let i=0;i<Math.min(7,N/4);i++){const q=porAlt(T,0.06+i*0.09);tr+=EL(q.x+(i%2?2:-2),q.y,esp(0.1)*0.2,4.5,'#d9bd9a',' opacity=".8"');}
  if(E.trela&&N<=E.trela+6){const al=Math.min(Hs+16,70+N*13);tr=L(`M9 4L6 ${n1(-al)}`,N<3?'#e7c994':'#c98f5a',N<3?3.4:4.6)+tr+[0.3,0.55,0.8].map(h=>{const q=porAlt(T,h);return Hs>34?L(`M${n1(q.x-3)} ${n1(q.y+2)}Q${n1((q.x+8)/2)} ${n1(q.y-5)} 10 ${n1(q.y-1)}`,'#e2584a',1.6):'';}).join('');}
  // marcas que ficam no tronco: a faixa clara de cada mudança e o coto de cada muda
  let nm=0;for(let i=0;i<N&&nm<6;i++){const v=p.r[i*2+1];if(v!=='m'&&v!=='h'&&v!=='u')continue;nm++;const h=0.06+0.5*i/Math.max(8,N),q=porAlt(T,h),w=esp(h)/2;mar+=v==='u'?EL(q.x+w*0.8,q.y,2.2,3,'#e9cf9e',` stroke="${c[4]}" stroke-width=".8"`):L(`M${n1(q.x-w)} ${n1(q.y+1)}Q${n1(q.x)} ${n1(q.y+3.5)} ${n1(q.x+w)} ${n1(q.y-1)}`,v==='h'?'#ffd35c':'#efe0c4',2.2);}
  const R=Math.min(31,9+Hs*0.115)*(E.alt<160?0.9:1);let cp=moita(p,U,topo.x,topo.y-R*0.3,R,'topo')+(N>5?moita(p,U,topo.x-R*0.9,topo.y+R*0.6,R*0.72,'to2')+moita(p,U,topo.x+R*0.9,topo.y+R*0.7,R*0.72,'to3'):'');
  if(flor){if(E.fr==='jabu')for(let i=0;i<24;i++){const q=porAlt(T,0.05+rn(p,'j'+i)*0.72);mar+=FRUTA.jabu(q.x+(rn(p,'k'+i)-0.5)*(esp(0.3)+5),q.y);}else cp+=FRUTA[E.fr](topo.x-9,topo.y+(E.fr==='vagem'||E.fr==='abac'?8:-R*0.7),1)+FRUTA[E.fr](topo.x+10,topo.y+(E.fr==='vagem'||E.fr==='abac'?4:-R*0.9),2);}
  return{s:tras+gal+tr+mar+fr+cp,topo:topo.y-R*1.3,hit};
};
DES.col=(p)=>{
  const c=cores(p),T=tronco(p),N=T.N,M=magro(T.no),Hs=Math.abs(T.no[T.no.length-1].y);let s='';const hit=[],W0=Math.min(34,13+N*0.7);
  const poste=(pts,w)=>{const cin=pts.map((q,i)=>(q.f?0.62:q.x2?1.2:1)*w/2*(i===pts.length-1?0.8:1)),e=pts.map((q,i)=>[q.x-cin[i],q.y]),d=pts.map((q,i)=>[q.x+cin[i],q.y]),u=pts[pts.length-1],lu=cin[cin.length-1];const corpo=liso(e)+`Q${n1(u.x-lu)} ${n1(u.y-lu*1.5)} ${n1(u.x)} ${n1(u.y-lu*1.5)}T${n1(u.x+lu)} ${n1(u.y)}L`+liso(d.slice().reverse()).slice(1)+'Z';let t=P(corpo,c[0])+L(liso(pts.map((q,i)=>[q.x-cin[i]*0.42,q.y])),c[1],w*0.13)+L(liso(pts.map((q,i)=>[q.x+cin[i]*0.42,q.y])),c[2],w*0.13);for(let i=1;i<pts.length;i++)t+=L(`M${n1(e[i][0])} ${n1(e[i][1])}l-5 -2.500M${n1(d[i][0])} ${n1(d[i][1])}l5 -2.500M${n1(pts[i].x)} ${n1(pts[i].y)}l-2 -4m2 4l2.500 -4`,'#f2ecd2',1.1);return t;};
  const pts=M.map(q=>{const i=T.no.indexOf(q);return{x:q.x*0.55,y:q.y,f:i>0&&p.r[(i-1)*2]==='.',x2:i>0&&p.r[(i-1)*2]==='x'};});if(pts.length<2)pts.push({x:0,y:-14});
  let ta=0;galhosDe(p).slice(0,4).forEach((g,z)=>{const h=[0.2,0.3,0.52,0.6][z],q=porAlt(T,h),ld=z%2?1:-1,l=(Hs*0.34+8)*(1-Math.exp(-(N-g.i+0.5)/7)),w=W0*0.62,x=q.x*0.55+ld*W0*0.45;if(g.ct){s+=EL(x,q.y,4,7,'#e8e0b0',` stroke="${c[2]}"`);return;}if(l<14)return;const b=ld*(W0*0.5+(z<2?21:3)+(g.es?5:0));ta=Math.min(ta,q.y-l-w);s+=L(`M${n1(x)} ${n1(q.y)}Q${n1(x+b)} ${n1(q.y+3)} ${n1(x+b)} ${n1(q.y-8)}`,c[2],w*0.8)+poste([{x:x+b,y:q.y-4},{x:x+b+(g.es?ld*9:0),y:q.y-l*0.5,f:g.es},{x:x+b-(g.es?ld*3:0),y:q.y-l}],w);if(g.q)s+=EL(x+b,q.y-l*0.6,4,9,'#b98a4e',' opacity=".8"');hit.push({i:g.i,x:x+b,y:q.y-l,bx:x+b,by:q.y-6,es:g.es,q:g.q});});
  const u=pts[pts.length-1];s+=poste(pts,W0);if('fi'.includes(ult(p))&&!p.md)s+=[[-9,-30],[9,-28],[0,-18]].map(([a,x],i)=>G(u.x+a*0.8,u.y-W0*0.5,1,x*(i-1)*-1,[0,1,2,3,4].map(j=>`<ellipse cx="0" cy="-11" rx="4" ry="10" fill="#fffdf0" transform="rotate(${j*34-68})"/>`).join('')+C(0,-5,3.4,'#ffd65c'))).join('');
  return{s,topo:Math.min(ta,u.y-W0*1.6),hit};
};
DES.fro=(p)=>{
  const c=cores(p),N=anos(p),q=Math.min(21,4+Math.floor(N*0.8)),l0=Math.min(142,46+N*6);let tr='',fr='';const hit=[];
  for(let j=0;j<q;j++){
    const i=N?(N<=q?j%N:N-q+j):0,g=N?p.r[i*2]:'r',ct=(p.ct||[]).includes(i),t=(j+0.5)/q*2-1,ld=j%2?1:-1,ab=Math.abs(t),a=ld*(10+ab*72)-5,sec=p.md||(g==='.'&&N>1),lon=l0*(ct?0.16:0.62+rn(p,'f'+i+j)*0.4)*(sec?0.86:1),cd=ab*lon*0.66+(sec?lon*0.35:0)+(p.h<34?24:0);
    const ex=Math.sin(rad(a))*lon,ey=-Math.cos(rad(a))*lon+cd,mx=Math.sin(rad(a))*lon*0.56,my=-Math.cos(rad(a))*lon*0.82;const pt=k=>[2*(1-k)*k*mx+k*k*ex,2*(1-k)*k*my+k*k*ey],K=13;let e='',d='';
    for(let k=1;k<=K;k++){const u=k/K,[x,y]=pt(u),[x2,y2]=pt(Math.min(1,u+0.02)),an=Math.atan2(y2-y||0.01,x2-x||0.01),w=Math.sin(Math.PI*Math.min(0.97,0.16+u*0.8))*(9.5+l0*0.055),bx=Math.cos(an+1.9)*w,by=Math.sin(an+1.9)*w,cx=Math.cos(an-1.9)*w,cy=Math.sin(an-1.9)*w,z=2.6;e+=`M${n1(x)} ${n1(y)}q${n1(bx*0.5+z)} ${n1(by*0.5)} ${n1(bx)} ${n1(by)}q${n1(-bx*0.2-z)} ${n1(-by*0.6)} ${n1(-bx)} ${n1(-by)}Z`;d+=`M${n1(x)} ${n1(y)}q${n1(cx*0.5+z)} ${n1(cy*0.5)} ${n1(cx)} ${n1(cy)}q${n1(-cx*0.2-z)} ${n1(-cy*0.6)} ${n1(-cx)} ${n1(-cy)}Z`;}
    const co=sec?SECA:c,x=L(`M0 0Q${n1(mx)} ${n1(my)} ${n1(ex)} ${n1(ey)}`,co[2],1.8)+`<path d="${e}" fill="${co[0]}" stroke="${co[0]}" stroke-width="1.600" stroke-linejoin="round"/><path d="${d}" fill="${co[1]}" stroke="${co[1]}" stroke-width="1.600" stroke-linejoin="round"/>`+(!sec&&N&&p.r[i*2+1]==='q'?C(ex,ey,5,'#a87639'):'');if(ab>0.55)tr+=x;else fr+=x;if(!ct&&N&&j>=q-Math.min(q,N))hit.push({i,x:ex,y:ey,bx:mx,by:my,es:sec,q:0});
  }
  return{s:tr+fr,topo:-l0*0.95,hit};
};
DES.lam=(p)=>{
  const c=cores(p),N=anos(p),q=Math.min(17,3+Math.floor(N*0.6)),l0=Math.min(222,58+N*8);let s='';const hit=[];
  for(let j=0;j<q;j++){
    const k=(j*7)%q,i=N?Math.min(N-1,Math.floor(k*N/q)):0,g=N?p.r[i*2]:'r',ct=(p.ct||[]).includes(i),es=g==='.'&&N>1,x0=(k/Math.max(1,q-1)-0.5)*Math.min(66,14+N*2.4),h=l0*(0.52+rn(p,'b'+k)*0.48)*(ct?0.3:1),a=x0*0.42+(rn(p,'c'+k)-0.5)*9-(es?13:0),w=8+Math.min(5,N*0.25),x1=x0+Math.tan(rad(a))*h*0.5,x2=x0+Math.tan(rad(a))*h+(es?-14:0),y2=-h*(es?0.86:1),mu=es?12:(rn(p,'o'+k)-0.5)*12;
    const f=z=>(ct?`M${n1(x0-w*z*0.62)} 2Q${n1(x1-w*z+mu)} ${n1(-h*0.5)} ${n1(x2-w*z*0.8)} ${n1(y2)}L${n1(x2+w*z*0.8)} ${n1(y2-3)}Q${n1(x1+w*z+mu)} ${n1(-h*0.5)} ${n1(x0+w*z*0.62)} 2Z`:`M${n1(x0-w*z*0.62)} 2Q${n1(x1-w*z*1.2+mu)} ${n1(-h*0.5)} ${n1(x2)} ${n1(y2)}Q${n1(x1+w*z*1.2+mu)} ${n1(-h*0.5)} ${n1(x0+w*z*0.62)} 2Z`);
    s+=P(f(1),p.md?c[1]:c[2]===MURCHA[2]?c[1]:c[2])+P(f(0.68),c[0]);for(let y=1;y<6;y++){const t=y/6.6,bx=(1-t)*(1-t)*x0+2*t*(1-t)*(x1+mu)+t*t*x2,by=-2*t*(1-t)*h*0.5+t*t*y2;if(ct)break;s+=L(`M${n1(bx-w*0.36*(1-t*0.6))} ${n1(by)}q${n1(w*0.18)} -3 ${n1(w*0.36)} 0t${n1(w*0.36)} 0`,c[1],1.7);}if(N&&p.r[i*2+1]==='q')s+=C(x2,y2+3,4,'#a87639');if(!ct&&N&&!hit.some(z=>z.i===i))hit.push({i,x:x2,y:y2,bx:x1+mu,by:-h*0.45,es,q:0});
  }
  if('fi'.includes(ult(p))&&!p.md)s+=L(`M4 0Q9 ${n1(-l0*0.4)} 5 ${n1(-l0*0.76)}`,'#a9b98a',2.4)+[0,1,2,3,4,5,6].map(i=>C(6+(i%2?5:-5),-l0*0.44-i*l0*0.052,3.6,'#f6f4df')).join('');
  return{s,topo:-l0,hit};
};
// a jiboia não sobe em si mesma: desce do vaso e dá a volta na janela, um palmo por ano
const VOLTA=[[0,0],[-26,-20],[-46,14],[-70,40],[-104,30],[-134,4],[-152,-40],[-156,-96],[-154,-150],[-146,-204],[-112,-222],[-70,-218],[-30,-226],[6,-214],[30,-178],[26,-140],[52,-112],[86,-128],[112,-168],[140,-150],[146,-100],[128,-58],[98,-40]];
const naVolta=t=>{const f=Math.min(VOLTA.length-1.001,t*(VOLTA.length-1)),i=Math.floor(f),u=f-i,g=k=>VOLTA[Math.max(0,Math.min(VOLTA.length-1,k))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],z=j=>0.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);return[z(0),z(1)];};
DES.cipo=(p,U)=>{
  const c=cores(p),N=anos(p);let W=0;const ac=[0];for(let i=0;i<N;i++){W+=vigor(p,i);ac.push(W);}const fim=1-Math.exp(-(W+1.2)/17),M=Math.max(8,Math.round(fim*58)),pts=[];for(let i=0;i<=M;i++)pts.push(naVolta(fim*i/M));let s=L(liso(pts),c[2],3),top=0;const hit=[],vi=new Set();
  for(let j=1;j<=M;j++){const u=j/M,i=N?Math.max(0,ac.findIndex(x=>x>=u*W)-1):0,g=N?p.r[i*2]:'r',ct=(p.ct||[]).includes(i),[x,y]=pts[j];top=Math.min(top,y);if(ct||(g==='.'&&N>1&&j%4)){if(g==='.'&&!vi.has(i)&&!ct){vi.add(i);hit.push({i,x,y,bx:x,by:y,es:true});}continue;}if(N&&!vi.has(i)){vi.add(i);hit.push({i,x,y,bx:x,by:y,es:false});}s+=`<use href="#${U}${p.r[i*2+1]==='q'&&j%2?'q':'a'}" transform="translate(${n1(x)} ${n1(y)}) rotate(${j%2?128+j%5*6:-132-j%5*7}) scale(${n1(1.02-u*0.28)})"/>`;}
  for(let j=0;j<Math.min(9,3+N);j++)s+=`<use href="#${U}a" transform="translate(${n1((j-4)*5)} -2) rotate(${(j-4)*26}) scale(1.200)"/>`;
  return{s,topo:top-14,hit};
};
DES.orq=(p)=>{
  const c=cores(p),N=anos(p),q=Math.min(9,3+Math.floor(N/5)),fl='fi'.includes(ult(p))&&!p.md,ha=Math.min(3,1+Math.floor(N/12));let s='';const hit=[];
  for(let j=0;j<5;j++)s+=L(`M${(j-2)*8} 0q${(j-2)*5} -9 ${(j-2)*9} ${j%2?5:12}`,'#b9c3a2',3);
  for(let h=0;h<ha;h++){const ld=h%2?-1:1,al=Math.min(188,88+N*5)-h*26,X=k=>ld*(6+k*k*74),Y=k=>-al*Math.sin(k*1.75)*1.02;const pts=[0,0.2,0.4,0.6,0.8,1].map(k=>[X(k),Y(k)]);s+=L(`M${ld*5} 3L${ld*14} ${n1(-al*0.86)}`,'#c9a06b',2.6)+L(liso(pts),fl?'#6d8f4c':'#8d8a5a',2.8);if(fl)for(let k=0;k<6;k++){const u=0.44+k*0.105,x=X(u),y=Y(u)+7,z=1.16-k*0.1;s+=G(x,y,z,k*9-20,[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-8" rx="${a===72||a===288?7.5:5}" ry="8.500" fill="${h%2?'#fff4fb':c[2]===SECA[2]?'#d765a8':ESP.orquidea.c[2]}" transform="rotate(${a})"/>`).join('')+P('M-3 0Q0 9 3 0Q0 -3 -3 0Z','#8e1f63')+C(0,-1,2,'#ffd65c'));}else s+=[0.5,0.65,0.8].map(u=>C(X(u),Y(u),1.9,'#77764a')).join('');hit.push({i:Math.max(0,N-1-h),x:X(0.95),y:Y(0.95),bx:X(0.4),by:Y(0.4),es:!fl,haste:1});}
  for(let j=0;j<q;j++){const i=N?Math.min(N-1,Math.floor(j*N/q)):0,es=N>1&&p.r[i*2]==='.',ld=j%2?1:-1,l=(42+N*0.8-j*1.5)*(es?0.8:1),y=-4-j*2.4,dq=es?17:3+j;s+=P(`M0 ${n1(y+5)}Q${n1(ld*l*0.5)} ${n1(y-22)} ${n1(ld*l)} ${n1(y+dq)}Q${n1(ld*l*0.52)} ${n1(y-2)} 0 ${n1(y+5)}Z`,es?MURCHA[0]:j%3?c[0]:c[1])+L(`M0 ${n1(y+3)}Q${n1(ld*l*0.5)} ${n1(y-13)} ${n1(ld*l*0.9)} ${n1(y+dq-1)}`,c[2]==='#d765a8'?'#397a43':c[2],1,' opacity=".6"');if(N&&p.r[i*2+1]==='q')s+=C(ld*l*0.92,y+dq,3.6,'#a87639');}
  return{s,topo:-Math.min(190,96+N*5),hit};
};

// -- os vasos: [largura, altura] no tamanho 0; borda de cima em y = 0
const VASO=A.VASO={
  copo:[40,44,(w,h)=>P(`M${-w/2} 0L${-w*0.38} ${h}H${w*0.38}L${w/2} 0Z`,'#ffffff',' opacity=".5"')+P(`M${-w*0.47} 6Q${-w*0.5} -5 ${-w*0.2} -2Q0 -9 ${w*0.2} -2Q${w*0.5} -5 ${w*0.47} 6L${w*0.41} ${h*0.6}Q0 ${h*0.72} ${-w*0.41} ${h*0.6}Z`,'#fdfdfb')+L(`M${-w*0.3} 9q6 -5 11 0t11 1M${-w*0.2} 18q8 -4 14 1`,'#d9dde2',1.6)+L(`M${-w/2} 0L${-w*0.38} ${h}H${w*0.38}L${w/2} 0Z`,'#a9b8c6',1.6)+L(`M${-w*0.36} 26L${-w*0.32} ${h-4}`,'#fff',2.4)],
  lata:[54,50,(w,h)=>Q(-w/2,0,w,h,'#c3c9cf',2)+Q(-w/2,h*0.2,w,h*0.6,'#e2513f')+EL(0,h*0.5,w*0.27,h*0.2,'#fff3d6')+P(`M0 ${h*0.36}q6 8 0 13q-6 -5 0 -13Z`,'#e9b430')+L(`M${-w/2} 2H${w/2}M${-w/2} ${h-2}H${w/2}`,'#8b959e',2.4)],
  barro:[62,52,(w,h)=>P(`M${-w*0.44} 8L${-w*0.33} ${h}H${w*0.33}L${w*0.44} 8Z`,'#c86f45')+P(`M${w*0.12} 8L${w*0.09} ${h}H${w*0.33}L${w*0.44} 8Z`,'#a9542f',' opacity=".55"')+Q(-w/2,-2,w,13,'#d9835a',3)],
  balde:[64,56,(w,h)=>P(`M${-w/2} 0L${-w*0.36} ${h}H${w*0.36}L${w/2} 0Z`,'#3f86c9')+P(`M${w*0.16} 0L${w*0.1} ${h}H${w*0.36}L${w/2} 0Z`,'#2c689f',' opacity=".6"')+L(`M${-w/2} 1H${w/2}`,'#6fb0e6',4)+L(`M${-w*0.48} 4Q0 ${h*0.86} ${w*0.48} 4`,'#dfe6ec',2.4)],
  penico:[70,44,(w,h)=>P(`M${-w*0.45} 3Q${-w*0.5} ${h} ${-w*0.26} ${h}H${w*0.26}Q${w*0.5} ${h} ${w*0.45} 3Z`,'#f7f8f4')+P(`M${w*0.16} 3Q${w*0.22} ${h} ${w*0.1} ${h}H${w*0.26}Q${w*0.5} ${h} ${w*0.45} 3Z`,'#cfd8dc',' opacity=".7"')+L(`M${w*0.45} 10q17 2 12 15q-4 8 -13 5`,'#f7f8f4',6)+L(`M${w*0.45} 10q17 2 12 15q-4 8 -13 5`,'#3b6fb5',1.2)+L(`M${-w/2} 2H${w/2}`,'#3b6fb5',5)+C(-w*0.2,h*0.52,3.4,'#e2513f')+C(-w*0.2+5,h*0.52+4,2.4,'#5aa053')],
  louca:[66,56,(w,h)=>P(`M${-w*0.42} 2Q${-w*0.62} ${h*0.5} ${-w*0.28} ${h}H${w*0.28}Q${w*0.62} ${h*0.5} ${w*0.42} 2Z`,'#fbfaf5')+P(`M${w*0.18} 2Q${w*0.3} ${h*0.5} ${w*0.12} ${h}H${w*0.28}Q${w*0.62} ${h*0.5} ${w*0.42} 2Z`,'#d5dde8',' opacity=".7"')+L(`M${-w*0.44} 2H${w*0.44}M${-w*0.47} ${h*0.24}Q0 ${h*0.36} ${w*0.47} ${h*0.24}M${-w*0.36} ${h*0.84}Q0 ${h*0.94} ${w*0.36} ${h*0.84}`,'#2d5fae',3)+[-0.26,0,0.26].map(k=>C(w*k,h*0.58,4.2,'none',' stroke="#2d5fae" stroke-width="2"')+C(w*k,h*0.58,1.4,'#2d5fae')).join('')]
};
const tam=A.tam=p=>{const v=VASO[(p.v||[])[0]]||VASO.barro,k=1+0.24*((p.v||[])[1]|0);return[v[0]*k,v[1]*k];};
const vaso=(p,o={})=>{
  const id=(p.v||[])[0]||'barro',V=VASO[id]||VASO.barro,[w,h]=tam(p);let s=V[2](w,h);const N=anos(p);let uv=0,ud=-1;for(let i=0;i<N;i++){if(p.r[i*2]==='v'){uv=i;ud=-1;}if(p.r[i*2+1]==='d')ud=i;}
  if(id!=='copo')s=EL(0,1,w*0.45,5,o.agua>0.02?'#3b2618':'#5b3d28')+s;
  if(ud>=0)s+=L(`M${n1(w*0.12)} ${n1(h*0.16)}l-6 ${n1(h*0.2)}l5 ${n1(h*0.14)}l-7 ${n1(h*0.26)}`,'#3a2a22',1.8)+G(w*0.02,h*0.48,1,-14,Q(-11,-4,22,8,'#f1d7a8',3)+Q(-4,-4,8,8,'#fbeed2',1));
  if(N-uv>8&&!p.md)s+=[-0.24,-0.06,0.13,0.27].map((k,i)=>L(`M${n1(w*k)} ${n1(h-1)}q${i%2?7:-6} 5 ${i%2?3:-11} 9`,'#cdb58a',2.4)).join('');
  return s;
};
let conta=0;
// a planta com o vaso; base do vaso em (0,0). Devolve { s, topo, hit, h }
A.planta=(p,o={})=>{
  const U='fj'+(o.id||++conta),E=ESP[p.e]||ESP.feijao,[,h]=tam(p),c=cores(p),fk=E.f||'cor',d=E.t==='arv'||E.t==='cipo'?`<defs><g id="${U}a">${E.t==='cipo'?P('M0 0C9 0 12 -8 0 -20C-12 -8 -9 0 0 0Z',c[0])+P('M0 -1C4 -3 5 -9 0 -17Z',p.md?c[1]:E.c[1]):folha(fk,c[0],c[1])}</g><g id="${U}b">${folha(fk,c[1],c[0])}</g><g id="${U}q">${folha(fk,'#b07a3a',c[1])}</g></defs>`:'';
  const r=DES[E.t](p,U,o),sx=o.gira==null?1:Math.cos(rad(o.gira)),pl=`<g class="fjp"${sx!==1?` transform="translate(0 ${n1(-h)}) scale(${Math.round(sx*1000)/1000} 1)"`:` transform="translate(0 ${n1(-h)})"`}>${r.s}</g>`;const v=`<g transform="translate(0 ${n1(-h)})">${vaso(p,o)}</g>`;
  return{s:d+(E.t==='fro'||E.t==='cipo'?v+pl:pl+v),topo:r.topo-h,hit:r.hit.map(q=>Object.assign({},q,{y:q.y-h,by:q.by-h})),h};
};
// a janela e o que se vê por ela
const VISTA={
  cid:Q(0,0,118,168,'#bfe3f2')+[[4,70,24],[31,92,20],[54,54,26],[84,82,30]].map(([x,y,w],i)=>Q(x,y,w,120,['#8fa6b8','#a7b8c4','#7d94a8','#9db0be'][i])+[0,1,2,3].map(k=>Q(x+5,y+9+k*17,5,7,'#fbe9a8')+Q(x+w-10,y+9+k*17,5,7,'#dbe8ee')).join('')).join(''),
  jard:Q(0,0,118,168,'#c4e8f0')+EL(26,150,62,44,'#7cc065')+EL(96,158,58,52,'#5fae58')+EL(62,34,21,8,'#fff')+EL(76,29,14,8,'#fff'),
  quin:Q(0,0,118,168,'#c9e9f2')+Q(0,104,118,70,'#d99f70')+L('M0 118H118M0 134H118M0 150H118M20 104v14M58 104v14M98 104v14M38 118v16M78 118v16','#c2855a',1.4)+L('M0 62Q60 78 118 58','#6d7680',1.4)+Q(28,69,16,22,'#e2513f',2)+Q(56,70,20,17,'#fff',2)+Q(86,65,12,24,'#4d7cfe',2),
  mar:Q(0,0,118,168,'#bfe9f4')+Q(0,92,118,80,'#3a9cc4')+L('M8 108q8 -5 16 0t16 0M60 124q8 -5 16 0t16 0','#d5f2f7',2)+P('M0 146Q60 130 118 148V170H0Z','#f0dcae')+C(92,30,11,'#ffe08a'),
  neve:Q(0,0,118,168,'#d3dfea')+P('M0 120L34 66L66 118L88 84L118 122V170H0Z','#f7fbff')+[[14,30],[44,18],[70,48],[96,24],[30,60],[104,66]].map(([x,y])=>C(x,y,2.4,'#fff')).join(''),
  roca:Q(0,0,118,168,'#c4e8f2')+EL(24,142,74,54,'#8ec76b')+EL(104,150,66,56,'#69b05c')+Q(70,90,22,15,'#fff6e2')+P('M66 91L81 78L96 91Z','#c9563f')
};
const PAR=['#f3e2c7','#dfe9df','#f1d9d0','#dde4ef','#efe6b9','#e6dceb'];
A.cena=(p,o={})=>{
  const W=360,Hh=372,my=318,par=PAR[hash(p.sd+'w'+(o.casa||''))%PAR.length],P0=A.planta(p,o),x=196,y=330,N=anos(p),jy=40,z=Math.min(1,318/Math.max(1,-P0.topo));let f='';
  if(!p.md&&((p.h??70)<45||'qlc'.includes(ult(p))))f=[[-62,6,30],[56,9,110],[84,3,-40]].map(([a,b,r])=>G(x+a,y+b,0.8,r,folha('fina','#b58a4a','#d3ab66'))).join('');if(p.md)f=[[-74,8,30],[-46,4,80],[52,9,110],[78,2,-40],[98,12,10]].map(([a,b,r])=>G(x+a,y+b,0.9,r,folha('fina','#b58a4a','#d3ab66'))).join('');
  const s=Q(0,0,W,Hh,par)+P(`M0 0H${W}V26H0Z`,'#000',' opacity=".035"')+`<g transform="translate(26 ${jy})">`+Q(-9,-9,136,186,'#fffdf6',4)+'<svg width="118" height="168">'+(o.muro?Q(0,0,118,168,'#a7adb2')+L('M0 34H118M0 68H118M0 102H118M0 136H118','#8f969c',1.5)+L('M20 0V168M44 0V168M70 0V168M96 0V168','#5a6066',5):VISTA[o.vista]||VISTA.jard)+'</svg>'+L('M59 0V168M0 84H118','#fffdf6',6)+Q(-14,172,146,9,'#e9dcc2',2)+'</g>'+P(`M34 ${jy+8}H144L330 ${my}H120Z`,'#fff6c9',' opacity=".34"')
    +Q(0,my,W,Hh-my,'#b98455')+Q(0,my,W,7,'#d4a170')+L(`M0 ${my+22}H132M170 ${my+26}H${W}M40 ${my+42}H250`,'#a57349',1.6)+EL(x,y+1,tam(p)[0]*0.62,7,'#5c3a22',' opacity=".4"')+(N>0||o.vazio||(p.v||[])[0]!=='copo'?EL(x,y+1,tam(p)[0]*0.5,5.5,'#e9d9bd')+EL(x,y,tam(p)[0]*0.43,3.6,o.agua>1?'#7fb7cf':'#cbb48d'):'')+`<g transform="translate(${x} ${y}) scale(${Math.round(z*1000)/1000})">${o.vazio?'':P0.s}</g>`+f+(o.gato?G(x+74,y+8,1,0,gato(o.gato)):'');
  return{svg:s,hit:P0.hit.map(q=>Object.assign({},q,{x:q.x*z+x,y:q.y*z+y,bx:q.bx*z+x,by:q.by*z+y})),W,H:Hh,vx:x,vy:y,vh:P0.h*z,vw:tam(p)[0]*z,z};
};
const gato=c=>EL(0,-9,27,12,c)+C(-21,-16,9.5,c)+P('M-29 -20l-1 -10l8 5ZM-20 -25l6 -7l2 10Z',c)+L('M24 -8q16 2 8 -14',c,6)+L('M-26 -15q2 2 4 0M-19 -15q2 2 4 0','#2b2230',1.4)+L('M-2 -17q9 -4 17 0','#00000033',2);
A.svg=(c,alt)=>`<svg viewBox="0 0 ${c.W} ${c.H}" role="img" aria-label="${B.esc(alt||'A planta')}" xmlns="http://www.w3.org/2000/svg">${c.svg}</svg>`;
// só a planta, sem cenário (o vaso na sala, a muda na casa dos outros, os vasos para escolher)
A.solta=(p,w,h,o={})=>{const q=A.planta(p,o),k=Math.min(1.4,(h-6)/Math.max(60,-q.topo+4));return`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g transform="translate(${w/2} ${h-4}) scale(${Math.round(k*100)/100})">${q.s}</g></svg>`;};
A.mini=(p,h)=>{const q=A.planta(p,{id:'s'}),k=Math.min(0.5,h/Math.max(60,-q.topo));return`<g transform="scale(${Math.round(k*100)/100})">${q.s}</g>`;};
A.soVaso=(id,k=0)=>{const p={e:'feijao',r:'',v:[id,k],sd:1},[w,h]=tam(p);return`<svg viewBox="${n1(-w/2-14)} -8 ${n1(w+28)} ${n1(h+12)}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${vaso(p)}</svg>`;};

// O CORTE: um anel por ano (ou, para quem não tem tronco, o caule esticado, um nó por ano)
const MAD={feijao:['#efd3a0','#b98a55','#6b4a2e'],jabuticabeira:['#f1d2b4','#c08a66','#8a6a4e'],abacateiro:['#f3dfb6','#c29c66','#75593b'],manjericao:['#e9e2b0','#a9a25c','#66652f'],pimenteira:['#eee0a8','#b39d55','#6b5f38'],mandacaru:['#eef0c4','#a9bf78','#3f7a4c']};
A.corte=p=>{ // { svg, marca(i) o alfinete de um ano, acha(x, y) o ano debaixo do dedo }
  const N=Math.max(1,anos(p)),S=340,cx=170,cy=166;
  if(!A.lenhosa(p.e))return caule(p,N,S);
  const[cl,es,cas]=MAD[p.e],w=[],R0=146;let tot=5;for(let i=0;i<N;i++){const q=0.35+vigor(p,i)*1.15;w.push(q);tot+=i?q:0;}const k=R0/Math.max(tot,14),rs=[];let r=5*k,ox=0;for(let i=0;i<N;i++){if(i)r+=w[i]*k;ox+=(p.r[i*2]==='.'?1:p.r[i*2]==='s'?-1.2:0.1)*w[i]*k*0.17;ox=Math.max(-r*0.16,Math.min(r*0.16,ox));rs.push([r,ox]);}
  const f1=rn(p,'c1')*6,f2=rn(p,'c2')*6,raio=(i,t)=>{const[a]=rs[i];return a*(1+0.035*Math.sin(2*t+f1)+0.024*Math.sin(3*t+f2)+(p.r[i*2]==='.'?0.012*Math.sin(9*t+i):0));};
  const anel=(i,ex=0)=>{const q=[];for(let j=0;j<22;j++){const t=j/22*Math.PI*2,a=raio(i,t)+ex;q.push([cx+rs[i][1]+Math.cos(t)*a,cy+Math.sin(t)*a*0.97]);}let d='';q.forEach((a,j)=>{const b=q[(j+1)%22];if(!j){const z=q[21];d=`M${n1((z[0]+a[0])/2)} ${n1((z[1]+a[1])/2)}`;}d+=`Q${n1(a[0])} ${n1(a[1])} ${n1((a[0]+b[0])/2)} ${n1((a[1]+b[1])/2)}`;});return d+'Z';};
  const COR={'.':'#c99a62',x:'#cdc3a0',v:'#f8e6bd',o:'#e6c793'};let s=EL(cx,cy+9,158,156,'#000',' opacity=".12"')+P(anel(N-1,10),cas)+L(anel(N-1,10),'#00000040',1.4)+P(anel(N-1,3.4),es);
  for(let i=N-1;i>=0;i--){const g=p.r[i*2],v=p.r[i*2+1];s+=`<path d="${anel(i)}" fill="${v==='q'?'#a8703c':v==='l'?'#b3865a':COR[g]||cl}" stroke="${g==='.'?cas:es}" stroke-width="${n1(g==='.'?Math.min(2.2,k*0.4):Math.min(1.3,k*0.24))}"${v==='m'?' stroke-dasharray="7 4"':v==='h'?' style="stroke:#e0a21c;stroke-width:2.4px"':''}/>`;}
  const pos=(i,t)=>{const a=Math.max(3,raio(i,t)-w[i]*k*(i?0.5:0.9));return[cx+rs[i][1]+Math.cos(t)*a,cy+Math.sin(t)*a*0.97];};
  for(let i=0;i<N;i++){const g=p.r[i*2],v=p.r[i*2+1],t=rn(p,'k'+i)*6.28,[x,y]=pos(i,t),z=Math.max(2.4,Math.min(6.5,w[i]*k*0.7));if(g==='p'||v==='u')s+=EL(x,y,z,z*0.72,'#8a5a34')+EL(x,y,z*0.5,z*0.34,'#5d3a20');else if(v==='d'){const[a,b]=pos(Math.min(N-1,i+2),t);s+=L(`M${n1(x)} ${n1(y)}L${n1(a)} ${n1(b)}`,'#5d3a20',1.8);}else if(v==='g')s+=C(x,y,z*0.42,'#7a5636')+[-0.7,0,0.7].map(q=>C(x+q*z*0.6,y-z*0.62,z*0.2,'#7a5636')).join('');else if(v==='i')s+=C(x,y,z*0.6,'#c9427c');}
  const marca=sel=>{const[x,y]=pos(sel,-0.9);return L(anel(sel),'#fff',5.4)+L(anel(sel),'#e23b2e',2.8)+L(`M${n1(x)} ${n1(y)}L${n1(x+15)} ${n1(y-21)}`,'#5a5f66',2)+C(x+16,y-23,6.4,'#e23b2e')+C(x+14,y-25,1.9,'#ffb4ab');};
  return{svg:s,W:S,H:334,marca,acha:(x,y)=>{let m=0,md=1e9;for(let i=0;i<N;i++){const dx=x-cx-rs[i][1],dy=(y-cy)/0.97,t=Math.atan2(dy,dx),d=Math.abs(Math.hypot(dx,dy)-(raio(i,t)-w[i]*k*0.5));if(d<md){md=d;m=i;}}return m;}};
};
const caule=(p,N,S)=>{
  const c=ESP[p.e].c,LI=Math.max(1,Math.ceil(N/13)),por=Math.ceil(N/LI),dy=LI>1?Math.min(92,262/(LI-1)):0,y0=167-dy*(LI-1)/2,no=[];for(let i=0;i<N;i++){const l=Math.floor(i/por),q=i%por,u=por>1?q/(por-1):0.5;no.push([34+(l%2?1-u:u)*272,y0+l*dy+Math.sin(u*6.28*1.5+l+rn(p,'z')*5)*Math.min(15,dy?dy*0.2:30)+(p.r[i*2]==='.'?11:0)]);}
  let s=Q(0,0,S,334,'#e8d9bd',14)+Q(9,9,S-18,316,'#f7efdc',9);const E=Math.max(6,Math.min(13,16-LI*1.4));if(N>1)s+=L(liso(no),c[2]==='#e6cf55'||c[2]==='#d765a8'?'#3f7a4c':c[2],E+3)+L(liso(no),c[0],E);else s+=C(no[0][0],no[0][1],E,c[0]);
  for(let i=0;i<N;i++){const g=p.r[i*2],v=p.r[i*2+1],[x,y]=no[i],ld=i%2?1:-1,z=E*(g==='.'?0.42:g==='v'?0.95:0.72);s+=C(x,y,z,v==='q'?'#a8703c':g==='.'?'#8a6a3c':g==='x'?'#9fb98a':c[1]);if(g!=='.'&&v!=='l'&&v!=='c')s+=G(x,y+ld*E*0.6,Math.min(0.95,0.5+z*0.03),ld<0?-14:194,folha('fina',v==='q'?'#b07a3a':c[0],c[1]==='#e6cf55'?c[0]:'#8fce76'));if(v==='i'||v==='f')s+=C(x,y-ld*E,3.4,'#d9468f');if(v==='m'||v==='h')s+=L(`M${n1(x)} ${n1(y-E)}V${n1(y+E)}`,v==='h'?'#e0a21c':'#fff',3);if(v==='u'||g==='p')s+=EL(x,y+ld*E*0.7,4,2.8,'#e9cf9e',' stroke="#8a5a34"');}
  const marca=sel=>{const[x,y]=no[sel];return C(x,y,E*0.95,'none',' stroke="#fff" stroke-width="6"')+C(x,y,E*0.95,'none',' stroke="#e23b2e" stroke-width="3.200"')+L(`M${n1(x)} ${n1(y-E)}l9 -19`,'#5a5f66',2)+C(x+10,y-E-21,6,'#e23b2e');};
  return{svg:s,W:S,H:334,marca,acha:(x,y)=>{let m=0,md=1e9;no.forEach(([a,b],i)=>{const d=Math.hypot(x-a,y-b);if(d<md){md=d;m=i;}});return m;}};
};
})();
