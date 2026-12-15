// Small software depth buffer for the actor. The scene still works with WebGL disabled.
// Split each projected box face into two triangles and interpolate its camera-space depth.
const side=512
const layer=document.createElement('canvas')
layer.width=layer.height=side
const context=layer.getContext('2d')
const image=context.createImageData(side,side),data=image.data
const z=new Float32Array(side*side)
const colors=new Map()
function rgb(hex){
  if(!colors.has(hex))colors.set(hex,[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)))
  return colors.get(hex)
}
function triangle(a,b,d,color,id){
  const x0=a[0]+256,y0=a[1]+293
  const u=b[0]-a[0],v=b[1]-a[1],r=d[0]-a[0],s=d[1]-a[1]
  const det=u*s-v*r
  if(Math.abs(det)<.01)return
  const minX=Math.max(1,Math.ceil(x0+Math.min(0,u,r)))
  const maxX=Math.min(side-2,Math.floor(x0+Math.max(0,u,r)))
  const minY=Math.max(1,Math.ceil(y0+Math.min(0,v,s)))
  const maxY=Math.min(side-2,Math.floor(y0+Math.max(0,v,s)))
  const dz1=b[2]-a[2],dz2=d[2]-a[2]
  const step1=s/det,step2=-v/det
  for(let y=minY;y<=maxY;y++){
    let m=(minX-x0)*step1-(y-y0)*r/det,n=(minX-x0)*step2+(y-y0)*u/det
    let off=y*side+minX
    for(let x=minX;x<=maxX;x++,off++,m+=step1,n+=step2){
      if(m<-.0001||n<-.0001||m+n>1.0001)continue
      const depth=a[2]+m*dz1+n*dz2
      if(z[off]>depth)continue
      z[off]=depth
      const i=off*4
      data[i]=color[0];data[i+1]=color[1];data[i+2]=color[2];data[i+3]=id
    }
  }
}
export function raster(c,faces,bounds,light,technical){
  z.fill(-999)
  data.fill(0)
  let id=0
  for(const {poly,color} of faces){
    const [a,b,d,e]=poly,rgbFace=rgb(color)
    id=id%254+1
    triangle(a,b,d,rgbFace,id)
    triangle(a,d,e,rgbFace,id)
  }
  const x0=Math.max(2,Math.floor(bounds[0])+256),x1=Math.min(side-3,Math.ceil(bounds[2])+256)
  const y0=Math.max(2,Math.floor(bounds[1])+293),y1=Math.min(side-3,Math.ceil(bounds[3])+293)
  for(let y=y0;y<=y1;y++){
    for(let x=x0;x<=x1;x++){
      const j=y*side+x,k=j*4
      if(z[j]===-999)continue
      const edge=z[j]-Math.min(z[j-1],z[j+1],z[j+side],z[j-side])
      const rim=edge>400?1:edge>10?.34:0
      const backlight=light*(rim+.15*Math.abs(x-256)/100)
      if(technical&&(data[k+3]!==data[k+7]||data[k+3]!==data[k+3+4*side])){
        data[k]=102;data[k+1]=240;data[k+2]=255
      }else{
        const shade=.76+.21*(1-y/side)+z[j]*.001
        data[k]=data[k]*shade+50*backlight
        data[k+1]=data[k+1]*shade+187*backlight
        data[k+2]=data[k+2]*shade+228*backlight
      }
      data[k+3]=255
    }
  }
  context.putImageData(image,0,0)
  c.drawImage(layer,-256,-293)
}
