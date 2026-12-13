// Shared geometry per shell and rank. One articulated mesh per limb.
export function robotFactory(T,scene){
 const steel=0x495566,black=0x16212e,chrome=0x87959d
 const sphere=new T.SphereGeometry(1,10,7),rod=new T.CylinderGeometry(1,1,2,8),brick=new T.BoxGeometry()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.22})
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
 function model(life){
  const blue=life>=5,paint=blue?0x53c8fc:0xe8edf1,rank=(life-2)%3+1
  const g=new T.Group()
  g.add(shadow.clone())
  g.add(assemble(a=>{
   a(0,.51,0,.081,.16,.08,black,rod)
   for(let y of [.45,.51,.57])a(0,y,0,.098,.021,.1,chrome)
   a(0,.425,0,.17,.084,.113,steel)
   a(0,.675,0,.214,.161,.144,black)
   a(0,.698,.044,.212,.142,.142,paint)
   a(0,.686,.182,.087,.038,.011,steel,brick)
   a(0,.874,0,.087,.095,.08,steel,rod)
   a(0,1.012,0,.223,.212,.204,paint)
   a(0,1.022,.098,.206,.145,.17,0x091323)
   a(0,1.072,.249,.151,.025,.023,0x21ffff)
   a(0,1.075,.258,.117,.012,.018,0xe5ffff)
   for(let i=0;i<rank;i++)a((i-(rank-1)/2)*.043,1.208,.054,.024,.015,.077,black,brick)
   for(const s of [-1,1]){
    a(s*.203,1.015,0,.045,.089,.091,steel)
    a(s*.222,.72,0,.075,.077,.08,chrome)
   }
  }))
  for(const s of [-1,1]){
   const leg=assemble(a=>{
    a(0,-.105,0,.048,.107,.046,steel,rod)
    a(0,-.193,.013,.073,.067,.07,black)
    a(0,-.19,.058,.048,.046,.032,chrome)
    a(0,-.281,0,blue?.062:.041,.084,.047,blue?paint:chrome,rod)
    a(0,-.355,.036,.087,.059,.135,paint)
    a(0,-.393,.036,.17,.035,.22,black,brick)
   })
   leg.position.set(s*.115,.425,0);g.add(leg)
   const arm=assemble(a=>{
    a(0,-.104,0,.04,.102,.04,steel,rod)
    a(0,-.208,0,.06,.06,.064,black)
    a(0,-.301,.026,blue?.068:.044,.092,.055,blue?paint:chrome,rod)
    a(0,-.407,.06,.068,.078,.079,black)
    a(0,-.397,.116,.052,.043,.04,steel)
   })
   arm.position.set(s*.238,.72,0);arm.rotation.z=s*.21;g.add(arm)
  }
  return g
 }
 return (x,z,life)=>{
  if(!cache.has(life))cache.set(life,model(life))
  const g=cache.get(life).clone()
  g.position.set(x,0,z);scene.add(g)
  const [,,l,a,r,b]=g.children
  const phase=g.id*.63
  g.walk=t=>{
   const k=Math.sin(t*13+phase)
   l.rotation.x=.44*k;r.rotation.x=-.44*k
   a.rotation.x=-.41*k;b.rotation.x=.41*k
  }
  return g
 }
}
