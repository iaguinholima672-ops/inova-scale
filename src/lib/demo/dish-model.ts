import { deflateSync } from "node:zlib";

// Each demo asset uses metres and rests on y=0. Live dishes continue to use their own approved GLBs.
export const demoDishIds = ["insalata", "pizza", "tagliatelle", "farfalle", "grigliata", "pizza-bianca", "tiramisu", "torta"] as const;
type DishId = typeof demoDishIds[number];
type V = [number, number, number];
type Ring = [number, number];
type Surface = "porcelain" | "board" | "crust" | "gloss" | "leaf" | "crumb" | "cream";
const surfaces: Record<Surface, [roughness: number, grain: number]> = {
  porcelain: [.25,.022], board: [.68,.018], crust: [.78,.30], gloss: [.36,.18],
  leaf: [.51,.17], crumb: [.91,.29], cream: [.54,.12],
};
const tau = 2*Math.PI;
const clamp = (v: number) => Math.max(0, Math.min(1,v));
const cos = Math.cos, sin = Math.sin;
const shades = {
  basil:["#305d25","#3d6a27","#609039","#3b763b"],
  tomato:["#d84729","#aa2418","#ea5a3a","#d76c31"],
  cream:["#fff1d4","#e5d2a0","#ffedbd","#f1ddb4"],
  cocoa:["#6b3b27","#5b2c1d","#7d4930","#482315"],
  dough:["#cf863e","#e0a057","#e9b16b","#c57531"],
  ragout:["#8e4230","#a64c29","#703320","#bb622d"],
  noodles:["#e8b86a","#dfae53","#eec37b"],
  pesto:["#9eaa54","#b6b966","#778c3f","#b0b766"],
};
function random(seed: number) {
  return () => { seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; };
}
function linear(hex: string) {
  return hex.slice(1).match(/../g)!.map(h => {
    const c=parseInt(h,16)/255; return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
  });
}
function cross(a: V,b: V): V { return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
function sub(a: V,b: V): V { return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]; }
type Part = { positions: number[]; normals: number[]; colors: number[]; indices: number[] };
type Point = (u:number,v:number) => V;
type Tone = (u:number,v:number,p:V) => number;

// Small, seamless detail maps embedded directly in each GLB. The textures
// modulate the food's sculpted vertex color rather than changing the palette.
type Detail = "wood" | "oven" | "dust";
const textureDetail: Partial<Record<Surface,Detail>> = { board:"wood", crust:"oven", crumb:"dust", leaf:"dust", cream:"dust" };
const imagesByDetail = new Map<Detail,Uint8Array>();
const crcTable = Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++) n=(n>>>1)^((n&1)?0xedb88320:0);
  return n>>>0;
});
function pngChunk(name:string,data:Uint8Array){
  const out=Buffer.allocUnsafe(data.length+12);
  out.writeUInt32BE(data.length,0);out.write(name,4,"ascii");out.set(data,8);
  let crc=0xffffffff;
  for(let i=4;i<8+data.length;i++) crc=crcTable[(crc^out[i])&255]^(crc>>>8);
  out.writeUInt32BE((crc^0xffffffff)>>>0,8+data.length);
  return out;
}
function textureImage(kind:Detail) {
  const cached=imagesByDetail.get(kind);
  if(cached) return cached;
  const size=192, stride=1+size*3, rgb=Buffer.alloc(stride*size);
  const fract=(x:number)=>x-Math.floor(x);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const u=x/size*tau,v=y/size*tau;
    const hash=fract(43758.5453*sin(x*127.1+y*311.7));
    let t:number;
    if(kind==="wood"){
      const band=sin(u*20+1.85*sin(v*2+u)+.56*cos(v*7+u*4))*.5+.5;
      const fine=sin(u*43+1.20*sin(v*3-u*2))*.5+.5;
      t=.93-.20*band**7-.07*fine**4-.075*(sin(u*3+v)*.5+.5)-.07*hash;
    } else if(kind==="oven"){
      const porous=sin(u*13+sin(v*8))*cos(v*10+sin(u*11))*.5+.5;
      const toasted=sin(u*5+v*2+2*sin(v*6))*cos(v*3-u*7)*.5+.5;
      t=.97-.32*toasted**4-.10*porous**4-.14*hash**2;
    } else {
      const grain=.5+.5*sin(u*27-v*15)*sin(u*17+v*33);
      t=.98-.16*grain**2-.22*hash**3;
    }
    const i=y*stride+1+x*3;
    rgb[i]=Math.round(255*clamp(t));
    rgb[i+1]=Math.round(255*clamp(t*(kind==="wood"?.97:1)));
    rgb[i+2]=Math.round(255*clamp(t*(kind==="wood"?.91:1)));
  }
  const header=Buffer.alloc(13);
  header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
  const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),pngChunk("IHDR",header),
    pngChunk("IDAT",deflateSync(rgb,{level:9})),pngChunk("IEND",new Uint8Array(0))]);
  imagesByDetail.set(kind,png);return png;
}

class DishMesh {
  parts = new Map<Surface,Part>();

  grid(uCount:number, vCount:number, point:Point, base:string, surface:Surface, options:{
    wrap?:boolean; reverse?:boolean; tone?:Tone;
  }={}) {
    const {wrap=false,reverse=false,tone}=options;
    let part=this.parts.get(surface);
    if (!part) { part={positions:[],normals:[],colors:[],indices:[]}; this.parts.set(surface,part); }
    const {positions,normals,colors,indices}=part;
    const cols=wrap?uCount:uCount+1, offset=positions.length/3;
    const rgb=linear(base), grain=surfaces[surface][1];
    const at: V[]=[];
    const acc: V[]=[];
    for(let j=0;j<=vCount;j++) for(let i=0;i<cols;i++) {
      const u=i/uCount,v=j/vCount,p=point(u,v);
      at.push(p); acc.push([0,0,0]); positions.push(...p);
      const [x,y,z]=p;
      const macro=sin(x*187+y*83+z*163)*cos(x*91-z*117);
      const speckle=cos(x*877+y*1231+z*573)*sin(x*331-z*571);
      const pigment = 1+grain*(macro*.62+speckle*.38)+(tone?.(u,v,p)??0);
      colors.push(...rgb.map(c=>Math.round(255*clamp(c*pigment))),255);
    }
    function face(a:number,b:number,c:number) {
      if(reverse) [b,c]=[c,b];
      const n=cross(sub(at[b],at[a]),sub(at[c],at[a]));
      if(Math.hypot(...n)<1e-11) return;
      indices.push(offset+a,offset+b,offset+c);
      for(const i of [a,b,c]) for(let k=0;k<3;k++) acc[i][k]+=n[k];
    }
    for(let j=0;j<vCount;j++) for(let i=0;i<uCount;i++) {
      const ni=(i+1)%cols,a=j*cols+i,b=(j+1)*cols+i,c=(j+1)*cols+ni,d=j*cols+ni;
      face(a,b,c); face(a,c,d);
    }
    acc.forEach((n,i)=>{
      let l=Math.hypot(...n);
      if(l<1e-11) {
        const faceDirection = at[i][1] < at[Math.floor(at.length/2)][1] ? -1 : 1;
        n=[0,faceDirection,0]; l=1;
      }
      normals.push(n[0]/l,n[1]/l,n[2]/l);
    });
  }

  radial(profile:Ring[], center:V, size:V, color:string, material:Surface, options:{
    segments?:number; turn?:number; waves?:number; power?:number; tone?:Tone;
  }={}) {
    const {segments=36,turn=0,waves=0,power=1,tone}=options;
    this.grid(segments,profile.length-1,(u,v)=>{
      const [r,h]=profile[Math.round(v*(profile.length-1))];
      const t=tau*u, bump=1+waves*(.55*sin(t*3+.4)+.3*cos(t*7-.9)+.15*sin(t*11+h));
      const val = (x:number) => Math.sign(x)*Math.abs(x)**power;
      const x=val(cos(t))*r*size[0]*bump,z=val(sin(t))*r*size[2]*bump;
      return [center[0]+x*cos(turn)-z*sin(turn),center[1]+size[1]*(h+waves*.33*sin(t*5+r*3)*r),center[2]+x*sin(turn)+z*cos(turn)];
    }, color, material,{wrap:true,tone});
  }

  blob(center:V,size:V,color:string,surface:Surface, turn=0,waves=.1, detail=16) {
    const rows = detail<14?6:9;
    this.radial(Array.from({length:rows+1},(_,i)=>[sin(Math.PI*i/rows),-cos(Math.PI*i/rows)]),center,size,color,surface,
      {segments:detail,turn,waves,tone:(_,v)=>-.18*(1-v)**2});
  }

  slab(center:V,size:V,color:string,surface:Surface,opts:{
    segments?:number;turn?:number;power?:number;waves?:number;tone?:Tone;
  }={}) {
    this.radial([[0,-1],[.91,-1],[.985,-.7],[1,-.05],[.994,.67],[.96,.91],[.86,1],[.66,1.03],[.39,1.015],[0,1.015]],center,size,color,surface,opts);
  }

  herb(at:V,length:number,width:number,yaw:number,color:string,ruffle=1) {
    const [x,y,z]=at, c=cos(yaw),s=sin(yaw);
    this.grid(8,13,(u,v)=>{
      const off=2*u-1;
      const scallop=1+.15*ruffle*cos(v*48)*Math.abs(off)**2;
      const w=width*(.02+sin(Math.PI*v)**.8)*scallop;
      const a=off*w, b=length*(v-.5);
      return [x+b*c-a*s,y+width*(.39*sin(v*Math.PI)-.28*off*off+.25*ruffle*sin(18*v+a*125)*off*off)+v*width*.25,
        z+b*s+a*c];
    },color,"leaf",{reverse:true,tone:(u,v)=>.20*(1-Math.min(1,Math.abs(u-.5)*15))+.12*sin(v*53+u*17)*Math.abs(u-.5)});
  }

  tube(steps:number, sides:number, center:(v:number)=>V, size:(v:number)=>[number,number], color:string,surface:Surface, tone?:Tone) {
    this.grid(sides,steps,(u,v)=>{
      const p=center(v), d=sub(center(Math.min(1,v+.001)),center(Math.max(0,v-.001)));
      const l=Math.hypot(d[0],d[2])||1, a=tau*u, [rx,ry]=size(v);
      return [p[0]-d[2]/l*rx*cos(a),p[1]+ry*sin(a),p[2]+d[0]/l*rx*cos(a)];
    },color,surface,{wrap:true,tone});
  }
}

function makeDish(id:DishId) {
  const m=new DishMesh();
  const rng=random(991+demoDishIds.indexOf(id)*173);
  const range=(a:number,b:number)=>a+(b-a)*rng();
  const select=(a:readonly string[])=>a[Math.min(a.length-1,Math.floor(rng()*a.length))];
  function spot(radius:number,y:number): V { const a=rng()*tau,r=Math.sqrt(rng())*radius; return [r*cos(a),y,r*sin(a)]; }
  function sprinkle(n:number,radius:number,y:number,shape:V,colors:string[],surface:Surface, fuzz=.008) {
    for(let i=0;i<n;i++){
      const at=spot(radius,y+range(-fuzz,fuzz)), k=range(.57,1.43);
      m.blob(at,shape.map(s=>s*k) as V,select(colors),surface,rng()*tau,.22,10);
    }
  }
  function greens(n:number,radius:number,y:number,length:number,width:number,fuzz:number,colors=shades.basil) {
    for(let i=0;i<n;i++) m.herb(spot(radius,y+range(-fuzz,fuzz)),length*range(.55,1.45),width*range(.55,1.35),rng()*tau,select(colors),range(.5,1.65));
  }
  const lightPlate:Ring[]=[[0,0],[.60,0],[.66,.08],[.69,.19],[.77,.32],[.88,.58],[.97,.86],[.997,.97],[1,1],[.984,1.016],[.956,1.013],[.92,.9],[.82,.56],[.72,.37],[.62,.33],[.24,.31],[0,.31]];
  const bowl:Ring[]=[[0,0],[.47,0],[.5,.06],[.58,.12],[.73,.37],[.85,.62],[.95,.85],[.994,.98],[1,1],[.974,1.01],[.938,.9],[.83,.62],[.7,.37],[.52,.16],[.22,.13],[0,.13]];
  const board=id==="pizza"||id==="pizza-bianca"||id==="grigliata";
  const isDessert=id==="tiramisu"||id==="torta";
  if(board){
    m.slab([0,.0055,0],[.149,.0055,.143],"#56402d","board",{segments:76,power:id==="grigliata"?.42:.58,tone:(_u,v)=>.13*v});
    m.radial([[.912,.95],[.903,.98],[.895,.96],[.88,.80]], [0,.0055,0],[.148,.0055,.142],"#76502e","board",{segments:76,power:id==="grigliata"?.42:.58});
  } else if(id==="insalata"){
    m.radial(bowl,[0,0,0],[.133,.039,.128],"#796044","porcelain",{segments:72,tone:(_u,v)=>.08*v});
  } else {
    const radius=isDessert?.121:.141;
    m.radial(lightPlate,[0,0,0],[radius,.023,radius],id==="tagliatelle"?"#535650":"#e7dfcd","porcelain",{segments:84,tone:(_u,v)=>-.11*sin(v*8)**2});
    m.radial([[.952,.989],[.947,.98],[.937,.957]], [0,0,0],[radius,.023,radius],id==="tagliatelle"?"#807e72":"#a4845d","porcelain",{segments:84});
  }

  if(id==="pizza"||id==="pizza-bianca"){
    const white=id==="pizza-bianca";
    m.slab([-.004,.021,0],[.121,.014,.117],white?"#c58a49":"#b87939","crust",{segments:92,waves:.045});
    m.radial([[.835,.09],[.945,.04],[.998,.29],[1,.76],[.97,1],[.916,.92],[.865,.57],[.79,.37]],[-.004,.026,0],[.124,.017,.12],white?"#d8a058":"#c08746","crust",
      {segments:128,waves:.075,tone:(u,v)=>-.52*Math.max(0,sin(u*tau*19+v*8)*cos(u*tau*7-v*4))**3+.13*sin(u*tau*8+.3)});
    m.slab([-.004,.030,0],[.104,.005,.101], white?"#dfb971":"#b63a20",white?"cream":"gloss",{segments:72,waves:.095});
    for(let i=0;i<(white?31:21);i++){
      const at=spot(.083,range(.035,.039)), k=range(.61,1.28);
      m.blob(at,[.020*k,.0043*k,.015*k],select(shades.cream),"cream",rng()*tau,.36);
    }
    for(let i=0;i<(white?19:32);i++){
      const at=spot(.091,range(.036,.042));
      m.blob(at,[range(.004,.012),range(.002,.0047),range(.003,.009)],select(white?shades.tomato:shades.ragout),"gloss",rng()*tau,.27,13);
    }
    sprinkle(43,.093,.039,[.0032,.0011,.0026],["#9f572c","#b56b32","#c18d40"],"crust",.0031);
    greens(white?23:13,.094,.043,white?.021:.032,white?.005:.009,.004);
  } else if(id==="insalata"){
    m.blob([0,.027,0],[.108,.019,.095],"#647326","leaf",.2,.19);
    greens(75,.108,.040,.052,.013,.013,[...shades.basil,"#758c2e","#72793b","#66373c"]);
    for(let i=0;i<20;i++){
      const at=spot(.098,range(.044,.059)); const c=select(shades.tomato);
      m.blob(at,[range(.011,.017),range(.007,.012),range(.008,.014)],c,"gloss",rng()*tau,.15);
      m.blob([at[0]+.002,at[1]+.008,at[2]+.002],[.004,.0015,.0045],"#ed7959","gloss",rng()*tau,.16,12);
    }
    for(let i=0;i<6;i++) m.blob(spot(.090,range(.053,.064)),[.018,.012,.016],select(shades.cream),"cream",rng()*tau,.28);
    greens(13,.083,.057,.032,.008,.011);
  } else if(id==="tagliatelle"||id==="farfalle"){
    const bow=id==="farfalle";
    m.blob([0,.024,0],[.089,.019,.081],bow?"#727738":"#793e23",bow?"leaf":"gloss",.1,.22);
    const pasta=bow?shades.pesto:shades.noodles;
    for(let i=0;i<(bow?68:91);i++){
      const [x,,z]=spot(.102,0),rad=Math.hypot(x,z);
      const h=.027+Math.max(0,.105-rad)*.35+range(-.006,.008);
      const a=rng()*tau,c=cos(a),s=sin(a),length=range(.038,.076);
      if(bow){
        m.grid(10,16,(u,v)=>{
          const t=2*v-1,f=2*u-1,r=length*.42;
          const amp=.013*(.31+.69*Math.abs(t))*(1+.09*cos(v*47)*f*f);
          const U=t*r,V=f*amp;
          return [x+U*c-V*s,h+.008*(1-Math.abs(t))+.003*cos(f*5+v*3)+.002*sin(t*7),z+U*s+V*c];
        },select(pasta),"cream",{tone:(u,v)=>.18*cos(u*18+v*.3)-.12*cos(v*34),reverse:true});
      } else {
        const wave=range(.009,.020), phase=rng()*tau;
        m.tube(17,7,t=>{
          const U=(t-.5)*length, V=wave*sin(t*tau+phase)+.004*sin(2*t*tau+phase*.3);
          return [x+U*c-V*s,h+.008*sin(t*2*Math.PI+phase),z+U*s+V*c];
        },t=>[.0036*(.71+.29*sin(t*Math.PI)),.0014],select(pasta),"cream",
          (u,v)=>.12*sin(v*15+u*8));
      }
    }
    if(bow){
      sprinkle(22,.086,.055,[.012,.004,.007],shades.tomato,"gloss",.008);
      greens(16,.080,.055,.030,.007,.006);
    } else sprinkle(50,.090,.050,[.007,.0047,.006],shades.ragout,"gloss",.010);
    sprinkle(33,.088,.054,[.006,.0009,.0027],["#f7e2b0","#d9bd87"],"cream",.009);
  } else if(id==="grigliata"){
    for(let i=0;i<5;i++){
      const at:V=[-.048+i*.024, .0235+range(-.004,.003),-.019+i*.012];
      m.slab(at,[.038,.012,.022],select(["#8b4f32","#925e3c","#773b24"]),"crust",{segments:44,turn:.50,power:.71,waves:.22,tone:(u,v,p)=>-.56*Math.max(0,sin(p[0]*545+p[2]*283))**12 + .24*sin(u*69+v*18)});
      m.blob([at[0]+.003,at[1]+.010,at[2]-.002],[.029,.0035,.016],"#a26342","gloss",.54,.3,20);
    }
    for(let i=0;i<25;i++){
      const a=range(-.5,Math.PI*1.63), at:V=[cos(a)*range(.073,.110),range(.017,.022),sin(a)*range(.061,.099)];
      m.blob(at,[range(.010,.020),range(.006,.013),range(.010,.017)],select(["#bd833d","#ce9b58","#bd4426","#647130","#8c652e"]),"crust",rng()*tau,.22);
    }
    sprinkle(19,.085,.040,[.0045,.0015,.003],["#984a25","#a77235","#552c1f"],"gloss",.007);
    greens(19,.09,.040,.026,.006,.008);
  } else if(id==="tiramisu"){
    const a=[-.017,0,.006] as V;
    const layers:[number,number,string,Surface][]=[
      [.014,.005,"#80502d","crumb"],[.025,.008,"#d8b272","crumb"],
      [.036,.007,"#f5e5be","cream"],[.046,.006,"#9a663b","crumb"],
      [.056,.0065,"#f4e2ae","cream"],[.063,.0024,"#713e26","crumb"],
    ];
    layers.forEach(([h,d,c,mx],i)=>m.slab([a[0],h,a[2]],[.060-i*.0003,d,.053-i*.0003],c,mx,{segments:76,turn:.24,power:.19,waves:.025,
      tone:(_,v,p)=>.19*sin(582*p[0]+846*p[2]+v*35)}));
    sprinkle(73,.045,.065,[.0019,.00055,.0019],shades.cocoa,"crumb",.0008);
    for(let i=0;i<5;i++) m.slab([.017+i*.0018,.067+i*.00048,.019-i*.0035],[.014,.0006,.0022],"#4a251b","gloss",{segments:18,power:.25,turn:-.9,waves:.10});
    m.blob([.018,.071,.023],[.007,.0045,.006],"#a32c28","gloss",.1,.27,15);
  } else {
    m.slab([0,.017,0],[.082,.008,.082],"#563222","crumb",{segments:72,waves:.038});
    m.slab([0,.040,0],[.078,.020,.078],"#74503b","cream",{segments:92,waves:.029,tone:(u,v)=>.14*cos(u*tau*42)-.12*(1-v)});
    m.slab([0,.061,0],[.077,.0045,.078],"#492616","gloss",{segments:84,waves:.05});
    m.grid(112,8,(u,v)=>{
      const a=u*tau, drip=Math.max(0,.5*sin(a*19+.3)+.34*cos(a*27)+.28*sin(a*12));
      const rad=.0783+.0014*sin(a*7), h=.063-v*(.003+.044*drip**2);
      return [cos(a)*rad,h,sin(a)*rad];
    },"#3a1a11","gloss",{wrap:true,reverse:true,tone:(u)=>.17*cos(u*tau*13)});
    for(let i=0;i<12;i++){
      const a=i*tau/12, x=.061*cos(a), z=.061*sin(a);
      m.tube(31,8,t=>{
        const b=2.7*t*tau,r=.0105*(1-t)**.9;
        return [x+r*cos(b),.065+t*.017,z+r*sin(b)];
      },t=>[Math.max(.0004,.0036*(1-t)**.64),Math.max(.0004,.0031*(1-t)**.7)],i%3?"#8c5a3e":"#9d6d4c","cream",
        (u)=>.16*sin(u*tau*3));
    }
    sprinkle(38,.05,.066,[.0028,.0012,.0026],shades.cocoa,"crumb",.0007);
  }
  return m;
}

export function demoDishGlb(dish: string): ArrayBuffer | null {
  if (!(demoDishIds as readonly string[]).includes(dish)) return null;
  const model=makeDish(dish as DishId);
  const buffers:Uint8Array[]=[];
  const bufferViews:{buffer:number;byteOffset:number;byteLength:number;target:number}[]=[];
  const accessors:{bufferView:number;componentType:number;type:string;count:number;normalized?:boolean;min?:number[];max?:number[]}[]=[];
  let byteLength=0;
  const materials:object[]=[];
  const primitives:object[]=[];
  function add(content: ArrayBufferView, accessor:Omit<typeof accessors[number],"bufferView">, target=34962){
    const bufferView=bufferViews.length;
    const bytes=new Uint8Array(content.buffer,content.byteOffset,content.byteLength);
    bufferViews.push({buffer:0,byteOffset:byteLength,byteLength:bytes.length,target});
    buffers.push(bytes);
    byteLength+=Math.ceil(bytes.length/4)*4;
    accessors.push({bufferView,...accessor});
    return accessors.length-1;
  }
  const textures: {source:number}[]=[];
  const images: {bufferView:number;mimeType:string}[]=[];
  const imageIndices=new Map<Detail,number>();
  function addImage(detail:Detail){
    const previous=imageIndices.get(detail);
    if(previous!==undefined)return previous;
    const bytes=textureImage(detail);
    const bufferView=bufferViews.length;
    bufferViews.push({buffer:0,byteOffset:byteLength,byteLength:bytes.length,target:0});
    buffers.push(bytes);byteLength+=Math.ceil(bytes.length/4)*4;
    const index=textures.length;
    images.push({bufferView,mimeType:"image/png"});
    textures.push({source:images.length-1});
    imageIndices.set(detail,index);return index;
  }
  for(const [surface,p] of model.parts){
    const count=p.positions.length/3,position=new Float32Array(p.positions);
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    position.forEach((v,i)=>{const k=i%3;min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v);});
    const POSITION=add(position,{componentType:5126,count,type:"VEC3",min,max});
    const NORMAL=add(new Float32Array(p.normals),{componentType:5126,count,type:"VEC3"});
    const COLOR_0=add(new Uint8Array(p.colors),{componentType:5121,count,type:"VEC4",normalized:true});
    const indices=add(count<=65535?new Uint16Array(p.indices):new Uint32Array(p.indices),
      {componentType:count<=65535?5123:5125,count:p.indices.length,type:"SCALAR"},34963);
    const material=materials.length;
    const detail=textureDetail[surface];
    const attributes: Record<string,number>={POSITION,NORMAL,COLOR_0};
    let baseColorTexture: {index:number}|undefined;
    if(detail){
      const tex=new Float32Array(count*2);
      for(let i=0;i<count;i++){
        tex[i*2]=(position[i*3]+.15)*3.12;
        tex[i*2+1]=(position[i*3+2]+.15)*3.12+position[i*3+1]*.75;
      }
      attributes.TEXCOORD_0=add(tex,{componentType:5126,count,type:"VEC2"});
      baseColorTexture={index:addImage(detail)};
    }
    materials.push({name:surface,doubleSided:surface==="leaf"||surface==="cream",pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:surfaces[surface][0],baseColorTexture}});
    primitives.push({attributes,indices,material});
  }
  const json = new TextEncoder().encode(JSON.stringify({
    asset:{version:"2.0",generator:"INOVA SCALE | Lume · coleção artesanal"},
    scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:dish}],
    meshes:[{primitives}],materials,...(textures.length?{textures,images}:{}),buffers:[{byteLength}],bufferViews:bufferViews.map(({target,...v})=>target?{...v,target}:v),accessors,
  }));
  const padded=Math.ceil(json.length/4)*4;
  const file=new ArrayBuffer(28+padded+byteLength), view=new DataView(file), output=new Uint8Array(file);
  view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,file.byteLength,true);
  view.setUint32(12,padded,true);view.setUint32(16,0x4e4f534a,true);
  output.fill(32,20,20+padded);output.set(json,20);
  view.setUint32(20+padded,byteLength,true);view.setUint32(24+padded,0x004e4942,true);
  let start=28+padded;
  for(const block of buffers) { output.set(block,start); start+=Math.ceil(block.length/4)*4; }
  return file;
}
