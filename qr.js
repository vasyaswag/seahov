{
/* QR: байтовый режим, коррекция L, версии 1-40 */
const ECC=[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30];
const BLK=[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*285);z^=((y>>>i)&1)*x}return z};
const rsDiv=d=>{const r=new Array(d).fill(0);r[d-1]=1;let root=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r};
const rsRem=(data,div)=>{const r=new Array(div.length).fill(0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>{r[i]^=mul(c,f)})}return r};
const alignPos=(v,size)=>{if(v===1)return[];const n=Math.floor(v/7)+2,step=v===32?26:Math.ceil((v*4+4)/(n*2-2))*2,r=[6];for(let p=size-7;r.length<n;p-=step)r.splice(1,0,p);return r};
const addEcc=(data,v)=>{const nb=BLK[v],eb=ECC[v],rw=Math.floor(raw(v)/8),ns=nb-rw%nb,sl=Math.floor(rw/nb),div=rsDiv(eb),blocks=[];for(let i=0,k=0;i<nb;i++){const dat=data.slice(k,k+sl-eb+(i<ns?0:1));k+=dat.length;const e=rsRem(dat,div);if(i<ns)dat.push(0);blocks.push(dat.concat(e))}const res=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==sl-eb||j>=ns)res.push(b[i])});return res};
const COND=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
function encode(text){
const bytes=Array.from(new TextEncoder().encode(text));
let v=1;for(;v<=40;v++){const cc=v<10?8:16,cap=Math.floor(raw(v)/8)-ECC[v]*BLK[v];if(4+cc+8*bytes.length<=cap*8)break}
if(v>40)throw new Error('qr too long');
const cc=v<10?8:16,cap=Math.floor(raw(v)/8)-ECC[v]*BLK[v],bits=[];
const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1)};
put(4,4);put(bytes.length,cc);bytes.forEach(b=>put(b,8));put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
for(let p=0xEC;bits.length<cap*8;p^=0xEC^0x11)put(p,8);
const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|bits[i+j];data.push(b)}
const all=addEcc(data,v),size=v*4+17;
const m=Array.from({length:size},()=>new Array(size).fill(false)),fn=Array.from({length:size},()=>new Array(size).fill(false));
const set=(x,y,d)=>{m[y][x]=d;fn[y][x]=true};
for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
const finder=(x,y)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),xx=x+dx,yy=y+dy;if(xx>=0&&xx<size&&yy>=0&&yy<size)set(xx,yy,d!==2&&d!==4)}};
finder(3,3);finder(size-4,3);finder(3,size-4);
const ap=alignPos(v,size),na=ap.length;
for(let i=0;i<na;i++)for(let j=0;j<na;j++){if(!((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0)))for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
const bit=(x,i)=>((x>>>i)&1)!==0;
const fmt=mask=>{const d=(1<<3)|mask;let rem=d;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);const b=((d<<10)|rem)^0x5412;
for(let i=0;i<=5;i++)set(8,i,bit(b,i));set(8,7,bit(b,6));set(8,8,bit(b,7));set(7,8,bit(b,8));for(let i=9;i<15;i++)set(14-i,8,bit(b,i));
for(let i=0;i<8;i++)set(size-1-i,8,bit(b,i));for(let i=8;i<15;i++)set(8,size-15+i,bit(b,i));set(8,size-8,true)};
fmt(0);
if(v>=7){let rem=v;for(let i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1F25);const b=(v<<12)|rem;for(let i=0;i<18;i++){const t=bit(b,i),a=size-11+i%3,c=Math.floor(i/3);set(a,c,t);set(c,a,t)}}
let k=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++){for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;if(!fn[y][x]&&k<all.length*8){m[y][x]=bit(all[k>>>3],7-(k&7));k++}}}}
const apply=q=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fn[y][x]&&COND[q](x,y))m[y][x]=!m[y][x]};
const pen=()=>{let p=0;for(let y=0;y<size;y++){let run=1;for(let x=1;x<size;x++){if(m[y][x]===m[y][x-1]){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
for(let x=0;x<size;x++){let run=1;for(let y=1;y<size;y++){if(m[y][x]===m[y-1][x]){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3}
let dk=0;m.forEach(r=>r.forEach(c=>{if(c)dk++}));p+=Math.floor(Math.abs(dk*20-size*size*10)/(size*size))*10;return p};
let best=0,bp=1e9;for(let q=0;q<8;q++){apply(q);fmt(q);const p=pen();if(p<bp){bp=p;best=q}apply(q)}
apply(best);fmt(best);
return m}
window.ORBQR={svg(text,border=2){const q=encode(text),n=q.length;let d='';q.forEach((row,y)=>row.forEach((b,x)=>{if(b)d+='M'+(x+border)+','+(y+border)+'h1v1h-1z'}));return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${n+border*2} ${n+border*2}' shape-rendering='crispEdges'><rect width='100%' height='100%' fill='#fff'/><path d='${d}' fill='#000'/></svg>`}};
}
