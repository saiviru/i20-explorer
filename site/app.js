{
const $ = i => document.getElementById(i), wait = $('wait');
const DB = {}, SYS = []; { let s; PARTS_TEXT.split('\n').forEach(l => { l = l.trim(); if (!l) return; if (l[0] === '#') { s = l.slice(2); SYS.push(s); } else { const [id, name, desc] = l.split('|'); DB[id] = { id, name, desc, sys: s }; } }); }
const boot = () => {
  const stage = $('stage'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { wait.textContent = 'This browser could not start 3D graphics (WebGL). Try Chrome or Safari with hardware acceleration on.'; return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; stage.prepend(R.domElement);
  const cv = R.domElement; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D car model. Use the Parts tab to browse every part as a list.');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .02, 60), oc = new THREE.OrbitControls(cam, cv);
  oc.enableDamping = true; oc.dampingFactor = .12;
  { // studio reflections
    const e = new THREE.Scene(); const bx = (c, i, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); e.add(m); };
    const rm = new THREE.Mesh(new THREE.BoxGeometry(26, 13, 26), new THREE.MeshBasicMaterial({ color: 0x34363b, side: THREE.BackSide })); rm.position.y = 5.4; e.add(rm); bx(0x77767a, 1, 26, .1, 26, 0, -.95, 0); bx(0x9a9ca2, 1, 26, 3.2, .1, 0, .7, 12.8); bx(0x9a9ca2, 1, 26, 3.2, .1, 0, .7, -12.8);
    bx(0xffffff, 11, 8.5, .1, 1.5, .5, 10, -1.6); bx(0xffffff, 11, 8.5, .1, 1.5, .5, 10, 1.6); bx(0xfff6ea, 6, 9, 1.1, .1, 1, 6.2, 12); bx(0xeaf2ff, 5, 9, 1.1, .1, 1, 6.2, -12); bx(0xffffff, 5, .1, 2.6, 5, 12.4, 5, 0); bx(0xffffff, 3.5, .1, 1.6, 7, -12.4, 5, 0);
    scene.environment = new THREE.PMREMGenerator(R).fromScene(e, .03).texture;
  }
  const sun = new THREE.DirectionalLight(0xfffaf2, .95); sun.position.set(2.2, 7, 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 14 }); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; scene.add(sun); const fill = new THREE.HemisphereLight(0xffffff, 0x77777c, .3); scene.add(fill);
  const car = buildCar(THREE), { root, parts, piv, anim, M } = car; scene.add(root);
  // ground: soft contact shadow and road marks
  const ground = new THREE.Group(); scene.add(ground);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.filter = 'blur(18px)'; g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(56, 48, 400, 160); const t = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 2.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .002; m.renderOrder = -1; ground.add(m); }
  { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), im = g.createImageData(1024, 1024); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < im.data.length; i += 4) { const v = 112 + rnd() * 18; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v - 3; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); for (let i = 0; i < 90; i++) { const x = rnd() * 1024, y = rnd() * 1024, r = 40 + rnd() * 150, k = g.createRadialGradient(x, y, 0, x, y, r), d = rnd() > .5 ? 255 : 0; k.addColorStop(0, `rgba(${d},${d},${d},.05)`); k.addColorStop(1, `rgba(${d},${d},${d},0)`); g.fillStyle = k; g.fillRect(0, 0, 1024, 1024); }
    g.strokeStyle = 'rgba(40,40,42,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(512, 512, 330, 0, 7); g.stroke(); const k = g.createRadialGradient(512, 512, 250, 512, 512, 512); k.addColorStop(0, '#000'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = k; g.fillRect(0, 0, 1024, 1024);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .55, metalness: 0, envMapIntensity: .55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.renderOrder = -2; ground.add(m); }
  const marks = new THREE.Group(); ground.add(marks); { const mm = new THREE.MeshBasicMaterial({ color: 0x8d8b86, transparent: true, opacity: .55 }); for (let i = -4; i <= 4; i++) [-1.7, 1.7].forEach(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.7, .06), mm); m.rotation.x = -Math.PI / 2; m.position.set(i * 1.4, .001, z); marks.add(m); }); }

  // ---------- part records
  const keys = Object.keys(parts), WHERE = { RF: 'front right', LF: 'front left', RB: 'rear right', LB: 'rear left', RR: 'rear right', LR: 'rear left' }, bb = new THREE.Box3();
  const missing = keys.filter(k => !DB[parts[k].id]), unused = Object.keys(DB).filter(i => !keys.some(k => parts[k].id === i)); if (missing.length || unused.length) console.warn('parts mismatch', missing, unused);
  root.updateMatrixWorld(true);
  keys.forEach(k => { const p = parts[k], d = DB[p.id] || { name: p.id, desc: '', sys: SYS[0] }; p.d = d; p.sys = d.sys;
    p.name = d.name + (p.side === 1 ? ', right' : p.side === -1 ? ', left' : !p.side ? '' : WHERE[p.side] ? ', ' + WHERE[p.side] : /^ /.test(p.side) ? p.side : ', ' + p.side);
    bb.makeEmpty(); p.meshes.forEach(m => bb.expandByObject(m)); p.c = bb.getCenter(new THREE.Vector3()); p.base = p.group.position.clone(); p.meshes.forEach(m => m.userData.mat = m.material);
    const o = p.c.clone().sub(new THREE.Vector3(-.05, .6, 0)); p.off = new THREE.Vector3(o.x * .8, o.y * 1.5 + (/Body|Glass/.test(p.sys) ? o.y * .5 : 0), o.z * 1.25); if (p.ez !== undefined) p.off.set(0, 0, Math.sign(p.c.z) * (.75 + p.ez * 1.3)); if (/^(roof|sunroof|headliner)$/.test(p.id)) p.off.y += p.id === 'headliner' ? .2 : .6; if (p.id === 'bonnet') p.off.y += .5; if (p.sw) p.off.set(-.5, .35, 0); });

  // ---------- views
  const body = p => p.sys === 'Body panels' || p.sys === 'Glass and lights', is = (...a) => p => a.includes(p.sys), id = (...a) => p => a.includes(p.id);
  const mech = is('Engine', 'Cooling and AC', 'Air, fuel and exhaust', 'Transmission');
  const VIEWS = {
    'Outside': { cam: [4.3, 1.75, 4.6], at: [0, .62, 0] },
    'Rear': { cam: [-4.6, 1.9, 4.2], at: [0, .62, 0] },
    "Driver's seat": { inside: 1, cam: [-.42, 1.135, .355], at: [-.30, 1.105, .335] },
    'Dashboard': { cam: [-.55, 1.22, .06], at: [.42, .86, .12], wide: 1, hide: p => /^(pillarTrim|seat|belt|buckle|bagSide|bench|rearArm|armrest|roof|sunroof|headliner|roofBow|visor|grab|bagCurtain|mapLamp|irvm|antenna|spoiler|rearGlass|defog|tailgate|stopLamp|parcel|rearWiper|garnish)/.test(p.id) && !/^seatCross/.test(p.id) },
    'Shifter': { cam: [-.20, .98, .05], at: [.18, .59, .01], hide: p => /^(pillarTrim|seat|belt|buckle|bagSide|bench|rearArm|armrest|roof|sunroof|headliner|roofBow|bagCurtain|antenna)/.test(p.id) && !/^seatCross/.test(p.id) },
    'Back seat': { inside: 1, cam: [-1.10, 1.17, 0], at: [-.98, 1.14, 0] },
    'Cabin from above': { cam: [-2.0, 3.6, 2.4], at: [-.25, .6, 0], hide: p => /^(pillarTrim|roof|sunroof|headliner|roofBow|windscreen|frame|glass|apillar|cpillar|bpillar|bagCurtain|visor|grab|mapLamp|irvm|antenna|rearGlass|defog)/.test(p.id) || (p.id === 'tailgate' || p.id === 'spoiler' || p.id === 'stopLamp' || p.id === 'rearWiper' || p.id === 'struts') },
    'Engine bay': { cam: [3.35, 2.15, 1.15], at: [1.25, .68, 0], open: ['bon'] },
    'Inside the engine': { cam: [2.35, 1.15, 1.25], at: [1.25, .52, .1], hide: p => !mech(p) || /^(radiator|condenser|intercooler|radFan|hose|acLines|expTank|airBox|airDuct|icPipe|midPipe|resonator|muffler|tips|heatShield|fuelTank|fuelPump|fuelLine|filler|canister|hvacUnit|cabinFilter|flexPipe|driveshaft|cv|engineCover|mount|torqueRod)/.test(p.id), ghost: id('block', 'head', 'valveCover', 'oilPan', 'dct', 'intakeMan', 'belt', 'alternator', 'compressor'), run: 1 },
    'Mechanicals': { cam: [3.6, 1.9, 3.7], at: [0, .4, 0], hide: p => !(mech(p) || is('Suspension and steering', 'Wheels and brakes')(p) || /^(battery|ecu|starter|alternator|fuseBox)$/.test(p.id)) },
    'Underneath': { cam: [2.3, -2.5, 2.2], at: [0, .3, 0], hide: id('undertray') },
    'X-ray': { cam: [4.1, 2.0, 4.3], at: [0, .6, 0], ghost: p => body(p) || p.sys === 'Structure' || /^(headliner|carpet|doorCard)/.test(p.id) }
  };
  let shade = true, view = 'Outside', sel = null, spot = false, hidden = new Set(), dirty = 3;
  const ghost = new THREE.MeshBasicMaterial({ color: 0x7f8894, transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide }), hl = new Map();
  const hot = (m, top) => { if (!hl.has(m)) { const c = m.clone(); if (c.emissive) { c.color.setRGB(1, .36, 0); c.emissive = new THREE.Color(1, .3, 0); c.emissiveIntensity = .3; c.metalness = .1; } else c.color.setHex(0xffb040); c.map = null; if (c.transparent) c.opacity = .75; c.userData.see = m.transparent; hl.set(m, c); } const c = hl.get(m); c.transparent = c.userData.see || !!top; return c; };
  function apply() {
    const v = VIEWS[view];
    ghost.opacity = spot ? .028 : .07;
    keys.forEach(k => { const p = parts[k]; let st = hidden.has(k) || (v.hide && v.hide(p)) ? 0 : v.ghost && v.ghost(p) ? 1 : 2; if (spot && sel) st = k === sel ? 2 : st ? 1 : 0; p.st = st; p.group.visible = st > 0; p.meshes.forEach(m => { m.renderOrder = spot && k === sel ? 10 : 0; m.receiveShadow = true; m.castShadow = st === 2 && !m.userData.mat.transparent; m.material = st === 1 ? ghost : k === sel ? hot(m.userData.mat, spot) : m.userData.mat; }); });
    $('undo').hidden = !hidden.size; $('undo').textContent = 'Show ' + hidden.size + ' hidden'; dirty = 3; shade = true;
  }
  // ---------- camera moves
  let fly = null; const v3 = a => new THREE.Vector3(...a);
  function go(pos, at, fov, inside) {
    oc.minDistance = inside ? .06 : .18; oc.maxDistance = inside ? .5 : 14; oc.rotateSpeed = inside ? -.45 : .9; oc.enablePan = !inside; oc.zoomSpeed = inside ? .5 : 1;
    if (!inside && !VIEWS[view].hide) { const a = cam.aspect; if (a < 1.25) pos = at.clone().add(pos.clone().sub(at).multiplyScalar(Math.min(2.1, Math.pow(1.25 / a, .72)))); } fly = { p0: cam.position.clone(), t0: oc.target.clone(), f0: cam.fov, p1: pos, t1: at, f1: fov, t: calm ? 1 : 0 };
  }
  function setView(n) {
    view = n; const v = VIEWS[n]; hidden.clear(); spot = false; $('bspot').setAttribute('aria-pressed', false); if (v.open) v.open.forEach(o => setOpen(o, 1)); else if (open.bon) setOpen('bon', 0); if (v.run && !E.on) toggleEngine(); if (v.inside) { exp = 0; $('exp').value = 0; explode(); }
    go(v3(v.cam), v3(v.at), v.inside ? 68 : v.wide ? 60 : 35, v.inside); [...$('views').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === n)); apply();
  }
  let exp = 0; const explode = () => { shade = true; keys.forEach(k => { const p = parts[k]; p.group.position.copy(p.base).addScaledVector(p.off, exp * 1.1); }); dirty = 3; };
  function focus(k) { const p = parts[k]; bb.makeEmpty(); root.updateMatrixWorld(true); p.meshes.forEach(m => bb.expandByObject(m)); const c = bb.getCenter(new THREE.Vector3()), r = Math.max(.12, bb.getSize(new THREE.Vector3()).length()); let d = cam.position.clone().sub(oc.target).normalize(); if (VIEWS[view].inside) d = c.clone().sub(v3([-.1, .5, 0])).normalize().add(v3([.2, .5, .2])).normalize(); const low = new THREE.Vector3(0, -r * .3, 0); go(c.clone().addScaledVector(d, r * 2.6).add(low), c.clone().add(low), 35, false); }
  // ---------- selection
  function pick(k, fromList) {
    sel = k; if (!k) { spot = false; $('card').hidden = true; apply(); return; }
    const p = parts[k]; if (fromList) { hidden.delete(k); if (VIEWS[view].hide && VIEWS[view].hide(p)) setView('Outside'); spot = true; }
    $('csys').textContent = p.sys; $('cname').textContent = p.name; $('cdesc').textContent = p.d.desc; $('card').hidden = false; $('bspot').setAttribute('aria-pressed', spot); $('hint').textContent = keys.length + ' parts to tap'; apply(); if (fromList) focus(k);
  }
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
  function hit(e) { const r = cv.getBoundingClientRect(); mv.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(mv, cam); const ms = []; keys.forEach(k => { const p = parts[k]; if (p.st === 2) ms.push(...p.meshes); });
    const h = ray.intersectObjects(ms, false); if (!h.length) return null;
    // glass gives way to what is behind it when you look from very close or from inside
    if (/^(glass|windscreen|rearGlass|headLens|sunroof)/.test(parts[h[0].object.userData.key].id)) { const n = h.find(q => !/^(glass|windscreen|rearGlass|headLens|sunroof|defog)/.test(parts[q.object.userData.key].id)); if (n && (/headLens/.test(h[0].object.userData.key) ? n.distance - h[0].distance < .16 && !/headBody/.test(n.object.userData.key) : false)) return n.object.userData.key; }
    return h[0].object.userData.key; }
  let dn = null, many = 0; cv.addEventListener('pointerdown', e => { many++; dn = many > 1 ? null : [e.clientX, e.clientY, e.timeStamp]; fly = null; $('tip').style.display = 'none'; });
  const up = () => many = Math.max(0, many - 1); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerup', e => { up(); if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 9 && e.timeStamp - dn[2] < 600) pick(hit(e)); dn = null; });
  let hv = 0; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || e.timeStamp - hv < 90) return; hv = e.timeStamp; const k = hit(e), t = $('tip'), r = cv.getBoundingClientRect(); t.style.display = k ? 'block' : 'none'; if (k) { t.textContent = parts[k].name; t.style.left = Math.min(e.clientX - r.left, r.width - 230) + 'px'; t.style.top = Math.max(40, e.clientY - r.top) + 'px'; } }); cv.addEventListener('pointerleave', () => $('tip').style.display = 'none');
  $('close').onclick = () => pick(null); $('bhide').onclick = () => { if (!sel) return; hidden.add(sel); pick(null); }; $('bzoom').onclick = () => sel && focus(sel);
  $('bspot').onclick = () => { spot = !spot; $('bspot').setAttribute('aria-pressed', spot); apply(); }; $('undo').onclick = () => { hidden.clear(); apply(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') pick(null); });

  // ---------- opening things
  const open = {}, amt = {}, OPEN = { dFR: 'Driver door', dFL: 'Passenger door', dRR: 'Rear right door', dRL: 'Rear left door', bon: 'Bonnet', gate: 'Tailgate', sun: 'Sunroof', win: 'Windows' };
  function setOpen(k, v) { open[k] = v; const b = document.querySelector('[data-o=' + k + ']'); if (b) b.setAttribute('aria-pressed', !!v); dirty = 3; }
  function pose() {
    const a = k => amt[k] || 0; piv.dFR.rotation.y = a('dFR') * 1.1; piv.dFL.rotation.y = -a('dFL') * 1.1; piv.dRR.rotation.y = a('dRR') * 1.15; piv.dRL.rotation.y = -a('dRL') * 1.15; piv.bon.rotation.z = a('bon') * .95; piv.gate.rotation.z = -a('gate') * 1.25;
    const s = parts.sunroof, q = a('sun'); s.group.position.copy(s.base).addScaledVector(s.off, exp * 1.1).add(v3([-q * .40, Math.min(1, q * 4) * .035, 0]));
    ['R', 'L'].forEach(c => [['glassF:', .40], ['glassR:', .38]].forEach(([n, h]) => { const p = parts[n + c], w = a('win'); p.group.position.copy(p.base).addScaledVector(p.off, exp * 1.1); p.group.position.y -= w * h; p.group.position.z += (c === 'R' ? 1 : -1) * w * .10; p.group.visible = p.st > 0 && w < .97; }));
    const rod = parts['struts:R']; ['R', 'L'].forEach(c => parts['struts:' + c].group.visible = parts['struts:' + c].st > 0 && a('gate') < .05); parts.bonnetRod.group.visible = parts.bonnetRod.st > 0; anim.rodUp.visible = a('bon') > .97; anim.rodDown.visible = !anim.rodUp.visible;
  }
  // ---------- lamps
  const lamp = {}, LAMPS = { head: 'Headlamps', fog: 'Fog lamps', left: 'Left indicator', right: 'Right indicator', haz: 'Hazards', wipe: 'Wipers' };
  const glow = (m, v) => { if (m.emissiveIntensity !== v) { m.emissiveIntensity = v; dirty = Math.max(dirty, 1); } };

  // ---------- engine and gearbox
  const E = { on: false, rpm: 0, v: 0, sel: 'P', g: 1, gas: 0, brake: 0, man: 0, shift: 0, a: 0, w: 0, mode: 'Normal' }, MODES = { Eco: { c: '#4fd07a', up: 1500, k: 2700, dn: 1000, g: 1.7 }, Normal: { c: '#58b4ff', up: 1900, k: 4100, dn: 1150, g: 1 }, Sport: { c: '#ff3346', up: 3000, k: 3250, dn: 1950, g: .7 } }, KPH = [0, 7.6, 13, 19, 26, 33.5, 41.5, 50]; // km/h per 1000 rpm, approximate
  function toggleEngine() { E.on = !E.on; $('start').textContent = E.on ? 'Stop' : 'Start'; $('start').setAttribute('aria-pressed', E.on); dirty = 3; }
  const gears = {}; function setSel(s) { if ((s === 'P' || s === 'R') && Math.abs(E.v) > 5 && s !== E.sel) { $('r-g').textContent = E.sel; return; } if (s === 'D' && E.v < -5) return; E.sel = s; if (s === 'D') E.g = Math.max(1, E.g); Object.keys(gears).forEach(k => gears[k].setAttribute('aria-pressed', k === s)); if (s === 'D' && !E.on) toggleEngine(); }
  function paddle(d) { if (E.sel !== 'D') setSel('D'); const n = E.g + d; if (n < 1 || n > 7) return; if (d < 0 && Math.abs(E.v) / KPH[n] * 1000 > 6400) return; if (d > 0 && E.v / KPH[n] * 1000 < 700 && E.v > 1) return; E.g = n; E.man = 6; E.shift = .25; }
  function sim(dt) {
    const drive = E.on && (E.sel === 'D' || E.sel === 'R'), k = E.sel === 'R' ? 8 : KPH[E.g]; let wr = Math.abs(E.v) / k * 1000, F = 0;
    const m = MODES[E.mode], pedal = Math.pow(E.gas, m.g) * (E.mode === 'Eco' ? .82 : 1);
    if (drive) {
      if (E.sel === 'D') { E.man = Math.max(0, E.man - dt); E.shift = Math.max(0, E.shift - dt); const upAt = m.up + m.k * E.gas; if (!E.shift && ((!E.man && wr > upAt) || wr > 6300) && E.g < 7) { E.g++; E.shift = .35; } else if (!E.shift && !E.man && E.g > 1 && wr < m.dn + 1500 * E.gas && E.v / KPH[E.g - 1] * 1000 < upAt * .92) { E.g--; E.shift = .3; } }
      const lim = E.sel === 'R' ? 25 : 190, rpm = Math.max(wr, 1000 + 1300 * E.gas), tq = rpm < 4000 ? 172 : Math.max(0, Math.min(172, 88300 / (rpm * Math.PI / 30))), gas = Math.max(pedal, E.brake ? 0 : Math.abs(E.v) < 6 ? .08 : 0);
      if (Math.abs(E.v) < lim && rpm < 6500) F = tq * gas * (1000 * 2 * Math.PI / 60) / (k / 3.6) * .76; if (!E.gas && wr > 1200) F -= 180; E.tr = rpm;
    } else E.tr = E.on ? 850 + 3500 * E.gas : 0;
    const s = E.sel === 'R' ? -1 : 1, v = E.v / 3.6; let a = (F * s) / 1280; a -= Math.sign(v) * (.12 + .00034 * v * v + E.brake * 7.5 + (E.sel === 'P' ? 8 : 0)); const nv = v + a * dt; E.v = (v !== 0 && Math.sign(nv) !== Math.sign(v) && (E.brake || !drive || !F)) ? 0 : nv * 3.6; if (Math.abs(E.v) < .05 && !F) E.v = 0;
    E.rpm += (E.tr - E.rpm) * Math.min(1, dt * 9); if (!E.on && E.rpm < 15) E.rpm = 0;
  }
  // ---------- dashboard screens
  const tex = (w, h, m) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; const b = new THREE.MeshBasicMaterial({ map: t }); m.material = b; m.userData.mat = b; return [c.getContext('2d'), t]; };
  const [cg, ct] = tex(1024, 348, anim.clusterM), [sg, st] = tex(1024, 461, anim.screenM), [gg, gt] = tex(256, 768, anim.gateM), [hg, ht] = tex(860, 184, anim.hvacM); let gateKey = '';
  const TXT = (g, s, x, y, z, c, al, w) => { g.font = (w || 600) + ' ' + z + 'px "Saira Semi Condensed",Arial'; g.fillStyle = c; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  function gauge(cx, max, step, val, red, unit, big) { // dial with a glowing sweep, zero at lower left
    const A = f => Math.PI * (.80 + 1.40 * f), R = 142, c = MODES[E.mode].c; cg.lineCap = 'butt'; cg.lineWidth = 5; cg.strokeStyle = '#233247'; cg.beginPath(); cg.arc(cx, 186, R, A(0), A(1)); cg.stroke();
    const f = Math.max(0, Math.min(1, val / max)); cg.strokeStyle = c; cg.lineWidth = 13; cg.beginPath(); cg.arc(cx, 186, R - 8, A(0), A(f)); cg.stroke();
    for (let v = 0; v <= max; v += step / 2) { const a = A(v / max), M2 = v % step === 0, r = R - (M2 ? 20 : 11); cg.strokeStyle = red && v >= red ? '#ff3346' : '#cfd6e0'; cg.lineWidth = M2 ? 4 : 2; cg.beginPath(); cg.moveTo(cx + Math.cos(a) * R, 186 + Math.sin(a) * R); cg.lineTo(cx + Math.cos(a) * r, 186 + Math.sin(a) * r); cg.stroke(); if (M2) TXT(cg, v, cx + Math.cos(a) * (R - 40), 186 + Math.sin(a) * (R - 40), 24, red && v >= red ? '#ff5a68' : '#cfd6e0'); }
    TXT(cg, big, cx, 176, 74, '#fff', 'center', 700); TXT(cg, unit, cx, 222, 23, '#98a2b0');
  }
  function gate() { const k = E.sel + (E.man > 0 ? 'm' : ''); if (k === gateKey) return; gateKey = k; gg.fillStyle = '#1d1f23'; gg.fillRect(0, 0, 256, 768); ['P', 'R', 'N', 'D'].forEach((s, i) => { const on = s === E.sel, y = 100 + i * 175; if (on) { gg.shadowColor = '#4d8dff'; gg.shadowBlur = 34; } TXT(gg, s, 88, y, on ? 138 : 104, on ? '#8fbaff' : '#8b929d', 'center', 700); gg.shadowBlur = 0; }); [['+', 548], ['S', 625], ['−', 702]].forEach(([s, y]) => TXT(gg, s, 196, y, 70, E.man > 0 && s !== 'S' ? '#8fbaff' : '#7b828d', 'center', 700)); gt.needsUpdate = true; }
  function screens(t) {
    gate(); const m = MODES[E.mode];
    cg.fillStyle = '#06070a'; cg.fillRect(0, 0, 1024, 348); if (E.on) { gauge(190, 220, 40, Math.abs(E.v), 0, 'km/h', Math.round(Math.abs(E.v))); gauge(834, 8, 1, E.rpm / 1000, 6.5, 'x1000 rpm', (E.rpm / 1000).toFixed(1));
      ['P', 'R', 'N', 'D'].forEach((s, i) => { const on = s === E.sel, x = 416 + i * 64; TXT(cg, s, x, 92, on ? 66 : 44, on ? '#fff' : '#8a94a3', 'center', 700); if (on) { cg.fillStyle = m.c; cg.fillRect(x - 22, 128, 44, 6); } }); if (E.sel === 'D') TXT(cg, (E.man > 0 ? 'M' : 'D') + E.g, 512, 182, 70, m.c, 'center', 700); cg.fillStyle = m.c; cg.fillRect(420, 226, 184, 50); TXT(cg, E.mode.toUpperCase(), 512, 253, 36, '#06070a', 'center', 700); if (E.sel === 'P') TXT(cg, 'Parked', 512, 172, 34, '#98a2b0'); } ct.needsUpdate = true;
    const g = sg.createLinearGradient(0, 0, 1024, 461); g.addColorStop(0, '#0c1938'); g.addColorStop(1, '#1b3568'); sg.fillStyle = E.on ? g : '#07090d'; sg.fillRect(0, 0, 1024, 461);
    if (E.on && E.sel === 'R') { sg.fillStyle = '#565b60'; sg.fillRect(0, 0, 1024, 461); sg.fillStyle = '#868d93'; sg.fillRect(0, 0, 1024, 140); const b = steer * 150; [['#ff3b30', 400, 461], ['#ffcc00', 290, 400], ['#34c759', 190, 290]].forEach(([c, y0, y1]) => { sg.strokeStyle = c; sg.lineWidth = 10; const X = (y, s) => 512 + s * (100 + (y - 140) * .85) + b * Math.pow((461 - y) / 320, 2); sg.beginPath(); sg.moveTo(X(y1, -1), y1); sg.lineTo(X(y0, -1), y0); sg.lineTo(X(y0, 1), y0); sg.lineTo(X(y1, 1), y1); sg.stroke(); }); TXT(sg, 'Rear view', 512, 44, 40, '#fff'); }
    else if (E.on) { TXT(sg, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 512, 40, 38, '#fff'); sg.fillStyle = '#ffffff14'; sg.fillRect(30, 80, 600, 286); sg.fillRect(654, 80, 340, 286); TXT(sg, 'FM', 330, 130, 34, '#9fc0ff'); TXT(sg, '89.3', 330, 218, 124, '#fff', 'center', 700); TXT(sg, 'Radio', 330, 316, 32, '#c4d2ea'); TXT(sg, 'Drive mode', 824, 132, 34, '#9fc0ff'); TXT(sg, E.mode, 824, 212, 72, m.c, 'center', 700); TXT(sg, 'Gear ' + (E.sel === 'D' ? 'D' + E.g : E.sel), 824, 304, 40, '#fff'); ['Setup', 'Media', 'Radio', 'Nav', 'Map', 'Vol +', 'Vol −'].forEach((s, i) => TXT(sg, s, 100 + i * 137, 418, 29, '#c4d2ea')); } st.needsUpdate = true;
    hg.fillStyle = '#0a0b0d'; hg.fillRect(0, 0, 860, 184); if (E.on) { hg.fillStyle = '#10151d'; hg.fillRect(300, 14, 260, 78); TXT(hg, '22.0°', 480, 55, 50, '#dfe9ff'); for (let i = 0; i < 5; i++) { hg.fillStyle = i < 3 ? '#8fbaff' : '#2b3646'; hg.fillRect(322 + i * 15, 72 - i * 7, 10, 10 + i * 7); } } ['A/C', 'REAR', 'FRONT', 'MODE', 'RECIRC', 'OFF', 'AUTO'].forEach((s, i) => { TXT(hg, s, 62 + i * 123, 146, 27, '#d5d9e0'); if (E.on && (i === 0 || i === 6)) { hg.fillStyle = '#58b4ff'; hg.fillRect(42 + i * 123, 116, 40, 6); } }); ht.needsUpdate = true;
  }
  // ---------- controls
  const btn = (box, label, fn, at) => { const b = document.createElement('button'); b.textContent = label; b.setAttribute('aria-pressed', false); if (at) b.dataset.o = at; b.onclick = () => fn(b); $(box).append(b); return b; };
  Object.keys(VIEWS).forEach(n => btn('views', n, () => setView(n)));
  const all = btn('opens', 'All doors', () => { const v = !open.dFR || !open.dFL || !open.dRR || !open.dRL ? 1 : 0; ['dFR', 'dFL', 'dRR', 'dRL'].forEach(k => setOpen(k, v)); }); all.removeAttribute('aria-pressed');
  Object.keys(OPEN).forEach(k => btn('opens', OPEN[k], () => setOpen(k, open[k] ? 0 : 1), k));
  const lb = {}; Object.keys(LAMPS).forEach(k => lb[k] = btn('lamps', LAMPS[k], () => { const v = !lamp[k]; if (/left|right|haz/.test(k)) ['left', 'right', 'haz'].forEach(q => { lamp[q] = false; lb[q].setAttribute('aria-pressed', false); }); lamp[k] = v; lb[k].setAttribute('aria-pressed', v); dirty = 3; }));
  ['P', 'R', 'N', 'D'].forEach(s => gears[s] = btn('gears', s, () => setSel(s))); gears.P.setAttribute('aria-pressed', true);
  const mb = {}; function setMode(k) { E.mode = k; Object.keys(mb).forEach(x => mb[x].setAttribute('aria-pressed', x === k)); dirty = 3; } Object.keys(MODES).forEach(k => mb[k] = btn('modes', k, () => setMode(k))); setMode('Normal');
  const PAINT = [['Your car: dark blue', 0x1a1978, 0], ['Thunder blue', 0x163f8a, 1], ['Fiery red', 0xa80f1c, 1], ['Atlas white', 0xeceae5, 1], ['Starry night', 0x141c2e, 0], ['Titan grey', 0x5d6165, 0]];
  PAINT.forEach(([n, c, two], i) => { const b = btn('paints', '', () => { M.paint.color.setHex(c).convertSRGBToLinear(); M.roof.color.setHex(two ? 0x0b0b0d : c).convertSRGBToLinear(); M.paint.metalness = M.roof.metalness = n === 'Atlas white' ? .1 : .88; if (two) M.roof.metalness = .2; hl.clear(); [...$('paints').querySelectorAll('.sw')].forEach(q => q.setAttribute('aria-pressed', q === b)); $('pn').textContent = n + (two ? ' with black roof' : ''); apply(); }); b.className = 'sw'; b.style.background = '#' + c.toString(16).padStart(6, '0'); b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', !i); });
  { const s = document.createElement('span'); s.id = 'pn'; s.className = 'note'; s.textContent = 'Your car: dark blue'; $('paints').append(s); }
  $('exp').oninput = e => { if (VIEWS[view].inside) setView('Outside'); const n = e.target.value / 100, f = (1 + 1.3 * n) / (1 + 1.3 * exp); fly = null; cam.position.sub(oc.target).multiplyScalar(f).add(oc.target); exp = n; explode(); };
  let steer = 0; $('steer').oninput = e => { steer = e.target.value / 100; dirty = 3; shade = true; }; $('steer').ondblclick = e => { e.target.value = 0; steer = 0; dirty = 3; };
  $('start').onclick = toggleEngine; $('pup').onclick = () => paddle(1); $('pdn').onclick = () => paddle(-1);
  [['gas', 'gas'], ['brake', 'brake']].forEach(([i, k]) => { const b = $(i), set = v => { E[k] = v; b.classList.toggle('on', !!v); if (v && k === 'gas' && !E.on) toggleEngine(); if (v && k === 'gas' && E.sel === 'P') setSel('D'); dirty = 3; }; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); set(1); }; b.onpointerup = b.onpointercancel = b.onblur = () => set(0); b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set(1); } }; b.onkeyup = () => set(0); b.oncontextmenu = e => e.preventDefault(); });
  const tabs = [...$('tabs').children]; const tab = n => { tabs.forEach(b => { const o = b.dataset.p === n; b.setAttribute('aria-selected', o); $('p-' + b.dataset.p).hidden = !o; }); }; tabs.forEach(b => b.onclick = () => tab(b.dataset.p));
  function list() { const q = $('q').value.trim().toLowerCase().split(/\s+/), box = $('list'); box.textContent = ''; let n = 0; SYS.forEach(s => { const m = keys.filter(k => parts[k].sys === s && q.every(w => (parts[k].name + ' ' + parts[k].d.desc + ' ' + s).toLowerCase().includes(w))).sort((a, b) => (q[0] ? parts[b].name.toLowerCase().includes(q[0]) - parts[a].name.toLowerCase().includes(q[0]) : 0)); if (!m.length) return; const h = document.createElement('h3'); h.textContent = s; box.append(h); m.forEach(k => { n++; const b = document.createElement('button'); b.textContent = parts[k].name; b.onclick = () => { if (innerWidth < 900) tab('look'); pick(k, true); }; box.append(b); }); }); $('count').textContent = n ? n + (q[0] ? ' matching parts' : ' parts in the model') : 'No part matches. Try a simpler word, such as brake or seat.'; }
  $('q').oninput = list; list();
  // ---------- loop
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = 3; }; const ro = new ResizeObserver(size); ro.observe(stage); size();
  let last = 0, scr = 0, lv = .028;
  function step(dt, t) {
    let live = false; if (fly) { fly.t = Math.min(1, fly.t + dt / .8); const e = 1 - Math.pow(1 - fly.t, 3); cam.position.lerpVectors(fly.p0, fly.p1, e); oc.target.lerpVectors(fly.t0, fly.t1, e); cam.fov = fly.f0 + (fly.f1 - fly.f0) * e; cam.updateProjectionMatrix(); live = true; if (fly.t >= 1) fly = null; }
    if (!fly && oc.update()) live = true; if (fly) cam.lookAt(oc.target);
    Object.keys(open).forEach(k => { const a = amt[k] || 0, g = open[k]; if (Math.abs(a - g) > .001) { amt[k] = calm ? g : a + Math.sign(g - a) * Math.min(Math.abs(g - a), dt * 1.5); live = true; shade = true; } });
    if (E.on || E.v || E.rpm) { live = true; sim(dt); const cw = E.rpm / 60 * 2 * Math.PI * .045; E.a += cw * dt; E.w += Math.sign(E.v) * Math.min(14, Math.abs(E.v) * .16) * dt; }
    if (lamp.left || lamp.right || lamp.haz || lamp.wipe) live = true;
    // engine
    const a = -E.a, r = .042, l = .13; anim.crank.rotation.z = -a; anim.fly.rotation.z = -a; anim.pul.forEach(p => p[0].rotation.z = -a);
    anim.pist.forEach((p, i) => { const th = a + i * 2 * Math.PI / 3, px = Math.sin(th) * r, py = Math.cos(th) * r, b = Math.sqrt(l * l - px * px), o = parts['piston: ' + (i + 1)], q = parts['conrod: ' + (i + 1)]; p.position.copy(o.base).addScaledVector(o.off, exp * 1.1); p.position.y += car.cy + py + b - o.base.y; const c = anim.rod[i]; c.position.copy(q.base).addScaledVector(q.off, exp * 1.1); c.position.x += px; c.position.y += py; c.rotation.z = Math.asin(px / l); });
    anim.cam.forEach(c => c.rotation.z = -a / 2); anim.turbo.rotation.z = E.a * 3; if (E.on) anim.fan.rotation.x += dt * 5;
    const eng = E.on && E.sel !== 'P' && E.sel !== 'N', odd = eng && E.sel === 'D' && E.g % 2 === 1, even = eng && !odd; anim.c1.rotation.z = -a; anim.c2.rotation.z = -a; const c1 = parts.clutch1, c2 = parts.clutch2; const gap = (p, on) => { p.group.position.copy(p.base).addScaledVector(p.off, exp * 1.1); if (!on) p.group.position.z -= .008; }; gap(c1, odd); gap(c2, even);
    M.orange.emissive.setHex(odd ? 0xff6a00 : 0); M.orange.emissiveIntensity = .5; M.blue.emissive.setHex(even && view === 'Inside the engine' ? 0x1e6cff : 0); M.blue.emissiveIntensity = .7;
    // wheels
    anim.wh.forEach((w, i) => { w.sp.rotation.z = -E.w; if (i < 2) w.st.rotation.y = -steer * .56; }); anim.sw.rotation.x = steer * 4.2; marks.position.x = -((E.w * .311) % 1.4);
    // lamps
    const bl = Math.floor(t * 2.8) % 2 === 0; glow(M.turn, (lamp.right || lamp.haz) && bl ? 2.4 : .05); glow(M.turnL, (lamp.left || lamp.haz) && bl ? 2.4 : .05); glow(M.head, lamp.head ? 3 : .05); glow(M.fogL, lamp.fog ? 2.5 : .05); glow(M.tail, E.brake ? 1.7 : lamp.head ? .7 : .12); glow(M.led, E.brake ? 3 : lamp.head ? 1.6 : .5); glow(M.stop, E.brake ? 2.2 : .05); glow(M.rev, E.sel === 'R' && E.on ? 2 : .03); glow(M.drl, E.on || lamp.head ? 1.8 : .55);
    const wa = lamp.wipe ? (1 - Math.cos(t * 4)) / 2 : 0; piv.wR.rotation.y = -wa * 1.45; piv.wL.rotation.y = -wa * 1.5; piv.wB.rotation.y = wa * 1.6;
    { const x = { P: .028, R: .010, N: -.008, D: -.028 }[E.sel]; if (Math.abs(lv - x) > .0004) { lv += (x - lv) * Math.min(1, dt * 9); live = true; } const p = parts.selector; p.group.position.copy(p.base).addScaledVector(p.off, exp * 1.1); p.group.position.x += lv; }
    pose(); if (t - scr > .15 && (E.on || dirty)) { scr = t; screens(t); $('r-s').textContent = Math.round(Math.abs(E.v)); $('r-r').textContent = Math.round(E.rpm / 10) * 10; $('r-g').textContent = E.sel === 'D' ? (E.man > 0 ? 'M' : 'D') + E.g : E.sel; $('r-c').textContent = odd ? 'Odd' : even ? 'Even' : '–'; }
    return live;
  }
  const draw = () => { if (shade) { R.shadowMap.needsUpdate = true; shade = false; } const inn = VIEWS[view].inside; R.toneMappingExposure = inn ? 1.25 : 1; fill.intensity = inn ? .35 : .22; marks.visible = Math.abs(E.v) > .3; R.render(scene, cam); };
  const loop = t => { requestAnimationFrame(loop); t /= 1000; const dt = Math.min(.05, t - last || .016); last = t; if (window.__stop) return; if (step(dt, t) || dirty > 0) { dirty--; ground.visible = cam.position.y > 0 && view !== 'Inside the engine'; draw(); } };
  cam.position.set(5.5, 2.4, 5.6); oc.target.set(0, .6, 0); screens(0); setView('Outside'); if (fly) fly.t = calm ? 1 : .2; wait.remove(); $('hint').textContent = keys.length + ' parts. Tap one to identify it'; requestAnimationFrame(loop);
  window.__x = { setView, pick, setOpen, step, R, scene, cam, oc, E, parts, keys, hit, explode: v => { exp = v; explode(); }, lamp, toggleEngine, setSel, cg, render: () => { ground.visible = cam.position.y > 0 && view !== 'Inside the engine'; draw(); }, end: () => { if (fly) fly.t = .999; } };
};
if (!window.THREE || !THREE.OrbitControls) wait.textContent = 'The 3D library did not load. Check your connection and reload.';
else setTimeout(() => { try { boot(); } catch (e) { console.error(e); wait.textContent = 'The model failed to build: ' + e.message; } }, 60);
}
