export function buildCity(T,scene){
 let seed=713
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function texture(w,h,paint,grain=0){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  paint(ctx)
  if(grain){
   const im=ctx.getImageData(0,0,w,h)
   for(let i=0;i<im.data.length;i+=4){
    const n=(rand()-.5)*grain
    for(let j=0;j<3;j++) im.data[i+j]+=n
   }
   ctx.putImageData(im,0,0)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 const road=texture(768,4096,c=>{
  const shade=c.createLinearGradient(0,0,768,0)
  ;['#191c22','#3e4146','#494d50','#393d42','#48494a','#393f45','#15191e'].forEach((v,i)=>shade.addColorStop(i/6,v))
  c.fillStyle=shade;c.fillRect(0,0,768,4096)
  for(let i=0;i<1900;i++){
   c.fillStyle=rand()<.5?'#07090f0c':'#ffffff06'
   c.beginPath();c.ellipse(rand()*768,rand()*4096,rand()*48,rand()*89,0,0,7);c.fill()
  }
  for(let x of [378,387,55,709]){
   c.fillStyle=x<100||x>700?'#b8b5a7':'#c89949';c.fillRect(x,0,4,4096)
  }
  for(let y=990;y<4096;y+=1980){
   c.fillStyle='#b1b0a6'
   for(let x=82;x<690;x+=48)c.fillRect(x,y+502,25,89)
   c.fillRect(56,y+610,657,9)
   c.strokeStyle='#21252a';c.lineWidth=5
   for(let r=6;r<32;r+=8){c.beginPath();c.arc(240,y+243,r,0,7);c.stroke()}
  }
  for(let i=0;i<280;i++){
   let x=rand()*768,y=rand()*4096,dx=rand()*14-7
   c.strokeStyle='#13181d88';c.lineWidth=rand()*2;c.beginPath();c.moveTo(x,y)
   for(let j=0;j<14;j++)c.lineTo(x+=dx+rand()*20-10,y+=rand()*13-3)
   c.stroke()
  }
  c.fillStyle='#35383b95'
  for(let i=0;i<55000;i++)c.fillRect(rand()*768,rand()*4096,rand()*5,rand()*9)
 },43)
 const plane=new T.Mesh(new T.PlaneGeometry(8,48),new T.MeshBasicMaterial({map:road}))
 plane.rotation.x=-Math.PI/2;plane.position.z=-17;scene.add(plane)
 const batches=new Map(),obj=new T.Object3D(),cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(.6)
 function block(x,y,z,w,h,d,color,rx=0,rz=0,geo=cube){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,0,rz);obj.updateMatrix()
  if(!batches.has(geo)) batches.set(geo,[])
  batches.get(geo).push([obj.matrix.clone(),new T.Color(color)])
 }
 function tower(x,z,floors,tint){
  let h=floors*1.6
  const map=texture(384,128*floors,c=>{
   c.fillStyle=tint;c.fillRect(0,0,384,h*80)
   for(let y=0;y<128*floors;y+=128){
    c.fillStyle='#15192099';c.fillRect(0,y,384,11)
    c.fillStyle='#aba59b';c.fillRect(0,y,384,3)
    for(let x=0;x<384;x+=64){
     c.fillStyle='#161b22';c.fillRect(x+9,y+24,46,78)
     c.fillStyle=rand()<.08?'#e9a558':rand()<.5?'#374350':'#242a33'
     c.fillRect(x+12,y+29,40,70)
     c.fillStyle='#161920';c.fillRect(x+30,y+26,3,74);c.fillRect(x+9,y+50,44,4)
     c.fillStyle='#99968d';c.fillRect(x+6,y+102,52,4)
    }
   }
   for(let i=0;i<400;i++){c.fillStyle='#11111115';c.fillRect(rand()*384,rand()*128*floors,rand()*6,rand()*230)}
  },26)
  const m=new T.Mesh(cube,new T.MeshLambertMaterial({map}))
  m.position.set(x,h/2,z);m.scale.set(5,h,5);scene.add(m)
  block(x,h,z,5.15,.19,5.15,0x393939);block(x+.5,h+.4,z,2,.8,2,0x555458)
 }
 for(let s of [-1,1]){
  for(let i=0;i<26;i++){
   block(s*4.46,.06,4-i*2,1.56,.12,1.99,0x535155)
   block(s*3.66,.09,4-i*2,.16,.18,1.97,0x89837b)
  }
  for(let i=0;i<7;i++){
   const z=-9-i*5.4,x=s*6.8
   if((i+(s>0?1:0))%3===0){
    for(let j=0;j<5;j++){
     let w=4.8-j*.64
     block(x+s*j*.32,j*1.55,z,w,.17,4.9,0x484440,.036*j)
     for(let k=-2;k<=2;k+=2){
      block(x+s*1.9,j*1.55+.7,z+k,.27,1.55,.28,0x4b4747)
      block(x-s*(w-2.6),j*1.55+.72,z+k,.18,j>2?.75:1.55,.2,0x625951,0,rand()*.25)
      block(x-s*(w-2.6),j*1.55+1,z+k,.035,1.4,.035,0x211e1e)
     }
    }
    block(x+s*2.3,3,z,.2,6,5,0x242328)
   }else tower(x,z,4+Math.floor(rand()*6),['#726c64','#505963','#82736b'][i%3])
  }
  for(let i=0;i<400;i++){
   let z=-3-rand()*31,size=.08+rand()**3*.74
   let u=3.15+rand()*2
   block(s*u,(u-3.15)*rand()*.65,z,size,size*.74,size*1.4,[0x28292b,0x675d54,0x464447,0x594238][i%4],rand()*4,rand()*4,i%3?rock:cube)
  }
  for(let z=-10;z>-40;z-=12){
   block(s*3.74,1.6,z,.085,3.2,.085,0x222328)
   block(s*3.38,3.18,z,.86,.07,.08,0x25272c)
   block(s*3,3.12,z,.38,.09,.19,0xffca82)
  }
 }
 for(let i=-2;i<=2;i++)tower(i*5.2,-43-Math.abs(i)*2,4+Math.floor(rand()*9),'#555659')
 for(const [geo,items] of batches){
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length)
  items.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color)})
  scene.add(mesh)
 }
 const glow=texture(128,128,c=>{
  let g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.35,'#ffffff88');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const particles=[]
 for(const [x,z,y] of [[-3.48,-6,.21],[3.6,-9,.25],[-4.6,-12,1.76],[4.7,-16,3.3],[-3.6,-21,.3],[3.6,-28,.2]]){
  for(let i=0;i<34;i++){
   const smoke=i<10,halo=i===10
   const p=new T.Sprite(new T.SpriteMaterial({map:glow,color:smoke?0x14151b:halo?0xff5308:i%3?0xff6506:0xffc532,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending}))
   scene.add(p)
   const a=rand(),u=rand()-.5
   particles.push(t=>{
    const f=(a+t*(smoke?.23:1.6+a))%1
    let size=smoke?1+f*2:halo?2.5:.48*(1-f)
    p.scale.set(size,size*(smoke||halo?1:2),1)
    p.position.set(x+(halo?0:u*.86+f*(smoke?.85:.12)),y+(halo?.28:smoke?.6+f*3:f*(1.25-Math.abs(u))),z+a*.42)
    p.material.opacity=halo?.48+.06*Math.sin(t*21):smoke?.64*(1-f):1-f*f
   })
  }
 }
 return t=>particles.forEach(update=>update(t))
}
