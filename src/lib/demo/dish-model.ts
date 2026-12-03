// Offline, stylized models for the Lume demonstration only. Production dishes
// still use the photo-derived or manually approved model belonging to the store.
export const demoDishIds = ["insalata", "pizza", "tagliatelle", "farfalle", "grigliata", "pizza-bianca", "tiramisu", "torta"] as const;
type DishId = typeof demoDishIds[number];
type V = [number, number, number];
type Ring = [number, number];
const TAU = Math.PI * 2;
const ceramic = "#e4dace";
const leaf = ["#396c2e", "#4f8737", "#739949", "#24583a"];
const tomato = ["#b53823", "#dd4c2d", "#e8922a"];
const dough = ["#bf783d", "#e5ab63", "#efbf78"];
const cream = "#fbebc8";

function globe(n: number) {
  const rings: Ring[] = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * i / n;
    rings.push([Math.sin(a), -Math.cos(a)]);
  }
  return rings;
}
const round = globe(7);

class Model {
  position: number[] = [];
  normal: number[] = [];
  color: number[] = [];

  triangle(a: V, b: V, c: V, shade: V) {
    const [x, y, z] = b.map((v,i) => v-a[i]);
    const [u, v, w] = c.map((v,i) => v-a[i]);
    const n = [y*w-z*v,z*u-x*w,x*v-y*u];
    const size = Math.hypot(...n);
    if (size < 1e-10) return;
    this.position.push(...a,...b,...c);
    for (let i=0; i<3; i++) {
      this.normal.push(...n.map(k=>k/size));
      this.color.push(...shade);
    }
  }

  shape(rings: readonly Ring[], directions: number, rgb: string, center: V, dimensions: V, turn = 0) {
    const color = rgb.slice(1).match(/../g)!.map((hex)=> {
      const s = parseInt(hex,16)/255;
      return s <= 0.04045 ? s/12.92 : ((s+0.055)/1.055)**2.4;
    }) as V;
    const cos = Math.cos(turn), sin = Math.sin(turn);
    const grid = rings.map(([rad,h])=>Array.from({length:directions},(_,i): V=>{
      const t = TAU*i/directions;
      const x = Math.cos(t)*rad*dimensions[0], z = Math.sin(t)*rad*dimensions[2];
      return [center[0]+cos*x-sin*z, center[1]+h*dimensions[1], center[2]+sin*x+cos*z];
    }));
    for (let j=0; j<grid.length-1; j++) {
      for (let i=0; i<directions; i++) {
        const next = (i+1)%directions;
        const a=grid[j][i], b=grid[j+1][i], c=grid[j+1][next], d=grid[j][next];
        this.triangle(a,b,c,color);
        this.triangle(a,c,d,color);
      }
    }
  }

  oval(at: V, size: V, color: string, turn=0) { this.shape(round,10,color,at,size,turn); }
  disk(at: V, size: V, color: string, sides=26, turn=0, bevel=0.14) {
    this.shape([[0,-1],[1-bevel,-1],[1,-.72],[1,.72],[1-bevel,1],[0,1]],sides,color,at,size,turn);
  }
}

function random(seed: number) {
  let x = seed;
  return () => { x = (Math.imul(1664525,x)+1013904223)>>>0; return x/4294967296; };
}

function makeDish(id: DishId) {
  const m = new Model();
  const rng = random(266 + demoDishIds.indexOf(id)*131);
  function spot(radius: number, y: number): V {
    const a = rng()*TAU, r = Math.sqrt(rng())*radius;
    return [Math.cos(a)*r,y,Math.sin(a)*r];
  }
  function scatter(n: number,radius: number,y: number, scale: [number,number,number], colors: string[]) {
    for (let i=0; i<n; i++) {
      const [x,,z] = spot(radius,y), k = .7+rng()*.48;
      m.oval([x,y+rng()*.008,z],[scale[0]*k,scale[1]*k,scale[2]*k],colors[i%colors.length],rng()*TAU);
    }
  }

  const plate: Ring[] = [[0,0],[.63,0],[.71,.20],[.93,.5],[1,.86],[.99,1],[.93,1],[.81,.57],[.70,.36],[0,.36]];
  m.shape(plate,48,ceramic,[0,0,0],[.146,.020,.146]);
  m.shape([[.922,.99],[.930,1.018],[.938,1.018],[.946,.99]],48,"#9c7554",[0,0,0],[.146,.020,.146]);

  if (id === "pizza" || id === "pizza-bianca") {
    const white = id === "pizza-bianca";
    m.disk([0,.019,0],[.117,.013,.116],white?dough[1]:dough[0],39,0,.055);
    m.disk([0,.032,0],[.103,.004,.102],white?"#e8c477":"#aa3b25",37,0,.04);
    for (let i=0;i<28;i++) {
      const a=i/28*TAU;
      m.oval([Math.cos(a)*.109,.027,Math.sin(a)*.109],[.018,.010+rng()*.006,.012],dough[i%3],a+Math.PI/2);
    }
    scatter(white?13:19,.092,.036,[.016,.004,.012],[cream,"#f1cf8d","#fff0c5"]);
    scatter(white?12:9,.084,.039,[.013,.004,.009],white?["#d99d4c","#c14b31"]:tomato);
    scatter(16,.087,.043,[.010,.002,.005],leaf);
  } else if (id === "insalata") {
    scatter(35,.084,.024,[.026,.005,.012],leaf);
    scatter(27,.089,.031,[.026,.008,.011],leaf);
    scatter(16,.082,.045,[.020,.013,.013],tomato);
    scatter(12,.076,.054,[.011,.006,.010],[cream,"#e9dfbb"]);
    scatter(12,.075,.058,[.012,.003,.005],leaf);
  } else if (id === "tagliatelle" || id === "farfalle") {
    const bow = id === "farfalle";
    m.oval([0,.022,0],[.091,.017,.087],bow?"#7e8845":"#9a5932");
    const pasta = bow?["#d2bb6a","#bca14f","#c9a95d"]:["#d69049","#e7ae62","#b46d31"];
    for(let i=0;i<39;i++) {
      const [x,y,z] = spot(.094,.028), a=rng()*TAU, k=.75+rng()*.4;
      const h=y+Math.max(0,.092-Math.hypot(x,z))*.34;
      if (bow) {
        m.oval([x-.008*Math.cos(a),h,z-.008*Math.sin(a)],[.011*k,.004,.007*k],pasta[i%3],a-.43);
        m.oval([x+.008*Math.cos(a),h,z+.008*Math.sin(a)],[.011*k,.004,.007*k],pasta[i%3],a+.43);
      } else {
        for(let j=-2;j<=2;j++) {
          const along=j*.006, wav=.005*Math.sin(j*1.1+i*.33);
          m.oval([x+along*Math.cos(a)-wav*Math.sin(a),h+.003*Math.cos(j),z+along*Math.sin(a)+wav*Math.cos(a)],
            [.008*k,.0035,.003],pasta[(i+1)%3],a+.42*Math.cos(j));
        }
      }
    }
    scatter(20,.078,.049,[.006,.004,.006],bow?leaf:["#9c432c","#913b29","#bf703b"]);
    scatter(10,.08,.055,[.008,.002,.005],[cream,"#ddbe86"]);
  } else if (id === "grigliata") {
    for(let i=0;i<4;i++) {
      const at: V = [-.035+i*.021,.031+i*.002,-.01+i*.008];
      m.disk(at,[.037,.022,.026],i%2?"#805037":"#623624",12,.38);
      m.oval([at[0],at[1]+.014,at[2]],[.028,.010,.021],"#a56447",.37);
    }
    for (let i=0;i<10;i++) {
      const a=i/10*TAU;
      m.oval([Math.cos(a)*.078,.024,Math.sin(a)*.077],[.020,.011,.013],i%3===0?"#af5730":leaf[i%4],a);
    }
    scatter(12,.05,.059,[.007,.003,.003],leaf);
  } else if (id === "tiramisu") {
    const shift: V=[0,.019,0];
    for (let i=0;i<5;i++) {
      const shades=["#aa6d47",cream,"#ad7148","#f4d8a3","#5d3027"];
      m.disk([shift[0],shift[1]+i*.012,shift[2]],[.102,i===4?.0035:.007,.084],shades[i],4,Math.PI/4,.035);
    }
    scatter(16,.052,.073,[.004,.002,.003],["#774534","#87513e","#562924"]);
  } else {
    m.disk([-.011,.027,0],[.092,.021,.075],"#4c251c",16,.19,.12);
    m.disk([-.011,.048,0],[.088,.008,.071],"#673826",16,.19,.10);
    m.disk([-.011,.058,0],[.083,.004,.067],"#3c1d18",16,.19,.04);
    scatter(23,.063,.063,[.006,.002,.004],["#6a3c28","#875740","#4b2620"]);
    m.oval([.042,.070,.004],[.018,.013,.015],"#a42736");
    m.oval([.046,.080,0],[.010,.003,.006],leaf[1]);
  }
  return m;
}

export function demoDishGlb(dish: string): ArrayBuffer | null {
  if (!(demoDishIds as readonly string[]).includes(dish)) return null;
  const m = makeDish(dish as DishId);
  const channels = [m.position,m.normal,m.color];
  const views = channels.map((arr,i) => ({ buffer:0, byteOffset:i*arr.length*4, byteLength:arr.length*4, target:34962 }));
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  for(let i=0;i<m.position.length;i++) {
    const k=i%3;
    min[k]=Math.min(min[k],m.position[i]);
    max[k]=Math.max(max[k],m.position[i]);
  }
  const binaryLength = channels.reduce((sum,arr)=>sum+arr.length*4,0);
  const json = new TextEncoder().encode(JSON.stringify({
    asset:{version:"2.0",generator:"INOVA SCALE | Lume demo"},
    scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:dish}],
    meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},material:0}]}],
    materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.79}}],
    buffers:[{byteLength:binaryLength}], bufferViews:views,
    accessors:channels.map((arr,i)=>({bufferView:i,componentType:5126,count:arr.length/3,type:"VEC3",...(i===0?{min,max}:{})})),
  }));
  const padded = Math.ceil(json.length/4)*4;
  const file = new ArrayBuffer(28+padded+binaryLength);
  const view = new DataView(file);
  view.setUint32(0,0x46546c67,true);
  view.setUint32(4,2,true);
  view.setUint32(8,file.byteLength,true);
  view.setUint32(12,padded,true);
  view.setUint32(16,0x4e4f534a,true);
  new Uint8Array(file,20,padded).fill(32);
  new Uint8Array(file,20,json.length).set(json);
  view.setUint32(20+padded,binaryLength,true);
  view.setUint32(24+padded,0x004e4942,true);
  let offset=28+padded;
  for(const arr of channels) {
    for(const v of arr) { view.setFloat32(offset,v,true); offset+=4; }
  }
  return file;
}
