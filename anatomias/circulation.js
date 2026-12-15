// A stream of biconcave cells, lit and projected in three dimensions.
// The background is static. Only the cells are drawn on the canvas.
(() => {
  'use strict';
  const canvas = document.querySelector('.vessel canvas');
  const control = document.querySelector('.motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let stopped = preference.matches;
  let visible = false, draw, elapsed = 0, last = 0, frame;
  const {sin, cos, PI, min, max} = Math;
  const clamp = x => min(1, max(0, x));

  // Generate a closed surface of revolution. The two faces dip in the middle.
  function mesh(rows, sides) {
    const points = [], indices = [];
    const height = a => {
      const r2 = sin(a) ** 2;
      return cos(a) * (.108 + .96 * r2 - .58 * r2 * r2);
    };
    for (let j = 0; j <= rows; ++j) {
      const a = PI * j / rows;
      const r = sin(a), z = height(a);
      const dr = cos(a), dz = (height(a + .001) - height(a - .001)) * 500;
      const len = Math.hypot(dr, dz);
      for (let k = 0; k < sides; ++k) {
        const b = 2 * PI * k / sides;
        points.push(r * cos(b), r * sin(b), z, -dz * cos(b) / len, -dz * sin(b) / len, dr / len);
        const i = j * sides + k, right = j * sides + (k + 1) % sides;
        if (j < rows) indices.push(i, i + sides, right, right, i + sides, right + sides);
      }
    }
    return {points:new Float32Array(points), indices:new Uint16Array(indices)};
  }

  // A slower current near the wall, with a small periodic variation in speed.
  const cells = Array.from({length:28}, (_, i) => {
    const phi = i * 2.4 + .32;
    const r = 1.15 + .95 * (.5 + .5 * sin(i * 4.7));
    return {x:r*cos(phi), y:r*sin(phi), speed:1.04 - .09*r*r, phase:phi, offset:(i * 7.719 + 2.35) % 17};
  });
  const scene = cells.map(() => ({}));
  function project(t) {
    const time = t + .045 * sin(t * 4.7);
    cells.forEach((c, i) => {
      const d = scene[i];
      d.z = 17.45 - ((17 - c.offset + time * c.speed) % 17);
      d.x = c.x + .21 * sin(c.phase + t * .37);
      d.y = c.y + .16 * cos(c.phase + t * .42);
      d.pitch = .7 + .72 * sin(c.phase + t * .51);
      d.roll = c.phase + .21 * t;
      d.alpha = clamp((17.45 - d.z) * .22) * clamp((d.z - .48) * 1.6);
    });
    return scene;
  }

  function gpu(gl) {
    const program = gl.createProgram();
    function shader(type, source) {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(part));
      gl.attachShader(program, part);
      gl.deleteShader(part);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec3 position, normal;
      uniform vec3 center;
      uniform vec2 angle;
      uniform float aspect;
      varying vec3 n;
      varying vec3 eye;
      vec3 spin(vec3 p) {
        float a = cos(angle.x), b = sin(angle.x);
        float c = cos(angle.y), d = sin(angle.y);
        vec2 q = vec2(p.x, a*p.y - b*p.z);
        return vec3(c*q.x - d*q.y, d*q.x + c*q.y, b*p.y + a*p.z);
      }
      void main() {
        vec3 p = center + .48 * spin(position);
        float depth = -p.z;
        gl_Position = vec4(1.72*p.x/aspect, 1.72*p.y + .16*depth, 1.01*depth - .20, depth);
        n = spin(normal);
        eye = -p;
      }
    `);
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec3 n;
      varying vec3 eye;
      uniform float fade;
      void main() {
        vec3 v = normalize(eye);
        vec3 N = normalize(n);
        vec3 key = normalize(vec3(-.72,.8,.54));
        float light = max(0., dot(N, key));
        float gloss = pow(max(dot(N, normalize(key+v)),0.),24.);
        float rim = pow(1.0 - clamp(dot(N, v),0.,1.),2.3);
        float edge = max(0.,dot(N,normalize(vec3(.32,.65,-.7))));
        vec3 color = vec3(.32,.009,.042) + vec3(.64,.095,.032)*light;
        color += vec3(.28,.22,.115)*gloss + rim * (vec3(.69,.10,.045) + vec3(-.6,.79,.96)*edge);
        color += edge * vec3(.35,.03,.02);
        color = mix(color, vec3(.035,.43,.48), smoothstep(5.,18.,eye.z)*.84);
        gl_FragColor = vec4(color, fade);
      }
    `);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const shape = mesh(22,40);
    function buffer(type, data) {
      gl.bindBuffer(type, gl.createBuffer());
      gl.bufferData(type, data, gl.STATIC_DRAW);
    }
    buffer(gl.ARRAY_BUFFER, shape.points);
    buffer(gl.ELEMENT_ARRAY_BUFFER, shape.indices);
    ['position','normal'].forEach((name, i) => {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, i * 12);
    });
    const [center, angle, aspect, fade] = ['center','angle','aspect','fade'].map(k => gl.getUniformLocation(program, k));
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clearColor(0,0,0,0);
    return (t, w, h) => {
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(aspect,w/h);
      for (const cell of project(t)) {
        gl.uniform3f(center, cell.x, cell.y, -cell.z);
        gl.uniform2f(angle, cell.pitch, cell.roll);
        gl.uniform1f(fade, cell.alpha);
        gl.drawElements(gl.TRIANGLES, shape.indices.length, gl.UNSIGNED_SHORT, 0);
      }
    };
  }

  // Without WebGL, rasterize a small set of rotated meshes once, then reuse them.
  function software(ctx) {
    const {points, indices} = mesh(25,48);
    const cache = new Map();
    function surface(pitch) {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 184;
      const target = tile.getContext('2d');
      const vertices = [];
      for (let i=0; i<points.length; i+=6) {
        const y = points[i+1]*cos(pitch)-points[i+2]*sin(pitch);
        const ny = points[i+4]*cos(pitch)-points[i+5]*sin(pitch);
        const nz = points[i+4]*sin(pitch)+points[i+5]*cos(pitch);
        const diffuse = clamp(-.5*points[i+3]+.67*ny+.55*nz);
        const edge = (1-clamp(nz))**3;
        vertices.push([92+89*points[i],92-89*y,points[i+1]*sin(pitch)+points[i+2]*cos(pitch),diffuse,edge,nz]);
      }
      const faces = [];
      for (let i=0; i<indices.length; i+=3) {
        const a=vertices[indices[i]], b=vertices[indices[i+1]], c=vertices[indices[i+2]];
        if (a[5]+b[5]+c[5]>0) faces.push([a,b,c,a[2]+b[2]+c[2]]);
      }
      faces.sort((a,b) => a[3]-b[3]);
      for (const [a,b,c] of faces) {
        const d=(a[3]+b[3]+c[3])/3, r=(a[4]+b[4]+c[4])/3;
        target.fillStyle=target.strokeStyle='rgb('+(80+171*d+120*r)+','+(4+31*d+42*r)+','+(12+17*d+28*r)+')';
        target.beginPath();
        target.moveTo(a[0],a[1]); target.lineTo(b[0],b[1]); target.lineTo(c[0],c[1]);
        target.closePath(); target.fill(); target.stroke();
      }
      return tile;
    }
    return (t,w,h) => {
      ctx.clearRect(0,0,w,h);
      const ordered=project(t).slice().sort((a,b)=>b.z-a.z);
      for (const cell of ordered) {
        const zoom=.86*h/cell.z, size=zoom*.99, angle=Math.round(cell.pitch*12);
        if (!cache.has(angle)) cache.set(angle,surface(angle/12));
        ctx.save();
        ctx.globalAlpha=cell.alpha*(1-.62*clamp((cell.z-4)/13));
        ctx.translate(w/2+cell.x*zoom,h*.42-cell.y*zoom);
        ctx.rotate(-cell.roll);
        ctx.drawImage(cache.get(angle),-size/2,-size/2,size,size);
        ctx.restore();
      }
    };
  }

  function render() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const scale=min(1.6,devicePixelRatio,1100/w);
    if (canvas.width!==Math.round(w*scale) || canvas.height!==Math.round(h*scale)) {
      canvas.width=Math.round(w*scale); canvas.height=Math.round(h*scale);
    }
    draw(elapsed,canvas.width,canvas.height);
  }
  function tick(now) {
    if (now-last>=32) {
      elapsed += min(.065,(now-last)/1000);
      last=now;
      render();
    }
    frame=requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    control.querySelector('use').setAttribute('href',stopped ? '#play' : '#pause');
    control.querySelector('span').textContent=stopped ? 'Animer' : 'Pause';
    control.setAttribute('aria-label',stopped ? 'Animer les globules rouges' : 'Mettre en pause les globules rouges');
    if (!visible || document.hidden || !draw || document.querySelector('dialog[open]')) return;
    render();
    last=performance.now();
    if (!stopped) frame=requestAnimationFrame(tick);
  }
  control.addEventListener('click',()=>{ stopped=!stopped; update(); });
  preference.addEventListener('change',()=>{stopped=preference.matches; update();});
  document.addEventListener('visibilitychange',update);
  const dialogs = new MutationObserver(update);
  document.querySelectorAll('dialog').forEach(el => dialogs.observe(el,{attributes:true,attributeFilter:['open']}));
  new ResizeObserver(()=>{if(visible && draw) render();}).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible && !draw) {
      const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
      draw=gl ? gpu(gl) : software(canvas.getContext('2d'));
      control.hidden=false;
      canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); cancelAnimationFrame(frame); });
      canvas.addEventListener('webglcontextrestored',()=>{ draw=gpu(gl); update(); });
    }
    update();
  }).observe(canvas);
})();
