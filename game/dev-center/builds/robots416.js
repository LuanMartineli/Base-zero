// Shared geometry per shell and rank. One articulated mesh per limb.
export function robotFactory(T,scene){
 const steel=0x495566,black=0x16212e,chrome=0x87959d
 const sphere=new T.SphereGeometry(1,10,7),rod=new T.CylinderGeometry(1,1,2,8),brick=new T.BoxGeometry()
 // Cool sky and warm street reflected in enamel and polished joints.
 const sky=document.createElement('canvas');sky.width=256;sky.height=128
 const ctx=sky.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,128)
 for(const [k,c] of [[0,'#d4e8ff'],[.35,'#93aacb'],[.48,'#424351'],[.5,'#15181c'],[.72,'#8e7469'],[1,'#29282d']])gradient.addColorStop(k,c)
 ctx.fillStyle=gradient;ctx.fillRect(0,0,256,128)
 for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#fff2d4':'#d4faff';ctx.fillRect(12+41*i,20,6+i,43)}
 const env=new T.CanvasTexture(sky);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.52,envMap:env,envMapIntensity:1.12})
 const radiant=new T.MeshBasicMaterial({color:0x65ffff})
 const shadow=new T.Mesh(new T.CircleGeometry(.4,18),new T.MeshBasicMaterial({color:0x11121b,transparent:true,opacity:.5,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;shadow.scale.y=.72
 const cache=new Map()
 function assemble(build){
  const coords=[],colors=[],normals=[],indices=[]
  function part(x,y,z,w,h,d,tint,geo=sphere,angle=0){
   const start=coords.length/3,c=new T.Color(tint)
   const m=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
   const n=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3()
   const {position,normal}=geo.attributes
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(m);coords.push(v.x,v.y,v.z)
    v.fromBufferAttribute(normal,i).applyNormalMatrix(n);normals.push(v.x,v.y,v.z)
    colors.push(c.r,c.g,c.b)
   }
   for(const i of geo.index.array)indices.push(i+start)
  }
  build(part)
  const geo=new T.BufferGeometry()
  for(const [key,data] of [['position',coords],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
  geo.setIndex(indices)
  const m=new T.Mesh(geo,mat);m.userData.shell=true;return m
 }
 // Each pair describes radius and height of a machined or pressed surface.
 function profile(points,n=12){
  return new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),n)
 }
 const helmet=profile([[0,-.96],[.62,-.91],[.86,-.65],[.97,-.18],[.99,.24],[.94,.5],[.78,.76],[.52,.93],[.25,.99],[0,1]],20)
 const plate=profile([[0,-1],[.53,-1],[.61,-.9],[.99,.58],[1,.78],[.84,1],[0,1]],8)
 const joint=new T.CylinderGeometry(.94,.94,2,12).rotateZ(Math.PI/2)
 const visor=profile([[.78,-.76],[.94,-.39],[1,.23],[.99,.32]],18)
 const slit=profile([[1,-.055],[1,.055]],18)
 for(const mesh of [visor,slit]){
  const pos=mesh.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=mesh.attributes.uv.getX(i),theta=(u-.5)*(mesh===visor?2.47:1.62)
   const r=Math.hypot(pos.getX(i),pos.getZ(i))
   pos.setXYZ(i,Math.sin(theta)*r,pos.getY(i)+.13*theta*theta,Math.cos(theta)*r)
  }
  mesh.computeVertexNormals()
 }
 // Rounded single-piece fairings. No shoulder pads or plated knees on light units.
 const fairing=profile([[0,-1],[.49,-.98],[.75,-.85],[.89,-.47],[.99,.26],[.98,.63],[.88,.87],[.63,1],[0,1]],14)
 const cuff=profile([[0,-1],[.66,-1],[.8,-.89],[.99,.52],[1,.77],[.89,.98],[0,1]],10)
 function model(life){
  const blue=life>=5,paint=blue?0x64cffc:0xf1f3ec,rank=(life-2)%3+1
  const trim=blue?0x266a92:0x87959d
  const g=new T.Group()
  g.add(shadow.clone())
  g.add(assemble(a=>{
   a(0,.663,0,.075,.116,.062,black,rod)
   for(const y of [.626,.671,.716])a(0,y,0,.086,.014,.073,steel,rod)
   a(0,.57,0,.127,.067,.082,steel,joint)
   a(0,.565,.034,.112,.074,.079,paint,plate)
   a(0,.809,0,.161,.131,.106,black,fairing)
   a(0,.818,.029,blue?.188:.176,.126,.118,paint,fairing)
   a(0,.855,.145,.108,.027,.016,black,brick)
   a(0,.855,.154,.066,.011,.004,0x83f6ff,brick)
   for(let i=-1;i<=1;i++)a(i*.029,.768,.139,.012,.036,.012,trim,brick)
   a(0,.949,0,.062,.052,.06,steel,rod)
   a(0,1.116,0,.172,.168,.165,paint,helmet)
   a(0,1.114,.014,.174,.152,.171,0x07121d,visor)
   for(let i=0;i<rank;i++)a((i-(rank-1)/2)*.031,1.275,.022,.016,.012,.064,steel,brick)
   for(const s of [-1,1]){
    a(s*.167,1.09,0,.026,.065,.065,steel,joint)
    a(s*.19,1.09,0,.009,.045,.045,trim,joint)
    a(s*.179,.862,0,.054,.063,.068,steel,joint)
    a(s*.226,.862,0,.015,.051,.054,paint,joint)
    a(s*.124,.571,0,.022,.065,.065,chrome,joint)
   }
  }))
  const strip=new T.Mesh(slit,radiant)
  strip.position.set(0,1.11,.019);strip.scale.set(.175,.175,.173)
  g.add(strip)
  for(const s of [-1,1]){
   const leg=assemble(a=>{
    a(0,-.123,0,.048,.115,.045,black,rod)
    a(0,-.13,0,.063,.084,.059,chrome,cuff)
    a(0,-.127,.052,.055,.122,.012,steel,brick)
    a(0,-.244,0,.059,.063,.061,black,joint)
    a(s*.051,-.244,0,.014,.049,.049,chrome,joint)
   })
   const shin=assemble(a=>{
    a(0,-.12,0,.044,.11,.043,steel,rod)
    a(0,-.116,.014,blue?.072:.059,.087,blue?.06:.05,blue?paint:chrome,cuff)
    a(0,-.202,0,.047,.017,.05,trim,rod)
    a(0,-.223,0,.051,.043,.045,black,joint)
    a(0,-.262,.036,.079,.05,.118,paint,helmet)
    a(0,-.298,.036,.079,.021,.119,black,rod)
   })
   shin.position.y=-.244;leg.add(shin)
   leg.position.set(s*.107,.565,0);g.add(leg)
   const arm=assemble(a=>{
    a(0,-.108,0,.039,.09,.037,steel,rod)
    a(0,-.108,0,.05,.059,.051,chrome,cuff)
    a(0,-.199,0,.047,.054,.052,black,joint)
    a(0,-.31,.017,.038,.097,.039,steel,rod)
    a(0,-.304,.024,blue?.07:.058,.084,.056,blue?paint:chrome,cuff)
    a(0,-.368,.019,.051,.014,.048,trim,rod)
    a(0,-.415,.034,.054,.056,.059,black,helmet)
    for(let j=-1;j<=1;j++)a(j*.029,-.422,.082,.024,.045,.022,steel,brick)
   })
   arm.position.set(s*.204,.86,0);arm.rotation.z=s*.14;g.add(arm)
  }
  return g
 }
 return (x,z,life)=>{
  if(!cache.has(life))cache.set(life,model(life))
  const g=cache.get(life).clone()
  g.position.set(x,0,z);scene.add(g)
  const [,,,l,a,r,b]=g.children
  const phase=g.id*.63
  g.walk=t=>{
   const k=Math.sin(t*13+phase)
   l.rotation.x=.32*k-.10;r.rotation.x=-.32*k-.10
   l.children[0].rotation.x=.10+.52*Math.max(0,Math.cos(t*13+phase))
   r.children[0].rotation.x=.10+.52*Math.max(0,-Math.cos(t*13+phase))
   a.rotation.x=-.41*k;b.rotation.x=.41*k
  }
  return g
 }
}
