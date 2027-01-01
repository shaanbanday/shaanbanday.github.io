/* CAD models in 3D, drawn with plain WebGL: drag to spin, scroll or pinch to zoom. Used on several project pages.
   <canvas data-model="file" data-tilt="x y"> names the model and its starting angle. A model only downloads when someone scrolls near it, and never on phones. */
(()=>{const S=document.getElementById('model'),C=S.querySelector('canvas'),{sin,cos,hypot,max,min,abs}=Math,[TX,TY]=C.dataset.tilt.split(' ').map(Number),gone=()=>S.parentNode.style.display='none',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gl,R,us,uR,uo,uv,ue,Q,lines=0,n=0,z=1,zt=1,T=[0,0,0],B=[1,1,1],unit=1,vx=0,vy=0,raf,last,W,H,sc,live=false;const ZMAX=7,P=new Map();
const mul=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j])),rx=a=>[[1,0,0],[0,cos(a),-sin(a)],[0,sin(a),cos(a)]],ry=a=>[[cos(a),0,sin(a)],[0,1,0],[-sin(a),0,cos(a)]];
const home=()=>{R=mul(rx(TX),ry(TY));zt=1;vx=vy=0;wake()};
function start(buf){gl=C.getContext('webgl',{antialias:true,alpha:true});if(!gl)return gone();const[nv,ni,nl]=new Uint32Array(buf,0,3);[unit,...B]=new Float32Array(buf,12,4);Q=new Int16Array(nv*3);{const a=new Int16Array(buf,28,nv*6);for(let i=0;i<nv;i++)for(let j=0;j<3;j++)Q[i*3+j]=a[i*6+j]}const pr=gl.createProgram(),sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pr,o)};
sh(gl.VERTEX_SHADER,'attribute vec3 p,n,c;uniform mat3 R;uniform vec4 o;uniform vec2 s;uniform float E;varying vec3 N,P,K;void main(){vec3 q=R*(p*o.w-o.xyz);N=R*n;P=q;K=c;float d=24.-q.z;gl_Position=vec4(q.x*s.x*24.,q.y*s.y*24.,-(q.z+E*.03)*.06*d,d);}');
sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec3 N,P,K;uniform vec2 v2;uniform float E;void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,24)-P);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.45,.75,.7)),m=normalize(vec3(.8,-.1,.45)),r=reflect(-v,n);float d=max(dot(n,l),0.)*.62+max(dot(n,m),0.)*.18+max(n.z,0.)*.3+.2;float g=dot(K,vec3(1))>.25?1.:.2;vec3 q=K*K*d*1.25+(vec3(1.,.97,.9)*pow(max(dot(r,l),0.),42.)*.3+smoothstep(.1,.9,r.y)*.02)*g;vec2 e=min(gl_FragCoord.xy,v2-gl_FragCoord.xy)/v2/vec2(.05,.06);float f=smoothstep(0.,1.,min(e.x,e.y));gl_FragColor=vec4(mix(sqrt(1.-exp(-1.6*q)),K*.22,E)*f,f);}');
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return gone();gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,28,nv*12),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(buf,28+nv*12,(ni+nl)*2),gl.STATIC_DRAW);
[['p',gl.SHORT,0],['n',gl.BYTE,6],['c',gl.UNSIGNED_BYTE,9]].forEach(([k,t,o])=>{const i=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,t,true,12,o)});gl.enable(gl.DEPTH_TEST);
[uR,uo,us,uv,ue]=['R','o','s','v2','E'].map(k=>gl.getUniformLocation(pr,k));n=ni;lines=nl;size()}
function size(){const r=C.getBoundingClientRect(),d=min(devicePixelRatio||1,2);if(!r.width||!gl)return;W=r.width;H=r.height;C.width=W*d;C.height=H*d;gl.viewport(0,0,C.width,C.height);gl.uniform2f(uv,C.width,C.height);wake()}
/* the whole model always fits at normal zoom, whichever way it is turned */
function fit(){let a=0,b=0;const[[p,q,r],[t,u,v],[f,g,h]]=R,k=unit/32767;for(let i=0;i<Q.length;i+=3){const x=Q[i]*k,y=Q[i+1]*k,w=Q[i+2]*k,d=24/(24-f*x-g*y-h*w);a=max(a,abs(p*x+q*y+r*w)*d);b=max(b,abs(t*x+u*y+v*w)*d)}sc=min(W*.45/a,H*.44/b,W/10.4)}
function draw(){fit();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(uR,false,[0,1,2].flatMap(j=>R.map(r=>r[j])));gl.uniform4f(uo,...T,unit);gl.uniform2f(us,2*sc*z/W,2*sc*z/H);gl.uniform1f(ue,0);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);if(lines){gl.uniform1f(ue,1);gl.drawElements(gl.LINES,lines,gl.UNSIGNED_SHORT,n*2)}}
/* zooming moves the centre of the view toward (x,y), without leaving the model */
function zoomTo(k,x=0,y=0){const a=z;z=max(1,min(ZMAX,k));const m=(1/a-1/z)/sc;T=T.map((t,j)=>{const l=B[j]*(1-1/z);return max(-l,min(l,t+(x*R[0][j]+y*R[1][j])*m))})}
let zx=0,zy=0;const ask=(f,x=0,y=0)=>{zt=max(1,min(ZMAX,zt*f));zx=x;zy=y;wake()};
function tick(t){const dt=min(.04,(t-(last??t))/1000);last=t;if(!P.size){R=mul(ry(vx*dt),mul(rx(vy*dt),R));const f=Math.exp(-3*dt);vx*=f;vy*=f}
if(z!==zt)zoomTo(calm||abs(zt-z)<.003?zt:z+(zt-z)*(1-Math.exp(-14*dt)),zx,zy);draw();raf=P.size||z!==zt||hypot(vx,vy)>.02?requestAnimationFrame(tick):0}
function wake(){if(!raf&&W&&n){last=null;raf=requestAnimationFrame(tick)}}
const pos=e=>{const r=C.getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k-W/2,H/2-(e.clientY-r.top)*k]};let lt=0;
C.onpointerdown=e=>{if(e.button||!n)return;try{C.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,pos(e));lt=e.timeStamp;vx=vy=0;live=true;C.classList.add('grab');wake()};
C.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;const b=pos(e);P.set(e.pointerId,b);
if(P.size>1){const o=[...P].find(([i])=>i!==e.pointerId)[1],g=p=>hypot(p[0]-o[0],p[1]-o[1]);zt=z*g(b)/max(20,g(a));zoomTo(zt,(b[0]+o[0])/2,(b[1]+o[1])/2);zt=z;return}
const k=.009/Math.sqrt(z),dx=(b[0]-a[0])*k,dy=(a[1]-b[1])*k,dt=max(.004,(e.timeStamp-lt)/1000);R=mul(ry(dx),mul(rx(dy),R));vx=calm?0:vx*.5+dx/dt*.5;vy=calm?0:vy*.5+dy/dt*.5;lt=e.timeStamp};
const up=e=>{if(!P.delete(e.pointerId))return;if(P.size||e.timeStamp-lt>90)vx=vy=0;const m=6;vx=max(-m,min(m,vx));vy=max(-m,min(m,vy));if(!P.size)C.classList.remove('grab');wake()};C.onpointerup=C.onpointercancel=C.onlostpointercapture=up;
/* the page scrolls as usual until the model is clicked, and again once the mouse leaves it */
C.onpointerleave=()=>{if(!P.size)live=false};C.addEventListener('wheel',e=>{if(!n||!(live||e.ctrlKey))return;e.preventDefault();ask(Math.exp(-max(-120,min(120,e.deltaY*(e.deltaMode?33:1)))*(e.ctrlKey?.01:.0022)),...pos(e))},{passive:false});
S.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>+b.dataset.z?ask(+b.dataset.z):home());
C.onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){if(calm)R=mul(ry(k[0]*.15),mul(rx(k[1]*.15),R));else{vx=k[0]*1.8||vx;vy=k[1]*1.8||vy}}else if(e.key==='+'||e.key==='=')ask(1.25);else if(e.key==='-'||e.key==='_')ask(.8);else return;e.preventDefault();wake()};
C.addEventListener('webglcontextlost',e=>{e.preventDefault();gone()});
S.view=()=>({z,zt,T,R,live,n,W,H});home();new ResizeObserver(size).observe(C);
const io=new IntersectionObserver(v=>{if(!v.some(x=>x.isIntersecting))return;io.disconnect();fetch('../../models/'+C.dataset.model+'.bin').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(start).catch(gone)},{rootMargin:'600px'});io.observe(C)})();
