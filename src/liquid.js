// WebGL "liquid colour" background: domain-warped noise in the brand palette.
// Acts like a looping background video, but it's ~1 KB of shader. Falls back to a CSS gradient.

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.7;
 p+= (m-.5)*.25;
 float a=fbm(p+vec2(t*.05,t*.035));
 float b=fbm(p*1.25+a*2.1+vec2(-t*.04,t*.05));
 float c=fbm(p*.8+b*1.6+vec2(t*.03,-t*.02));
 vec3 violet=vec3(.357,.247,.847),pink=vec3(1.,.373,.635),orange=vec3(1.,.478,.184),mint=vec3(.24,.86,.59),sky=vec3(.43,.78,1.),night=vec3(.075,.094,.227);
 vec3 col=mix(night,violet,smoothstep(.15,.55,b));
 col=mix(col,pink,smoothstep(.45,.8,a));
 col=mix(col,orange,smoothstep(.62,.9,c));
 col=mix(col,mint,smoothstep(.72,.95,b*a*1.7));
 col=mix(col,sky,smoothstep(.8,1.,c*b*1.6));
 col*=.82+.25*smoothstep(1.2,.2,length(uv-.5));
 col+=(h(gl_FragCoord.xy+t)-.5)*.045;
 gl_FragColor=vec4(col,1.);
}`;

export function liquid(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.style.background = "linear-gradient(135deg,#5b3fd8,#ff5fa2,#ff7a2f)"; return; }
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
  addEventListener("pointermove", (e) => { m.tx = e.clientX / innerWidth; m.ty = 1 - e.clientY / innerHeight; });
  const frame = () => {
    if (!run) return;
    m.x += (m.tx - m.x) * 0.04; m.y += (m.ty - m.y) * 0.04;
    gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform2f(uM, m.x, m.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) requestAnimationFrame(frame); }).observe(canvas);
}
