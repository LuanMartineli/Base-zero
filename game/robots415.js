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
 function model(life){
  const blue=life>=5,paint=blue?0x66cff9:0xe8e9e5,rank=(life-2)%3+1
  const g=new T.Group()
  g.add(shadow.clone())
  g.add(assemble(a=>{
   a(0,.684,0,.049,.139,.046,black,rod)
   for(const y of [.63,.681,.732])a(0,y,0,.061,.015,.057,chrome,rod)
   a(0,.583,0,.114,.059,.074,steel,joint)
   a(0,.574,.034,.079,.065,.058,paint,plate)
   a(0,.832,0,.121,.099,.079,black,plate)
   a(0,.835,.03,.134,.083,.081,paint,plate)
   a(0,.876,.114,.094,.014,.009,steel,brick)
   a(0,.945,0,.041,.057,.042,steel,rod)
   a(0,1.111,0,.153,.164,.148,paint,helmet)
   a(0,1.118,.012,.158,.159,.155,0x07121d,visor)

   for(let i=0;i<rank;i++)a((i-(rank-1)/2)*.031,1.269,.022,.014,.01,.056,steel,brick)
   for(const s of [-1,1]){
    a(s*.15,1.09,0,.024,.068,.066,steel,joint)
    a(s*.17,1.09,0,.01,.047,.045,chrome,joint)
    a(s*.147,.861,0,.058,.055,.056,steel,joint)
    a(s*.188,.861,0,.018,.048,.048,paint,joint)
    a(s*.111,.576,0,.026,.059,.06,chrome,joint)
   }
  }))
  const strip=new T.Mesh(slit,radiant)
  strip.position.set(0,1.126,.017);strip.scale.set(.159,.164,.157)
  g.add(strip)
  for(const s of [-1,1]){
   const leg=assemble(a=>{
    a(0,-.127,0,.034,.125,.034,steel,rod)
    a(0,-.115,.015,.022,.09,.024,chrome,rod)
    a(0,-.249,0,.046,.051,.052,black,joint)
    a(s*.04,-.249,0,.012,.043,.044,chrome,joint)
   })
   const shin=assemble(a=>{
    a(0,-.116,0,.028,.1,.029,chrome,rod)
    if(blue)a(0,-.103,.019,.047,.087,.036,paint,plate)
    a(0,-.224,0,.038,.034,.035,black,joint)
    a(0,-.27,.028,.063,.038,.103,paint,helmet)
    a(0,-.304,.028,.12,.025,.192,steel,brick)
   })
   shin.position.y=-.249;leg.add(shin)
   leg.position.set(s*.103,.576,0);g.add(leg)
   const arm=assemble(a=>{
    a(0,-.111,0,.027,.097,.027,chrome,rod)
    a(0,-.204,0,.039,.044,.043,steel,joint)
    a(0,-.30,.016,.024,.091,.026,chrome,rod)
    if(blue)a(0,-.306,.025,.049,.078,.047,paint,plate)
    a(0,-.412,.031,.049,.061,.058,steel,helmet)
    a(0,-.425,.067,.081,.046,.04,black,brick)
   })
   arm.position.set(s*.172,.86,0);arm.rotation.z=s*.154;g.add(arm)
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
