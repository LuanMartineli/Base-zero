export function barricade(T,base,box,group){
 const iron=0x262729,black=0x101216
 let seed=341
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function texture(paint){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  paint(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
 }
 const shade=texture(c=>{
  const grad=c.createRadialGradient(128,128,0,128,128,128)
  grad.addColorStop(0,'#0b0806ef');grad.addColorStop(.58,'#100b08b0');grad.addColorStop(1,'#100b0800')
  c.fillStyle=grad;c.fillRect(0,0,256,256)
 })
 const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry()
 function shadow(parent,x,y,z,w,d){
  const m=new T.Mesh(plane,shadowMat)
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(w,d,1);parent.add(m)
 }
 shadow(base,.12,.012,.22,6,3.2)
 for(let i=0;i<13;i++){
  const x=(i-6)*.31
  box(base,x,.057,.24,.307,.105,1.77,[0x66503c,0x544638,0x604f40][i%3])
 }
 for(const z of [-.42,.93])box(base,0,.117,z,4.03,.04,.075,0x3f362d)
 const canvas=texture(c=>{
  const grad=c.createLinearGradient(0,0,0,256)
  grad.addColorStop(0,'#fff9e5');grad.addColorStop(.46,'#eedfc7');grad.addColorStop(.56,'#c9b796');grad.addColorStop(1,'#554537')
  c.fillStyle=grad;c.fillRect(0,0,256,256)
  for(let i=0;i<256;i+=4){
   c.fillStyle='#472e1419';c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)
  }
  for(let i=0;i<14000;i++){
   c.fillStyle=random()<.5?'#ffffff30':'#241e1630'
   c.fillRect(random()*256,random()*256,2,2)
  }
  c.fillStyle='#53402b';c.fillRect(0,126,256,5)
  c.fillStyle='#ffe2b1'
  for(let i=0;i<256;i+=8)c.fillRect(i,126,5,2)
 })
 const sack=new T.SphereGeometry(1,36,24),pos=sack.attributes.position
 const curve=v=>Math.sign(v)*Math.abs(v)**.56
 for(let i=0;i<pos.count;i++){
  let x=curve(pos.getX(i)),y=curve(pos.getY(i)),z=curve(pos.getZ(i))
  const wrinkle=.045*Math.sin(16*x+4*z)+.024*Math.cos(29*x-6*z)
  pos.setXYZ(i,x*(1+.048*Math.exp(-24*y*y)),y*(1-.33*x*x+wrinkle)+.045*x,z*(1+wrinkle+.06*Math.exp(-40*y*y)))
 }
 sack.computeVertexNormals()
 const bags=[]
 for(let row=0;row<3;row++){
  const count=row===1?7:6
  for(let i=0;i<count;i++)bags.push([(i-(count-1)/2)*4.36/count,row,-.73,4.55/count,0])
  for(const side of [-1,1]){
   for(let j=0;j<(row===2?1:2);j++)bags.push([side*2.02,row,.025+j*.76,.81,Math.PI/2])
  }
 }
 const stack=new T.InstancedMesh(sack,new T.MeshStandardMaterial({map:canvas,roughness:1}),bags.length)
 const obj=new T.Object3D()
 bags.forEach(([x,row,z,w,angle],i)=>{
  obj.position.set(x,.15+row*.254,z+random()*.046)
  obj.scale.set(w/2,.163,.253)
  obj.rotation.set(random()*.09-.045,angle+random()*.15-.075,random()*.1-.05)
  obj.updateMatrix();stack.setMatrixAt(i,obj.matrix)
  stack.setColorAt(i,new T.Color([0xc4a46e,0xb89763,0xd1b582,0xbfa477][Math.floor(random()*4)]))
  if(!row)shadow(base,x+.1,.14,z+.17,1.45,1.22)
 })
 base.add(stack)
 const glow=texture(c=>{
  const gradient=c.createRadialGradient(128,128,0,128,128,128)
  for(const [at,color] of [[0,'#ffffff'],[.17,'#fffbdc'],[.34,'#ffbf36ed'],[.61,'#ff70245a'],[1,'#ff630000']])gradient.addColorStop(at,color)
  c.fillStyle=gradient;c.fillRect(0,0,256,256)
 })
 const urban=urbanModel(T)
 return [0,-1.36,1.36].map(x=>{
  const g=group(base,x,-.2)
  g.position.y=-.43;shadow(g,0,.58,.64,.97,.8)
  const part=(...args)=>box(g,...args)
  part(0,1.16,0,.15,.64,.15,iron)
  part(0,1.48,0,.32,.27,.76,0x30363b)
  part(0,1.53,-.81,.095,.095,1.06,black)
  const tip=part(0,1.53,-1.31,.14,.14,.22,iron)
  const muzzlePoint=new T.Object3D()
  muzzlePoint.position.copy(tip.position)
  muzzlePoint.position.z-=tip.scale.z/2
  g.add(muzzlePoint)
  const muzzleFlash=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  muzzlePoint.add(muzzleFlash)
  muzzleFlash.visible=false
  Object.assign(g,{muzzlePoint,muzzleFlash,litUntil:-1})
  part(-.23,1.43,-.07,.21,.26,.37,0x555637)
  part(0,1.63,.08,.17,.04,.32,black)
  part(0,1.5,.39,.24,.08,.025,0x34eafa)
  g.soldier=urban.clone()
  g.add(g.soldier)
  return g
 })
}

// Bake the uniform and accessories into one shared mesh.
function urbanModel(T){
 const positions=[],normals=[],colors=[]
 const ink=0x171d26,armor=0x303844,web=0x485365,skin=0x995f43,blue=0x71baff
 const cloth=[0x3b4657,0x667687,0x90979d,0x283444,0x536179]
 const forms=new Map()
 function part(x,y,z,w,h,d,color,rx=0,rz=0,shape=0){
  if(!forms.has(shape)){
   const g=new T.SphereGeometry(1,shape===1?16:10,shape===1?12:8)
   const p=g.attributes.position
   const curve=v=>Math.sign(v)*Math.pow(Math.abs(v)<1e-6?0:Math.abs(v),[.32,1,.7][shape])
   for(let i=0;i<p.count;i++)p.setXYZ(i,curve(p.getX(i)),curve(p.getY(i)),curve(p.getZ(i)))
   g.computeVertexNormals()
   forms.set(shape,g.toNonIndexed())
  }
  const geom=forms.get(shape).clone()
  geom.scale(w/2,h/2,d/2).rotateX(rx).rotateZ(rz).translate(x,y,z)
  const {position:p,normal:n}=geom.attributes
  const c=new T.Color()
  for(let i=0;i<p.count;i++){
   if(i%3===0){
    const u=p.getX(i)+p.getY(i)*.6,v=p.getZ(i)-p.getY(i)*.7
    c.set(color??cloth[Math.abs(Math.floor(u*28)*7+Math.floor(v*21)*3+Math.floor(p.getY(i)*19))%5])
   }
   positions.push(p.getX(i),p.getY(i)-.55,p.getZ(i)-.66)
   normals.push(n.getX(i),n.getY(i),n.getZ(i))
   colors.push(c.r,c.g,c.b)
  }
 }
 for(const s of [-1,1]){
  const x=s*.137
  part(x,.637,.64,.191,.17,.34,ink,0,0,2)
  part(x,.58,.64,.2,.058,.348,armor)
  part(x,.755,.7,.168,.205,.196,armor)
  part(x,.93,.69,.19,.32,.203,null,-.16,0,2)
  part(x,1.1,.68,.217,.29,.238,null,.12,0,2)
  part(x,.94,.572,.144,.16,.062,ink)
  part(s*.232,1.102,.69,.068,.17,.166,web)
  part(s*.234,1.468,.64,.19,.247,.204,null,.53,s*.15,2)
  part(s*.259,1.388,.568,.182,.077,.178,web,.55,0,2)
  part(s*.229,1.387,.466,.138,.145,.246,skin,.34,0,2)
  part(s*.18,1.436,.334,.145,.132,.173,ink,.24,0,2)
  part(s*.212,1.409,.391,.155,.152,.05,armor,.24)
  part(s*.331,1.49,.642,.017,.078,.119,0x19854a)
  part(s*.342,1.49,.642,.009,.052,.052,0xffd44a,.785)
  part(s*.348,1.49,.642,.008,.033,.034,0x164598,0,0,1)
 }
 part(0,1.183,.69,.43,.112,.294,ink)
 part(0,1.389,.675,.431,.427,.302,armor,-.13,0,2)
 for(const s of [-1,1]){
  part(.144*s,1.501,.66,.078,.217,.347,ink,-.09)
  part(.145*s,1.53,.66,.056,.186,.351,web,-.09)
  part(s*.14,1.293,.514,.105,.161,.08,ink)
 }
 part(0,1.408,.861,.331,.378,.157,ink,-.12)
 part(0,1.423,.923,.291,.306,.096,armor,-.12)
 for(let i=0;i<3;i++)part(0,1.393+i*.047,.976-i*.005,.24,.025,.018,web)
 for(const s of [-1,1])part(s*.106,1.414,.98,.032,.264,.024,ink,-.12)
 part(0,1.296,.965,.276,.108,.081,armor)
 part(0,1.41,.992,.042,.061,.013,blue)
 part(0,1.612,.63,.358,.143,.334,web,-.17,0,2)
 part(0,1.635,.619,.341,.115,.315,armor,.19,0,2)
 part(0,1.766,.597,.294,.325,.283,skin,0,0,2)
 part(0,1.693,.556,.268,.145,.245,0x322729,0,0,2)
 part(0,1.745,.45,.053,.074,.064,skin,0,0,2)
 part(0,1.804,.466,.287,.092,.065,ink)
 for(const s of [-1,1]){
  part(s*.071,1.809,.432,.116,.057,.022,0x364658,0,-s*.08)
  part(s*.156,1.774,.589,.074,.154,.128,ink)
  part(s*.189,1.775,.59,.031,.113,.092,web)
 }
 part(0,1.879,.601,.383,.149,.387,ink,-.08,0,2)
 part(0,1.91,.601,.38,.243,.382,armor,0,0,1)
 part(0,1.899,.409,.09,.076,.032,ink)
 // Continuous bands following the helmet contour.
 const tint=new T.Color(blue)
 for(const x of [.034,.089]){
  for(let i=0;i<24;i++){
   for(const [dx,dt] of [[-1,0],[-1,1],[1,0],[1,0],[-1,1],[1,1]]){
    const a=-.96+(i+dt)*.1,u=x+dx*.016,r=Math.sqrt(1-(u/.19)**2)
    positions.push(u,1.36+.126*r*Math.cos(a),-.059+.201*r*Math.sin(a))
    const n=new T.Vector3(u/.19,r*Math.cos(a),r*Math.sin(a)).normalize()
    normals.push(n.x,n.y,n.z)
    colors.push(tint.r,tint.g,tint.b)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}))
 mesh.position.set(0,.55,.66)
 return mesh
}
