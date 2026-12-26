// Builds the car. Units are metres. +x = front, +y = up, +z = the car's right (driver's side in India).
window.buildCar = function (THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const root = new THREE.Group(), parts = {}, piv = {}, anim = {};
  // ---------- materials
  const S = (c, r, m, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide }, o));
  const M = {
    paint: new THREE.MeshPhysicalMaterial({ color: 0x1a1978, roughness: .46, metalness: .88, envMapIntensity: 1.25, clearcoat: 1, clearcoatRoughness: .03, side: THREE.DoubleSide }),
    roof: new THREE.MeshPhysicalMaterial({ color: 0x1a1978, roughness: .46, metalness: .88, envMapIntensity: 1.25, clearcoat: 1, clearcoatRoughness: .03, side: THREE.DoubleSide }),
    gloss: S(0x0c0c0e, .16, .2), plastic: S(0x1b1c1e, .75, 0), trim: S(0x232427, .62, .05), soft: S(0x1b1c1f, .78, 0),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1a2226, roughness: .03, metalness: .1, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide }),
    wind: new THREE.MeshPhysicalMaterial({ color: 0x25302f, roughness: .03, metalness: .05, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }),
    clear: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, metalness: 0, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }),
    chrome: S(0xdfe3e6, .12, 1), alu: S(0xb4b9bd, .36, .85), cast: S(0x8d9296, .55, .7), steel: S(0x73797e, .42, .85), iron: S(0x4a4c4f, .6, .6),
    white: S(0xa9adb0, .6, .35), rubber: S(0x141415, .9, 0), red: S(0xc4101f, .42, .15), black: S(0x0a0a0b, .6, .1), fabric: S(0x202124, .92, 0),
    carpet: S(0x19191b, 1, 0), copper: S(0xb8703a, .35, .9), orange: S(0xe2700f, .5, .1), green: S(0x2f8a4a, .5, .1), lime: S(0xa8d818, .5, .05), blue: S(0x2b5fb8, .5, .1), yellow: S(0xe0b21b, .5, .1),
    paper: S(0xe9e6da, .9, 0), plate: S(0xf1f1ee, .5, 0), shield: S(0xc9ccce, .3, .9), mirror: S(0xe8eef2, .02, 1), rust: S(0x6b5a50, .6, .6),
    head: S(0x9fabb5, .04, .35, { emissive: 0xffffff, emissiveIntensity: .05 }), drl: S(0xffffff, .3, 0, { emissive: 0xf4f8ff, emissiveIntensity: .55 }),
    fogL: S(0x9fabb5, .05, .35, { emissive: 0xfff1d0, emissiveIntensity: .05 }), tail: S(0x9c0712, .22, .1, { emissive: 0xff1020, emissiveIntensity: .12 }),
    stop: S(0x8c0612, .3, .1, { emissive: 0xff1020, emissiveIntensity: .05 }), turn: S(0xe88a12, .3, .1, { emissive: 0xff8a00, emissiveIntensity: .05 }),
    turnL: null, rev: S(0xf2f2f2, .25, .1, { emissive: 0xffffff, emissiveIntensity: .03 }), ambient: S(0xc4101f, .4, .1, { emissive: 0xff1226, emissiveIntensity: .5 }),
    screen: S(0x05070a, .15, .1), seat: S(0x18191c, .5, .02)
  };
  Object.values(M).forEach(m => m && m.color.convertSRGBToLinear()); // colours above are ordinary sRGB hex
  M.turnL = M.turn.clone();
  // Fine surface detail worked out from position, so nothing needs image textures.
  const NOISE = `varying vec3 vOP; float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  function detail(m, key, code) { m.extensions = { derivatives: true }; m.customProgramCacheKey = () => key; m.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + code); }; }
  const grain = (m, scale, depth) => detail(m, 'g' + scale + '_' + depth, `{ vec3 q = vOP * ${scale.toFixed(1)}; float w = length(fwidth(q)), k = 1. - smoothstep(.35, 1.3, w); if (k > 0.) { float h = (n3(q) + .5 * n3(q * 2.1)) * ${depth.toFixed(6)} * k; vec3 P = -vViewPosition, a = dFdx(P), b = dFdy(P), c = cross(b, normal), d = cross(normal, a); float e = dot(a, c); normal = normalize(abs(e) * normal - sign(e) * (dFdx(h) * c + dFdy(h) * d)); } }`);
  grain(M.seat, 1300, .00032); grain(M.soft, 1500, .00026); grain(M.trim, 1700, .00022); grain(M.plastic, 600, .0008); grain(M.fabric, 1600, .0005); grain(M.carpet, 800, .0016); grain(M.cast, 420, .0010); grain(M.iron, 500, .0009); grain(M.black, 1600, .0002);
  const flake = `{ vec3 q = vOP * 1100.; float k = 1. - smoothstep(.5, 2.2, length(fwidth(q))); vec3 c = floor(q); normal = normalize(normal + (vec3(h3(c), h3(c + 7.1), h3(c + 3.7)) - .5) * .22 * k); }`;
  detail(M.paint, 'flake', flake); detail(M.roof, 'flake', flake);
  // tyre: tread cuts and sidewall marking
  const TX = 1, TY = 1, tyreTex = flip => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 4096; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 4096, 512);
    g.strokeStyle = '#000'; g.lineWidth = 7; for (let i = 0; i < 84; i++) { const x = i * 4096 / 84; g.beginPath(); g.moveTo(x, 186); g.lineTo(x + 20, 226); g.stroke(); g.beginPath(); g.moveTo(x + 24, 286); g.lineTo(x + 4, 326); g.stroke(); } g.lineWidth = 3; for (let i = 0; i < 168; i++) { const x = i * 4096 / 168; g.beginPath(); g.moveTo(x, 232); g.lineTo(x + 12, 280); g.stroke(); }
    g.fillStyle = '#fff'; [[46, 0], [146, 0], [366, 1], [466, 1]].forEach(([y]) => g.fillRect(0, y, 4096, 3)); g.font = '700 58px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[97, -1], [415, 1]].forEach(([y, d]) => [0, 1, 2].forEach(i => { g.save(); g.translate(680 + i * 1365, y); g.scale(d * TX, d * TY); g.fillText(i === 1 ? 'TUBELESS   RADIAL' : '195/55 R16', 0, 0); g.restore(); })); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  M.tyre = S(0x1a1a1b, .86, 0); M.tyre.color.convertSRGBToLinear(); M.tyre.bumpMap = tyreTex(); M.tyre.bumpScale = .006;
  M.satin = S(0x43464b, .34, .55); M.silver = S(0xb9bdc2, .32, .6); M.leather = S(0x17181a, .5, .02); M.thread = S(0xb3121e, .7, 0); M.perf = S(0x18191b, .56, .02); M.dots = S(0x17181a, .5, .02); [M.satin, M.silver, M.leather, M.thread, M.perf, M.dots].forEach(m => m.color.convertSRGBToLinear()); grain(M.leather, 1300, .0003);
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#000'; [[16, 16], [48, 48]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 10); t.anisotropy = 4; M.perf.bumpMap = t; M.perf.bumpScale = .0012; }
  M.dots.extensions = { derivatives: true }; M.dots.customProgramCacheKey = () => 'dots';
  M.dots.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 q = vOP * 210.; vec3 a = abs(normalize(cross(dFdx(vOP), dFdy(vOP)))); vec2 u = a.y > .7 ? q.xz : a.x > a.z ? q.zy : q.xy; u.x += .5 * floor(mod(u.y, 2.)); float d = length(fract(u) - .5); diffuseColor.rgb = mix(vec3(.13), diffuseColor.rgb, smoothstep(.14, .24, d)); }'); };
  M.led = S(0xff5a62, .3, 0, { emissive: 0xff1020, emissiveIntensity: .5 }); M.under = S(0x1b1c1e, .9, .05); M.under.color.convertSRGBToLinear(); grain(M.under, 160, .004);
  // ---------- helpers
  function lut(pts) { // smooth 1-D curve through [x,y] points
    const p = pts.slice().sort((a, b) => a[0] - b[0]), n = p.length, m = [];
    for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; m[i] = (b[1] - a[1]) / (b[0] - a[0]); }
    return x => {
      if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1];
      let i = 0; while (x > p[i + 1][0]) i++;
      const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
    };
  }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  let cur = null;
  function part(id, side, o) { // side: 0 none, 1 right, -1 left, or a string suffix
    const suf = !side ? '' : typeof side === 'string' ? side : side > 0 ? 'R' : 'L', key = suf ? id + ':' + suf : id;
    if (!parts[key]) { const g = new THREE.Group(); root.add(g); parts[key] = { key, id, side, group: g, meshes: [] }; }
    cur = parts[key]; Object.assign(cur, o); return cur;
  }
  function add(geo, mat, x, y, z, r) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (r) m.rotation.set(r[0], r[1], r[2]);
    m.userData.key = cur.key; cur.group.add(m); cur.meshes.push(m); return m;
  }
  const box = (w, h, d, x, y, z, mat, r) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, r);
  function rgeo(w, h, d, r) {
    r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, nn = g.attributes.normal;
    const f = [0, .5, 1], H = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) {
      const v = [p.getX(i), p.getY(i), p.getZ(i)].map((c, k) => { const j = Math.round((c + .5) * 5), e = j < 3 ? j : 5 - j; return (j < 3 ? -1 : 1) * (H[k] - r * f[e]); });
      const q = v.map((c, k) => Math.max(-H[k] + r, Math.min(H[k] - r, c))), n = V(v[0] - q[0], v[1] - q[1], v[2] - q[2]).normalize();
      p.setXYZ(i, q[0] + n.x * r, q[1] + n.y * r, q[2] + n.z * r); nn.setXYZ(i, n.x, n.y, n.z);
    } return g;
  }
  const rb = (w, h, d, r, x, y, z, mat, rot) => add(rgeo(w, h, d, r), mat, x, y, z, rot);
  function cyl(r, len, ax, x, y, z, mat, r2, seg, open) {
    const g = new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, seg || 28, 1, !!open); if (ax === 'x') g.rotateZ(-PI / 2); if (ax === 'z') g.rotateX(PI / 2); return add(g, mat, x, y, z);
  }
  const rod = (a, b, r, mat, seg) => { const g = new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg || 14); const m = add(g, mat); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return m; };
  const sph = (r, x, y, z, mat, sc) => { const m = add(new THREE.SphereGeometry(r, 22, 16), mat, x, y, z); if (sc) m.scale.set(...sc); return m; };
  const tor = (R, r, ax, x, y, z, mat, arc) => { const g = new THREE.TorusGeometry(R, r, 12, 48, arc || PI * 2); if (ax === 'x') g.rotateY(PI / 2); if (ax === 'y') g.rotateX(PI / 2); return add(g, mat, x, y, z); };
  const tube = (pts, r, mat, seg) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), seg || 40, r, 12), mat);
  const lathe = (pts, ax, x, y, z, mat, seg) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 56); if (ax === 'z') g.rotateX(PI / 2); if (ax === 'x') g.rotateZ(-PI / 2); return add(g, mat, x, y, z); };
  function coil(R, r, h, turns, x, y, z, mat) { const c = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * 2 * PI; c.push([x + Math.cos(a) * R, y + h * i / (turns * 14), z + Math.sin(a) * R]); } return tube(c, r, mat, turns * 16); }
  function extr(pts, depth, bevel, mat, holes) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); (holes || []).forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 }); g.translate(0, 0, -depth / 2); return add(g, mat); }
  const both = f => { f(1); f(-1); };

  // Curved sheet: a flat outline (with holes) in (u,v), split finely, then bent onto fn(u,v)
  function sheet(fn, outline, mat, o) {
    o = o || {}; const mx = o.max || .06, ts = o.thick === undefined ? .012 : o.thick, off = o.off || 0;
    let pts = outline.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.area(pts) < 0) pts.reverse();
    const hs = (o.holes || []).map(h => { const q = h.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.area(q) > 0) q.reverse(); return q; });
    const P = pts.concat(...hs).map(p => [p.x, p.y]); let T = THREE.ShapeUtils.triangulateShape(pts, hs);
    for (let it = 0; it < 9; it++) {
      const mid = {}, len = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
      const gm = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] === undefined) { mid[k] = P.length; P.push([(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2]); } return mid[k]; };
      const N = []; let ch = false;
      for (const t of T) {
        let [a, b, c] = t; const lim = mx, l = [len(a, b), len(b, c), len(c, a)], m = Math.max(...l);
        // split only edges near the triangle's longest, so slivers get better instead of worse
        const s = l.map(q => q > lim); const n = s.filter(Boolean).length; if (n) ch = true;
        if (!n) N.push(t);
        else if (n === 3) { const d = gm(a, b), e = gm(b, c), f = gm(c, a); N.push([a, d, f], [d, b, e], [f, e, c], [d, e, f]); }
        else if (n === 1) { while (!(len(a, b) > lim)) [a, b, c] = [b, c, a]; const d = gm(a, b); N.push([a, d, c], [d, b, c]); }
        else { while (len(c, a) > lim) [a, b, c] = [b, c, a]; const d = gm(a, b), e = gm(b, c); if (len(a, e) < len(d, c)) N.push([d, b, e], [a, d, e], [a, e, c]); else N.push([d, b, e], [a, d, c], [d, e, c]); }
      } T = N; if (!ch) break;
    }
    const pos = [], nor = [], idx = [], e = .012;
    const nrm = (u, v) => { const a = fn(u + e, v).sub(fn(u - e, v)), b = fn(u, v + e).sub(fn(u, v - e)); const n = a.cross(b).normalize(); const p = fn(u, v), c = o.c || V(0, .6, 0); if (n.dot(p.sub(c)) < 0) n.negate(); return n; };
    const NN = [];
    P.forEach(p => { const n = nrm(p[0], p[1]), q = fn(p[0], p[1]).addScaledVector(n, off); NN.push(n); pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); });
    T.forEach(t => idx.push(...t));
    if (ts) { // rolled edge so panels look like they have thickness
      const cnt = {}; T.forEach(t => [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => { const a = t[i], b = t[j], k = a < b ? a + '_' + b : b + '_' + a; (cnt[k] = cnt[k] || []).push([a, b]); }));
      Object.values(cnt).filter(c => c.length === 1).forEach(([[a, b]]) => {
        const A = V(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]), B = V(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]), C = B.clone().addScaledVector(NN[b], -ts), D = A.clone().addScaledVector(NN[a], -ts), n = B.clone().sub(A).cross(NN[a]).normalize(), k = pos.length / 3;
        [A, B, C, D].forEach(q => { pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); }); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      });
    }
    // keep winding consistent with normals
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], A = V(...pos.slice(a * 3, a * 3 + 3)), B = V(...pos.slice(b * 3, b * 3 + 3)), C = V(...pos.slice(c * 3, c * 3 + 3)); if (B.sub(A).cross(C.sub(A)).dot(V(nor[a * 3], nor[a * 3 + 1], nor[a * 3 + 2])) < 0) { idx[i + 1] = c; idx[i + 2] = b; } }
    g.setIndex(idx); return add(g, mat);
  }
  // Patch between four edge curves
  const curve = a => { const c = new THREE.CatmullRomCurve3(a.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal'); return t => c.getPoint(Math.min(1, Math.max(0, t))); };
  function coons(c0, c1, d0, d1, crown) { // c: across at t=0/1, d: along at u=0/1
    return (u, t) => { u = Math.min(1, Math.max(0, u)); t = Math.min(1, Math.max(0, t)); const a = c0(u).multiplyScalar(1 - t).addScaledVector(c1(u), t), b = d0(t).multiplyScalar(1 - u).addScaledVector(d1(t), u);
      const k = c0(0).multiplyScalar((1 - u) * (1 - t)).addScaledVector(c0(1), u * (1 - t)).addScaledVector(c1(0), (1 - u) * t).addScaledVector(c1(1), u * t); const r = a.add(b).sub(k); if (crown) r.addScaledVector(crown, Math.sin(PI * u) * Math.sin(PI * t)); return r; };
  }
  const SQ = [[0, 0], [1, 0], [1, 1], [0, 1]];

  // ---------- body surface: outline seen from above, plus how far the skin leans in at each height
  const half = [[2, 0], [1.985, .26], [1.93, .5], [1.79, .70], [1.56, .815], [1.2, .862], [.5, .884], [-.3, .8875], [-1.1, .88], [-1.5, .855], [-1.78, .775], [-1.92, .62], [-1.978, .34], [-1.995, 0]];
  const oc = new THREE.CatmullRomCurve3(half.slice(1, 4).reverse().map(p => V(p[0], 0, -p[1])).concat(half.map(p => V(p[0], 0, p[1])), half.slice(-4, -1).reverse().map(p => V(p[0], 0, -p[1]))), false, 'centripetal');
  const O = []; { const raw = []; for (let i = 0; i <= 3000; i++) raw.push(oc.getPoint(i / 3000)); let i0 = raw.findIndex(p => p.z >= 0), i1 = raw.length - 1; while (raw[i1].z < 0) i1--; let s = 0; for (let i = i0; i <= i1; i++) { if (i > i0) s += raw[i].distanceTo(raw[i - 1]); O.push([s, raw[i].x, raw[i].z]); } }
  const L = O[O.length - 1][0];
  function out(s) {
    let sg = 1; if (s < 0) { s = -s; sg = -1; } if (s > L) { s = 2 * L - s; sg = -sg; } s = Math.max(0, Math.min(L, s));
    let a = 0, b = O.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (O[m][0] > s) b = m; else a = m; }
    const A = O[a], B = O[b], t = (s - A[0]) / (B[0] - A[0] || 1), A0 = O[Math.max(0, a - 12)], B0 = O[Math.min(O.length - 1, b + 12)]; let dx = B0[1] - A0[1], dz = B0[2] - A0[2]; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
    if (s < .002 || s > L - .002) { dx = 0; dz = s < 1 ? 1 : -1; }
    return { x: lerp(A[1], B[1], t), z: sg * lerp(A[2], B[2], t), nx: dz, nz: -dx * sg };
  }
  const sx = x => { let a = 0, b = O.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (O[m][1] < x) b = m; else a = m; } return O[a][0]; };
  const fz = z => { let i = 0; while (O[i][2] < z) i++; return O[i][0]; }, rz = z => { let i = O.length - 1; while (O[i][2] < z) i--; return O[i][0]; };
  const fd = lut([[.14, .13], [.2, .075], [.27, .03], [.4, .004], [.52, 0], [.6, .008], [.68, .03], [.74, .065], [.85, .14]]);
  const sd = lut([[.16, .075], [.24, .045], [.32, .024], [.40, .027], [.50, .026], [.60, .017], [.69, .006], [.735, .0], [.765, .004], [.80, .013], [.88, .024], [.96, .036], [1.04, .055]]);
  const rd = lut([[.18, .12], [.28, .04], [.4, .008], [.52, 0], [.6, .006], [.66, .04], [.76, .05], [.86, .05], [.95, .062], [1.03, .095]]);
  const inset = (x, y) => { const f = ss(1.35, 1.9, x), r = ss(-1.5, -1.92, x); return fd(y) * f + rd(y) * r + sd(y) * (1 - f - r); };
  const Bod = off => (s, y) => { const o = out(s), d = inset(o.x, y) - (off || 0); return V(o.x - o.nx * d, y, o.z - o.nz * d); };
  const B = Bod(0);
  const E = lut([[2, .745], [1.93, .75], [1.8, .782], [1.55, .85], [1.2, .908], [.8, .952], [.2, .966], [-.5, .98], [-1.2, 1.0], [-1.6, 1.015], [-2, 1.02]]);
  const sideS = s => ([x, y]) => [s > 0 ? sx(x) : -sx(x), y];
  const topE = (x0, x1, d) => { const r = []; for (let i = 0; i <= 10; i++) { const x = lerp(x0, x1, i / 10); r.push([x, E(x) - (d || 0)]); } return r; };
  const FW = [1.17, .31], RW = [-1.41, .31], AR = .352;
  const arc = (c, a0, a1, r, n) => { const q = []; for (let i = 0; i <= (n || 18); i++) { const a = lerp(a0, a1, i / (n || 18)) * PI / 180; q.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } return q; };
  // greenhouse side surface
  const zr = lut([[.3, .562], [-.3, .585], [-.9, .58], [-1.45, .54], [-1.8, .5]]);
  const G = sg => (x, y) => { const b = B(sx(x), E(x)), t = (y - E(x)) / (1.44 - E(x)); return V(x, y, sg * (lerp(b.z - .006, zr(x), t) + .028 * Math.sin(PI * Math.min(1, Math.max(0, t))))); };
  const Aln = t => [lerp(.80, .16, t), lerp(.958, 1.425, t) + .02 * Math.sin(PI * t)], Dln = t => [lerp(-1.47, -1.76, t), lerp(1.385, 1.022, t) + .012 * Math.sin(PI * t)];
  const rail = lut([[.16, 1.427], [-.2, 1.452], [-.6, 1.452], [-1.0, 1.432], [-1.47, 1.388]]);
  const gp = (sg, p) => G(sg)(p[0], p[1]);

  // ================= BODY PANELS
  const SC = fz(.40), nose = u => { const s = lerp(-sx(.89), sx(.89), u), o = out(s); return B(s, E(o.x) + .003); };
  { // bonnet: front edge follows the nose, sides follow the fender tops
    const c = fz(.70), fr = u => nose(.5 + (u - .5) * 2 * c / (2 * sx(.89))), sd0 = t => { const s = -lerp(c, sx(.89), t), o = out(s); return B(s, E(o.x) + .003); }, sd1 = t => { const s = lerp(c, sx(.89), t), o = out(s); return B(s, E(o.x) + .003); };
    const rr = curve([sd0(1), [1.0, .985, -.45], [1.045, .997, 0], [1.0, .985, .45], sd1(1)]);
    const base = coons(fr, rr, sd0, sd1, V(0, .028, 0));
    const bon = (u, t) => { const p = base(u, t), w = Math.abs(u - .5) * 2; p.y += .011 * Math.exp(-(((w - .62) / .07) ** 2)) * ss(.02, .3, t) * (1 - ss(.85, 1, t) * .5); return p; };
    part('bonnet'); sheet(bon, SQ, M.paint, { max: .024, thick: .018, c: V(1.3, .3, 0) });
    sheet((u, t) => bon(.06 + u * .88, .06 + t * .86).add(V(0, -.03, 0)), SQ, M.paint, { max: .1, thick: .01, c: V(1.3, .3, 0) });
  }
  part('frontBumper'); {
    const R = [[sx(1.478), .195], [sx(1.515), .27], [sx(1.52), .33], [sx(1.505), .42], [sx(1.468), .515], [sx(1.60), .60], [sx(1.63), .628], [fz(.70), .632], [fz(.52), .645], [fz(.41), .66], [fz(.405), .74]].map(p => p.slice()), top = [[fz(.25), .741], [0, .741]];
    const r = R.concat(top), poly = r.concat(r.slice(0, -1).reverse().map(p => [-p[0], p[1]]));
    const holes = [[[fz(.5), .555], [fz(.43), .335], [-fz(.43), .335], [-fz(.5), .555], [-fz(.42), .585], [fz(.42), .585]]]; both(s => holes.push([[s * fz(.60), .50], [s * fz(.715), .485], [s * fz(.70), .355], [s * fz(.565), .345]]));
    sheet(B, poly, M.paint, { max: .03, holes });
  }
  part('grille'); {
    const o = [[fz(.5), .555], [fz(.43), .335], [-fz(.43), .335], [-fz(.5), .555], [-fz(.42), .585], [fz(.42), .585]], hs = [];
    for (let j = 0; j < 7; j++) for (let i = -13; i <= 13; i++) { const y = .358 + j * .034, z = (i + (j % 2) * .5) * .034, lim = lerp(.40, .455, j / 6); if (Math.abs(z) > lim) continue; const s = z < 0 ? -fz(-z) : fz(z + 1e-6); hs.push([[s - .012, y], [s, y - .011], [s + .012, y], [s, y + .011]]); }
    sheet(Bod(-.028), o, M.gloss, { max: .09, holes: hs, thick: .014 });
    const e = o.concat([o[0]]).map(p => Bod(-.004)(p[0], p[1])); for (let i = 0; i < 6; i++) { const q = []; for (let k = 0; k <= 10; k++) q.push(Bod(-.004)(lerp(o[i][0], o[(i + 1) % 6][0], k / 10), lerp(o[i][1], o[(i + 1) % 6][1], k / 10)).toArray()); tube(q, .008, M.gloss, 20); }
  }
  part('lipRed'); { const r = [[fz(.72), .20], [fz(.68), .258], [fz(.45), .275], [0, .275]], poly = r.concat(r.slice(0, -1).reverse().map(p => [-p[0], p[1]]), [[0, .165]]); poly.splice(poly.length - 1, 1, [-fz(.66), .172], [fz(.66), .172]); sheet(Bod(.008), poly, M.plastic, { max: .06 }); const q = []; for (let i = 0; i <= 40; i++) q.push(Bod(.012)(lerp(-fz(.70), fz(.70), i / 40), .215).toArray()); tube(q, .008, M.red, 80); }
  both(s => {
    const Q = sideS(s), S1 = a => a.map(Q);
    part('fogBezel', s); sheet(Bod(-.03), [[s * fz(.595), .505], [s * fz(.72), .49], [s * fz(.705), .35], [s * fz(.56), .34]], M.gloss, { max: .05 });
    part('fender', s); sheet(B, S1([...arc(FW, 36, 172, AR), [.792, .30], [.80, .245], [.741, .245], [.741, .6], [.741, E(.741) - .004], ...topE(.80, 1.50, .001), [1.505, .80], [1.60, .662], [1.605, .607], [1.462, .522]]), M.paint, { max: .03 });
    part('doorF', s); sheet(B, S1([[.733, .262], [.733, .6], ...topE(.733, -.243, .002), [-.247, .6], [-.247, .262], [.2, .262]]), M.paint, { max: .03 });
    part('doorR', s); sheet(B, S1([[-.257, .262], [-.257, .6], ...topE(-.257, -1.168, .002), [-1.168, .76], [-1.10, .625], [-1.03, .46], [-.985, .262], [-.6, .262]]), M.paint, { max: .03 });
    part('quarter', s); sheet(B, S1([[-.995, .262], [-1.04, .455], [-1.11, .62], [-1.178, .755], ...topE(-1.178, -1.70, .001)]).concat([[s * rz(.60), 1.0], [s * rz(.60), .64], Q([-1.76, .625]), Q([-1.70, .505])], S1(arc(RW, 146, 8, AR)), [Q([-1.045, .262])]), M.paint, { max: .03 });
    part('sill', s); sheet(Bod(.004), S1([[.80, .25], [.2, .25], [-1.045, .25], [-1.03, .165], [.79, .165]]), M.plastic, { max: .08 }); sheet(Bod(.009), S1([[.72, .212], [-.97, .212], [-.97, .198], [.72, .198]]), M.red, { max: .08, thick: .004 });
    [['F', FW], ['R', RW]].forEach(([n, c]) => {
      part('arch', (s > 0 ? 'R' : 'L') + n); const a = arc(c, n === 'F' ? 18 : 8, n === 'F' ? 172 : 160, AR - .004, 30), b = arc(c, n === 'F' ? 18 : 8, n === 'F' ? 172 : 160, AR + .022, 30).reverse(); sheet(Bod(.005), S1(a.concat(b)), M.plastic, { max: .05, thick: .02 });
      part('liner', (s > 0 ? 'R' : 'L') + n); sheet((u, z) => { const a = lerp(-4, 188, u) * PI / 180; return V(c[0] + Math.cos(a) * .372, c[1] + Math.sin(a) * .372, s * z); }, [[0, .56], [1, .56], [1, .85], [0, .85]], M.black, { max: .06, thick: 0, c: V(c[0], c[1], 0) });
    });
    // greenhouse
    const Gs = G(s), fo = [[.725, E(.725) + .004], [.2, E(.2) + .004], [-.248, E(-.248) + .004], [-.262, 1.2], [-.29, rail(-.29) - .012], [-.05, rail(-.05) - .012], [.11, rail(.11) - .022], [.30, 1.318], [.52, 1.145]], fi = [[.585, E(.585) + .03], [.2, E(.2) + .026], [-.205, E(-.2) + .026], [-.222, 1.2], [-.245, 1.405], [-.05, 1.402], [.10, 1.365], [.28, 1.268], [.45, 1.12]];
    part('frameF', s); sheet(Gs, fo, M.gloss, { max: .07, holes: [fi] });
    part('glassF', s); sheet(Gs, fi, M.glass, { max: .08, off: -.008, thick: 0 });
    const ro = [[-.258, E(-.258) + .004], [-.7, E(-.7) + .004], [-1.165, E(-1.165) + .004], [-1.215, 1.13], [-1.20, 1.27], [-1.12, rail(-1.12) - .02], [-.7, rail(-.7) - .012], [-.30, rail(-.30) - .012], [-.272, 1.2]], ri = [[-.302, E(-.3) + .026], [-.7, E(-.7) + .026], [-1.10, E(-1.1) + .026], [-1.165, 1.13], [-1.155, 1.25], [-1.09, 1.375], [-.7, 1.40], [-.345, 1.408], [-.316, 1.2]];
    part('frameR', s); sheet(Gs, ro, M.gloss, { max: .07, holes: [ri] });
    part('glassR', s); sheet(Gs, ri, M.glass, { max: .08, off: -.008, thick: 0 });
    const al = [], ar = []; for (let i = 0; i <= 8; i++) al.push(Aln(i / 8)); const rl = []; for (let i = 0; i <= 14; i++) { const x = lerp(.16, -1.13, i / 14); rl.push([x, rail(x) - .002]); }
    part('apillar', s); sheet(Gs, al.concat(rl.slice(1, 6), [[-.29, rail(-.29) - .009], [-.05, rail(-.05) - .009], [.115, rail(.115) - .017], [.305, 1.323], [.525, 1.15], [.732, E(.732) + .003]]), M.roof, { max: .06 });
    const dl = []; for (let i = 0; i <= 8; i++) dl.push(Dln(i / 8));
    part('cpillar', s); sheet(Gs, [[-.31, rail(-.31) - .009], ...rl.slice(5), [-1.3, rail(-1.3) - .002], ...dl, [-1.70, E(-1.7) + .002], [-1.4, E(-1.4) + .002], [-1.172, E(-1.172) + .003], [-1.222, 1.13], [-1.207, 1.272], [-1.124, rail(-1.124) - .014], [-.7, rail(-.7) - .009]], M.roof, { max: .06, holes: [[[-1.265, 1.075], [-1.255, 1.262], [-1.30, 1.28], [-1.475, 1.10], [-1.455, 1.075]]] });
    part('quarterGlass', s); sheet(Gs, [[-1.265, 1.075], [-1.255, 1.262], [-1.30, 1.28], [-1.475, 1.10], [-1.455, 1.075]], M.glass, { max: .08, off: -.004, thick: 0 });
    // handles
    [['F', -.13], ['R', -1.03]].forEach(([n, x]) => { part('handle', (s > 0 ? 'R' : 'L') + n); const p = B(sx(x), .845); sph(.05, x + .015, .845, s * (p.z - .004), M.black, [1.15, .5, .16]); rb(.17, .028, .018, .008, x, .845, s * (p.z + .022), M.paint); [-.07, .07].forEach(d => rb(.022, .026, .035, .008, x + d, .845, s * (p.z + .006), M.paint)); });
    if (s < 0) { part('fuelLid'); sheet(B, S1([[-1.40, .87], [-1.40, .74], [-1.54, .74], [-1.54, .87]]), M.paint, { off: .003, max: .05, thick: .006 }); }
    // mirrors
    const mz = s * .955; part('mirror', s); { const m = rb(.10, .125, .19, .045, .565, 1.03, mz, M.gloss, [0, s * -.12, 0]); rb(.05, .03, .12, .012, .575, .975, s * .855, M.plastic); }
    part('mirrorGlass', s); rb(.004, .1, .16, .002, .512, 1.03, mz - s * .004, M.mirror, [0, s * -.12, 0]);
    part('mirrorTurn', s); rb(.02, .012, .13, .005, .612, 1.035, mz + s * .02, s > 0 ? M.turn : M.turnL, [0, s * -.18, 0]);
    part('puddle', s); cyl(.012, .006, 'y', .565, .966, mz, M.rev);
  });
  both(s => [['F', .803, .245], ['B', -1.785, .262]].forEach(([n, x, y]) => { part('mudflap', (s > 0 ? 'R' : 'L') + n); rb(.012, .17, .13, .005, x, y + .01, s * .765, M.plastic, [0, 0, n === 'F' ? -.12 : -.18]); }));
  // roof, screens
  const aC = s => t => gp(s, Aln(t)), dC = s => t => gp(s, Dln(t));
  const wsTop = curve([aC(-1)(1), [.225, 1.462, -.32], [.245, 1.474, 0], [.225, 1.462, .32], aC(1)(1)]);
  const wsBot = curve([aC(-1)(0), [.925, .968, -.5], [.985, .972, 0], [.925, .968, .5], aC(1)(0)]);
  const rfB = curve([gp(-1, [-1.462, 1.388]), [-1.485, 1.417, -.3], [-1.495, 1.425, 0], [-1.485, 1.417, .3], gp(1, [-1.462, 1.388])]);
  const rs = s => t => gp(s, [lerp(.155, -1.462, t), rail(lerp(.155, -1.462, t))]);
  const roofF = coons(u => wsTop(u).add(V(-.006, .001, 0)), rfB, rs(-1), rs(1), V(0, .022, 0));
  const srH = [[.21, .075], [.79, .075], [.79, .36], [.21, .36]];
  part('roof'); sheet(roofF, SQ, M.roof, { max: .035, holes: [srH], c: V(-.6, .6, 0) });
  part('sunroof'); sheet(roofF, [[.215, .079], [.785, .079], [.785, .356], [.215, .356]], M.glass, { max: .06, c: V(-.6, .6, 0) });
  part('antenna'); { const m = extr([[-.09, 0], [.09, 0], [.02, .035], [-.05, .062], [-.085, .06]], .012, .009, M.roof); m.position.set(-1.28, 1.462, 0); }
  const ws = coons(wsBot, wsTop, aC(-1), aC(1), V(.05, .035, 0));
  part('windscreen'); sheet(ws, SQ, M.wind, { max: .08, c: V(-.6, .6, 0), thick: .006 });
  part('cowl'); { const a = curve([nose(0), [.997, .982, -.45], [1.04, .992, 0], [.997, .982, .45], nose(1)]); sheet(coons(u => a(u).add(V(-.002, -.018, 0)), u => wsBot(u).add(V(-.01, -.006, 0)), t => a(0).add(V(0, -.018, 0)).lerp(wsBot(0), t), t => a(1).add(V(0, -.018, 0)).lerp(wsBot(1), t)), SQ, M.plastic, { max: .08, c: V(.9, .3, 0) }); }
  const rgTop = u => rfB(u).add(V(-.012, -.014, 0));
  const tgS = L - rz(.60), rgBot = u => { const q = sx(-1.765); return B(lerp(2 * L - q, q, u), 1.024); };
  const rg = coons(rgTop, rgBot, dC(-1), dC(1), V(-.045, .02, 0));
  part('rearGlass'); sheet(rg, [[.05, .06], [.95, .06], [.95, .93], [.05, .93]], M.glass, { max: .08, c: V(-.6, .6, 0), thick: .006 });
  part('defog'); for (let i = 0; i < 9; i++) { const q = [], t = .22 + i * .072; for (let k = 0; k <= 12; k++) q.push(rg(.13 + .74 * k / 12, t).add(V(.008, -.003, 0)).toArray()); tube(q, .0013, M.copper, 24); }
  // rear
  part('tailgate'); {
    sheet(rg, SQ, M.gloss, { max: .06, c: V(-.6, .6, 0), holes: [[[.055, .066], [.945, .066], [.945, .925], [.055, .925]]] });
    const a = L - rz(.592); sheet(B, [[L - a, .642], [L + a, .642], [L + a, 1.0], [L + a * .98, 1.018], [L, 1.018], [L - a * .98, 1.018], [L - a, 1.0]], M.paint, { max: .03 });
    sheet(Bod(-.045), [[L - a * .92, .66], [L + a * .92, .66], [L + a * .92, 1.0], [L - a * .92, 1.0]], M.trim, { max: .1 });
  }
  part('spoiler'); { const w = coons(u => rfB(u).add(V(-.008, .004, 0)), curve([[-1.66, 1.372, -.50], [-1.70, 1.405, -.25], [-1.708, 1.41, 0], [-1.70, 1.405, .25], [-1.66, 1.372, .50]]), t => rfB(0).add(V(-.008, .004, 0)).lerp(V(-1.66, 1.372, -.50), t), t => rfB(1).add(V(-.008, .004, 0)).lerp(V(-1.66, 1.372, .50), t), V(0, .012, 0)); sheet(w, SQ, M.gloss, { max: .06, thick: .026, c: V(-1.5, .8, 0) }); both(s => { const m = extr([[-1.50, 1.36], [-1.665, 1.372], [-1.70, 1.17], [-1.655, 1.17]], .008, .004, M.gloss); m.position.z = s * .512; m.rotation.y = 0; }); }
  part('garnish'); { const a = L - rz(.36), b = L - rz(.585), h = [[a, .868], [a, .932], [b, .952], [b, 1.0], [b * .98, 1.017]]; sheet(Bod(.005), h.map(p => [L + p[0], p[1]]).concat(h.slice().reverse().map(p => [L - p[0], p[1]])), M.gloss, { max: .05 }); const q = []; for (let i = 0; i <= 30; i++) q.push(Bod(.013)(L + lerp(-a, a, i / 30), .884).toArray()); tube(q, .005, M.cast, 50); }
  part('rearBumper'); {
    const a = L - rz(.60), e = L - sx(-1.752), f = L - sx(-1.695), g = L - sx(-1.755); const r = [[L - e, .225], [L - e, .36], [L - (L - sx(-1.74)), .43], [L - f, .498], [L - g, .612], [L - a, .632], [L, .632]];
    sheet(B, r.concat(r.slice(0, -1).reverse().map(p => [2 * L - p[0], p[1]])), M.paint, { max: .03 });
  }
  part('diffuser'); { const a = L - rz(.56), b = L - rz(.40); sheet(Bod(.007), [[L - a, .20], [L - a, .30], [L - b, .405], [L + b, .405], [L + a, .30], [L + a, .20]], M.plastic, { max: .06 }); for (const z of [-.24, -.08, .08, .24]) box(.05, .07, .01, -1.945, .262, z, M.gloss); }
  both(s => {
    part('tailOuter', s); const Q = (z, y) => [s > 0 ? rz(z) : 2 * L - rz(z), y], X = (x, y) => [s > 0 ? sx(x) : 2 * L - sx(x), y];
    sheet(Bod(.006), [Q(.603, .80), Q(.603, .945), X(-1.68, .965), X(-1.60, .955), X(-1.70, .87), X(-1.78, .80)], M.tail, { max: .04, thick: .02 }); [.865, .895, .925].forEach((y, k) => { const q = []; for (let i = 0; i <= 10; i++) { const a = X(-1.72 + k * .03, y), b = Q(.612, y); q.push(Bod(.0065)(lerp(b[0], a[0], i / 10), y + .008 * i / 10).toArray()); } tube(q, .0032, M.led, 24); });
    part('tailInner', s); sheet(Bod(.006), [Q(.588, .80), Q(.588, .945), Q(.37, .925), Q(.37, .86), Q(.48, .80)], M.tail, { max: .04, thick: .02 }); [.865, .895, .92].forEach(y => { const q = []; for (let i = 0; i <= 8; i++) q.push(Bod(.0065)(lerp(Q(.58, y)[0], Q(.40, y)[0], i / 8), y).toArray()); tube(q, .0032, M.led, 20); });
    part('turnR', s); sheet(Bod(.011), [Q(.61, .81), Q(.61, .838), X(-1.765, .845), X(-1.78, .815)], s > 0 ? M.turn : M.turnL, { max: .04, thick: .01 });
    part('reverse', s); sheet(Bod(.011), [Q(.575, .81), Q(.575, .835), Q(.47, .835), Q(.485, .81)], M.rev, { max: .04, thick: .01 });
    part('reflector', s); sheet(Bod(.006), [Q(.66, .435), Q(.66, .465), Q(.50, .465), Q(.50, .435)], M.stop, { max: .04, thick: .01 });
    part('plateLamp', s); rb(.018, .01, .05, .004, -2.0, .572, s * .12, M.rev);
    part('struts', s); rod(V(-1.42, 1.32, s * .505), V(-1.66, 1.09, s * .60), .009, M.black); rod(V(-1.42, 1.32, s * .505), V(-1.53, 1.215, s * .553), .013, M.black);
  });
  part('plateR'); rb(.008, .115, .46, .003, -2.003, .50, 0, M.plate); part('plateF'); rb(.008, .1, .46, .003, 2.006, .455, 0, M.plate);
  part('stopLamp'); rb(.012, .014, .24, .004, -1.702, 1.392, 0, M.stop);
  part('camera'); sph(.013, -1.962, .662, 0, M.gloss); part('parkSensor'); [-.62, -.30, .30, .62].forEach(z => { const s = z > 0 ? rz(z) : 2 * L - rz(-z), p = Bod(.004)(s, .53); sph(.011, p.x, p.y, p.z, M.plastic); });
  // wipers
  const wip = (z0, len) => { const g = new THREE.Group(), q = []; for (let i = 0; i <= 8; i++) q.push(ws(.5 + (z0 - len * i / 8) / 1.62, .05 + .012 * i / 8).add(V(.016, .012, 0)).toArray()); tube(q, .0055, M.black, 16); tube(q.slice(1).map(p => [p[0] - .006, p[1] - .006, p[2]]), .004, M.rubber, 16); cyl(.014, .03, 'y', q[0][0], q[0][1] + .002, q[0][2], M.black); return q[0]; };
  part('wiper', 1); anim.wR = wip(.60, .58); part('wiper', -1); anim.wL = wip(-.02, .46);
  part('rearWiper'); { const q = []; for (let i = 0; i <= 6; i++) q.push(rg(.5 + .30 * i / 6, .9).add(V(-.014, .008, 0)).toArray()); tube(q, .005, M.black, 12); cyl(.02, .03, 'x', q[0][0], q[0][1], 0, M.black); anim.wB = q[0]; }

  // ================= LAMPS (front)
  both(s => {
    const poly = [[s * fz(.408), .667], [s * fz(.52), .652], [s * fz(.70), .639], [s * sx(1.632), .635], [s * sx(1.608), .667], [s * sx(1.512), .80], [s * sx(1.51), E(1.51) - .004]]; for (let i = 0; i <= 8; i++) { const q = lerp(sx(1.52), fz(.408), i / 8); poly.push([s * q, E(out(q).x) - .006]); }
    part('headLens', s); sheet(B, poly, M.clear, { max: .05, thick: 0 });
    part('headBody', s); sheet(Bod(-.028), [[s * fz(.66), .52], [s * sx(1.45), .52], [s * sx(1.45), .70], [s * sx(1.60), .66], [s * fz(.66), .655]], M.black, { max: .05, thick: 0 }); sheet(Bod(-.075), poly, M.gloss, { max: .05, thick: 0 }); { const e = poly.concat([poly[0]]), q = e.map(p => Bod(-.006)(p[0], p[1]).toArray()); tube(q, .006, M.gloss, 90); }
    part('projector', s); [.50, .62].forEach((z, i) => { const p = Bod(-.055)(s * fz(z), .70 + i * .008); cyl(.032, .05, 'x', p.x - .01, p.y, p.z, M.chrome, .035); sph(.028, p.x + .012, p.y, p.z, M.head, [.7, 1, 1]); });
    part('headBody', s); for (let k = 0; k < 4; k++) { const q = []; for (let i = 0; i <= 10; i++) q.push(Bod(-.066)(s * lerp(fz(.44), sx(1.64), i / 10), .682 + k * .017 + .01 * i / 10).toArray()); tube(q, .0022, M.cast, 24); } [.50, .62].forEach((z, i) => { const p = Bod(-.05)(s * fz(z), .70 + i * .008); tor(.041, .004, 'x', p.x - .004, p.y, p.z, M.chrome); });
    part('drl', s); { const q = []; for (let i = 0; i <= 14; i++) { const a = lerp(fz(.43), sx(1.62), i / 14); q.push(Bod(-.016)(s * a, .668 - .01 * i / 14 + (i > 11 ? (i - 11) * .012 : 0)).toArray()); } tube(q, .006, M.drl, 50); }
    part('turnF', s); { const q = []; for (let i = 0; i <= 8; i++) { const a = lerp(fz(.70), sx(1.57), i / 8); q.push(Bod(-.025)(s * a, .735 + .035 * i / 8).toArray()); } tube(q, .009, s > 0 ? M.turn : M.turnL, 24); }
    part('fog', s); { const p = Bod(-.022)(s * fz(.645), .425); cyl(.04, .03, 'x', p.x, p.y, p.z, M.chrome, .044); sph(.034, p.x + .01, p.y, p.z, M.fogL, [.5, 1, 1]); }
  });

  // ================= STRUCTURE
  part('floorPan'); both(s => box(1.62, .012, .60, -.06, .275, s * .41, M.under)); box(.55, .012, 1.3, -1.05, .40, 0, M.under, [0, 0, -.16]); for (const z of [-.55, .55]) box(1.5, .02, .04, -.06, .262, z, M.under);
  part('tunnel'); box(1.6, .012, .22, -.05, .40, 0, M.under); both(s => box(1.6, .13, .012, -.05, .34, s * .11, M.under));
  part('firewall'); box(.014, .6, 1.42, .86, .60, 0, M.under); box(.2, .012, 1.42, .78, .315, 0, M.under, [0, 0, .45]);
  part('beamF'); { const q = []; for (let i = 0; i <= 10; i++) { const z = -.62 + .124 * i; q.push([1.90 - z * z * .3, .50, z]); } tube(q, .045, M.steel, 30); }
  part('beamR'); { const q = []; for (let i = 0; i <= 10; i++) { const z = -.6 + .12 * i; q.push([-1.90 + z * z * .28, .50, z]); } tube(q, .04, M.steel, 30); }
  part('radSupport'); box(.035, .035, 1.16, 1.70, .735, 0, M.trim); box(.035, .035, 1.0, 1.72, .27, 0, M.trim); both(s => box(.035, .47, .035, 1.71, .50, s * .44, M.trim));
  part('radCover'); { const m = rb(.17, .014, 1.02, .006, 1.70, .757, 0, M.plastic); both(s => rb(.12, .014, .16, .006, 1.62, .775, s * .55, M.plastic, [0, s * .35, .1])); }
  part('latch'); box(.04, .06, .07, 1.735, .728, 0, M.steel); tor(.018, .005, 'z', 1.735, .765, 0, M.steel, PI);
  part('bonnetRod'); anim.rodDown = rod(V(1.68, .772, -.4), V(1.68, .772, .5), .004, M.steel); anim.rodUp = rod(V(1.68, .772, .5), V(1.44, 1.44, .52), .004, M.steel); anim.rodUp.visible = false;
  part('undertray'); box(.8, .008, .95, 1.42, .185, 0, M.black);
  part('towHook'); cyl(.013, .07, 'x', 1.86, .47, .38, M.steel); tor(.02, .006, 'z', 1.90, .47, .38, M.steel);
  part('roofBow'); for (const x of [.13, -.62, -1.35]) { const q = []; for (let i = 0; i <= 8; i++) { const z = -.52 + .13 * i; q.push([x, 1.435 - z * z * .13, z]); } tube(q, .012, M.paint, 24); }
  part('seatCross'); box(.08, .06, 1.36, -.02, .305, 0, M.black); box(.08, .06, 1.36, -.48, .305, 0, M.black);
  part('bootFloor'); box(.62, .012, .95, -1.60, .42, 0, M.under); cyl(.30, .14, 'y', -1.60, .35, 0, M.under, .31, 40, true); cyl(.30, .01, 'y', -1.60, .285, 0, M.under, undefined, 40);
  both(s => {
    part('frontRail', s); box(1.0, .10, .06, 1.38, .50, s * .465, M.paint);
    part('rearRail', s); box(.95, .08, .06, -1.42, .44, s * .50, M.white);
    part('strutTower', s); lathe([[.13, -.20], [.118, -.05], [.105, .06], [.092, .095], [.075, .108], [.03, .110], [.03, .100]], 'y', 1.14, .775, s * .575, M.paint, 40); for (let i = 0; i < 3; i++) cyl(.007, .016, 'y', 1.14 + Math.cos(i * 2.094) * .056, .892, s * .575 + Math.sin(i * 2.094) * .056, M.steel, undefined, 6);
    sheet((x, t) => { const o = B(sx(x), E(x) - .03); return V(x, lerp(.70, E(x) - .035, Math.pow(Math.max(0, t), .7)), s * lerp(.545, o.z - .02, t)); }, [[.89, 0], [1.55, 0], [1.55, 1], [.89, 1]], M.paint, { max: .07, thick: .004, c: V(1.2, 1.4, 0) });
    part('rocker', s); box(1.70, .10, .08, -.13, .245, s * .735, M.black);
    part('bpillar', s); { const q = [[-.25, .29, .765], [-.25, .6, .80], [-.255, .95, .775], [-.27, 1.2, .69], [-.29, 1.42, .57]]; const a = q.map(p => V(p[0], p[1], s * p[2])); for (let i = 0; i < 4; i++) { const m = rod(a[i], a[i + 1], .03, M.paint, 4); } }
  });

  // ================= ENGINE (crank along z; timing side = car's right, gearbox = left)
  const ex = 1.27, cy = .43, bz = [.31, .225, .14];
  part('block'); { rb(.23, .20, .32, .015, ex, .545, .225, M.cast); rb(.27, .11, .31, .02, ex, .42, .225, M.cast); for (let i = 0; i < 4; i++) box(.25, .012, .30, ex, .50 + i * .035, .225, M.cast); }
  part('head'); rb(.25, .095, .33, .012, ex, .695, .225, M.alu);
  part('valveCover'); rb(.23, .05, .32, .02, ex, .767, .225, M.black);
  part('engineCover'); rb(.30, .035, .36, .016, ex - .01, .822, .215, M.plastic); rb(.2, .006, .05, .003, ex - .01, .842, .215, M.red); 
  part('oilPan'); rb(.25, .12, .30, .03, ex, .315, .225, M.iron); cyl(.012, .015, 'y', ex, .25, .15, M.steel);
  anim.pist = []; anim.rod = []; bz.forEach((z, i) => {
    part('piston', ' ' + (i + 1)); const a = new THREE.Group(); cyl(.0345, .045, 'y', 0, .02, 0, M.alu); [.032, .024, .016].forEach(y => tor(.0347, .0012, 'y', 0, y, 0, M.black)); cyl(.008, .055, 'z', 0, 0, 0, M.steel); cur.group.position.set(ex, .60, z); anim.pist.push(cur.group);
    part('conrod', ' ' + (i + 1)); box(.016, .10, .014, 0, .065, 0, M.steel); tor(.022, .007, 'z', 0, 0, 0, M.steel); tor(.011, .005, 'z', 0, .13, 0, M.steel); cur.group.position.set(ex, cy, z); anim.rod.push(cur.group);
    part('plug', ' ' + (i + 1)); cyl(.006, .05, 'y', ex, .69, z, M.steel); cyl(.008, .05, 'y', ex, .735, z, M.paper);
    part('coil', ' ' + (i + 1)); cyl(.012, .05, 'y', ex, .785, z, M.black); rb(.05, .02, .03, .005, ex, .806, z, M.black);
    part('injector', ' ' + (i + 1)); rod(V(ex + .06, .655, z), V(ex + .15, .70, z), .008, M.steel); rb(.02, .018, .018, .004, ex + .14, .712, z, M.green);
    part('valve', ' ' + (i + 1)); [-.05, .05].forEach(dx => [-.016, .016].forEach(dz => { rod(V(ex + dx * .4, .652, z + dz), V(ex + dx, .74, z + dz), .003, M.steel); cyl(.012, .004, 'y', ex + dx * .4, .651, z + dz, M.steel); coil(.009, .0015, .03, 4, ex + dx * .9, .705, z + dz, M.chrome); }));
  });
  part('crank'); { bz.forEach((z, i) => { const a = i * 2 * PI / 3, r = .042; cyl(.016, .026, 'z', Math.sin(a) * r, Math.cos(a) * r, z, M.steel); [-.02, .02].forEach(d => { const m = box(.045, .1, .011, Math.sin(a) * .008, Math.cos(a) * .008, z + d, M.steel); m.rotation.z = -a; }); }); [.355, .268, .182, .095].forEach(z => cyl(.02, .035, 'z', 0, 0, z, M.steel)); cur.group.position.set(ex, cy, 0); anim.crank = cur.group; }
  anim.cam = []; [['Intake', .055], ['Exhaust', -.055]].forEach(([n, dx]) => { part('cam', ' – ' + n.toLowerCase()); cyl(.009, .33, 'z', 0, 0, .225, M.steel); bz.forEach((z, i) => [-.016, .016].forEach(d => { const a = i * 2 * PI / 3 + (dx > 0 ? 1 : 0); cyl(.013, .012, 'z', Math.cos(a) * .006, Math.sin(a) * .006, z + d, M.alu); })); cyl(.036, .012, 'z', 0, 0, .397, M.steel, undefined, 24); cur.group.position.set(ex + dx, .755, 0); anim.cam.push(cur.group); });
  part('chain'); { const q = []; const pts = [[ex - .093, .76], [ex - .055, .793], [ex + .055, .793], [ex + .093, .75], [ex + .028, cy], [ex, cy - .026], [ex - .028, cy]]; for (const p of pts) q.push(V(p[0], p[1], .397)); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q, true, 'catmullrom', .3), 90, .0055, 6, true), M.iron); }
  part('crankPulley'); lathe([[.0, -.012], [.055, -.012], [.055, -.006], [.05, 0], [.055, .006], [.055, .012], [0, .012]], 'z', 0, 0, 0, M.iron); cur.group.position.set(ex, cy, .437); anim.pul = [[cur.group, 1]];
  const pul = (r, x, y, z) => { }; 
  part('waterPump'); cyl(.04, .05, 'z', ex + .10, .545, .40, M.alu); cyl(.045, .02, 'z', ex + .10, .545, .437, M.iron);
  part('alternator'); cyl(.062, .11, 'z', ex + .19, .585, .355, M.alu); cyl(.028, .02, 'z', ex + .19, .585, .437, M.iron); for (let i = 0; i < 12; i++) box(.004, .03, .115, ex + .19 + Math.cos(i * PI / 6) * .058, .585 + Math.sin(i * PI / 6) * .058, .355, M.cast, [0, 0, i * PI / 6 + PI / 2]);
  part('compressor'); cyl(.056, .15, 'z', ex + .19, .39, .335, M.alu); cyl(.055, .025, 'z', ex + .19, .39, .437, M.iron);
  part('belt'); { const pts = [[ex - .056, cy], [ex, cy - .057], [ex + .19, .39 - .058], [ex + .248, .39], [ex + .222, .57], [ex + .19, .616], [ex + .155, .612], [ex + .10, .592], [ex + .06, .57], [ex - .03, .48]]; add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], .437)), true, 'catmullrom', .35), 120, .0065, 6, true), M.rubber); }
  part('intakeMan'); { rb(.09, .12, .25, .035, ex + .245, .66, .165, M.black); bz.forEach(z => tube([[ex + .22, .70, z], [ex + .17, .735, z], [ex + .12, .70, z]], .02, M.black, 16)); }
  part('throttle'); cyl(.034, .06, 'z', ex + .245, .67, .045, M.alu); rb(.05, .06, .04, .008, ex + .205, .69, .045, M.black);
  part('fuelRail'); rod(V(ex + .155, .725, .10), V(ex + .155, .725, .35), .01, M.steel);
  part('hpPump'); cyl(.026, .05, 'y', ex - .07, .815, .05, M.steel); rb(.05, .02, .05, .006, ex - .07, .785, .05, M.alu); tube([[ex - .07, .83, .05], [ex + .04, .805, .035], [ex + .155, .745, .10]], .004, M.steel);
  part('dipstick'); tube([[ex + .125, .40, .12], [ex + .15, .60, .115], [ex + .155, .80, .11]], .004, M.steel); tor(.014, .004, 'x', ex + .155, .818, .11, M.yellow);
  part('oilCap'); cyl(.026, .022, 'y', ex + .075, .803, .33, M.black, undefined, 12); part('oilFilter'); cyl(.034, .08, 'x', ex + .175, .505, .12, M.orange);
  part('thermostat'); rb(.06, .06, .05, .015, ex + .07, .70, .03, M.alu); part('o2'); rod(V(ex - .24, .50, .19), V(ex - .29, .53, .19), .008, M.steel);
  part('turbo'); { lathe([[.018, -.022], [.045, -.024], [.06, -.01], [.062, .006], [.05, .02], [.018, .022]], 'z', ex - .20, .70, .17, M.alu); cyl(.024, .05, 'z', ex - .20, .70, .215, M.cast); lathe([[.018, -.022], [.045, -.022], [.058, -.008], [.058, .01], [.04, .022], [.018, .022]], 'z', ex - .20, .70, .262, M.rust); rb(.10, .055, .07, .015, ex - .14, .69, .262, M.rust); }
  part('turboWheel'); { cyl(.007, .03, 'z', 0, 0, 0, M.alu); for (let i = 0; i < 10; i++) { const m = box(.0025, .028, .018, Math.sin(i * PI / 5) * .02, Math.cos(i * PI / 5) * .02, 0, M.chrome); m.rotation.set(0, .5, -i * PI / 5, 'ZYX'); } cur.group.position.set(ex - .20, .70, .137); anim.turbo = cur.group; }
  part('wastegate'); cyl(.022, .035, 'y', ex - .235, .79, .20, M.steel); rod(V(ex - .235, .77, .20), V(ex - .225, .70, .29), .003, M.steel);
  part('mount', 'timing side'); rb(.10, .05, .08, .015, 1.24, .70, .455, M.black); box(.08, .02, .1, 1.24, .735, .42, M.alu); part('mount', 'gearbox side'); rb(.11, .05, .08, .015, 1.24, .615, -.41, M.black); box(.08, .02, .12, 1.24, .60, -.35, M.alu);
  part('torqueRod'); rod(V(1.13, .30, 0), V(.98, .29, 0), .013, M.alu); tor(.025, .012, 'z', 1.14, .30, 0, M.black); tor(.02, .009, 'z', .97, .29, 0, M.black);
  // cooling
  part('radiator'); box(.028, .38, .62, 1.665, .50, 0, M.alu); both(s => rb(.045, .39, .04, .008, 1.665, .50, s * .33, M.black)); for (let i = 0; i < 18; i++) box(.031, .004, .62, 1.665, .325 + i * .0205, 0, M.iron);
  part('condenser'); box(.016, .34, .60, 1.715, .51, 0, M.cast); for (let i = 0; i < 12; i++) box(.018, .006, .60, 1.715, .355 + i * .028, 0, M.alu);
  part('intercooler'); rb(.05, .12, .56, .006, 1.775, .40, 0, M.alu); for (let i = 0; i < 14; i++) box(.052, .10, .004, 1.775, .40, -.25 + i * .0385, M.iron); both(s => rb(.055, .125, .05, .015, 1.775, .40, s * .30, M.cast));
  part('radFan'); tor(.17, .012, 'x', 1.62, .50, .02, M.black); [0, PI / 2].forEach(a => box(.012, .012, .34, 1.632, .5, .02, M.black, [a, 0, 0])); { const g = new THREE.Group(); g.position.set(1.605, .50, .02); cur.group.add(g); const G0 = cur.group; for (let i = 0; i < 7; i++) { const m = box(.006, .13, .045, 0, Math.cos(i * 2 * PI / 7) * .09, Math.sin(i * 2 * PI / 7) * .09, M.trim); m.rotation.set(i * 2 * PI / 7, .45, 0, 'XYZ'); g.add(m); } g.add(cyl(.035, .03, 'x', 0, 0, 0, M.black)); anim.fan = g; }
  part('expTank'); rb(.11, .12, .09, .02, 1.50, .72, .50, M.paper); cyl(.022, .02, 'y', 1.50, .79, .50, M.blue); 
  part('hoseU'); tube([[ex + .10, .715, .02], [1.45, .725, -.06], [1.56, .69, -.22], [1.645, .66, -.33]], .017, M.rubber); part('hoseL'); tube([[ex + .12, .52, .39], [1.50, .47, .42], [1.58, .37, .38], [1.645, .35, .33]], .017, M.rubber);
  part('acLines'); tube([[ex + .2, .44, .30], [1.56, .50, .46], [1.70, .62, .36]], .007, M.alu); tube([[1.70, .40, .36], [1.52, .60, .54], [1.1, .80, .47], [.88, .72, .22]], .007, M.alu, 60);
  // air
  part('airBox'); rb(.24, .13, .22, .025, 1.28, .715, -.20, M.black); rb(.25, .03, .23, .012, 1.28, .79, -.20, M.plastic); { const q = [[1.30, .775, -.11], [1.26, .80, -.035], [1.16, .795, .0], [1.09, .745, .05], [1.07, .70, .115]]; tube(q, .026, M.rubber); const c = new THREE.CatmullRomCurve3(q.map(p => V(...p)), false, 'centripetal'); for (let i = 2; i < 14; i++) { const p = c.getPoint(i / 17), t = tor(.027, .0035, 'z', p.x, p.y, p.z, M.rubber); t.quaternion.setFromUnitVectors(V(0, 0, 1), c.getTangent(i / 17)); } }
  part('airDuct'); tube([[1.40, .73, -.26], [1.55, .765, -.25], [1.69, .765, -.22]], .03, M.black);
  part('icPipeHot'); tube([[1.07, .645, .16], [1.10, .62, .02], [1.24, .62, -.04], [1.40, .62, -.09], [1.53, .50, -.24], [1.67, .30, -.38], [1.77, .35, -.33]], .02, M.rubber, 70);
  part('icPipeCold'); tube([[1.77, .35, .32], [1.70, .27, .36], [1.60, .33, .22], [1.555, .55, .05], [1.53, .655, -.01], [1.515, .67, .015]], .022, M.black, 70);
  // exhaust
  part('catCon'); cyl(.052, .13, 'y', ex - .235, .565, .19, M.rust); cyl(.03, .05, 'y', ex - .235, .655, .20, M.rust, .035); cyl(.052, .03, 'y', ex - .235, .487, .19, M.rust); 
  part('flexPipe'); { tube([[ex - .235, .47, .19], [1.045, .33, .15], [1.03, .235, .08], [1.0, .222, .04]], .022, M.steel, 40); for (let i = 0; i < 8; i++) tor(.026, .005, 'x', .97 - i * .014, .232 + i * .0035, .035, M.steel); }
  part('midPipe'); tube([[1.02, .22, .04], [.7, .30, 0], [.2, .315, 0], [-.30, .31, .01], [-.52, .235, .20], [-.80, .225, .33], [-1.2, .212, .34], [-1.45, .25, .31], [-1.66, .31, .28]], .022, M.steel, 90);
  part('resonator'); { const m = rb(.38, .085, .11, .04, .1, .318, 0, M.steel); } part('muffler'); rb(.19, .15, .46, .06, -1.74, .315, .27, M.steel);
  part('tips'); [.40, .475].forEach(z => { cyl(.032, .13, 'x', -1.915, .275, z, M.chrome, undefined, 28, true); cyl(.027, .12, 'x', -1.91, .275, z, M.black, undefined, 28, true); });
  part('heatShield'); { const g = new THREE.CylinderGeometry(.095, .095, .8, 24, 1, true, -PI / 2, PI); g.rotateZ(-PI / 2); const m = add(g, M.shield, .1, .295, 0); m.rotation.x = 0; cur.meshes.pop(); cur.group.remove(m); const q = extr([[-.1, 0], [-.085, .07], [.085, .07], [.1, 0], [.094, 0], [.08, .064], [-.08, .064], [-.094, 0]], .8, 0, M.shield); q.rotation.y = PI / 2; q.position.set(.1, .305, 0); }
  // fuel
  part('fuelTank'); rb(.42, .16, .66, .05, -.80, .235, -.13, M.black); part('fuelPump'); cyl(.055, .16, 'y', -.82, .27, -.18, M.steel); cyl(.07, .02, 'y', -.82, .355, -.18, M.black);
  part('fillerNeck'); tube([[-1.47, .80, -.82], [-1.36, .70, -.72], [-1.10, .48, -.60], [-.92, .30, -.45]], .022, M.black, 50); cyl(.03, .02, 'z', -1.47, .805, -.825, M.black);
  part('fuelLine'); tube([[-.82, .37, -.18], [-.5, .258, -.16], [.6, .258, -.16], [.92, .40, -.12], [1.05, .74, -.02], [ex - .09, .82, .03]], .005, M.yellow, 90); part('canister'); rb(.15, .10, .2, .02, -1.12, .30, -.36, M.black);

  // ================= TRANSMISSION
  part('dct'); { const g = lathe([[.05, -.10], [.135, -.095], [.145, -.02], [.11, .10], [.09, .24], [.05, .26], [0, .26]], 'z', ex, cy, -.02, M.cast); g.rotation.y = PI; rb(.20, .22, .20, .04, ex - .10, .40, -.12, M.cast); for (let i = 0; i < 8; i++) box(.008, .24, .012, ex + Math.cos(i * PI / 4) * .118, cy + Math.sin(i * PI / 4) * .118, -.02, M.cast, [PI / 2, 0, i * PI / 4]); }
  part('flywheel'); cyl(.115, .016, 'z', 0, 0, .062, M.iron, undefined, 60); for (let i = 0; i < 36; i++) box(.006, .008, .012, Math.cos(i * PI / 18) * .118, Math.sin(i * PI / 18) * .118, .062, M.iron, [0, 0, i * PI / 18]); cur.group.position.set(ex, cy, 0); anim.fly = cur.group;
  part('clutch1'); lathe([[.02, -.004], [.10, -.004], [.10, .004], [.02, .004]], 'z', 0, 0, .040, M.orange); cur.group.position.set(ex, cy, 0); anim.c1 = cur.group; part('clutch2'); lathe([[.028, -.004], [.10, -.004], [.10, .004], [.028, .004]], 'z', 0, 0, .018, M.blue); cur.group.position.set(ex, cy, 0); anim.c2 = cur.group;
  part('shaftOdd'); cyl(.011, .30, 'z', ex, cy, -.10, M.chrome); part('shaftEven'); cyl(.018, .13, 'z', ex, cy, -.055, M.blue, undefined, 24, true);
  part('gearset'); { const gr = (R, z, x, y) => { cyl(R, .017, 'z', x, y, z, M.steel, undefined, 26); for (let i = 0; i < 26; i++) box(.004, .008, .017, x + Math.cos(i * PI / 13) * R, y + Math.sin(i * PI / 13) * R, z, M.steel, [0, .15, i * PI / 13]); }; [.028, .034, .040, .046, .052, .056].forEach((r, i) => { gr(r, -.04 - i * .026, ex, cy); gr(.085 - r, -.04 - i * .026, ex - .085, cy + .012); }); rod(V(ex - .085, cy + .012, -.02), V(ex - .085, cy + .012, -.20), .012, M.steel); }
  part('diff'); cyl(.075, .022, 'z', ex - .13, .335, -.06, M.steel, undefined, 40); sph(.045, ex - .13, .335, -.095, M.cast); 
  part('actuator'); cyl(.026, .10, 'x', ex + .08, .55, -.06, M.black); cyl(.026, .10, 'x', ex + .08, .55, -.125, M.black); part('tcu'); rb(.13, .03, .11, .008, ex - .06, .555, -.20, M.black); rb(.04, .025, .06, .004, ex + .01, .56, -.20, M.trim);
  part('starter'); cyl(.034, .13, 'z', ex + .135, .50, .0, M.iron); cyl(.018, .09, 'z', ex + .135, .545, .0, M.steel);

  // ================= SUSPENSION, WHEELS, BRAKES
  const wz = .757;
  function wheel(s, f) {
    const c = f ? FW : RW, tag = (s > 0 ? 'R' : 'L') + (f ? 'F' : 'B'), zc = s * wz, spin = [], steer = [], P = (id, o) => { const p = part(id, tag, o); spin.push(p); return p; };
    P('tyre', { ez: .55 }); { const w = .0975, R = .311; const pr = [[.205, -.088], [.215, -.094], [.25, -.0995], [.285, -w], [.302, -.086], [R - .002, -.07]]; for (const g of [-.045, -.015, .015, .045]) pr.push([R, g - .006], [R - .007, g - .004], [R - .007, g + .004], [R, g + .006]); pr.push([R - .002, .07], [.302, .086], [.285, w], [.25, .0995], [.215, .094], [.205, .088]); const m = lathe(pr, 'z', c[0], c[1], zc, M.tyre, 84), n = pr.length, uv = m.geometry.attributes.uv, a = [0, .03, .08, .30, .33, .36], f = j => j < 6 ? a[j] : j >= n - 6 ? 1 - a[n - 1 - j] : lerp(.36, .64, (j - 5) / (n - 11)); for (let i = 0; i < uv.count; i++) uv.setY(i, f(i % n)); }
    P('rim', { ez: .85 }); {
      lathe([[.207, -.092], [.203, -.08], [.19, -.06], [.186, .04], [.196, .074], [.207, .082], [.212, .088], [.206, .09], [.198, .082]].map(p => [p[0], p[1] * s]), 'z', c[0], c[1], zc, M.iron, 64); tor(.206, .0045, 'z', c[0], c[1], zc + s * .0885, M.alu);
      cyl(.062, .03, 'z', c[0], c[1], zc + s * .062, M.iron); const grp = (a, d, w0, w1, mat, zz, th) => { const m = extr([[.045, d - w0], [.045, d + w0], [.205, d * 2.1 + w1], [.205, d * 2.1 - w1]], th, .003, mat); m.rotation.z = a; m.position.set(c[0], c[1], zc + s * zz); };
      for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5 + PI / 2; both(q => { grp(a, q * .018, .0135, .0165, M.iron, .062, .03); grp(a, q * .018, .0105, .0125, M.chrome, .0815, .003); }); }
    }
    P('wheelCap', { ez: 1.05 }); cyl(.029, .012, 'z', c[0], c[1], zc + s * .082, M.gloss); P('nuts', { ez: 1.15 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; cyl(.0095, .02, 'z', c[0] + Math.cos(a) * .046, c[1] + Math.sin(a) * .046, zc + s * .08, M.chrome, undefined, 6); }
    P('tpms', { ez: .7 }); rb(.045, .02, .025, .006, c[0], c[1] + .178, zc + s * .03, M.black); rod(V(c[0], c[1] + .185, zc + s * .04), V(c[0] + .008, c[1] + .165, zc + s * .088), .0035, M.steel);
    const dR = f ? .132 : .122, dz = zc + s * .012; P(f ? 'disc' : 'rDisc', { ez: .32 }); if (f) { [-.0085, .0085].forEach(d => lathe([[.07, -.003], [dR, -.003], [dR, .003], [.07, .003], [.07, -.003]], 'z', c[0], c[1], dz + d, M.steel)); for (let i = 0; i < 30; i++) box(.055, .003, .012, c[0] + Math.cos(i * PI / 15) * .10, c[1] + Math.sin(i * PI / 15) * .10, dz, M.iron, [0, 0, i * PI / 15]); } else lathe([[.06, -.005], [dR, -.005], [dR, .005], [.06, .005], [.06, -.005]], 'z', c[0], c[1], dz, M.steel); cyl(.07, .035, 'z', c[0], c[1], dz + s * .012, M.iron);
    P('hub', { ez: .2 }); cyl(.036, .09, 'z', c[0], c[1], zc - s * .02, M.cast); cyl(.06, .01, 'z', c[0], c[1], zc + s * .038, M.cast);
    // fixed to the knuckle
    const K = (id, o) => { const p = part(id, tag, o); steer.push(p); return p; }, ca = f ? PI : 0;
    K(f ? 'caliper' : 'rCaliper', { ez: .4 }); { const m = f ? M.red : M.cast, k = f ? 1 : .78, x = c[0] - dR * .82; [-1, 1].forEach(d => rb(.05 * k, .12 * k, .026, .012, x, c[1] + .02, dz + d * .034, m)); rb(.03 * k, .115 * k, .08, .01, x - .027 * k, c[1] + .02, dz, m); cyl(.024 * k, .035, 'z', x, c[1] + .02, dz - s * .055, m); }
    K('pads', { ez: .42 }); [-1, 1].forEach(d => rb(.036, .085 * (f ? 1 : .8), .009, .003, c[0] - dR * .80, c[1] + .02, dz + d * .0175, M.copper));
    K('dustShield', { ez: .1 }); { const g = new THREE.RingGeometry(.045, dR + .008, 40, 1, PI * 1.25, PI * 1.5); add(g, M.shield, c[0], c[1], zc - s * .012); }
    K('wheelSpeed', { ez: .05 }); rb(.02, .02, .035, .005, c[0] + .045, c[1] + .04, zc - s * .055, M.black); rod(V(c[0] + .045, c[1] + .04, zc - s * .065), V(c[0] + .06, c[1] + .15, zc - s * .10), .003, M.black);
    K('brakeHose', { ez: .15 }); tube([[c[0] - .10, c[1] + .06, zc - s * .055], [c[0] - .14, c[1] + .14, zc - s * .10], [c[0] - .10, c[1] + .22, zc - s * .17]], .0055, M.rubber);
    if (f) { K('knuckle', { ez: 0 }); rb(.06, .13, .04, .015, c[0], c[1] + .01, zc - s * .055, M.cast); rod(V(c[0], c[1] + .05, zc - s * .055), V(c[0] - .012, c[1] + .15, zc - s * .125), .018, M.cast); rod(V(c[0], c[1] - .03, zc - s * .055), V(c[0], c[1] - .11, zc - s * .05), .014, M.cast); rod(V(c[0], c[1], zc - s * .055), V(c[0] - .105, c[1] - .01, zc - s * .08), .011, M.cast); }
    const st = new THREE.Group(); st.position.set(c[0], c[1], zc - (f ? s * .06 : 0)); root.add(st); const sp = new THREE.Group(); st.add(sp); sp.position.z = f ? s * .06 : 0; st.updateMatrixWorld(true); spin.forEach(p => { sp.attach(p.group); p.spin = 1; }); steer.forEach(p => st.attach(p.group)); return { st, sp };
  }
  anim.wh = [wheel(1, 1), wheel(-1, 1), wheel(1, 0), wheel(-1, 0)];
  part('subframe'); both(s => { tube([[1.32, .245, s * .33], [1.1, .235, s * .36], [.92, .25, s * .34]], .026, M.black); }); [[1.31, .245], [.93, .25]].forEach(p => rod(V(p[0], p[1], -.35), V(p[0], p[1], .35), .026, M.black));
  part('rack'); rod(V(.97, .325, -.30), V(.97, .325, .30), .021, M.alu); both(s => { const g = lathe([[.024, 0], [.016, .012], [.024, .024], [.016, .036], [.024, .048], [.016, .06], [.012, .075]], 'z', .97, .325, s * .30, M.rubber, 20); if (s < 0) g.rotation.y = PI; });
  part('arb'); tube([[1.18, .36, -.60], [.98, .30, -.52], [.95, .285, -.36], [.95, .285, .36], [.98, .30, .52], [1.18, .36, .60]], .011, M.iron, 80);
  both(s => {
    part('strut', s); rod(V(1.155, .43, s * .635), V(1.142, .66, s * .588), .024, M.black); rod(V(1.142, .66, s * .588), V(1.138, .865, s * .575), .010, M.chrome); cyl(.055, .02, 'y', 1.138, .868, s * .575, M.rubber);
    part('spring', s); { const m = coil(.062, .0065, .225, 5, 0, 0, 0, M.blue); m.position.set(1.145, .625, s * .598); m.rotation.x = -s * .1; }
    part('lca', s); rod(V(1.17, .205, s * .69), V(1.17, .235, s * .36), .017, M.steel); rod(V(1.15, .21, s * .62), V(.95, .245, s * .36), .017, M.steel); part('ballJoint', s); sph(.02, 1.17, .21, s * .70, M.black); rod(V(1.17, .20, s * .70), V(1.17, .24, s * .705), .008, M.steel);
    part('arbLink', s); rod(V(1.18, .36, s * .605), V(1.15, .56, s * .575), .006, M.steel); part('tieRod', s); rod(V(.97, .325, s * .36), V(1.065, .30, s * .675), .008, M.steel); sph(.014, 1.065, .30, s * .677, M.black);
    part('driveshaft', s); rod(V(ex - .13, .335, s > 0 ? -.02 : -.17), V(1.17, .31, s * .66), .0125, M.steel); part('cvOuter', s); lathe([[.038, 0], [.03, .02], [.034, .03], [.025, .042], [.029, .052], [.016, .07]], 'z', 1.17, .31, s * .665, M.rubber, 24).rotation.y = s > 0 ? PI : 0; part('cvInner', s); { const z = s > 0 ? .02 : -.20; lathe([[.036, 0], [.036, .03], [.028, .045], [.032, .055], [.016, .085]], 'z', ex - .125, .334, z, M.rubber, 24).rotation.y = s > 0 ? 0 : PI; }
    part('rSpring', s); coil(.05, .0065, .15, 4, -1.36, .27, s * .47, M.blue); part('rShock', s); rod(V(-1.50, .27, s * .60), V(-1.47, .46, s * .575), .022, M.black); rod(V(-1.47, .46, s * .575), V(-1.45, .62, s * .56), .009, M.chrome); part('trailBush', s); cyl(.038, .06, 'z', -1.02, .30, s * .56, M.rubber); cyl(.013, .075, 'z', -1.02, .30, s * .56, M.steel);
  });
  part('torsion'); { rod(V(-1.20, .275, -.52), V(-1.20, .275, .52), .036, M.black, 3); both(s => { tube([[-1.03, .30, s * .56], [-1.2, .275, s * .55], [-1.38, .28, s * .60], [-1.41, .31, s * .665]], .025, M.black); cyl(.062, .01, 'y', -1.36, .262, s * .47, M.black); }); }
  part('brakeLine'); [[1, 1.07, .53], [-1, 1.07, .53]].forEach(([s, x, y]) => tube([[1.02, .60, .50], [.95, .55, .3 * s], [x, y, s * .585]], .0035, M.copper, 50)); both(s => tube([[1.02, .60, .50], [.87, .40, .2], [.6, .258, .20 + s * .02], [-.48, .258, .16 + s * .02], [-.9, .33, .26 + s * .02], [-1.15, .40, s * .4], [-1.51, .53, s * .585]], .0035, M.copper, 90));
  part('booster'); cyl(.105, .09, 'x', .95, .72, .37, M.black, .09); part('masterCyl'); cyl(.02, .13, 'x', 1.055, .725, .37, M.alu); part('brakeRes'); rb(.12, .06, .06, .015, 1.06, .785, .37, M.paper); cyl(.022, .018, 'y', 1.08, .823, .37, M.yellow); part('absUnit'); rb(.09, .09, .08, .008, 1.02, .60, .50, M.alu); rb(.05, .09, .085, .008, 1.09, .60, .50, M.black);
  part('spare'); lathe([[.19, -.06], [.24, -.08], [.285, -.075], [.29, 0], [.285, .075], [.24, .08], [.19, .06]], 'y', -1.60, .365, 0, M.rubber); lathe([[.19, -.06], [.17, -.04], [.17, .02], [.05, .035], [0, .035]], 'y', -1.60, .365, 0, M.steel);

  // ================= ELECTRICAL
  part('battery'); rb(.17, .17, .23, .008, 1.05, .72, -.27, M.lime); rb(.172, .03, .232, .006, 1.05, .81, -.27, M.lime); cyl(.009, .02, 'y', 1.0, .833, -.18, M.steel); cyl(.009, .02, 'y', 1.0, .833, -.36, M.steel); rb(.03, .02, .03, .005, 1.0, .84, -.18, M.red);
  part('fuseBox'); rb(.20, .10, .12, .012, 1.10, .74, -.455, M.black); part('ecu'); rb(.03, .15, .18, .006, .945, .72, -.10, M.alu); rb(.03, .05, .15, .006, .965, .69, -.10, M.black); part('horn'); [.12, -.12].forEach(z => { cyl(.045, .025, 'x', 1.83, .61, z, M.black, .035); });
  part('wiperMotor'); cyl(.03, .1, 'z', .92, .925, .15, M.steel); rod(V(.90, .94, .60), V(.92, .94, -.05), .007, M.steel); part('washerTank'); rb(.14, .2, .12, .03, 1.62, .42, .55, M.paper); tube([[1.62, .5, .55], [1.60, .66, .555], [1.58, .755, .55]], .016, M.paper); cyl(.024, .015, 'y', 1.58, .765, .55, M.blue);
  part('bcm'); rb(.04, .13, .16, .006, .72, .64, .56, M.black); part('obd'); rb(.03, .020, .045, .004, .59, .612, .56, M.black); part('smartKey'); rb(.10, .015, .03, .004, .05, .42, 0, M.black); part('crashSensor'); both(s => rb(.03, .03, .04, .004, 1.74, .66, s * .40, M.yellow));
  part('harness'); tube([[1.0, .82, -.32], [.93, .84, -.1], [.88, .82, .2], [.80, .80, .45], [.72, .5, .69], [.4, .325, .70], [-.8, .325, .70], [-1.1, .5, .66], [-1.7, .62, .60], [-1.85, .60, .3]], .011, M.black, 140); tube([[.80, .80, .45], [.75, .82, 0], [.75, .80, -.5], [.70, .5, -.69], [.4, .325, -.70], [-.8, .325, -.70], [-1.1, .5, -.66]], .009, M.black, 120);
  part('sub'); rb(.12, .24, .26, .03, -1.68, .56, -.60 + .06, M.black); cyl(.085, .012, 'z', -1.68, .57, -.405, M.iron); part('amp'); rb(.18, .035, .12, .006, -.25, .325, -.36, M.alu); part('bootLamp'); rb(.02, .02, .05, .004, -1.60, .80, .66, M.rev);

  // ================= CABIN
  const plane = (w, h, mat, x, y, z) => add(new THREE.PlaneGeometry(w, h), mat, x, y, z, [0, -PI / 2, 0]); // faces the seats
  const flat = (w, h, mat, x, y, z, tilt) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(Math.cos(tilt || 0), Math.sin(tilt || 0), 0), V(-Math.sin(tilt || 0), Math.cos(tilt || 0), 0))); return m; }; // lies flat, reads from the seat
  const label = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t }); };
  // Upholstered shape: a rounded block with many points, bent by fn, with one smooth skin
  function cush(w, h, d, r, n, fn, mat, x, y, z, rot) {
    const b = new THREE.BoxGeometry(1, 1, 1, n[0], n[1], n[2]), p = b.attributes.position, H = [w / 2, h / 2, d / 2], map = {}, pos = [], re = [];
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i) * w, p.getY(i) * h, p.getZ(i) * d], k = v.map(q => q.toFixed(5)).join(); if (map[k] === undefined) { map[k] = pos.length / 3; const c = v.map((q, j) => Math.max(r - H[j], Math.min(H[j] - r, q))), e = V(v[0] - c[0], v[1] - c[1], v[2] - c[2]).normalize().multiplyScalar(r), o = V(c[0] + e.x, c[1] + e.y, c[2] + e.z); if (fn) fn(o); pos.push(o.x, o.y, o.z); } re[i] = map[k]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(Array.from(b.index.array, i => re[i])); g.computeVertexNormals(); return add(g, mat, x, y, z, rot);
  }
  // Row of thread stitches along a line, as one mesh
  function stitch(pts, mat, len, gap, w) {
    len = len || .006; gap = gap || .004; w = w || .0011; const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal'), T = c.getLength(), pos = [], idx = []; c.arcLengthDivisions = 400; c.updateArcLengths();
    for (let s = 0; s < T - len; s += len + gap) { const a = c.getPointAt(s / T), b = c.getPointAt((s + len) / T), t = b.clone().sub(a).normalize(), n = t.clone().cross(Math.abs(t.y) > .9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), m = t.clone().cross(n), k = pos.length / 3; [a, b].forEach(q => [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([i, j]) => { const v = q.clone().addScaledVector(n, i * w).addScaledVector(m, j * w); pos.push(v.x, v.y, v.z); })); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; idx.push(k + i, k + j, k + 4 + i, k + j, k + 4 + j, k + 4 + i); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return add(g, mat);
  }
  part('carpet'); box(1.1, .014, 1.40, .0, .295, 0, M.carpet); box(1.30, .012, .25, .12, .412, 0, M.carpet); both(s => { box(1.30, .13, .012, .12, .35, s * .125, M.carpet); box(1.75, .05, .13, -.12, .30, s * .735, M.carpet); box(.012, .42, .6, .848, .62, s * .40, M.carpet); box(.40, .45, .012, .70, .52, s * .70, M.carpet); }); both(s => box(.34, .014, .60, .68, .345, s * .41, M.carpet, [0, 0, .45])); box(.42, .014, 1.40, -.68, .295, 0, M.carpet);
  both(s => { part('floorMat', s); cush(.62, .014, .44, .006, [10, 2, 8], null, M.fabric, .22, .310, s * .37, null); const q = [[.51, .318, s * .165], [.51, .318, s * .575], [-.07, .318, s * .575], [-.07, .318, s * .165], [.51, .318, s * .165]]; for (let i = 0; i < 4; i++) stitch([q[i], q[i + 1]], M.trim, .010, .003, .0018); });
  // --- dashboard: side profiles swept across the car, curving towards the doors
  const sweep = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), false, 'centripetal'), T = c.getLength(); const f = (z, q) => { const p = c.getPointAt(Math.min(1, Math.max(0, q / T))), k = Math.abs(z) / .7; return V(p.x - .045 * k ** 4, p.y - .012 * k ** 6, z); }; f.T = T; return f; };
  const pad = sweep([[.90, .950], [.80, .970], [.67, .968], [.57, .951], [.515, .927], [.498, .905]]), face = sweep([[.512, .905], [.511, .868], [.510, .832]]), shelf = sweep([[.500, .834], [.482, .824], [.472, .808], [.480, .790], [.505, .774]]), knee = sweep([[.505, .774], [.530, .73], [.562, .67], [.60, .61], [.66, .575], [.76, .56]]);
  const DW = .705, dc = V(.86, .55, 0), full = f => [[-DW, 0], [DW, 0], [DW, f.T], [-DW, f.T]];
  part('dash'); sheet(pad, full(pad), M.soft, { max: .045, c: dc, thick: .006 }); sheet(knee, full(knee), M.trim, { max: .05, c: dc, thick: .006 }); { const q = []; for (let i = 0; i <= 30; i++) q.push(pad(lerp(-.69, .10, i / 30), pad.T * .80).add(V(-.001, .0015, 0))); stitch(q, M.iron, .006, .004, .0008); } both(s => sheet((x, y) => V(x, y, s * .716), [[.90, .93], [.67, .945], [.53, .92], [.475, .86], [.455, .80], [.50, .73], [.58, .60], [.74, .56], [.86, .56]], M.soft, { max: .08, thick: 0 }));
  part('dashTrim'); sheet(face, full(face), M.black, { max: .06, c: dc, thick: 0 }); sheet(shelf, full(shelf), M.satin, { max: .03, c: dc, thick: .004 }); for (let i = 0; i < 6; i++) { const q = [], y = .010 + i * .0118; for (let k = 0; k <= 24; k++) q.push(face(lerp(-DW, DW, k / 24), y).add(V(-.009, 0, 0)).toArray()); const m = tube(q, .0026, M.trim, 60); } both(s => rb(.018, .004, .05, .0015, .615, .601, s * .40, M.ambient));
  part('ventC'); both(s => { for (let i = 0; i < 5; i++) rb(.010, .0022, .165, .001, .492, .842 + i * .0135, s * .125, M.iron); [-1, 1].forEach(d => rb(.012, .066, .004, .0015, .494, .868, s * .125 + d * .085, M.gloss)); cush(.014, .007, .044, .003, [2, 2, 6], null, M.red, .486, .869, s * .125); });
  both(s => { part('ventS', s); for (let i = 0; i < 5; i++) rb(.010, .0022, .135, .001, .468, .838 + i * .0135, s * .615, M.iron, [0, s * .10, 0]); [-1, 1].forEach(d => rb(.012, .066, .004, .0015, .474 - (d > 0 ? .009 : 0), .864, s * (.615 + d * .070), M.gloss)); cush(.014, .007, .040, .003, [2, 2, 6], null, M.red, .461, .865, s * .60); rb(.05, .004, .10, .002, .66, .966, s * .60, M.black); });
  part('hazard'); rb(.020, .062, .044, .005, .492, .868, 0, M.gloss); plane(.030, .030, label(96, 96, (g, w) => { g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, w, w); g.strokeStyle = '#ff2f3a'; g.lineWidth = 7; g.lineJoin = 'round'; [36, 18].forEach(r => { g.beginPath(); for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * 2 * PI / 3; g.lineTo(48 + Math.cos(a) * r, 54 + Math.sin(a) * r); } g.closePath(); g.stroke(); }); }), .4815, .868, 0);
  // instrument hood and display
  part('cluster'); {
    const e = (c, k) => Math.sign(c) * Math.pow(Math.abs(c), k), hood = (u, t) => { const a = PI * Math.min(1, Math.max(0, u / .6)), k = Math.min(1, Math.max(0, t / .3)), w = .212 * (1 - .10 * k), h = .142 * (1 - .75 * k * k); return V(.462 + .30 * k, .925 + h * e(Math.sin(a), .42), .36 - e(Math.cos(a), .55) * w); };
    sheet(hood, [[0, 0], [.6, 0], [.6, .3], [0, .3]], M.soft, { max: .028, c: V(.6, .9, .36), thick: .012 }); rb(.012, .150, .405, .02, .535, .985, .36, M.gloss); anim.clusterM = plane(.375, .1275, M.screen.clone(), .5275, .994, .36);
  }
  part('screen'); { const m = extr([[-.196, -.066], [.178, -.066], [.170, .058], [.150, .072], [-.150, .072], [-.178, .052]], .012, .004, M.silver); m.rotation.y = PI / 2; m.position.set(.490, .998, 0); rb(.010, .134, .288, .005, .4795, 1.0, 0, M.gloss); anim.screenM = plane(.272, .1225, M.screen.clone(), .4738, 1.0, 0); cush(.06, .05, .30, .015, [3, 3, 8], null, M.soft, .53, .965, 0); }
  // climate panel
  part('hvac'); { const m = extr([[-.150, .034], [.150, .034], [.128, -.020], [.104, -.038], [-.104, -.038], [-.128, -.020]], .030, .005, M.satin); m.rotation.y = PI / 2; m.position.set(.492, .738, 0); const m2 = extr([[-.134, .026], [.134, .026], [.116, -.016], [.096, -.030], [-.096, -.030], [-.116, -.016]], .006, .002, M.gloss); m2.rotation.y = PI / 2; m2.position.set(.471, .738, 0);
    anim.hvacM = plane(.215, .046, M.screen.clone(), .4652, .737, 0); both(s => cush(.012, .007, .048, .003, [2, 2, 6], null, M.red, .462, .748, s * .074)); }
  part('startBtn'); cyl(.020, .014, 'x', .478, .800, .185, M.satin); plane(.027, .027, label(128, 128, (g, w) => { g.fillStyle = '#111215'; g.fillRect(0, 0, w, w); g.fillStyle = '#e8eaee'; g.font = '700 25px Arial'; g.fillText('ENGINE', 64, 34); g.fillText('START', 64, 66); g.fillText('STOP', 64, 98); }), .4695, .800, .185).geometry = new THREE.CircleGeometry(.0155, 32);
  part('lampLevel'); rb(.014, .052, .062, .005, .478, .745, .60, M.gloss, [0, 0, .35]); cyl(.010, .012, 'x', .470, .748, .585, M.trim); rb(.006, .014, .018, .002, .470, .748, .618, M.trim, [0, 0, .35]);
  part('glovebox'); { const f = (z, q) => knee(z, q).add(V(-.004, .001, 0)); sheet(f, [[-.62, .035], [-.17, .035], [-.17, .185], [-.21, .205], [-.60, .205], [-.62, .19]], M.trim, { max: .05, c: dc, thick: .010 }); const h = f(-.395, .062); cush(.016, .016, .085, .006, [3, 3, 8], null, M.satin, h.x - .003, h.y, -.395); }
  part('hvacUnit'); rb(.20, .28, .36, .03, .74, .72, -.02, M.black); cyl(.085, .12, 'y', .74, .70, -.27, M.black); part('cabinFilter'); rb(.03, .17, .2, .004, .665, .73, -.24, M.paper);
  part('mdps'); cyl(.04, .12, 'z', .68, .80, .44, M.alu); cyl(.045, .06, 'x', .68, .79, .36, M.cast); part('column'); rod(V(.42, .876, .36), V(.78, .72, .36), .024, M.black); rod(V(.78, .72, .36), V(.96, .36, .30), .011, M.steel); cush(.17, .105, .125, .03, [6, 5, 5], null, M.soft, .470, .846, .36, [0, 0, -.42]);
  // --- steering wheel (its own tilted group; -x faces the driver)
  const sw = new THREE.Group(); sw.position.set(.345, .905, .36); sw.rotation.z = -.42; root.add(sw); const swS = new THREE.Group(); sw.add(swS); sw.updateMatrixWorld(true);
  const SWP = (id, side, f, turn) => { const p = part(id, side); f(); const g = p.group; root.remove(g); (turn === false ? sw : swS).add(g); p.sw = 1; };
  const flatB = y => y < -.150 ? -.150 + (y + .150) * .42 : y, ringPt = (a, R, dx) => V(dx, flatB(Math.sin(a) * R), -Math.cos(a) * R);
  SWP('wheelRim', 0, () => {
    const seg = (a0, a1, mat, r) => { const n = 44, m = 16, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); for (let j = 0; j <= m; j++) { const b = j / m * 2 * PI, q = ringPt(a, .180 + Math.cos(b) * r, Math.sin(b) * r * 1.12); pos.push(q.x, q.y, q.z); uv.push(i / n, j / m); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = i * (m + 1) + j; idx.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); add(g, mat); };
    const A = [-.62, .72, PI - .72, PI + .62]; seg(A[0], A[1], M.perf, .0162); seg(A[1], A[2], M.leather, .0156); seg(A[2], A[3], M.perf, .0162); seg(A[3], 2 * PI + A[0], M.leather, .0156);
    A.forEach(a => { const q = []; for (let j = 0; j <= 16; j++) { const b = j / 16 * 2 * PI; q.push(ringPt(a, .180 + Math.cos(b) * .0162, Math.sin(b) * .0182)); } tube(q.map(v => v.toArray()), .0009, M.black, 30); });
    const q = []; for (let i = 0; i <= 90; i++) q.push(ringPt(i / 90 * 2 * PI, .1652, -.0075)); stitch(q, M.thread, .0055, .0045, .0009);
  });
  SWP('bagD', 0, () => { const o = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, c = Math.cos(a), s = Math.sin(a), y = Math.sign(s) * Math.pow(Math.abs(s), .72) * (s > 0 ? .052 : .070), z = Math.sign(c) * Math.pow(Math.abs(c), .72) * .070 * (s < 0 ? 1 - .28 * Math.abs(s) : 1); o.push([z, y]); } sheet((z, y) => V(-.040 + .20 * (z / .07) ** 2 * .05 + .9 * (y / .06) ** 2 * .008, y, z), o, M.soft, { max: .012, c: V(.2, 0, 0), thick: .034 }); });
  SWP('wheelSpokes', 0, () => { both(s => { const a = extr([[.055, -.030], [.055, .034], [.120, .024], [.168, .014], [.168, -.020], [.120, -.026]].map(p => [-s * p[0], p[1]]), .012, .004, M.satin); a.rotation.y = PI / 2; a.position.x = .004; const b = extr([[.026, -.050], [.052, -.050], [.030, -.148], [.010, -.152]].map(p => [-s * p[0], p[1]]), .012, .004, M.satin); b.rotation.y = PI / 2; b.position.x = .004; }); cush(.014, .018, .040, .005, [3, 3, 6], null, M.gloss, -.002, -.148, 0); });
  const pod = (s, rows) => { const m = extr([[.066, -.024], [.066, .026], [.118, .020], [.126, .010], [.122, -.016], [.112, -.022]].map(p => [-s * p[0], p[1]]), .008, .003, M.gloss); m.rotation.y = PI / 2; m.position.x = -.010; plane(.052, .040, label(260, 200, (g, w, h) => { g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9dce2'; g.font = '600 27px Arial'; rows.forEach((r, i) => r.forEach((t, j) => g.fillText(t, w * (j + .5) / r.length, 36 + i * 64))); g.strokeStyle = '#33363c'; g.lineWidth = 3; [68, 132].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }); }), -.0178, .001, s * .0925); cush(.010, .008, .040, .003, [2, 2, 6], null, M.iron, -.0195, .001, s * .0925); };
  SWP('swAudio', 0, () => pod(-1, [['VOICE', 'MODE'], ['', ''], ['CALL', 'END']])); SWP('swCruise', 0, () => pod(1, [['MENU', 'CRUISE'], ['', ''], ['OK', 'RESUME']]));
  [['paddleUp', 1, '+'], ['paddleDown', -1, '−']].forEach(([i, s, t]) => SWP(i, 0, () => { const m = extr([[.108, -.040], [.112, .048], [.140, .058], [.156, .040], [.150, -.020], [.126, -.046]].map(p => [-s * p[0], p[1]]), .004, .0015, M.satin); m.rotation.y = PI / 2; m.position.x = .034; plane(.014, .014, label(64, 64, g => { g.fillStyle = '#3a3d42'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.font = '700 54px Arial'; g.fillText(t, 32, 32); }), .0300, .036, s * .138); }));
  [['stalkLight', 1], ['stalkWiper', -1]].forEach(([i, s]) => SWP(i, 0, () => { cush(.016, .020, .11, .007, [3, 3, 8], p => { p.y *= 1 - .2 * s * p.z / .055; }, M.soft, .072, .014, s * .125); cyl(.0115, .034, 'z', .072, .016, s * .195, M.trim); rb(.002, .003, .020, .0009, .060, .016, s * .195, M.paper); }, false));
  anim.sw = swS;
  part('bagP'); rb(.14, .06, .28, .02, .68, .915, -.40, M.paper); part('acu'); rb(.13, .045, .12, .006, .42, .44, 0, M.alu); rb(.03, .03, .09, .004, .35, .44, 0, M.yellow);
  // --- pedals: brake left, accelerator right, footrest beside the tunnel
  const pedal = (w, h, x, y, z, bars) => { const m = cush(.010, h, w, .004, [2, 6, 6], null, M.alu, x, y, z, [0, 0, .42]), c = Math.cos(.42), s = Math.sin(.42); for (let i = 0; i < bars; i++) { const d = (i - (bars - 1) / 2) * h / (bars + .3); rb(.006, .007, w * .78, .002, x - .006 * c - s * d, y - .006 * s + c * d, z, M.rubber, [0, 0, .42]); } };
  part('pedalB'); pedal(.092, .062, .650, .500, .335, 3); tube([[.66, .505, .335], [.71, .59, .338], [.775, .72, .345]], .008, M.black, 16);
  part('pedalA'); pedal(.046, .125, .672, .470, .462, 5); tube([[.665, .53, .462], [.70, .60, .462], [.77, .69, .462]], .008, M.black, 16);
  part('footrest'); pedal(.075, .20, .705, .435, .180, 6); part('bonnetRel'); rb(.05, .02, .05, .006, .525, .598, .60, M.black);
  // --- console
  part('console'); { const m = extr([[.55, .30], [-.52, .30], [-.52, .545], [-.12, .555], [.05, .540], [.30, .545], [.40, .585], [.49, .70], [.56, .70]], .186, .010, M.trim); both(s => { const q = extr([[.52, .715], [.48, .712], [.395, .605], [.30, .566], [.05, .560], [-.12, .574], [-.13, .555], [.05, .528], [.30, .532], [.42, .575], [.53, .69]], .012, .004, M.satin); q.position.z = s * .106; }); cush(.36, .04, .012, .005, [8, 2, 2], null, M.soft, -.30, .52, .10); }
  part('charger'); { const m = cush(.130, .008, .150, .004, [6, 2, 8], null, M.rubber, .405, .606, 0, [0, 0, .62]); for (let i = 0; i < 9; i++) box(.108, .002, .002, .4026, .611, -.052 + i * .013, M.black, [0, 0, .62]); } part('usb'); rb(.012, .028, .05, .004, .474, .690, -.05, M.gloss); rb(.004, .008, .016, .001, .467, .690, -.05, M.iron); cyl(.013, .012, 'x', .470, .690, .035, M.gloss); tor(.0135, .002, 'x', .464, .690, .035, M.satin);
  part('selectorBoot'); cush(.190, .010, .176, .004, [6, 2, 6], null, M.satin, .185, .562, 0); anim.gateM = flat(.050, .150, M.screen.clone(), .185, .5683, .055); { const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push([.043 * (1 - t) ** 1.25 + .013 + .0016 * Math.sin(t * 15) * (1 - t), t * .064]); } lathe(p, 'y', .185, .566, -.026, M.leather, 36); } stitch([[.141, .572, -.026], [.158, .588, -.026], [.172, .612, -.026]], M.thread, .005, .004, .001);
  part('selector'); { cyl(.008, .05, 'y', .185, .630, -.026, M.chrome); const k = p => { const t = (p.y + .036) / .072; p.x *= .74 + .30 * Math.sin(Math.min(1, t * 1.05) * PI * .62); p.z *= .74 + .26 * Math.sin(Math.min(1, t * 1.05) * PI * .62); }; cush(.060, .072, .054, .022, [12, 14, 12], k, M.dots, .182, .680, -.026); cush(.030, .006, .024, .003, [4, 2, 4], null, M.gloss, .182, .717, -.026); cush(.012, .050, .0065, .002, [2, 8, 2], null, M.red, .1545, .686, -.026, [0, 0, .02]); anim.lever = cur; }
  part('driveMode'); cush(.022, .010, .044, .004, [4, 2, 6], null, M.gloss, .072, .562, .055); flat(.012, .034, label(204, 72, (g, w, h) => { g.fillStyle = '#0d0e10'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6e8ec'; g.font = '700 34px Arial'; g.fillText('DRIVE', w / 2, 20); g.fillText('MODE', w / 2, 54); }), .072, .5676, .055).geometry = new THREE.PlaneGeometry(.036, .0127);
  part('cupF'); [.012, -.076].forEach(x => { tor(.037, .003, 'y', x, .557, -.040, M.satin); cyl(.036, .004, 'y', x, .5545, -.040, M.black); for (let i = 0; i < 3; i++) rb(.012, .004, .006, .002, x + Math.cos(i * 2.094) * .029, .558, -.040 + Math.sin(i * 2.094) * .029, M.rubber, [0, -i * 2.094, 0]); });
  part('handbrake'); cush(.17, .030, .026, .012, [10, 4, 4], p => { p.y += .05 * p.x; }, M.leather, -.085, .592, .060, [0, 0, .20]); cyl(.007, .012, 'x', .005, .611, .060, M.alu); stitch([[-.16, .589, .060], [-.08, .609, .060], [-.01, .624, .060]], M.thread, .005, .004, .0009);
  part('armrest'); cush(.31, .065, .165, .028, [14, 5, 8], p => { if (p.y > 0) p.y += .008 * (1 - (p.z / .08) ** 2); }, M.seat, -.325, .628, 0); both(s => stitch([[-.19, .659, s * .062], [-.33, .661, s * .062], [-.46, .659, s * .062]], M.thread, .006, .004, .0009)); rb(.26, .05, .13, .01, -.33, .585, 0, M.trim);
  part('rearVent'); cush(.022, .056, .160, .008, [3, 4, 6], null, M.gloss, -.533, .505, 0); for (let i = 0; i < 4; i++) rb(.006, .002, .135, .0009, -.546, .488 + i * .011, 0, M.iron); both(s => rb(.008, .006, .026, .002, -.549, .505, s * .035, M.satin)); part('rearUsb'); rb(.012, .024, .045, .004, -.535, .445, 0, M.gloss); rb(.004, .007, .015, .001, -.542, .445, 0, M.iron);
  // --- front seats
  const T = .24, bk = (h, d) => [-.42 - Math.sin(T) * h + Math.cos(T) * d, .50 + Math.cos(T) * h + Math.sin(T) * d], BW = .245;
  const backFn = p => { const h = p.y / .32, az = Math.abs(p.z) / BW, k = 1 - .24 * ss(.30, 1, h) - .05 * ss(-.4, -1, h), f = ss(-.01, .035, p.x); p.x += f * (.050 * ss(.56, .84, az) * (1 - ss(.35, .95, h)) + .012 * Math.exp(-((h + .45) ** 2) / .12) * (1 - ss(.4, .7, az)) - .008 * (1 - az)); if (az < .52 && h > -.05 && h < .62) p.x += f * .0026 * Math.sin(p.y * 2 * PI / .026 + az * 2.4); p.z *= k; };
  const baseFn = p => { const az = Math.abs(p.z) / .25, f = ss(0, .05, p.y); p.y += f * (.036 * ss(.58, .86, az) * (1 - .45 * ss(.08, .25, p.x)) - .010 * (1 - ss(0, .55, az)) - .022 * ss(.12, .25, p.x)); if (az < .56) p.y -= f * .004 * (Math.exp(-(((az - .22) / .03) ** 2)) + Math.exp(-(((p.x + .02) / .006) ** 2))); p.z *= 1 - .07 * ss(0, .25, p.x); };
  const onBase = (x, z, up) => { const p = V(x, .070, z); baseFn(p); const c = Math.cos(.10), s = Math.sin(.10); return [-.165 + p.x * c - (p.y + up) * s, .470 + p.x * s + (p.y + up) * c]; };
  both(s => {
    const z = s * .36, F = (h, w, up) => { const p = V(.058, h - .32, w); backFn(p); const q = bk(p.y + .32, p.x + up); return [q[0], q[1], z + p.z]; }, C = (x, w, up) => { const p = V(x, .070, w), q = onBase(x, w, up); baseFn(p); return [q[0], q[1], z + p.z]; };
    part('seatRail', s); both(d => box(.50, .025, .03, -.22, .345, z + d * .17, M.steel));
    part('seatBase', s); cush(.50, .140, .50, .045, [26, 8, 40], baseFn, M.seat, -.165, .470, z, [0, 0, .10]); both(d => { const q = [], r = [], t = []; for (let i = 0; i <= 14; i++) { const x = lerp(-.21, .20, i / 14); q.push(C(x, d * .142, .002)); r.push(C(x, d * .218, .0015)); } tube(q, .0032, M.red, 40); stitch(r, M.thread); }); cush(.42, .10, .43, .02, [6, 3, 6], null, M.trim, -.19, .385, z); cush(.30, .055, .018, .008, [8, 4, 2], null, M.soft, -.17, .405, z + s * .228); cush(.13, .018, .016, .006, [6, 2, 2], null, M.satin, -.10, .412, z + s * .240, [0, 0, .08]);
    part('seatBack', s); { const c = bk(.32, 0); cush(.116, .64, .49, .048, [8, 110, 34], backFn, M.seat, c[0], c[1], z, [0, 0, T]); both(d => { const q = [], r = []; for (let i = 0; i <= 18; i++) { const h = lerp(.05, .55, i / 18); q.push(F(h, d * .140, .0025)); r.push(F(h, d * .205, .0015)); } tube(q, .0032, M.red, 50); stitch(r, M.thread); }); const a = F(.545, 0, .003), b = F(.47, 0, .003); rod(V(...a), V(...b), .005, M.red); }
    part('seatHead', s); { const p = bk(.755, .012); cush(.100, .185, .255, .045, [8, 12, 14], q => { q.x += (q.x > 0 ? .012 : 0) * (1 - (q.z / .127) ** 2) - .016 * ss(-.02, .09, q.y); q.z *= 1 - .10 * ss(0, .09, Math.abs(q.y)); }, M.seat, p[0], p[1], z, [0, 0, T * .55]); both(d => { const q = bk(.60, 0); rod(V(q[0], q[1], z + d * .055), V(p[0], p[1] - .05, z + d * .055), .006, M.chrome); cyl(.011, .012, 'y', bk(.645, 0)[0], bk(.645, 0)[1], z + d * .055, M.black); }); }
    if (s < 0) { part('seatPocket'); const p = bk(.27, -.064); cush(.016, .30, .30, .007, [2, 6, 6], null, M.fabric, p[0], p[1], z, [0, 0, T]); const a = bk(.42, -.074); stitch([[a[0], a[1], z - .14], [a[0], a[1], z + .14]], M.trim, .006, .003, .0016); }
    part('bagSide', s); { const p = bk(.30, -.005); rb(.045, .26, .02, .008, p[0], p[1], z + s * .232, M.paper, [0, 0, T]); }
    part('beltReel', s); rb(.06, .09, .06, .01, -.27, .42, s * .73, M.black); part('beltF', s); { const st = q => { for (let i = 0; i < q.length - 1; i++) { const A = V(...q[i]), Bb = V(...q[i + 1]), m = box(.003, A.distanceTo(Bb), .045, 0, 0, 0, M.fabric); m.position.copy(A).lerp(Bb, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), Bb.clone().sub(A).normalize()); } }; st([[-.262, .46, s * .705], [-.262, .80, s * .722], [-.275, 1.14, s * .648]]); cush(.02, .035, .06, .008, [3, 4, 5], null, M.gloss, -.270, 1.15, s * .640); rb(.008, .05, .05, .003, -.255, .70, s * .715, M.chrome); }
    part('buckle', s); cush(.035, .11, .036, .010, [4, 6, 4], null, M.black, -.36, .52, z - s * .268, [0, 0, .2]); rb(.020, .010, .026, .003, -.350, .578, z - s * .268, M.red);
  });
  // --- rear seat
  const seatDish = z => Math.exp(-(((Math.abs(z) - .36) / .15) ** 2));
  part('bench'); cush(.52, .160, 1.26, .050, [22, 8, 70], p => { const f = ss(0, .06, p.y); p.y += f * (.016 - .022 * seatDish(p.z) - .012 * ss(.14, .26, p.x) - .005 * Math.exp(-(((p.x + .10) / .008) ** 2)) - .006 * Math.exp(-(((Math.abs(p.z) - .13) / .008) ** 2))); }, M.seat, -.93, .475, 0, [0, 0, .12]); both(s => { const q = []; for (let i = 0; i <= 12; i++) q.push([lerp(-.705, -1.10, i / 12), .5795 - .047 * i / 12, s * .575]); tube(q, .0032, M.red, 24); }); { const q = []; for (let i = 0; i <= 30; i++) { const z = lerp(-.56, .56, i / 30); q.push([-.690, .560 - .010 * seatDish(z), z]); } stitch(q, M.thread); }
  part('benchBack'); { const f = p => { const u = ss(0, .05, p.x), h = p.y / .32; p.x += u * (.014 - .030 * seatDish(p.z) * (1 - ss(.5, 1, h)) - .008 * Math.exp(-(((Math.abs(p.z) - .13) / .008) ** 2))); if (seatDish(p.z) > .45 && h > -.1 && h < .6) p.x += u * .0024 * Math.sin((p.y + Math.abs(p.z) * .35) * 2 * PI / .028); if (Math.abs(p.z) < .10 && h > -.62 && h < .55) p.x -= u * .055; };
    cush(.14, .64, 1.24, .050, [6, 100, 90], f, M.seat, -1.27, .79, 0, [0, 0, .30]); const S = (h, z, up) => { const p = V(.070, h, z); f(p); const c = Math.cos(.30), s = Math.sin(.30); return [-1.27 + (p.x + up) * c - p.y * s, .79 + (p.x + up) * s + p.y * c, z]; }; both(s => { const q = []; for (let i = 0; i <= 12; i++) q.push(S(lerp(-.24, .26, i / 12), s * .575, .002)); tube(q, .0032, M.red, 24); rod(V(...S(.17, s * .36, .003)), V(...S(.08, s * .36, .003)), .005, M.red); }); }
  part('rearArm'); cush(.36, .080, .190, .026, [14, 5, 8], p => { if (p.y > 0) p.y += .006 * (1 - (p.z / .095) ** 2); }, M.seat, -1.03, .668, 0, [0, 0, .05]); both(s => stitch([[-.88, .717, s * .070], [-1.02, .711, s * .070], [-1.17, .702, s * .070]], M.thread)); 
  part('benchHead'); [-.38, .38].forEach(z => { cush(.085, .135, .245, .038, [6, 8, 12], p => { p.z *= 1 - .10 * ss(0, .06, p.y); }, M.seat, -1.395, 1.150, z, [0, 0, .25]); both(d => rod(V(-1.355, 1.055, z + d * .05), V(-1.385, 1.12, z + d * .05), .005, M.chrome)); }); part('isofix'); [-.45, -.24, .24, .45].forEach(z => { tor(.013, .003, 'y', -1.105, .575, z, M.steel, PI); rb(.004, .026, .012, .001, -1.108, .60, z, M.paper); });
  part('beltR'); both(s => { const A = V(-1.36, 1.08, s * .56), C = V(-1.135, .57, s * .59), m = box(.003, A.distanceTo(C), .045, 0, 0, 0, M.fabric); m.position.copy(A).lerp(C, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), C.clone().sub(A).normalize()); const e = A.clone().lerp(C, .62); rb(.008, .045, .05, .003, e.x + .006, e.y, e.z, M.chrome, [0, 0, .40]); }); [-.155, .155].forEach(z => cush(.03, .06, .036, .008, [3, 4, 4], null, M.black, -1.085, .578, z));
  part('parcel'); cush(.40, .022, 1.02, .008, [6, 2, 10], null, M.fabric, -1.60, 1.0, 0); part('bootCarpet'); rb(.58, .02, .98, .008, -1.62, .465, 0, M.carpet); part('tools'); rb(.13, .05, .2, .015, -1.60, .425, 0, M.black); rod(V(-1.56, .455, -.09), V(-1.56, .455, .09), .008, M.steel);
  // --- doors, inside: a moulded panel with armrest, pocket and ribbed speaker area
  both(s => {
    [['F', [[.70, .30], [.70, .945], [-.22, .955], [-.22, .30]], .16, .47], ['R', [[-.29, .30], [-.29, .96], [-1.10, .975], [-1.08, .66], [-.96, .32]], -.66, -.42]].forEach(([n, po, ax, sp]) => {
      const c = s > 0 ? 'R' : 'L', F = n === 'F', w = F ? .27 : .24, y0 = .705;
      const dep = (x, y) => { const e = ss(ax - w - .10, ax - w + .06, x) * (1 - ss(ax + w - .10, ax + w + .10, x)), d = y > y0 ? .020 : .058; return .070 + .052 * Math.exp(-(((y - y0) / d) ** 2)) * e + .030 * (1 - ss(.42, .47, y)) * ss(.30, .34, y) + .012 * ss(.83, .90, y); };
      const card = d => (x, y) => { const p = B(sx(x), y); return V(x, y, s * (p.z - dep(x, y) - (d || 0))); };
      const mid = [[po[0][0], .30], [po[0][0], .795], [F ? -.22 : -1.09, .805]].concat(F ? [[-.22, .30]] : [[-1.08, .66], [-.96, .32]]), up = [[po[0][0], .799], [po[1][0], po[1][1]], [po[2][0], po[2][1]], [po[2][0] + (F ? 0 : .01), .809]];
      part(F ? 'doorCardF' : 'doorCardR', s); sheet(card(), mid, M.trim, { max: .034, thick: .004 }); sheet(card(), up, M.soft, { max: .05, thick: .006 });
      for (let i = 0; i < 11; i++) { const y = .465 + i * .0165, q = []; for (let k = 0; k <= 8; k++) q.push(card(.0005)(lerp(sp - .13 + i * .004, sp + (F ? .205 : .115), k / 8), y + .010 * k / 8).toArray()); tube(q, .0022, M.black, 12); }
      { const q = []; for (let k = 0; k <= 16; k++) q.push(card(.001)(lerp(F ? .66 : -.33, F ? -.20 : -.99, k / 16), .458 - .020 * Math.sin(PI * k / 16)).toArray()); tube(q, .0035, M.satin, 30); const st = []; for (let k = 0; k <= 16; k++) st.push(card(.001)(lerp(F ? .68 : -.31, F ? -.20 : -1.07, k / 16), .806)); stitch(st, M.iron, .006, .004, .0008); }
      { const q = []; for (let k = 0; k <= 10; k++) q.push(card(.003)(ax + lerp(-.17, .045, k / 10), y0 + .014 + .016 * Math.sin(PI * k / 10)).toArray()); tube(q, .0055, M.red, 24); }
      const hx = F ? .36 : -.43, hp = card()(hx, .765), hz = Math.abs(hp.z);
      part('innerHandle', c + n); cush(.145, .052, .012, .005, [8, 6, 2], null, M.black, hx, .772, s * (hz - .002)); cush(.085, .018, .014, .006, [6, 3, 3], null, M.satin, hx - .008, .776, s * (hz - .014)); for (let i = 0; i < 4; i++) rb(.034, .0025, .004, .001, hx + .050, .758 + i * .008, s * (hz - .010), M.iron);
      const wx = F ? .245 : -.565, wp = card()(wx, y0 + .010), wz = Math.abs(wp.z); part(F && s > 0 ? 'winSwitch' : 'winSwitch1', F && s > 0 ? 0 : c + n); cush(F && s > 0 ? .150 : .060, .008, .042, .003, [6, 2, 4], null, M.gloss, wx, y0 + .010, s * (wz + .004)); (F && s > 0 ? [-.05, -.02, .01, .045] : [0]).forEach(d => cush(.020, .009, .016, .003, [3, 2, 3], null, M.trim, wx + d, y0 + .017, s * (wz + .002)));
      part(F ? 'speakerF' : 'speakerR', s); { const y = F ? .53 : .545, z = Math.abs(card()(sp + .03, y).z); cyl(.070, .008, 'z', sp + .03, y, s * (z + .006), M.black, undefined, 40); tor(.070, .003, 'z', sp + .03, y, s * (z + .001), M.gloss); }
      part('doorBeam', c + n); rod(V(F ? .68 : -.30, .56, s * .842), V(F ? -.20 : -1.0, .48, s * .846), .015, M.steel);
      part('winMotor', c + n); { const x = F ? .20 : -.70; cyl(.03, .03, 'z', x, .62, s * .826, M.black); rod(V(x + .03, .42, s * .832), V(x + .03, .88, s * .826), .008, M.steel); }
      part('lock', c + n); rb(.05, .10, .04, .008, F ? -.205 : -1.09, .76, s * .825, M.steel);
    });
    part('childLock', s); rb(.012, .02, .012, .003, -1.13, .70, s * .83, M.red);
    part('tweeter', s); cush(.05, .08, .012, .005, [4, 4, 2], null, M.soft, .60, .985, s * .765); cyl(.018, .010, 'z', .60, .985, s * .757, M.gloss);
    part('visor', s); cush(.16, .018, .36, .008, [6, 3, 10], null, M.fabric, .10, 1.405, s * .30, [0, 0, -.25]); part('grab', s > 0 ? 'rear right' : 'rear left'); tube([[-.62, 1.375, s * .555], [-.66, 1.345, s * .545], [-.78, 1.345, s * .545], [-.82, 1.37, s * .555]], .008, M.fabric, 24);
    part('bagCurtain', s); tube([[.22, 1.33, s * .60], [0, 1.395, s * .55], [-.6, 1.41, s * .555], [-1.2, 1.375, s * .54]], .015, M.paper, 40);
    // dark trim over the pillars
    part('pillarTrim', s); { const g = (x, y) => { const p = G(s)(x, y); p.z -= s * .026; return p; }, a = [], b = []; for (let i = 0; i <= 10; i++) { const t = i / 10, q = Aln(t); a.push([q[0] - .004, q[1] - .004]); b.push([q[0] - lerp(.090, .070, t), q[1] - lerp(.0, .035, t)]); } sheet(g, a.concat(b.reverse()), M.fabric, { max: .06, thick: .010 }); const r = []; for (let i = 0; i <= 14; i++) { const x = lerp(.14, -1.40, i / 14); r.push([x, rail(x) - .012]); } sheet(g, r.concat(r.slice().reverse().map(p => [p[0], p[1] - .045])), M.fabric, { max: .07, thick: .008 }); sheet(g, [[-.215, 1.40], [-.325, 1.40], [-.315, 1.0], [-.205, 1.0]], M.fabric, { max: .07, thick: .008 }); sheet((x, y) => V(x, y, s * (B(sx(x), y).z - .105)), [[-.205, 1.0], [-.315, 1.0], [-.33, .33], [-.19, .33]], M.trim, { max: .08, thick: .008 }); sheet(g, [[-1.15, 1.37], [-1.215, 1.25], [-1.20, 1.0], [-1.70, 1.03], [-1.44, 1.37]], M.fabric, { max: .07, thick: .008, holes: [[[-1.255, 1.065], [-1.245, 1.272], [-1.302, 1.292], [-1.49, 1.10], [-1.46, 1.065]]] }); }
  });
  part('irvm'); rb(.03, .065, .235, .014, .235, 1.36, 0, M.gloss, [0, 0, -.12]); rb(.004, .052, .215, .002, .219, 1.361, 0, M.mirror, [0, 0, -.12]); rod(V(.25, 1.37, 0), V(.32, 1.41, 0), .008, M.black); part('mapLamp'); rb(.15, .025, .17, .01, .085, 1.43, 0, M.trim); both(s => rb(.03, .006, .035, .003, .07, 1.416, s * .045, M.rev));
  part('headliner'); sheet((u, t) => { const p = roofF(u, t); p.y -= .032; p.z *= .985; return p; }, [[.0, .002], [1, .002], [1, .97], [0, .97]], M.fabric, { max: .1, holes: [[[.2, .07], [.8, .07], [.8, .365], [.2, .365]]], c: V(-.6, .6, 0), thick: 0 });

  // ================= MOVING GROUPS
  root.updateMatrixWorld(true);
  function pivot(name, pos, keys) { const g = new THREE.Group(); g.position.set(...pos); root.add(g); g.updateMatrixWorld(true); keys.forEach(k => { if (!parts[k]) throw new Error('no part ' + k); g.attach(parts[k].group); parts[k].piv = name; }); piv[name] = g; }
  both(s => { const c = s > 0 ? 'R' : 'L';
    pivot('dF' + c, [.735, .6, s * .845], ['doorF:' + c, 'frameF:' + c, 'glassF:' + c, 'handle:' + c + 'F', 'mirror:' + c, 'mirrorGlass:' + c, 'mirrorTurn:' + c, 'puddle:' + c, 'doorCardF:' + c, 'innerHandle:' + c + 'F', s > 0 ? 'winSwitch' : 'winSwitch1:LF', 'speakerF:' + c, 'doorBeam:' + c + 'F', 'winMotor:' + c + 'F', 'lock:' + c + 'F']);
    pivot('dR' + c, [-.262, .6, s * .85], ['doorR:' + c, 'frameR:' + c, 'glassR:' + c, 'handle:' + c + 'R', 'doorCardR:' + c, 'innerHandle:' + c + 'R', 'winSwitch1:' + c + 'R', 'speakerR:' + c, 'doorBeam:' + c + 'R', 'winMotor:' + c + 'R', 'lock:' + c + 'R', 'childLock:' + c]); });
  pivot('bon', [.95, .955, 0], ['bonnet']);
  pivot('gate', [-1.49, 1.40, 0], ['tailgate', 'rearGlass', 'defog', 'spoiler', 'garnish', 'tailInner:R', 'tailInner:L', 'reverse:R', 'reverse:L', 'camera', 'stopLamp', 'rearWiper']);
  const wp = (n, p, k, ax) => { const g = new THREE.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 1, 0), ax.normalize()); root.add(g); g.updateMatrixWorld(true); const q = new THREE.Group(); g.add(q); q.updateMatrixWorld(true); q.attach(parts[k].group); piv[n] = q; return g; };
  const wn = V(.6, .8, 0); wp('wR', anim.wR, 'wiper:R', wn.clone()); wp('wL', anim.wL, 'wiper:L', wn.clone());
  { const g = new THREE.Group(); g.position.set(...anim.wB); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(-.8, .6, 0).normalize()); piv.gate.updateMatrixWorld(true); root.add(g); g.updateMatrixWorld(true); const q = new THREE.Group(); g.add(q); q.updateMatrixWorld(true); q.attach(parts.rearWiper.group); piv.gate.attach(g); piv.wB = q; }
  root.updateMatrixWorld(true);
  return { root, parts, piv, anim, M, ex, cy };
};
