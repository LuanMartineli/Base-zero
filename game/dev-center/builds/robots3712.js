// Shared geometry per shell and rank. One articulated mesh per limb.
export const palette=["#DCE4E8", "#75D5EF", "#54D69A", "#20A653", "#2864DC", "#913FE2", "#F5D328", "#FF8A18", "#FF481F", "#E51024"]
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
 // Crown stripe follows the helmet from the brow to the back.
 const stripe=new T.LatheGeometry(
  [[.99,.27],[.94,.5],[.78,.76],[.52,.93],[.25,.99],[0,1]].map(([r,h])=>new T.Vector2(r,h)),
  8,-.33,.66)
 const band=profile([[0,-1],[.99,-1],[1,-.84],[.99,.8],[.94,1],[0,1]],16)
 function model(life){
  const tier=Math.floor((life-2)/3)+1,rank=(life-2)%3+1
  const heavy=tier>=7,k=(tier-1)/9
  const paint=tier===10?0xc50d29:palette[tier-1]
  const accent=[0x080b12,0xffffff,0xffce00][rank-1]
  const offset=.223+.099*k
  const g=new T.Group()
  g.add(shadow.clone())
  g.add(assemble(a=>{
   a(0,.68,0,.091,.14,.078,black,rod)
   for(let j=0;j<4;j++)a(0,.61+j*.043,0,(.087+.045*k)+j*.008,.014,.091,steel,rod)
   a(0,.57,0,.136,.065,.08,steel,joint)
   a(0,.57,.026,.122,.068,.081,paint,plate)
   a(0,.842,0,offset*.91,.161,.122+.052*k,black,plate)
   a(0,.848,.029,offset*.85,.14,.126+.05*k,paint,plate)
   for(let j=0;j<rank;j++)a((j-(rank-1)/2)*.041,.864,.154+.049*k,.022,.082,.017,tier<=3||tier===7?black:0xffffff,brick)
   if(tier>=4)a(0,.739,0,offset*.67,.038,.113,steel,cuff)
   if(tier>=6)a(0,.973,0,offset*.71,.033,.14,paint,rod)
   a(0,1,0,.067,.05,.066,steel,rod)
   a(0,1.144,0,.157,.16,.154,paint,helmet)
   a(0,1.144,0,.161,.164,.158,accent,stripe)
   a(0,1.14,.012,.162,.15,.161,0x030710,visor)
   for(const s of [-1,1]){
    a(s*.154,1.126,0,.022,.06,.065,steel,joint)
    a(s*.176,1.126,0,.007,.043,.046,paint,joint)
    a(s*offset,.914,0,.098,.099,.099,steel,helmet)
    const w=.1+.062*k
    a(s*offset,.939,0,w,.109,w,paint,helmet)
    for(let j=0;j<(tier>=9?2:1);j++){
     const x=s*(offset+j*.024),y=.938-j*.082
     a(x,y,0,w+.006,.047,w+.006,chrome,band,-s*.25)
     a(x,y,0,w+.008,.038,w+.008,accent,band,-s*.25)
     a(x,y-.046,0,w,.011,w,black,rod,-s*.25)
    }
    if(heavy){
     a(s*.149,.731,.025,.079,.057,.103,paint,cuff,-s*.27)
     a(s*.15,.584,0,.069,.068,.086,paint,plate)
    }
   }
  }))
  const strip=new T.Mesh(slit,heavy?new T.MeshBasicMaterial({color:tier>=9?0xff4021:0xffa324}):radiant)
  strip.position.set(0,1.134,.021);strip.scale.set(.164,.178,.162)
  g.add(strip)
  for(const s of [-1,1]){
   const leg=assemble(a=>{
    a(0,-.12,0,.048,.119,.046,black,rod)
    a(0,-.12,0,.06+.037*k,.093,.06+.032*k,tier>=4?paint:chrome,cuff)
    a(0,-.24,0,.067,.065,.061,black,joint)
    a(s*.063,-.24,0,.009,.043,.043,chrome,joint)
    if(tier>=5)a(0,-.24,.053,.077,.067,.061,steel,plate)
   })
   const shin=assemble(a=>{
    const w=.056+.048*k
    a(0,-.12,0,.043,.11,.043,steel,rod)
    a(0,-.12,.018,w,.105,w,paint,plate)
    if(tier>=8)a(0,-.19,.013,w*.94,.017,w*.93,steel,rod)
    a(0,-.222,0,.052,.045,.05,black,joint)
    a(0,-.265,.037,w+.018,.054,.126,paint,cuff)
    a(0,-.303,.037,w+.018,.018,.126,black,rod)
   })
   shin.position.y=-.244;leg.add(shin)
   leg.position.set(s*(.101+.041*k),.565,0);leg.rotation.z=s*.1;g.add(leg)
   const arm=assemble(a=>{
    const w=.064+.045*k
    a(0,-.115,0,w*.62,.102,w*.62,steel,rod)
    if(tier>=6)a(0,-.139,0,w*.79,.059,w*.79,paint,cuff)
    a(0,-.212,0,w*.8,.054,.056,black,joint)
    a(0,-.311,.018,w,.104,w,paint,cuff)
    a(0,-.3,.018,w+.001,.031,w+.001,accent,band)
    a(0,-.394,.022,w*.8,.015,w*.8,chrome,rod)
    a(0,-.446,.039,w*.9,.058,w*.88,black,helmet)
    for(let j=-1;j<=1;j++)a(j*w*.5,-.45,.038+w*.77,w*.4,.053,.025,steel,brick)
   })
   arm.position.set(s*offset,.91,0);arm.rotation.z=s*.17;g.add(arm)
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
