// Ring 3D: tubuh dari MakeHuman (CC0), digerakkan dengan pose yang sama seperti versi 2D.
// Satuan dunia: desimeter. 34 satuan gambar 2D = 1 dm di bidang lawan.
import * as T from './three.module.min.js';
const U=38,D=13.5,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Qn=()=>new T.Quaternion(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1);
const AR={int16:Int16Array,int8:Int8Array,uint16:Uint16Array,uint8:Uint8Array};
const bin=async(u,on)=>{const q=await fetch(u);if(!q.ok)throw Error(u+' '+q.status);const b=await q.arrayBuffer(),n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));on?.(b.byteLength);return{h,get:([o,c,t])=>new AR[t](b,4+n+o,c)}};
const loader=new T.TextureLoader(),tex=(u,srgb)=>new Promise((ok,no)=>loader.load(u,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;ok(t)},undefined,no));
const pos=(a)=>{const f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/3000;return new T.BufferAttribute(f,3)};
const basis=(d,n)=>{const z=d.clone().normalize(),x=n.clone().addScaledVector(z,-n.dot(z)).normalize(),y=z.clone().cross(x);return Qn().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
const rot=(ax,a)=>Qn().setFromAxisAngle(ax,a);

export async function create(canvas,{onError}={}){
 const R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 R.setClearColor(0,0);R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onError?.('context')});
 const scene=new T.Scene(),world=new T.Group(),cam=new T.PerspectiveCamera(40,1,.8,90);scene.add(world);
 // cahaya: lampu utama dari atas depan, dua lampu pinggir untuk garis otot
 const key=new T.DirectionalLight('#fff1dc',2.15);key.position.set(-5,13,13);key.castShadow=true;key.shadow.mapSize.set(768,768);Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-7,near:4,far:34});key.shadow.bias=-.0012;key.shadow.normalBias=.05;key.shadow.radius=5;key.target.position.set(0,-1,1);
 const r1=new T.DirectionalLight('#ffd9c0',2.6),r2=new T.DirectionalLight('#ffb39a',2.2);r1.position.set(11,6,-7);r2.position.set(-11,5,-7);world.add(key,key.target,r1,r2,new T.HemisphereLight('#ffe9dc','#7a2018',.85));
 {// pantulan sederhana untuk kulit sarung tinju
  const s=new T.Scene();s.background=new T.Color('#5a1410');for(const[x,y,z,w,h,c]of[[-6,9,6,7,3,14],[7,8,3,4,4,9],[0,10,-6,10,2,8],[0,-6,4,12,4,.5]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c,c*.95,c*.88),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(s,.03).texture;scene.environmentIntensity=.42;p.dispose()}
 // ring
 const ropeG=[];{const g=new T.Group(),z0=-11;for(const[i,y]of[-8.6,-5.7,-2.8,.1].entries()){const c=new T.CatmullRomCurve3([V(-24,y,z0+1),V(-12,y-.12,z0),V(0,y-.2,z0),V(12,y-.12,z0),V(24,y,z0+1)]),m=new T.Mesh(new T.TubeGeometry(c,40,.2,8),new T.MeshStandardMaterial({color:'#f1e9dc',roughness:.55}));g.add(m);ropeG.push(m)}
  for(const s of[-1,1]){const m=new T.Mesh(new T.CylinderGeometry(.85,.85,13,18),new T.MeshStandardMaterial({color:s>0?'#1b4b9b':'#8f1210',roughness:.5}));m.position.set(s*13.5,-6.2,z0-.4);g.add(m)}
  const f=new T.Mesh(new T.PlaneGeometry(64,40),new T.MeshStandardMaterial({color:'#cdbfa6',roughness:.95}));f.rotation.x=-Math.PI/2;f.position.set(0,-14.1,2);f.receiveShadow=true;g.add(f);world.add(g)}
 const [gl,bump,hairA,braA,trunkA,shirtA]=await Promise.all([bin('sarung.bin'),tex('bump.jpg'),tex('hair.png'),tex('bra.png'),tex('trunk.png'),tex('shirt.png')]);
 const gG=new T.BufferGeometry();gG.setAttribute('position',pos(gl.get(gl.h.pos)));gG.setAttribute('normal',new T.BufferAttribute(gl.get(gl.h.nor),3,true));gG.setIndex(new T.BufferAttribute(gl.get(gl.h.idx),1));
 const gN=gG.toNonIndexed();{const p=gN.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){const a=[0,1,2].map(k=>Math.atan2(p.getX(i+k),p.getY(i+k))/6.2832+.5);if(Math.max(...a)-Math.min(...a)>.5)for(let k=0;k<3;k++)if(a[k]<.5)a[k]+=1;for(let k=0;k<3;k++){uv[(i+k)*2]=a[k];uv[(i+k)*2+1]=(p.getZ(i+k)+1)/2.9}}gN.setAttribute('uv',new T.BufferAttribute(uv,2))}
 const gtex=(c,cuff)=>{const e=document.createElement('canvas');e.width=1024;e.height=512;const x=e.getContext('2d'),Y=z=>512-(z+1)/2.9*512;x.fillStyle=c;x.fillRect(0,0,1024,512);
  for(let i=0;i<2600;i++){x.fillStyle=i%2?'#00000007':'#ffffff09';x.beginPath();x.arc(Math.random()*1024,Math.random()*512,1+Math.random()*4,0,7);x.fill()}
  x.fillStyle=cuff;x.fillRect(0,Y(.13),1024,512);x.fillStyle='#00000026';x.fillRect(0,Y(.16),1024,7);x.fillStyle=c;x.fillRect(0,Y(-.34),1024,34);x.fillStyle='#00000030';x.fillRect(0,Y(-.34),1024,3);x.fillRect(0,Y(-.34)+31,1024,3);
  x.lineWidth=5;x.strokeStyle='#00000055';const st=(f,d)=>{x.setLineDash(d);x.beginPath();for(let t=0;t<=1;t+=.05){const[a,b]=f(t);t?x.lineTo(a,b):x.moveTo(a,b)}x.stroke()};
  for(const u of[250,774]){st(t=>[u+Math.sin(t*3)*14,Y(.16+t*1.6)],[]);x.lineWidth=2.5;x.strokeStyle='#ffffff66';st(t=>[u+11+Math.sin(t*3)*14,Y(.2+t*1.5)],[9,7]);x.lineWidth=5;x.strokeStyle='#00000055'}
  st(t=>[250+t*524,Y(.95)+Math.sin(t*3.14)*-26],[]);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t};
 const glove=(c,cuff)=>{const m=new T.Mesh(gN,new T.MeshStandardMaterial({map:gtex(c,cuff),roughness:.4,envMapIntensity:1.15}));m.castShadow=m.receiveShadow=true;m.scale.setScalar(1.08);return m};
 // ---------- tubuh ----------
 const cache={};
 const load=(id,look)=>cache[id]??=(async()=>{const[b,sk]=await Promise.all([bin(id+'.bin'),tex(id+'.jpg',true)]),h=b.h,g=new T.Group(),J=h.joints.map(j=>V(...j)),B=h.bones.map(()=>new T.Bone());
  B.forEach((x,i)=>{const p=h.parent[i];if(p<0){x.position.copy(J[i]);g.add(x)}else{x.position.copy(J[i]).sub(J[p]);B[p].add(x)}});g.updateMatrixWorld(true);const S=new T.Skeleton(B);
  const std=(o)=>new T.MeshStandardMaterial({roughness:.8,...o}),mats={
   skin:std({map:sk,bumpMap:bump,bumpScale:look.fem?1.2:3.2,roughness:.46}),trunk:std({color:look.tr[0],roughness:look.coach?.9:.42,alphaMap:look.coach?null:trunkA,alphaTest:look.coach?0:.5,side:T.DoubleSide}),band:std({color:look.tr[1],roughness:.6}),boot:std({color:look.boot||'#16100f',roughness:.5}),
   hair:std({color:look.hc,roughness:.62,alphaMap:hairA,alphaTest:.72,bumpMap:bump,bumpScale:6}),hair2:std({color:look.hc,roughness:.6}),top:std({color:look.top||'#17100f',roughness:.85,alphaMap:look.coach?shirtA:braA,alphaTest:.5,side:T.DoubleSide}),pad:std({color:'#efe6d4',roughness:.45}),cap:std({color:'#f0e7d6',roughness:.85}),brim:std({color:'#a31c16',roughness:.8,side:T.DoubleSide})};
  for(const n in h.parts){const p=h.parts[n],q=new T.BufferGeometry();q.setAttribute('position',pos(b.get(p.pos)));q.setAttribute('normal',new T.BufferAttribute(b.get(p.nor),3,true));if(p.uv)q.setAttribute('uv',new T.BufferAttribute(b.get(p.uv),2,true));q.setAttribute('skinIndex',new T.BufferAttribute(b.get(p.si),4));q.setAttribute('skinWeight',new T.BufferAttribute(b.get(p.sw),4,true));q.setIndex(new T.BufferAttribute(b.get(p.idx),1));
   const m=new T.SkinnedMesh(q,mats[n]);m.bind(S,new T.Matrix4());m.frustumCulled=false;m.castShadow=n!='hair';m.receiveShadow=true;m.name=n;g.add(m)}
  // mata
  const ec=document.createElement('canvas');ec.width=ec.height=128;const x=ec.getContext('2d');x.fillStyle='#ece4dc';x.fillRect(0,0,128,128);for(const[r,c]of[[21,'#1a0f0a'],[18,'#4a2a17'],[9,'#050303']]){x.fillStyle=c;x.beginPath();x.arc(32,64,r*.62,0,7);x.fill()}x.fillStyle='#fff';x.beginPath();x.arc(28,59,2.4,0,7);x.fill();
  const et=new T.CanvasTexture(ec);et.colorSpace=T.SRGBColorSpace;const hi=h.bones.indexOf('head'),eyes=h.eyes.map(e=>{const m=new T.Mesh(new T.SphereGeometry(e[3]*.985,20,14),new T.MeshStandardMaterial({map:et,roughness:.12}));m.position.set(e[0],e[1],e[2]).sub(J[hi]);B[hi].add(m);return m});
  const id2=Object.fromEntries(h.bones.map((n,i)=>[n,i])),L=(a,c)=>J[id2[a]].distanceTo(J[id2[c]]);
  const o={g,B,J,h,id:id2,eyes,P:J.map(()=>V()),G:J.map(()=>Qn()),eyeY:h.eyes[0][1],hw:(h.eyes[0][0]-h.eyes[1][0])*1.4,floor:h.floor,la:L('uaL','laL'),lf:L('laL','haL'),lt:L('thL','shL'),ls:L('shL','ftL'),look,feet:null};
  g.visible=false;world.add(g);return o})();
 const t1=V(),t2=V(),q1=Qn();
 // peredam tanpa ayunan: posisi mengejar sasaran dengan kecepatan yang selalu halus
 const sm={},damp=(id,to,w,dt)=>{const o=sm[id]??={x:to.clone(),v:V()};const e=Math.exp(-w*dt),d=o.x.clone().sub(to),t=o.v.clone().addScaledVector(d,w).multiplyScalar(dt);o.v.addScaledVector(t,-w).multiplyScalar(e);o.x.copy(to).addScaledVector(d.add(t),e);return o.x},damp1=(id,to,w,dt)=>damp(id,V(to,0,0),w,dt).x;
 const sst=x=>{x=cl(x,0,1);return x*x*(3-2*x)},bz=(a,b,c,u)=>a.clone().multiplyScalar((1-u)**2).addScaledVector(b,2*u*(1-u)).addScaledVector(c,u*u);
 const two=(S,C,a,b,pole)=>{const d=C.clone().sub(S);let l=d.length();const m=a+b,k0=.8*m,k1=.175*m;if(l>k0){const n=k0+k1*(1-Math.exp(-(l-k0)/k1));d.multiplyScalar(n/l);l=n}// siku melambat halus saat lengan hampir lurus
  C=S.clone().add(d);const u=d.clone().normalize(),k=cl((a*a+l*l-b*b)/(2*a*l),-1,1),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return{E:S.clone().addScaledVector(u,a*k).addScaledVector(p,a*Math.sqrt(1-k*k)),C}};
 // p: {x,z,cr,yaw,hip,roll,pitch,head:Quaternion,hands:{L,R},lift:{L,R},roll2:{L,R},blink,jaw,fall}
 const solve=(o,p)=>{const{P,G,J,id}=o,put=(b,q)=>{const i=id[b],par=o.h.parent[i];G[i].copy(q);if(par>=0)P[i].copy(J[i]).sub(J[par]).applyQuaternion(G[par]).add(P[par])},at=b=>P[id[b]];
  const base=2.02-o.eyeY,F=rot(X1,-p.fall*1.42),ground=o.floor+base;
  const H=V(p.x,J[id.hips].y+base-.35-p.cr,p.z);
  if(p.fall>0){H.y=mix(H.y,ground+1.35,p.fall);H.z-=p.fall*3.4}
  P[id.hips].copy(H);
  const tilt=rot(Z1,-p.roll),q=(y,x)=>F.clone().multiply(tilt).multiply(rot(Y1,y)).multiply(rot(X1,x));
  const hd=F.clone().multiply(p.head),spine=()=>{put('hips',q(p.hip,p.pitch*.35));P[id.hips].copy(H);put('spine',q(mix(p.hip,p.yaw,.5),p.pitch*.75));put('chest',q(p.yaw,p.pitch*1.05));put('neck',G[id.chest].clone().slerp(hd,.5));put('head',hd)};spine();H.x+=(p.hx-at('head').x)*(1-p.fall);spine();put('jaw',hd.clone().multiply(rot(X1,p.jaw)));for(const s of'LR')put('lid'+s,hd.clone().multiply(rot(X1,-.16+p.blink*.78)));
  o.eyes.forEach(e=>{e.rotation.set(p.eye?.[1]||0,(p.eye?.[0]||0),0)});
  const hp=at('head'),hq=G[id.head],nq=G[id.neck],np=at('neck'),kw=o.hw,at2=(b,q,x,y,z)=>V(x,y,z).applyQuaternion(q).add(b),fw=V(0,0,1).applyQuaternion(G[id.chest]);
  o.solid=[[at2(hp,hq,0,.62,.02),kw+.10],[at2(hp,hq,0,.35,.45),kw*.86],[at2(hp,hq,0,-.22,.52),kw*.72],[at2(np,nq,0,.35,.12),kw*.78],[at2(np,nq,0,-.15,.05),kw*.95]];
  for(const s of'LR'){const m=s=='L'?1:-1,h=p.hands[s],C=h.p,ch=G[id.chest];
   // belikat ikut maju saat tangan menjangkau
   put('cla'+s,ch);put('ua'+s,ch);t1.copy(C).sub(at('ua'+s)).applyQuaternion(q1.copy(ch).invert());const rch=cl((t1.length()-3.2)/3,0,1);put('cla'+s,ch.clone().multiply(rot(Y1,-m*cl(t1.z/6,-.2,1)*(.12+.36*rch))).multiply(rot(Z1,m*(.05+.16*cl((t1.y+1)/3,0,1)+.12*h.lift))));put('ua'+s,ch);
   const S=at('ua'+s).clone(),ph=.4+h.lift*1.42,pole=V(m*Math.sin(ph),-Math.cos(ph),-.12-h.lift*.4).applyQuaternion(q1.copy(ch));{const d=C.clone().sub(S).normalize();pole.addScaledVector(d,-pole.dot(d)).normalize();pole.copy(damp('pl'+s,pole,h.lift>.02?20:26,p.dt||.016))}
   // tabrakan: sarung dan lengan didorong keluar dari kepala, rahang, dan leher
   // dorongan dihitung dari sisa dorongan bingkai lalu dan diredam, jadi tidak bergetar
   const bl=o.solid;let k;if(!o.gl||p.fall>.05)k=two(S,C,o.la,o.lf+1,pole);else{const pv=o.push??={L:V(),R:V()},off=pv[s].clone().multiplyScalar(.86);
    for(let it=0;it<6;it++){k=two(S,C.clone().add(off),o.la,o.lf+1,pole);const f=k.C.clone().sub(k.E).normalize(),W=k.E.clone().addScaledVector(f,o.lf),sum=V();let mx=0,tw=0;
     for(const[a,r,w]of ARM){const P=a>=0?W.clone().addScaledVector(f,a):k.E.clone().lerp(W,1+a);for(const[c,R]of bl){const e=P.sub(c),d=e.length(),pn=(r+R-d)*w;P.add(c);if(pn>0){sum.addScaledVector(e.multiplyScalar(1/d).addScaledVector(fw,.55).normalize(),pn);tw+=pn;mx=Math.max(mx,pn)}}}
     if(mx<.01)break;off.addScaledVector(sum.multiplyScalar(1/tw),mx*.7)}
    pv[s].copy(damp('ps'+s,off,off.lengthSq()>pv[s].lengthSq()?75:22,p.dt||.016));k=two(S,C.clone().add(pv[s]),o.la,o.lf+1,pole)}
   const f=k.C.clone().sub(k.E).normalize(),u=k.E.clone().sub(S).normalize(),n=pole.clone().cross(k.C.clone().sub(S));if(n.lengthSq()<1e-6)n.set(-m,0,0);
   const A=J[id['ua'+s]],E=J[id['la'+s]],W=J[id['ha'+s]],ru=E.clone().sub(A),rf=W.clone().sub(E),rn=ru.clone().cross(rf);
   const gu=basis(u,n).multiply(basis(ru,rn).invert()),gf=basis(f,n).multiply(basis(rf,rn).invert());
   const sw=Qn().setFromUnitVectors(ru.clone().normalize().applyQuaternion(ch),u).multiply(ch);
   put('ua'+s,sw.clone().slerp(gu,.45));put('ub'+s,gu);put('la'+s,gf);put('lb'+s,gf);put('ha'+s,gf);
   // sarung: punggung tangan menghadap keluar saat guard, ke atas saat lengan lurus
   const back=V(m*Math.sin(h.turn),Math.cos(h.turn),.25).normalize(),zx=f,yx=back.addScaledVector(zx,-back.dot(zx)).normalize(),xx=yx.clone().cross(zx);
   if(o.gl){const g=o.gl[s];g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,yx,zx));g.position.copy(k.E).addScaledVector(f,o.lf+.02);const sc=1.08;g.scale.set(s=='L'?-sc:sc,sc,sc)}
   if(o.pads){const g=o.pads[s];g.position.copy(k.C);g.quaternion.copy(h.q)}
   const kf=p.kneel||0,ft=p.feet[s];const Fz=V(ft[0],ground+.75+(p.fall?p.fall*.2:0),ft[1]);if(p.fall)Fz.z=mix(ft[1],H.z+7.4,p.fall);
   put('th'+s,G[id.hips]);const T0=at('th'+s).clone(),kp=V(m*.25,p.fall*1.2,1).applyQuaternion(rot(Y1,p.hip)),l=two(T0,Fz,o.lt,o.ls,kp),a=l.E.clone().sub(T0),c=l.C.clone().sub(l.E),jt=J[id['th'+s]],js=J[id['sh'+s]],jf=J[id['ft'+s]],ra=js.clone().sub(jt),rc=jf.clone().sub(js),sx=rot(Y1,p.hip);const side=V(1,0,0).applyQuaternion(sx);
   put('th'+s,basis(a,side).multiply(basis(ra,X1).invert()));put('sh'+s,basis(c,side).multiply(basis(rc,X1).invert()));put('ft'+s,p.fall>.5?G[id['sh'+s]].clone():rot(Y1,p.hip+m*.15))}
  const bt=o.boot??=o.g.children.find(c=>c.name=='boot');bt.visible=p.fall>.02;
  // simpan sebagai putaran lokal
  o.h.parent.forEach((par,i)=>{const b=o.B[i];if(par<0){b.position.copy(P[i]);b.quaternion.copy(G[i])}else b.quaternion.copy(q1.copy(G[par]).invert()).multiply(G[i])})};
 // ---------- sarung tinjumu ----------
 const mine={},rig=new T.Group();rig.matrixAutoUpdate=false;world.add(rig);{const prof=[[.40,-.9],[.47,-.6],[.56,.4],[.66,1.6],[.72,2.6],[.62,3.8],[.66,5.2],[.8,7],[.85,10]].map(([r,z])=>new T.Vector2(r,z));for(const[k,c]of[['g','#dcd6cc'],['k','#e39a1a']]){const g=new T.Group(),m=glove(c,k=='g'?'#c3211b':'#1c0f0d'),a=new T.Mesh(new T.LatheGeometry(prof,20),new T.MeshStandardMaterial({color:'#a56f4b',roughness:.5}));a.rotation.x=-Math.PI/2;a.castShadow=true;g.add(m,a);if(k=='g')m.scale.x*=-1;rig.add(g);mine[k]=g}}
 // pad pelatih
 const pads={},padTex=(num,col,mir)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#f3eadb';x.fillRect(0,0,256,256);const ci=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(128,128,r,0,7);x.fill()};if(num){ci(104,col);x.fillStyle='#1c0f0d';x.font='150px Anton,Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.save();if(mir){x.translate(256,0);x.scale(-1,1)}x.fillText(num,128,138);x.restore()}else{ci(84,'#c3211b');ci(44,'#f3eadb')}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const tc={},ptex=(n,c,m)=>tc[n+c+m]??=padTex(n,c,m);
 const mkPad=()=>{const g=new T.Group(),pr=[[0,.34],[.7,.34],[.98,.27],[1.12,.1],[1.12,-.06],[1,-.2],[.6,-.26],[0,-.26]].map(([r,y])=>new T.Vector2(r,y)).reverse(),b=new T.Mesh(new T.LatheGeometry(pr,36),new T.MeshStandardMaterial({color:'#efe6d4',roughness:.42}));b.rotation.x=Math.PI/2;b.scale.set(1,1,1.12);const f=new T.Mesh(new T.CircleGeometry(.86,40),new T.MeshStandardMaterial({map:ptex('','',0),roughness:.4}));f.position.z=.352;f.scale.y=1.12;const e=new T.Mesh(new T.TorusGeometry(1.1,.05,8,40),new T.MeshStandardMaterial({color:'#1c0f0d',roughness:.6}));e.scale.y=1.12;g.add(b,f,e);for(const m of[b,e])m.castShadow=true;b.receiveShadow=f.receiveShadow=true;g.scale.setScalar(.84);g.face=f;return g};
 let cur=null,want='',shp='';
 // titik uji di sarung (jarak dari pergelangan) dan lengan bawah (bagian dari panjangnya), jari-jari, bobot
 const ARM=[[.1,.55,1],[.6,.70,1],[1.1,.74,1],[1.55,.60,1],[-.3,.46,1.1],[-.6,.48,1.4]];
 const TS={jab:200,cross:240,hook:280};
 const api={ready:false,head:null,
  // pilih tokoh yang tampil; mengembalikan janji selesai dimuat
  async use(id,look){want=id;let o;try{o=await load(id,look)}catch(e){delete cache[id];throw e}if(want!=id)return;if(look.coach&&!o.pads){o.pads={L:mkPad(),R:mkPad()};o.g.add(o.pads.L,o.pads.R);o.bell=new T.Mesh(new T.CircleGeometry(.92,40),new T.MeshStandardMaterial({map:ptex('','',0),roughness:.5}));const c=o.B[o.id.spine];o.bell.position.set(0,3.55,2.02).sub(o.J[o.id.spine]);c.add(o.bell)}
   if(!look.coach&&!o.gl){o.gl={L:glove(look.gl[0],'#f4f0ea'),R:glove(look.gl[0],'#f4f0ea')};o.g.add(o.gl.L,o.gl.R)}
   if(cur!=o)for(const k in sm)delete sm[k];if(cur)cur.g.visible=false;cur=o;o.g.visible=true;api.ready=true;api.id=id},
  warm(id,look){load(id,look).catch(()=>{delete cache[id]})},
  size(w,h,dpr){const k=w+'x'+h+'x'+dpr;if(k==shp)return;shp=k;R.setPixelRatio(dpr);R.setSize(w,h,false)},
  shadows(on){key.castShadow=on},
  info:()=>R.info.render,
  // pemeriksaan: seberapa dalam titik kepala dan leher berada di dalam sarung atau lengan (dm)
  pen(){const o=cur,sk=o.g.children.find(c=>c.name=='skin'),si=sk.geometry.attributes.skinIndex,H=[o.id.head,o.id.jaw,o.id.neck];o.pv??=[...Array(si.count).keys()].filter(i=>H.includes(si.getX(i))&&i%5==0);let g=0,l=0;const v=V(),w=V();o.g.updateMatrixWorld(true);
   const seg=(A,B,r)=>{const d=B.clone().sub(A),t=cl(w.copy(v).sub(A).dot(d)/d.lengthSq(),0,1);return r-w.copy(A).addScaledVector(d,t).distanceTo(v)};
   for(const i of o.pv){sk.getVertexPosition(i,v);for(const s of'LR'){const m=o.gl[s];w.copy(v).sub(m.position).applyQuaternion(q1.copy(m.quaternion).invert());const e=Math.hypot(w.x/.72,(w.y)/.62,(w.z-1)/1.0);if(e<1)g=Math.max(g,(1-e)*.65);if(w.z>-1&&w.z<.3)g=Math.max(g,.52-Math.hypot(w.x,w.y));const S=o.P[o.id['ua'+s]],E=o.P[o.id['la'+s]],W=o.P[o.id['ha'+s]];l=Math.max(l,seg(E,W,.4),seg(S.clone().lerp(E,.45),E,.45))}}return[g,l]},
  dbg(){const o=cur,r={};for(const s of'LR'){r['tangan'+s]=o.gl[s].position.toArray();r['siku'+s]=o.P[o.id['la'+s]].toArray();r['bahu'+s]=o.P[o.id['ua'+s]].toArray()}return r},
  // s: pose 2D (X), kotak gambar svg yang terlihat, dan keadaan
  draw(s){const o=cur;if(!o)return;const X=s.X,b=s.box,n=.8,k=n/D/U,cx=180,cy=150;world.scale.x=s.flip;
   cam.projectionMatrix.makePerspective((b[0]-cx)*k,(b[2]-cx)*k,(cy-b[1])*k,(cy-b[3])*k,n,90);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
   const c=X.cam,fa=s.fall||0;cam.position.set(-c[0]/U*s.flip,c[1]/U+fa*1.5,D/c[2]+fa*2);cam.rotation.set(-fa*.62,0,c[3]*Math.PI/180*s.flip);cam.updateMatrixWorld();
   const sc=X.wh[2],rz=D*(1-1/sc),co=X.co,op=!!s.opp,rx=(X.wh[0]+co[0])/U,O=op?s.o:0,dt=cl(s.dt||.016,.001,.05);let tw=op?X.tw[0]:X.L&&(X.R[2]-X.L[2])*.55,tw2=tw;
   // pukulan lawan: satu garis waktu untuk pinggul, bahu, siku, dan sarung
   const A=op?s.punch:null;let an=null;if(A){const pm=A.side=='R'?1:-1,ld=pm==O,hk=A.type=='hook',Ts=A.th-TS[A.type],ph=t=>t<Ts?[0,sst((t-A.t)/Math.min(420,(Ts-A.t)*.8))]:t<A.th?[1,(t-Ts)/(A.th-Ts)]:t<A.th+60?[2,0]:[3,(t-A.th-60)/400],kt=hk?(ld?[1.5,-.25]:[1.35,-1.2]):ld?[.7,1.4]:[1.45,-1],bt=t=>{const[a,u]=ph(t);return a==0?mix(1,kt[0],u):a==1?mix(kt[0],kt[1],sst(u)):a==2?kt[1]:mix(kt[1],1,sst(u))};
    if(A.now<A.th+470){tw=O*bt(A.now+45);tw2=O*bt(A.now+85);an={pm,ld,hk,ph:ph(A.now)}}}
   tw=damp1('tw',tw,an?45:16,dt);tw2=damp1('tw2',tw2,an?45:14,dt);
   const P2=(x,y,m,z0)=>{const sx=X.wh[0]+(x-cx)*sc,sy=330+X.wh[1]+(y-330)*sc;let z=Math.max(z0,D*(1-1/m));z=Math.min(z,D-5);const f=(D-z)/D/U;return V(cl(sx,b[0]-cx+27,b[2]-cx-27)*f,-(sy-cy)*f,z)};
   const yaw=-tw*.60,hip=op?-(O*.62+(tw2-O)*.36):yaw*.4,hx=X.hd,yw=X.yw;
   const headAim=Math.atan2(-c[0]/U-rx,D-rz),head=rot(Y1,cl(headAim*.9+yw[0]*.42+hx[0]*.006,-1.2,1.2)).multiply(rot(X1,cl(yw[1]*.2+hx[1]*.008+.02,-.7,.8))).multiply(rot(Z1,-(co[2]*.35+hx[2]*1.1)*Math.PI/180));
   const cr=Math.max(-.3,co[1]/U)+(s.kneel||0)*4.6,pitch=(op?.17:.05)+Math.max(0,co[1]-6)/U*.18+(s.kneel||0)*.5;
   const lim=(p)=>{const f=(D-p.z)/D/U,e=.8;p.x=cl(p.x,(b[0]-cx)*f+e,(b[2]-cx)*f-e);return p};
   const hand=q=>{const v=X[q],my=q=='R'?'L':'R',m=my=='L'?1:-1;if(op){
     // guard: posisi santai dari pose, lalu diredam
     const a=(v[2]+v[3])/2*sc*1.55,rr=m!=O&&!s.up,g0=P2(v[0]+Math.sign(v[0]-180)*(rr?17:9),v[1]+(rr?34:24),Math.min(a,1.75),rz+(rr?3.3:3)),G=damp('g'+q,g0,s.up?20:13,dt).clone();let p=G,lift=0,turn=1.15,w=0;
     if(an&&an.pm==m){const[f,u]=an.ph,hk=an.hk,ld=an.ld,L0=lim(hk?V(rx+m*3.3,.2,rz+(ld?4:3)):ld?V(rx+m*1.05,.1,rz+4.4):V(rx+m*2.05,-.7,rz+2.3)),tx=cl(-c[0]/U*.4,-1,1),Ex=hk?V(rx-m*.75,.45,rz+5.7):V(tx*.6+m*.12,.6,rz+7.2),C1=lim(V(rx+m*3.4,.5,rz+5.6));C1.x=m*Math.max(Math.abs(C1.x),1.6);
      if(f==0){p=G.lerp(L0,u);lift=hk?u:0;turn=mix(1.15,hk?.9:1.2,u)}
      else if(f==1){const e=u*u*(1.75-.75*u);p=hk?bz(L0,C1,Ex,e):L0.clone().lerp(Ex,e);if(!hk)p.y+=Math.sin(e*Math.PI)*.18;lift=hk?1:.22*e;turn=mix(hk?.9:1.2,hk?.7:.08,sst((u-.35)/.65))}
      else if(f==2){p=Ex;lift=hk?1:.22;turn=hk?.7:.08}
      else{const e=sst(u);p=hk?bz(Ex,V(rx-m*.5,-.4,rz+4.4),G,e):Ex.clone().lerp(G,e);if(!hk)p.y-=Math.sin(e*Math.PI)*.35;lift=(hk?1:.22)*(1-e);turn=mix(hk?.7:.08,1.15,e)}w=1}
     else if(an){const u=an.ph[0]==1?an.ph[1]:an.ph[0]==2?1:an.ph[0]==3?1-an.ph[1]:0,e=sst(u);p=G.add(V(0,.3*e,.15*e))}
     p=damp('h'+q,p,w?70:24,dt).clone();lift=damp1('l'+q,lift,w?40:14,dt);turn=damp1('t'+q,turn,w?40:14,dt);
     return[my,{p,lift,turn}]}
    const p=damp('h'+q,P2(v[0],v[1],Math.max(v[2],v[3])*1.12,2.5),42,dt).clone(),r=cl(v[2]/v[3],.25,1.6),ry=damp1('ry'+q,r<1?m*Math.acos(r)*(v[0]>180?-1:1)*m:0,24,dt),rp=damp1('rp'+q,r>1.05?-Math.acos(1/r):0,24,dt);return[my,{p,lift:.25,turn:.4,q:rot(Y1,ry).multiply(rot(X1,rp))}]};
   const hands=Object.fromEntries([hand('L'),hand('R')]);
   if(fa>0)for(const q of'LR'){const m=q=='L'?1:-1;hands[q].p.lerp(V(rx+m*4.6,-12.6,rz-7.5),Math.min(1,fa*1.2));hands[q].lift*=1-fa}
   const st=op?O:0,sway=rx*.35;solve(o,{dt,x:rx,hx:rx-tw*(op?.28:0)+co[2]*.045+hx[0]*.012,z:rz,cr,yaw,hip,roll:co[2]*Math.PI/180*1.15,pitch,head,hands,fall:fa,kneel:s.kneel,blink:s.blink,jaw:s.jaw,eye:s.eye,
    feet:{L:[1.35+sway+st*.2,rz*.8+st*1.55],R:[-1.35+sway+st*.2,rz*.8-st*1.55]}});
   {const h=t2.copy(o.P[o.id.head]);h.y+=.35;h.z+=1.2;h.x*=s.flip;h.project(cam);const w=b[2]-b[0],hh=b[3]-b[1];api.head=[b[0]+(h.x*s.flip+1)/2*w,b[1]+(1-h.y)/2*hh]}
   if(o.gl)for(const q of'LR'){const m=o.gl[q].material,g=s.glow&&s.glow[0]!=q;m.emissive.set(g?s.glow[1]:'#000');m.emissiveIntensity=g?s.glow[2]:0}
   if(o.gl){api.hand={};for(const q of'LR'){const v=hands[q=='L'?'L':'R'].p,f=D/(D-v.z);api.hand[q=='L'?'R':'L']=[cx+v.x*U*f,cy-v.y*U*f]}}
   if(o.pads){for(const q of'LRB'){const f=q=='B'?o.bell:o.pads[q].face,a=s.mark?.[q=='B'?'B':q=='L'?'R':'L'],t=a?ptex(a[0],a[1],s.flip<0?1:0):ptex('','',0);if(f.material.map!=t)f.material.map=t;f.material.emissive.set(a?'#3a3020':'#000')}}
   rig.matrix.makeScale(s.flip,1,1).multiply(cam.matrixWorld).multiply(new T.Matrix4().makeTranslation(0,0,-D)).multiply(new T.Matrix4().makeScale(s.flip,1,1));rig.matrixWorldNeedsUpdate=true;
   for(const[q,m]of[['g',-1],['k',1]]){const v=X[q],g=mine[q];g.visible=!s.hideMine;const z=D*(1-1/Math.max(1.12,1.195+(v[2]-.72)*.61)),f=(D-z)/D/U,p=damp('m'+q,V((v[0]-cx)*f,-(v[1]+cl(v[2]-.8,0,.4)*30-cy)*f,z),48,dt).clone(),e=V(m*(3.3-.4*cl(1.6-v[2],0,1)),-6.2,D+.6),d=p.clone().sub(e).normalize(),bk=V(m*.25,1,.1).applyAxisAngle(Z1,-v[3]*Math.PI/180);bk.addScaledVector(d,-bk.dot(d)).normalize();if(op&&o.solid){const L=V();for(const[c,R]of o.solid){L.copy(p).applyMatrix4(rig.matrix);const e=L.distanceTo(c),pn=R+.62-e;if(pn>0)p.addScaledVector(d,-pn)}}g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(bk.clone().cross(d),bk,d));g.position.copy(p).addScaledVector(d,-1.0)}
   if(!api.mute)R.render(scene,cam)}};
 return api}
