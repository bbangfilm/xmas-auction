// 뜨개 엔진 — 큰 화면(index.html)과 휴대폰 화면(phone/index.html)이 함께 쓴다.
// 도안(글자 배열)을 받아 코 하나하나를 캔버스에 떠 넣는다. 그림 파일이 필요 없다.
(function(){
// 실 바구니: 도안 글자 → 실 색
const YARN={W:'#f4efe3',G:'#c3c4cc',K:'#0c1626',R:'#ff4a1f',M:'#a3142a',P:'#f59cc0',Y:'#f7b32b',T:'#d9a566',O:'#7a3f22',
  E:'#17a567',N:'#0c4a3a',B:'#2462e0',D:'#0b1f5c',I:'#a9e2e6',C:'#11859c',V:'#9a6cf0',S:'#ffc9a0',L:'#52cf9b'};
const RATIO=.62;             // 코 높이 / 코 너비
const VARS=8, DROP=.50;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>x<a?a:x>b?b:x, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(a,b)=>{let h=Math.imul(a+101,374761393)^Math.imul(b+57,668265263);h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)>>>0};
function cv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}

// 코 모양(밝기·투명도)은 크기마다 한 번만 계산하고, 색은 그 위에 입힌다
const shapes={},sprites={};
function shape(w,h){
  const key=w+'x'+h;if(shapes[key])return shapes[key];
  const H=Math.ceil(h*1.5+w*DROP),out=[];
  for(let k=0;k<VARS;k++){
    const r=rng(k*977+13),L=new Float32Array(w*H),A=new Float32Array(w*H);
    const ph=r()*6.28,wob=(r()-.5)*.05,tw=1.05+r()*.2,nz=Array.from({length:97},()=>r());
    for(let y=0;y<H;y++)for(let x=0;x<w;x++){
      // V자 코: 다리 두 가닥이 가운데 아래로 비스듬히 모인다. 위아래 코가 갈매기 모양으로 맞물린다.
      const px=(x+.5)/w,right=px>.5,q=(right?1-px:px)*2,hw=h/w;     // q: 바깥 0 → 가운데 1
      const mid=.26*hw+hw*.5+DROP*(q*.72+.28*ss(0,1,q))+wob*Math.sin(q*4+(right?1:0));
      const t=hw*.5*(.86+.36*Math.sin(3.1416*clamp(q*.96+.02,0,1)));
      const d=((y+.5)/w-mid)/t,ad=Math.abs(d),run=q*.72;
      const n=nz[(Math.floor(run*17+d*2.2)*7+Math.floor((d+2)*4.5)*13+(right?41:0))%97];
      const a=1-ss(.90,1.12+n*.16,ad);
      const body=Math.sqrt(Math.max(0,1-d*d*.93));
      const ply=Math.sin((run*2.7*tw+d*.42)*6.283+ph);
      let s=.36+.66*body-d*.15+(right?-.045:.03)+ply*.10*(w>9?1:.4)+(n-.5)*.24;
      s*=mix(.74,1,ss(0,.22,q))*mix(1,.72,ss(.80,1,q));
      const i=y*w+x;L[i]=s;A[i]=a;
    }
    out.push({L,A});
  }
  return shapes[key]={w,H,out};
}
function sprite(col,w,h){
  const key=col+w+'x'+h;if(sprites[key])return sprites[key];
  const sh=shape(w,h),[R,G,B]=rgb(col),sheet=cv(w*VARS,sh.H),x=sheet.getContext('2d'),im=x.createImageData(w*VARS,sh.H);
  const lum=(R*.3+G*.59+B*.11)/255,lift=lum<.16?22:8;   // 어두운 실도 결이 보이게
  for(let k=0;k<VARS;k++){const{L,A}=sh.out[k],hv=.95+(k*37%VARS)/VARS*.11;
    for(let y=0;y<sh.H;y++)for(let i=0;i<w;i++){
      const p=y*w+i,o=(y*w*VARS+k*w+i)*4,s=L[p]*hv,hi=Math.max(0,s-.93)*95;
      im.data[o]=R*s+hi+lift*s;im.data[o+1]=G*s+hi+lift*s;im.data[o+2]=B*s+hi+lift*s;im.data[o+3]=A[p]*255}}
  x.putImageData(im,0,0);return sprites[key]=sheet;
}
const deep={};
function shade(col,k){const key=col+k;if(deep[key])return deep[key];const c=rgb(col).map(v=>Math.round(v*k));return deep[key]=`rgb(${c})`}

// 편물 한 장: get(c,r) → 색(hex) 또는 null(코 없음)
function fabric(ctx,o){
  const{x=0,y=0,w,cols,rows,get}=o,h=o.h||Math.round(w*RATIO),H=Math.ceil(h*1.5+w*DROP),up=Math.round(h*.26+w*DROP*.5);
  function paint(r0,r1,c0,c1){
    r0=Math.max(0,r0);c0=Math.max(0,c0);r1=Math.min(rows-1,r1);c1=Math.min(cols-1,c1);
    for(let r=r1;r>=r0;r--)for(let c=c0;c<=c1;c++){const k=get(c,r);if(!k)continue;ctx.fillStyle=shade(k,.36);ctx.fillRect(x+c*w,y+r*h,w,h)}
    for(let r=r1;r>=r0;r--)for(let c=c0;c<=c1;c++){const k=get(c,r);if(!k)continue;
      const v=hash(c,r)%VARS;ctx.drawImage(sprite(k,w,h),v*w,0,w,H,x+c*w,y+r*h-up,w,H)}
  }
  // 몇 코만 다시 뜰 때: 둘레까지 다시 그려 이음새가 남지 않게 한다
  function patch(r0,r1,c0,c1){ctx.save();ctx.beginPath();ctx.rect(x+c0*w,y+r0*h-up,(c1-c0+1)*w,(r1-r0+1)*h+H-h);ctx.clip();paint(r0-2,r1+2,c0,c1);ctx.restore()}
  return{paint:()=>paint(0,rows-1,0,cols-1),row:r=>paint(r,r,0,cols-1),patch,w,h,cols,rows,x,y,up,H};
}
// 꼰 끈(가로)
function cord(ctx,x,y,len,th,col){
  const[R,G,B]=rgb(col),st=th*.62;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.30)';ctx.fillRect(x,y+th*.72,len,th*.5);
  ctx.fillStyle=shade(col,.42);ctx.fillRect(x,y+th*.08,len,th*.84);ctx.lineCap='round';
  for(let i=-1;i*st<len+st;i++){const n=hash(i,7)%100/100,px=x+i*st;
    for(let k=0;k<4;k++){const s=[.66,.92,1.08,.84][k]*(.94+n*.12);
      ctx.strokeStyle=`rgb(${Math.min(255,R*s+(k===2?14:0))},${Math.min(255,G*s+(k===2?14:0))},${Math.min(255,B*s+(k===2?14:0))})`;
      ctx.lineWidth=th*.2;ctx.beginPath();ctx.moveTo(px+k*th*.13,y+th*.84);ctx.quadraticCurveTo(px+k*th*.13+th*.16,y+th*.34,px+k*th*.13+th*.52,y+th*.14);ctx.stroke()}}
  ctx.restore();
}
// 보풀: 겉으로 삐져나온 가는 털
function fuzz(ctx,x,y,w,h,n,seed,scale){
  const r=rng(seed||5);ctx.save();ctx.lineCap='round';
  for(let i=0;i<n;i++){const a=x+r()*w,b=y+r()*h,l=(6+r()*16)*scale,t=r()*6.28,k=(r()-.5)*l*1.4;
    ctx.strokeStyle=r()<.7?`rgba(255,255,255,${.07+r()*.13})`:`rgba(0,0,0,${.06+r()*.1})`;ctx.lineWidth=(.5+r()*.5)*scale;
    ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(a+Math.cos(t)*l*.5-Math.sin(t)*k,b+Math.sin(t)*l*.5+Math.cos(t)*k,a+Math.cos(t)*l,b+Math.sin(t)*l);ctx.stroke()}
  ctx.restore();
}
// 방울
function pompom(size,col){
  const c=cv(size,size),x=c.getContext('2d'),[R,G,B]=rgb(col),r=rng(size+R),m=size/2,rad=size*.40;
  const g=x.createRadialGradient(m,m*1.12,rad*.2,m,m*1.12,rad*1.15);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,size,size);
  x.lineCap='round';const N=1500;
  for(let i=0;i<N;i++){const f=i/N,a=r()*6.283,d=rad*Math.sqrt(1-f)*(.98+r()*.1),l=rad*(.16+r()*.12);
    const px=m+Math.cos(a)*d*.86,py=m+Math.sin(a)*d*.86,lit=clamp(.80-(Math.cos(a)*.10+Math.sin(a)*.24)*(d/rad)+(r()-.5)*.24,.42,1.1);
    x.strokeStyle=`rgb(${Math.min(255,R*lit)},${Math.min(255,G*lit)},${Math.min(255,B*lit)})`;x.lineWidth=Math.max(.7,size*.014);
    x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+(r()-.5)*.9)*l,py+Math.sin(a+(r()-.5)*.9)*l);x.stroke()}
  return c;
}
// 도안 한 장을 캔버스로. swap으로 실 색을 바꿔 뜰 수 있다. ground를 주면 배경까지 뜬다.
const cache={};
function chartCanvas(rows,w,o){o=o||{};
  const key=(o.key||rows.join('|'))+w+(o.ground||'')+JSON.stringify(o.swap||0)+(o.pad||0);
  if(cache[key])return cache[key];
  const pad=o.pad||0,cols=Math.max(...rows.map(r=>r.length))+pad*2,n=rows.length+pad*2,h=Math.round(w*RATIO),c=cv(cols*w,n*h+h*2),x=c.getContext('2d');
  const get=(a,b)=>{const ch=(rows[b-pad]||'')[a-pad];if(!ch||ch==='.')return o.ground||null;const s=o.swap&&o.swap[ch];return s||YARN[ch]||null};
  fabric(x,{x:0,y:h,w,cols,rows:n,get}).paint();
  return cache[key]=c;
}
const CH={};
// 배색: g 바탕, s 오른쪽 판, a·b·c 무늬 띠의 실, k 끈, t 글자, d 옅은 글자, h 강조 글자, x 글자가 처음 나타날 때의 색
const PAL={
  green: {g:'#0c5a4c',s:'#083f36',a:'#08332c',b:'#5fd3a4',c:'#ff4a1f',k:'#ff4a1f',f:'#0a4a3f',t:'#fffaf0',d:'#bfe6d6',h:'#ffd15c',x:'#ff6a3d'},
  pink:  {g:'#f59cc0',s:'#e27fa9',a:'#0c4a3a',b:'#f8b4d0',c:'#ff4a1f',k:'#ff4a1f',f:'#e886ae',t:'#4a0b26',d:'#5a1232',h:'#a3142a',x:'#ff4a1f'},
  blue:  {g:'#1f55d0',s:'#0b1f5c',a:'#0b1f5c',b:'#8fb4ff',c:'#ff4a1f',k:'#ff4a1f',f:'#1a47b4',t:'#fffaf0',d:'#d3e0ff',h:'#ffd15c',x:'#ff6a3d'},
  teal:  {g:'#0b7085',s:'#074253',a:'#07485a',b:'#b6ecec',c:'#ff4a1f',k:'#ff4a1f',f:'#095e71',t:'#fffaf0',d:'#c6eef0',h:'#ffd15c',x:'#ff6a3d'},
  wine:  {g:'#a3142a',s:'#5a0a1c',a:'#5a0a1c',b:'#f59cc0',c:'#f7b32b',k:'#f7b32b',f:'#8b1023',t:'#fffaf0',d:'#ffd3dd',h:'#ffd15c',x:'#f7b32b'},
  violet:{g:'#4a35a0',s:'#21145e',a:'#21145e',b:'#b79bff',c:'#ff4a1f',k:'#ff4a1f',f:'#3e2b8a',t:'#fffaf0',d:'#ddd2ff',h:'#ffd15c',x:'#ff6a3d'},
  gold:  {g:'#f2a81d',s:'#d98d0c',a:'#a3142a',b:'#ffd578',c:'#0c4a3a',k:'#a3142a',f:'#df970f',t:'#43090f',d:'#6b1a12',h:'#a3142a',x:'#a3142a'},
  night: {g:'#14205e',s:'#0a1240',a:'#0a1240',b:'#a9e2e6',c:'#ff4a1f',k:'#ff4a1f',f:'#223181',t:'#fffaf0',d:'#c3cdf5',h:'#ffd15c',x:'#ff6a3d'}
};
const LOTS=['green','violet','wine','blue','teal'];
// 가치 문구 → 무늬. 문구를 고쳐도 낱말로 어울리는 무늬를 찾고, 없으면 돌려 가며 쓴다.
const WORDS=[['talk','말솜씨|싸움|말'],['couple','부부|배우자|결혼'],['trip','떠날|여행|여유|비행'],['dawn','하나님과|말씀|묵상|예배|기도'],['parents','부모|효도|선물'],['joy','예수|구원|전도'],['walk','동역자|함께 걸|동행'],
  ['house','집|마당'],['family','가정|가족'],['debt','빚|재정|돈|재산'],['rest','쉼|휴식|잠|안식'],['nextgen','다음 세대|자녀|아이|세우'],['eat','먹어|살찌|맛'],['health','건강|몸|백 살'],['friends','친구|웃'],['peace','평안|평화|흔들리지'],['crown','명예|인정|영향']];
const SPARE=['gift','star','bell','tree','mug','crown'];
function motif(t,i){for(const[k,w]of WORDS)if(CH[k]&&new RegExp(w).test(t))return k;return SPARE[(i||0)%SPARE.length]}

// 사람마다 다른 목도리(남은 돈 막대) 실 두 가지와 무늬
const WOOL=[['#ff4a1f','#f4efe3'],['#17a567','#f7b32b'],['#9a6cf0','#f4efe3'],['#f7b32b','#7a3f22'],['#a9e2e6','#2462e0'],['#f59cc0','#a3142a'],['#d3233f','#f4efe3'],['#f4efe3','#17a567'],['#4d86ff','#f7b32b'],['#52cf9b','#ff4a1f']];
function scarfGet(i,n){i%=10;const[a,b]=WOOL[i];return(c,r)=>c>=n?null:(i%3===0?c%6>3:i%3===1?(c+r)%5===0||(c-r+50)%5===0:c%8<2||(c%8===5&&r%2))?b:a}
window.Knit={WOOL,scarfGet,YARN,RATIO,PAL,LOTS,CHARTS:CH,motif,rng,hash,cv,fabric,cord,fuzz,pompom,chartCanvas,shade,rgb};
})();
