export function pickup(T,base,box,group){
 const sand=0xa38b62,edge=0xc3ac80,iron=0x262729,black=0x101216,glass=0x1b3643
 const car=group(base,0,.73)
 car.rotation.y=-Math.PI/2
 car.scale.set(.74,1,1.55)
 const b=(...args)=>box(car,...args)
 const shade=new T.Mesh(new T.PlaneGeometry(5.3,1.88),new T.MeshBasicMaterial({color:0x080910,transparent:true,opacity:.63}))
 shade.rotation.x=-Math.PI/2;shade.position.y=.025;car.add(shade)
 b(0,.41,0,4.93,.33,1.42,black)
 b(-.03,.63,0,4.93,.33,1.54,sand)
 b(-.74,.82,0,3.19,.06,1.45,iron)
 for(let i=0;i<12;i++)b(-.75,.86,i*.11-.61,3.12,.025,.04,0x40403a)
 b(-2.42,.92,0,.13,.52,1.55,sand)
 b(1.4,1.09,0,1.09,.75,1.44,glass)
 b(1.42,1.49,0,1.12,.09,1.53,edge)
 b(2.22,.9,0,.68,.24,1.51,sand)
 b(2.49,.75,0,.15,.34,1.54,iron)
 b(2.56,.51,0,.17,.15,1.66,black)
 b(-2.52,.48,0,.15,.15,1.65,iron)
 b(.82,1.14,0,.085,.85,1.62,iron)
 for(let s of [-1,1]){
  b(-.79,.96,s*.75,3.2,.39,.1,sand)
  b(-.79,1.16,s*.75,3.22,.055,.13,edge)
  b(-.76,.94,s*.809,3.06,.055,.015,0x746143)
  b(-2.38,.94,s*.815,.13,.28,.04,0xef3720)
  b(2.52,.88,s*.64,.17,.17,.29,0xffebae)
  b(1.4,.85,s*.76,1.09,.37,.075,sand)
  b(1.11,.96,s*.81,.19,.04,.045,black)
  b(1.88,1.16,s*.88,.17,.13,.15,iron)
  for(let x of [.92,1.91])b(x,1.23,s*.72,.08,.51,.08,sand)
  for(let x of [-1.59,1.86]){
   b(x,.77,s*.806,1,.14,.19,iron)
   for(let [radius,depth,color,z] of [[.43,.37,black,.77],[.27,.04,0x514f49,.97],[.19,.05,iron,1],[.09,.06,edge,1.03]]){
    const wheel=new T.Mesh(new T.CylinderGeometry(radius,radius,depth,20),new T.MeshStandardMaterial({color}))
    wheel.rotation.x=Math.PI/2;wheel.position.set(x,.44,s*z);car.add(wheel)
   }
  }
 }
 for(let x of [-.86,0,.86])b(x,1,.814,.23,.2,.03,0x263f44)
 b(1.42,1.55,0,.68,.04,.88,0x857150)
 b(1.42,1.58,0,.42,.02,.09,0xece2be)
 b(1.42,1.58,0,.09,.02,.42,0xece2be)
 return [0,-1.36,1.36].map(x=>{
  const g=group(base,x,-.2)
  const part=(...args)=>box(g,...args)
  part(0,1.16,0,.15,.64,.15,iron)
  part(0,1.48,0,.32,.27,.76,0x30363b)
  part(0,1.53,-.81,.095,.095,1.06,black)
  part(0,1.53,-1.31,.14,.14,.22,iron)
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
