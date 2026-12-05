// WebGL silk: soft folds of blush, butter and cream with a gold sheen.
// Plays like a looping background film for ~1 KB of shader; falls back to a CSS gradient.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);
 p+=(m-.5)*.18;
 float w=fbm(p*1.4+vec2(t*.03,-t*.02));
 float fold=sin((p.x*2.2+p.y*1.3)*3.1+w*5.2+t*.25);
 float fold2=sin((p.x*-1.4+p.y*2.4)*2.4+w*4.+t*.18);
 float s=fold*.6+fold2*.4;
 vec3 blush=vec3(.965,.839,.871),rose=vec3(.898,.561,.663),butter=vec3(.969,.89,.631),cream=vec3(.984,.965,.933),gold=vec3(.788,.635,.294),plum=vec3(.227,.122,.169);
 vec3 col=mix(rose,blush,smoothstep(-.9,.2,s));
 col=mix(col,butter,smoothstep(.15,.85,w+fold2*.25));
 col=mix(col,cream,pow(smoothstep(.55,1.,s),3.)*.9);
 col+=gold*pow(max(0.,fold),18.)*.55;
 col=mix(col,plum,smoothstep(.75,1.25,length(uv-.5)*1.4)*.35);
 col+=(h(gl_FragCoord.xy+t)-.5)*.03;
 gl_FragColor=vec4(col,1.);
}`;

export function silk(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.style.background = "linear-gradient(135deg,#f6d6de,#f7e3a1,#e58fa9)"; return () => {}; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "m");
  const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let run = false, t0 = performance.now();
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.25); // soft image: low res is fine and cheap
    canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size(); addEventListener("resize", size);
  const mv = (e) => { m.tx = e.clientX / innerWidth; m.ty = 1 - e.clientY / innerHeight; };
  addEventListener("pointermove", mv);
  const frame = () => {
    if (!run) return;
    m.x += (m.tx - m.x) * 0.04; m.y += (m.ty - m.y) * 0.04;
    gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform2f(uM, m.x, m.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) requestAnimationFrame(frame); }); io.observe(canvas);
  return () => { run = false; io.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", mv); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
}
