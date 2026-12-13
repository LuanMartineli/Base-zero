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
  const cloth=0x646653,vest=0x343b33
  function rounded(x,y,z,w,h,d,color){
   const mesh=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color}))
   mesh.scale.set(w,h,d);mesh.position.set(x,y,z);g.add(mesh)
   return mesh
  }
  for(const side of [-1,1]){
   rounded(side*.115,.705,.62,.102,.19,.122,vest)
   rounded(side*.115,.61,.55,.108,.07,.17,black)
   rounded(side*.115,1.08,.67,.1,.27,.13,cloth)
   rounded(side*.235,1.43,.52,.097,.105,.235,cloth).rotation.x=.25
   rounded(side*.19,1.42,.34,.09,.08,.115,black)
   rounded(side*.177,1.71,.6,.045,.093,.068,iron)
  }
  rounded(0,1.38,.65,.23,.3,.17,cloth)
  part(0,1.39,.78,.34,.34,.13,vest)
  part(0,1.44,.85,.23,.055,.02,0x83c9dd)
  rounded(0,1.68,.59,.17,.19,.16,0x523d2c)
  rounded(0,1.797,.585,.206,.148,.212,0x73735a)
  rounded(0,1.756,.585,.213,.04,.217,vest)
  part(0,1.936,.587,.047,.018,.25,vest)
  return g
 })
}
