/*
  The city behind the page: a 3D model of central Addis Ababa made from real
  building outlines and height estimates (data/city.bin), standing on satellite
  imagery (images/satellite.webp), under a network of linked words.

  It answers to the pointer only. The view turns towards it, and a scan follows
  it over the ground, showing the true satellite colours and shading buildings
  by height. Scrolling does nothing. Drawing stops once everything has settled.
*/
{
  const scene = document.getElementById('scene');
  const overlay = document.getElementById('overlay');
  const pen = overlay.getContext('2d');
  const readout = document.getElementById('readout');
  const hero = document.querySelector('.hero');
  const gl = scene.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const SCAN = 400;          // metres around the pointer
  const REACH = 1900;        // how far from the centre the scan may go
  const TRAIL = 8;           // earlier scan positions that fade out behind it
  const STRETCH = 1.35;      // heights are drawn taller than life

  // ── Small vector helpers ──
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };

  // ── Shaders ──
  const COMMON = `#version 300 es
    precision highp float;
    uniform vec3 eye;
    uniform vec3 scan[${TRAIL + 1}];   // x, y, strength
    const vec3 HAZE = vec3(.965, .95, .93);
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    // How strongly a point on the ground is being scanned. The rim breaks into cells.
    float scanned(vec2 p) {
      float grain = hash(floor(p / 26.)), best = 0.;
      for (int i = 0; i <= ${TRAIL}; i++) {
        float d = distance(p, scan[i].xy) / ${SCAN}.;
        best = max(best, scan[i].z * step(d, .74 + grain * .34));
      }
      return best;
    }
    float haze(vec3 p) { float d = smoothstep(700., 4600., distance(p, eye)); return d * d * (3. - 2. * d) * .6 + d * .4; }
  `;
  const BUILDING_V = COMMON + `
    uniform mat4 view;
    layout(location=0) in vec3 corner;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 at;
    layout(location=3) in vec2 size;
    layout(location=4) in vec2 turn;    // angle, height
    out vec3 world; out vec2 face; out vec2 span; out float light; out float tall; out float seed; out float hot;
    void main() {
      vec2 s = size / 10.; float a = turn.x / 10000.; float h = turn.y / 10.;
      mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a));
      vec2 centre = at / 2.;
      world = vec3(centre + r * (corner.xy * s), corner.z * h * ${STRETCH});
      vec3 n = vec3(r * normal.xy, normal.z);
      light = normal.z > .5 ? .5 : .55 + .45 * dot(n.xy, normalize(vec2(-.8, -.6)));
      bool alongY = abs(normal.x) > .5;
      span = normal.z > .5 ? s : vec2(alongY ? s.y : s.x, h);
      face = normal.z > .5 ? (corner.xy + .5) * s : vec2(((alongY ? corner.y : corner.x) + .5) * span.x, corner.z * h);
      tall = h; seed = hash(centre) + normal.x * 3. + normal.y * 7.; hot = scanned(centre);
      gl_Position = view * vec4(world, 1.);
    }`;
  const BUILDING_F = COMMON + `
    in vec3 world; in vec2 face; in vec2 span; in float light; in float tall; in float seed; in float hot;
    out vec4 colour;
    void main() {
      vec2 px = fwidth(face) + .0001;
      vec2 rim = min(face, span - face) / px;
      float line = 1. - smoothstep(.6, 1.7, min(rim.x, rim.y));
      float big = smoothstep(6., 26., tall);
      vec3 base = mix(vec3(.76, .745, .725), vec3(.985, .975, .96), light);

      // Windows: 3.5 m floors and 4 m bays, blurred to an average when too small to draw.
      vec2 grid = face / vec2(4., 3.5), id = floor(grid), f = fract(grid);
      float wall = span.y == tall ? 1. : 0.;
      float pane = step(.2, f.x) * step(f.x, .8) * step(.3, f.y) * step(f.y, .78);
      float chance = hash(id + seed);
      float lit = step(.72, chance) * pane;
      float blur = smoothstep(.35, 1.1, max(px.x / 4., px.y / 3.5));
      lit = mix(lit, .085, blur) * wall * (.25 + .75 * big);
      vec3 ink = vec3(.067);

      vec3 plain = mix(base, ink, max(lit * .7, line * (.2 + .5 * big)));

      // Scanned buildings are shaded by height: lilac, then violet, then black.
      float t = clamp(tall / 80., 0., 1.);
      vec3 ramp = mix(vec3(.82, .77, .97), vec3(.43, .24, .96), smoothstep(.06, .5, t));
      ramp = mix(ramp, ink, smoothstep(.6, 1., t));
      vec3 read = ramp * (.72 + .34 * light);
      read = mix(read, vec3(1.), lit * .55);
      read = mix(read, mix(ink, vec3(1.), smoothstep(.55, .9, t)), line * .75);

      vec3 c = mix(plain, read, hot);
      colour = vec4(mix(c, HAZE, haze(world)), 1.);
    }`;
  const GROUND_V = COMMON + `
    uniform mat4 view; layout(location=0) in vec2 p; out vec3 world;
    void main() { world = vec3(p, 0.); gl_Position = view * vec4(world, 1.); }`;
  const GROUND_F = COMMON + `
    uniform sampler2D land; in vec3 world; out vec4 colour;
    void main() {
      vec3 s = texture(land, vec2((world.x + 6830.) / 16000., (5700. - world.y) / 12000.)).rgb;
      float grey = dot(s, vec3(.3, .6, .1));
      vec3 plain = mix(vec3(.80, .785, .765), vec3(.965, .95, .93), smoothstep(.1, .6, grey));
      vec2 g = abs(fract(world.xy / 250. + .5) - .5) * 250. / fwidth(world.xy);
      plain = mix(plain, vec3(.067), (1. - smoothstep(0., 1.4, min(g.x, g.y))) * .16);
      vec3 c = mix(plain, s * 1.15, scanned(world.xy));
      float d = abs(distance(world.xy, scan[0].xy) - ${SCAN * 1.12});
      c = mix(c, vec3(.43, .24, .96), (1. - smoothstep(0., 1., d / (fwidth(d) * 1.4 + 1.5))) * scan[0].z);
      colour = vec4(mix(c, HAZE, haze(world)), 1.);
    }`;
  const SKY_V = `#version 300 es
    out vec2 q; void main() { q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(q, .99999, 1.); }`;
  const SKY_F = `#version 300 es
    precision highp float; in vec2 q; uniform float horizon; out vec4 colour;
    void main() {
      float up = max(q.y - horizon, 0.);
      vec3 c = mix(vec3(.965, .95, .93), vec3(.98, .969, .953), 1. - exp(-up * 5.));
      colour = vec4(c, 1.);
    }`;

  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {};
    return { use() { gl.useProgram(p); }, u: name => at[name] ??= gl.getUniformLocation(p, name) };
  }

  // Where each word floats: metres east, north and up from the centre.
  const PLACES = [[40, 250, 330], [420, 420, 400], [-330, 330, 420], [730, 260, 300], [330, 40, 235], [-560, 160, 330],
                  [610, -40, 200], [-230, 0, 240], [-700, 420, 460], [90, 640, 500], [860, 620, 440], [-470, -60, 205]];
  const PLACES_PHONE = [[0, 250, 330], [170, 420, 440], [-170, 330, 400], [180, 160, 320], [30, 20, 200], [-190, 120, 290], [-140, 0, 160], [0, 500, 540]];

  let w = 0, h = 0, dpr = 1, phone = false, view = null, cam = null;
  let city = null, drawn = 0, ready = false, running = false, last = 0, slow = 0;
  let nodes = [], edges = [], travel = 0, statsAt = 0;
  const mouse = { x: .62, y: .54 }, ease = { x: .62, y: .54 };
  const spot = [120, 330];
  const trail = Array.from({ length: TRAIL }, () => [0, 0, 0]);
  let dropped = 0;

  function resize() {
    w = innerWidth; h = scene.clientHeight || innerHeight;
    phone = w < 700;
    const { words, links } = window.SITE.graph;
    const spots = phone ? PLACES_PHONE : PLACES;
    nodes = words.map((word, i) => ({ word, p: spots[i], glow: 0 })).filter(n => n.p);
    // Pull the words in on narrower windows, so that none is cut off.
    const squeeze = phone ? 1 : Math.min(1, w / h / 1.6);
    nodes = nodes.map(n => ({ ...n, p: [n.p[0] * squeeze, n.p[1], n.p[2]] }));
    const find = word => nodes.find(n => n.word === word);
    edges = links.map(([a, b]) => [find(a), find(b)]).filter(([a, b]) => a && b);
    setDensity(Math.min(devicePixelRatio || 1, phone ? 2 : 1.5));
  }
  function setDensity(value) {
    dpr = value;
    for (const c of [scene, overlay]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    wake();
  }

  function aim() {
    const turn = (ease.x - .5) * .62, tilt = .2 + (ease.y - .5) * .22;
    const far = phone ? 1500 : 1650, target = [20, 330, phone ? 60 : 105];
    const at = [target[0] - Math.sin(turn) * Math.cos(tilt) * far, target[1] - Math.cos(turn) * Math.cos(tilt) * far, target[2] + Math.sin(tilt) * far];
    const f = unit(sub(target, at)), r = unit(cross(f, [0, 0, 1])), u = cross(r, f);
    const t = Math.tan((phone ? 46 : 36) * Math.PI / 360), k = w / h, n = 20, z = 14000;
    const sx = 1 / (t * k), sy = 1 / t, a = -(z + n) / (z - n), b = -2 * z * n / (z - n);
    cam = { at, f, r, u, t, k, horizon: Math.tan(-Math.asin(f[2])) / t };
    // Projection times view, by columns.
    view = [];
    for (let i = 0; i < 3; i++) view.push(sx * r[i], sy * u[i], -a * f[i], f[i]);
    view.push(-sx * dot(r, at), -sy * dot(u, at), a * dot(f, at) + b, -dot(f, at));
  }
  function project([x, y, z]) {
    const c = i => view[i] * x + view[4 + i] * y + view[8 + i] * z + view[12 + i];
    return [(c(0) / c(3) * .5 + .5) * w, (.5 - c(1) / c(3) * .5) * h];
  }
  // The point on the ground under the pointer.
  function ground(mx, my) {
    const a = (mx * 2 - 1) * cam.t * cam.k, b = (1 - my * 2) * cam.t;
    const d = cam.f.map((v, i) => v + cam.r[i] * a + cam.u[i] * b);
    const up = cam.at[2] - 40, s = d[2] < -.03 ? -up / d[2] : up / .03;   // 40 m up, about the middle of a building
    let x = cam.at[0] + d[0] * s, y = cam.at[1] + d[1] * s;
    const l = Math.hypot(x, y);
    if (l > REACH) { x *= REACH / l; y *= REACH / l; }
    return [x, y];
  }

  function step(dt) {
    const rate = r => still.matches ? 1 : 1 - Math.exp(-dt * r);
    let moving = false;
    for (const k of ['x', 'y']) {
      // With reduced motion the view stays put and only the scan moves.
      const goal = still.matches ? .5 : mouse[k], gap = goal - ease[k];
      if (Math.abs(gap) > .0004) moving = true;
      ease[k] += gap * rate(3.2);
    }
    aim();
    const [gx, gy] = ground(mouse.x, mouse.y);
    const dx = gx - spot[0], dy = gy - spot[1], gap = Math.hypot(dx, dy);
    if (gap > .5) moving = true;
    const px = spot[0], py = spot[1];
    spot[0] += dx * rate(7); spot[1] += dy * rate(7);
    const went = Math.hypot(spot[0] - px, spot[1] - py);
    travel += went / 420;
    dropped += went;
    if (dropped > 130 && !still.matches) { dropped = 0; trail.pop(); trail.unshift([px, py, .95]); }
    for (const s of trail) { if (s[2] > .012) { moving = true; s[2] *= Math.exp(-dt * 1.5); } else s[2] = 0; }

    let near = null, best = Infinity;
    for (const n of nodes) {
      n.s = project(n.p); n.foot = project([n.p[0], n.p[1], 0]);
      const d = Math.hypot(n.s[0] - mouse.x * w, n.s[1] - mouse.y * h);
      if (d < best) { best = d; near = n; }
    }
    for (const n of nodes) {
      const joined = edges.some(([a, b]) => (a === near && b === n) || (b === near && a === n));
      const goal = n === near ? 1 : joined ? .6 : 0;
      if (Math.abs(goal - n.glow) > .01) moving = true;
      n.glow += (goal - n.glow) * rate(8);
    }
    return moving;
  }

  let buildings, floor, sky, cityVao, floorVao, land;
  function setup() {
    buildings = program(BUILDING_V, BUILDING_F); floor = program(GROUND_V, GROUND_F); sky = program(SKY_V, SKY_F);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

    // One box, without its underside: four walls and a roof.
    const box = [], add = (n, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) box.push(...p, ...n); };
    const s = .5;
    add([0, -1, 0], [-s, -s, 0], [s, -s, 0], [s, -s, 1], [-s, -s, 1]);
    add([1, 0, 0], [s, -s, 0], [s, s, 0], [s, s, 1], [s, -s, 1]);
    add([0, 1, 0], [s, s, 0], [-s, s, 0], [-s, s, 1], [s, s, 1]);
    add([-1, 0, 0], [-s, s, 0], [-s, -s, 0], [-s, -s, 1], [-s, s, 1]);
    add([0, 0, 1], [-s, -s, 1], [s, -s, 1], [s, s, 1], [-s, s, 1]);
    const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); };

    cityVao = gl.createVertexArray(); gl.bindVertexArray(cityVao);
    buffer(new Float32Array(box));
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    buffer(city.data);
    for (const i of [0, 1, 2]) { gl.enableVertexAttribArray(i + 2); gl.vertexAttribPointer(i + 2, 2, gl.SHORT, false, 12, i * 4); gl.vertexAttribDivisor(i + 2, 1); }

    floorVao = gl.createVertexArray(); gl.bindVertexArray(floorVao);
    buffer(new Float32Array([-6830, -6300, 9170, -6300, -6830, 5700, 9170, 5700]));
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, land);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  function drawCity() {
    gl.viewport(0, 0, scene.width, scene.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const scans = new Float32Array([...spot, 1, ...trail.flat()]);
    for (const [p, vao] of [[buildings, cityVao], [floor, floorVao]]) {
      p.use(); gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(p.u('view'), false, view);
      gl.uniform3fv(p.u('eye'), cam.at);
      gl.uniform3fv(p.u('scan'), scans);
      if (p === buildings) gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, drawn);
      else gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    sky.use();
    gl.uniform1f(sky.u('horizon'), cam.horizon);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function drawNetwork() {
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, w, h);
    pen.lineCap = 'round';
    for (const n of nodes) {
      const g = pen.createLinearGradient(0, n.s[1], 0, n.foot[1]);
      g.addColorStop(0, `rgba(17,17,17,${.4 + n.glow * .4})`); g.addColorStop(1, 'rgba(17,17,17,0)');
      pen.strokeStyle = g; pen.lineWidth = 1;
      pen.beginPath(); pen.moveTo(...n.s); pen.lineTo(...n.foot); pen.stroke();
    }
    edges.forEach(([a, b], i) => {
      const lit = Math.min(a.glow, b.glow) > .3 ? Math.max(a.glow, b.glow) : 0;
      pen.strokeStyle = lit ? `rgba(109,61,245,${.3 + lit * .6})` : 'rgba(17,17,17,.34)';
      pen.lineWidth = 1 + lit * .8;
      pen.beginPath(); pen.moveTo(...a.s); pen.lineTo(...b.s); pen.stroke();
      // A signal runs along each link as far as the pointer has travelled.
      const t = (travel + i * .37) % 1;
      pen.fillStyle = '#111';
      pen.fillRect(a.s[0] + (b.s[0] - a.s[0]) * t - 1.5, a.s[1] + (b.s[1] - a.s[1]) * t - 1.5, 3, 3);
    });
    const size = phone ? 13 : 15, named = hero.getBoundingClientRect().bottom > h * .4;
    pen.font = `600 ${size}px 'IBM Plex Sans', Arial, sans-serif`; pen.textBaseline = 'middle';
    for (const n of nodes) {
      const r = 4 + n.glow * 3, [x, y] = n.s;
      pen.fillStyle = n.glow > .3 ? '#6d3df5' : '#111';
      pen.save(); pen.translate(x, y); pen.rotate(Math.PI / 4); pen.fillRect(-r, -r, r * 2, r * 2); pen.restore();
      if (!named) continue;   // below the front page the words would sit behind the text
      const tw = pen.measureText(n.word).width, left = x + r + 26 + tw > w ? x - r - 14 - tw : x + r + 14;
      pen.fillStyle = `rgba(250,247,243,${.78 + n.glow * .2})`;
      pen.fillRect(left - 7, y - size * .85, tw + 14, size * 1.7);
      pen.fillStyle = '#111'; pen.fillText(n.word, left, y + 1);
    }
  }

  // Counts the real buildings inside the scan.
  function count() {
    const { data, far, total } = city, found = [];
    for (let i = far; i < total; i++) {
      const k = i * 6, dx = data[k] / 2 - spot[0], dy = data[k + 1] / 2 - spot[1];
      if (dx * dx + dy * dy < SCAN * SCAN) found.push(data[k + 5] / 10);
    }
    found.sort((a, b) => a - b);
    readout.textContent = found.length
      ? `${found.length.toLocaleString('en')} buildings within ${SCAN} m of your pointer. Median height ${Math.round(found[found.length >> 1])} m, tallest ${Math.round(found.at(-1))} m (estimates).`
      : `No buildings within ${SCAN} m of your pointer.`;
  }

  function frame(now) {
    const gap = now - last; last = now;
    let moving = step(Math.min(gap / 1000, .05));
    drawCity(); drawNetwork();
    if (now - statsAt > 120 || !moving) { statsAt = now; count(); }
    // On a slow machine, draw fewer pixels, then fewer of the smallest buildings.
    slow = gap > 34 && gap < 400 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 12) {
      slow = 0; moving = true;
      if (dpr > .8) setDensity(Math.max(.75, dpr * .75)); else drawn = Math.max(9000, Math.round(drawn * .7));
    }
    if (moving) requestAnimationFrame(frame); else { running = false; slow = 0; }
  }
  function wake() {
    if (running || !ready) return;
    running = true; last = performance.now() - 16;
    requestAnimationFrame(frame);
  }

  let seen = '';
  function follow(e) {
    // Browsers can repeat the last position after a scroll. Only a real move counts.
    const at = e.clientX + ',' + e.clientY;
    if (at === seen) return;
    seen = at;
    mouse.x = e.clientX / w; mouse.y = e.clientY / h;
    wake();
  }

  async function start() {
    const picture = new Image(); picture.src = 'images/satellite.webp';
    const [file] = await Promise.all([fetch('data/city.bin').then(r => { if (!r.ok) throw new Error('No city data'); return r.arrayBuffer(); }), picture.decode()]);
    const [far, near] = new Int32Array(file, 0, 2);
    // Six numbers each: x and y in half metres, width and depth in decimetres, angle, height in decimetres.
    // Far towers come first, then nearby buildings from the largest to the smallest.
    city = { data: new Int16Array(file, 8), far, total: far + near };
    land = picture;
    resize();
    drawn = phone ? Math.min(20000, city.total) : city.total;
    setup();
    ready = true;
    document.documentElement.classList.add('live');
    addEventListener('resize', resize);
    addEventListener('pointermove', follow, { passive: true });
    addEventListener('pointerdown', follow, { passive: true });
    document.addEventListener('scroll', () => { if (!running) drawNetwork(); }, { passive: true }); // only hides or shows the words
    scene.addEventListener('webglcontextlost', () => { ready = false; document.documentElement.classList.remove('live'); });
    document.fonts?.ready.then(wake);
    wake();
  }
  // Without WebGL the page keeps the still picture set in the stylesheet.
  if (gl) start().catch(error => console.warn('City scene not started:', error));
}
