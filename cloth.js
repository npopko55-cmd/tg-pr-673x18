// Orthographic fabric mesh. The seam follows the grip first, then tension travels to the far edge.
function linenRenderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:true})
 if(!gl)return null
 const vs=`
 attribute vec2 xy;
 uniform vec4 drag;
 uniform float ratio;
 varying vec2 uv;
 varying float shade;
 void main(){
   float p=drag.x, stress=drag.z, t=drag.w;
   vec2 q=xy;
   float x=(xy.x-drag.y)*ratio;
   float y=1.09-xy.y;
   float radius=length(vec2(x,y));
   float grip=exp(-2.2*radius);
   float phase=atan(x,y)*13.+2.*radius-4.*t;
   float wave=sin(phase)+.42*sin(phase*1.93+.9)+.23*sin(phase*3.4);
   float f=stress*exp(-1.3*radius);
   float tension=stress*exp(-2.*abs(x));
   q.y+=p+.115*tension*(1.-.4*xy.y)+.012*f*wave+.022*stress*sin(5.*xy.x+6.*t);
   q.x-=x/ratio*grip*.66*stress;
   q.x+=.007*wave*f;
   shade=1.+f*(.36*cos(phase)+.23*cos(phase*1.93+.9)+.11*cos(phase*3.4)-.14);
   shade*=1.-.33*stress*exp(-40.*xy.y);
   uv=xy;
   gl_Position=vec4(q.x*2.-1.,1.-2.*q.y,0.,1.);
 }`
 const fs=`
 precision highp float;
 varying vec2 uv;
 varying float shade;
 uniform sampler2D textile;
 uniform float ratio;
 void main(){
  vec2 tex=vec2(uv.x*max(.95,ratio*.72),uv.y*max(1.,1.36/ratio));
  vec3 c=texture2D(textile,tex).rgb;
  float edge=min(uv.y,1.-uv.y);
  float thread=abs(sin(uv.x*ratio*1730.));
  float stitch=step(abs(edge-.028),.0014)+step(abs(edge-.034),.00085);
  c=mix(c,vec3(1.,.79,.32),stitch*(.45+.4*thread));
  c*=.98+.055*(1.-smoothstep(.0,.03,edge));
  gl_FragColor=vec4(c*shade,1.);
 }`
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program);gl.useProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 const vertices=[],nx=192,ny=84
 for(let j=0;j<ny;j++){
  for(let i=0;i<=nx;i++){
   const u=(j%2?nx-i:i)/nx
   vertices.push(u*1.24-.12,j/ny,u*1.24-.12,(j+1)/ny)
  }
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 const a=gl.getAttribLocation(program,'xy')
 gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
 const u=gl.getUniformLocation(program,'drag'),r=gl.getUniformLocation(program,'ratio')
 let ready=false,state=[0,.5,0,0]
 function paint(...params){
  state=params
  if(!ready)return
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform4fv(u,state);gl.uniform1f(r,canvas.width/canvas.height)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,vertices.length/2)
 }
 function size(){
  const scale=Math.min(2,devicePixelRatio,1900/Math.max(canvas.clientWidth,canvas.clientHeight))
  canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale)
  gl.viewport(0,0,canvas.width,canvas.height);paint(...state)
 }
 let img=new Image()
 img.onload=()=>{
  const tile=document.createElement('canvas');tile.width=tile.height=small?1024:2048
  tile.getContext('2d').drawImage(img,0,0,tile.width,tile.height)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,tile)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT)
  gl.generateMipmap(gl.TEXTURE_2D)
  ready=true;size();canvas.closest('main').classList.add('ready')
 }
 img.src=linenURL
 addEventListener('resize',size)
 return paint
}
