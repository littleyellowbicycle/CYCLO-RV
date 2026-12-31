/* CYCLO-RV PoC viewer. Plain Three.js r150 core; no external loader/CDN. */
(function () {
  'use strict';
  const DEG = Math.PI / 180;
  const COLORS = {
    sun_shaft: { color: 0xe4a45a, metalness: 0.34, roughness: 0.30 },
    planet:    { color: 0xb9cbd5, metalness: 0.36, roughness: 0.33 },
    ring_gear: { color: 0x93a8b1, metalness: 0.34, roughness: 0.40 },
    crank:     { color: 0xa6becb, metalness: 0.38, roughness: 0.30 },
    disc:      { color: 0xd88950, metalness: 0.38, roughness: 0.34 },
    disc_phased:{ color: 0xc97945, metalness: 0.38, roughness: 0.35 },
    output_flange: { color: 0xaebfc5, metalness: 0.42, roughness: 0.30 },
    housing:   { color: 0x285766, metalness: 0.12, roughness: 0.55 },
    pin:       { color: 0xeef0e9, metalness: 0.38, roughness: 0.25 },
    rear_cover: { color: 0x2f5360, metalness: 0.20, roughness: 0.48 },
    front_cover: { color: 0x355b67, metalness: 0.20, roughness: 0.46 },
    input_bushing: { color: 0xc79a54, metalness: 0.42, roughness: 0.38 },
    input_seal: { color: 0x1c262a, metalness: 0.05, roughness: 0.72 },
    main_bearing_inner: { color: 0xbfcbd0, metalness: 0.48, roughness: 0.28 },
    main_bearing_outer: { color: 0x95a6ae, metalness: 0.46, roughness: 0.30 },
    main_ball: { color: 0xe7edf0, metalness: 0.55, roughness: 0.18 },
    main_bearing_cage: { color: 0xc39a5a, metalness: 0.44, roughness: 0.36 },
    preload_shim: { color: 0xbfa25d, metalness: 0.42, roughness: 0.38 },
    input_bearing_inner: { color: 0xc0cdd3, metalness: 0.48, roughness: 0.28 },
    input_bearing_outer: { color: 0x94a7af, metalness: 0.46, roughness: 0.30 },
    input_ball: { color: 0xe8eef0, metalness: 0.55, roughness: 0.18 },
    input_bearing_cage: { color: 0xc59b58, metalness: 0.44, roughness: 0.36 },
    ring_bearing_inner: { color: 0xc0cdd3, metalness: 0.48, roughness: 0.28 },
    ring_bearing_outer: { color: 0x94a7af, metalness: 0.46, roughness: 0.30 },
    ring_ball: { color: 0xe8eef0, metalness: 0.55, roughness: 0.18 },
    ring_bearing_cage: { color: 0xc59b58, metalness: 0.44, roughness: 0.36 },
    crank_bearing_inner: { color: 0xc0cdd3, metalness: 0.48, roughness: 0.28 },
    crank_bearing_outer: { color: 0x94a7af, metalness: 0.46, roughness: 0.30 },
    crank_ball: { color: 0xe8eef0, metalness: 0.55, roughness: 0.18 },
    crank_bearing_cage: { color: 0xc59b58, metalness: 0.44, roughness: 0.36 },
    needle_cup: { color: 0x8d9fa8, metalness: 0.48, roughness: 0.30 },
    needle_roller: { color: 0xe4eaed, metalness: 0.55, roughness: 0.18 },
    needle_cage: { color: 0xc49b59, metalness: 0.44, roughness: 0.36 },
    thread_insert: { color: 0xc19a58, metalness: 0.44, roughness: 0.34 },
    output_seal: { color: 0x1c262a, metalness: 0.05, roughness: 0.72 },
    cap_screw: { color: 0x8297a3, metalness: 0.44, roughness: 0.32 },
    dowel_pin: { color: 0xd9e2e2, metalness: 0.40, roughness: 0.30 },
    oil_plug: { color: 0xcf964e, metalness: 0.40, roughness: 0.35 },
    ring_gear_bushing: { color: 0xc99852, metalness: 0.42, roughness: 0.38 },
  };
  const MODE = {
    product:   { hide: [], housingOpacity: 1.0, flangeOpacity: 1.0, ringOpacity: 1.0 },
    assembly:  { hide: [], housingOpacity: 0.14, flangeOpacity: 1.0, ringOpacity: 1.0 },
    mechanism: { hide: ['housing','rear_cover','front_cover','cap_screw','thread_insert','dowel_pin','oil_plug','output_seal','input_bushing','input_seal','ring_gear_bushing'], housingOpacity: 0, flangeOpacity: 0.27, ringOpacity: 1.0 },
    gears:     { hide: ['housing','rear_cover','front_cover','cap_screw','thread_insert','dowel_pin','oil_plug','output_seal','input_bushing','input_seal','ring_gear_bushing','disc','disc_phased','output_flange','pin','needle_cup','needle_roller','needle_cage','main_bearing_inner','main_bearing_outer','main_ball','main_bearing_cage','crank_bearing_inner','crank_bearing_outer','crank_ball','crank_bearing_cage'], housingOpacity: 0, flangeOpacity: 1, ringOpacity: 1.0 },
    cycloid:   { hide: ['housing','rear_cover','front_cover','cap_screw','thread_insert','dowel_pin','oil_plug','output_seal','input_bushing','input_seal','ring_gear_bushing','sun_shaft','planet','ring_gear','main_bearing_inner','main_bearing_outer','main_ball','main_bearing_cage'], housingOpacity: 0, flangeOpacity: 0.23, ringOpacity: 1.0 },
  };
  const VIEW = {
    product:   { pos: [152, -188, 184], target: [0, 0, 28], fov: 31 },
    assembly:  { pos: [148, -184, 180], target: [0, 0, 27], fov: 32 },
    mechanism: { pos: [142, -180, 158], target: [0, 0, 34], fov: 32 },
    gears:     { pos: [98, -128, -118], target: [0, 0, 13], fov: 30 },
    cycloid:   { pos: [145, -183, 172], target: [0, 0, 39], fov: 34 },
  };

  const state = { data: null, scene: null, camera: null, renderer: null, items: [], byType: {}, materials: {}, outDeg: 0, mode: 'assembly', orbit: null };

  function applyOrbit() {
    const o = state.orbit;
    if (!o) return;
    const sp = Math.sin(o.polar), cp = Math.cos(o.polar);
    state.camera.position.set(
      o.target[0] + o.dist * sp * Math.cos(o.az),
      o.target[1] + o.dist * sp * Math.sin(o.az),
      o.target[2] + o.dist * cp
    );
    state.camera.up.set(0, 0, 1);
    state.camera.lookAt(o.target[0], o.target[1], o.target[2]);
    state.camera.updateProjectionMatrix();
  }

  function resetOrbit(v) {
    const dx = v.pos[0] - v.target[0], dy = v.pos[1] - v.target[1], dz = v.pos[2] - v.target[2];
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    state.orbit = {
      target: v.target.slice(),
      dist: dist,
      az: Math.atan2(dy, dx),
      polar: Math.acos(Math.max(-1, Math.min(1, dz / dist))),
    };
    applyOrbit();
  }

  function b64Bytes(b64) {
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u.buffer;
  }
  function geometryFrom(rec) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b64Bytes(rec.positions)), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b64Bytes(rec.normals)), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(b64Bytes(rec.indices)), 1));
    g.computeBoundingSphere();
    return g;
  }

  function addInstance(parent, name, type, pos, extra) {
    const mat = state.materials[type];
    const mesh = new THREE.Mesh(state.byType[type], mat);
    mesh.name = name;
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (extra) {
      if (extra.rotX) mesh.rotation.x = extra.rotX;
      if (extra.rotZ) mesh.rotation.z = extra.rotZ;
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.renderOrder = (type === 'housing' ? 8 : (type === 'output_flange' ? 6 : 1));
    parent.add(mesh);
    const it = Object.assign({ name, type, obj: mesh, kind: 'static' }, extra || {});
    state.items.push(it);
    return it;
  }

  function build(scene) {
    const p = state.data.params;
    const types = Object.keys(state.data.types);
    for (const t of types) {
      state.byType[t] = geometryFrom(state.data.types[t]);
      const c = COLORS[t];
      state.materials[t] = new THREE.MeshStandardMaterial({
        color: c.color, metalness: c.metalness, roughness: c.roughness,
        transparent: false, opacity: 1.0, depthWrite: true, side: THREE.DoubleSide,
      });
    }
    // static ring pins
    for (let k = 0; k < 30; k++) {
      const a = k * 2 * Math.PI / 30;
      addInstance(scene, 'ring_pin_' + (k + 1), 'pin',
        [p.pin_circle_radius * Math.cos(a), p.pin_circle_radius * Math.sin(a), 0], { kind: 'static' });
    }
    addInstance(scene, 'housing', 'housing', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'rear_cover', 'rear_cover', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'front_cover', 'front_cover', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'input_bearing_inner', 'input_bearing_inner', [0, 0, p.ib_z_center], { kind: 'static' });
    addInstance(scene, 'input_bearing_outer', 'input_bearing_outer', [0, 0, p.ib_z_center], { kind: 'static' });
    addInstance(scene, 'input_bearing_cage', 'input_bearing_cage', [0, 0, p.ib_z_center], { kind: 'static' });
    for (let b = 0; b < p.ib_ball_n; b++) {
      const a = b * 2 * Math.PI / p.ib_ball_n;
      addInstance(scene, 'input_ball_' + (b + 1), 'input_ball',
        [p.ib_ball_pitch_r * Math.cos(a), p.ib_ball_pitch_r * Math.sin(a), p.ib_z_center], { kind: 'static' });
    }
    addInstance(scene, 'input_seal', 'input_seal', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'main_bearing_outer', 'main_bearing_outer', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'main_bearing_inner', 'main_bearing_inner', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'main_bearing_cage', 'main_bearing_cage', [0, 0, p.main_ball_z], { kind: 'static' });
    addInstance(scene, 'preload_shim', 'preload_shim', [0, 0, 0], { kind: 'static' });
    for (let b = 0; b < p.main_ball_n; b++) {
      const a = b * 2 * Math.PI / p.main_ball_n;
      addInstance(scene, 'main_ball_' + (b + 1), 'main_ball',
        [p.main_ball_pitch_r * Math.cos(a), p.main_ball_pitch_r * Math.sin(a), p.main_ball_z], { kind: 'static' });
    }
    addInstance(scene, 'output_seal', 'output_seal', [0, 0, 0], { kind: 'static' });
    addInstance(scene, 'ring_bearing_inner', 'ring_bearing_inner', [0, 0, p.rb_z_center], { kind: 'static' });
    addInstance(scene, 'ring_bearing_outer', 'ring_bearing_outer', [0, 0, p.rb_z_center], { kind: 'static' });
    addInstance(scene, 'ring_bearing_cage', 'ring_bearing_cage', [0, 0, p.rb_z_center], { kind: 'static' });
    for (let b = 0; b < p.rb_ball_n; b++) {
      const a = b * 2 * Math.PI / p.rb_ball_n;
      addInstance(scene, 'ring_ball_' + (b + 1), 'ring_ball',
        [p.rb_ball_pitch_r * Math.cos(a), p.rb_ball_pitch_r * Math.sin(a), p.rb_z_center], { kind: 'static' });
    }
    for (let k = 0; k < p.rear_bolt_n; k++) {
      const a = k * 2 * Math.PI / p.rear_bolt_n;
      addInstance(scene, 'rear_screw_' + (k + 1), 'cap_screw',
        [p.rear_bolt_pcd / 2 * Math.cos(a), p.rear_bolt_pcd / 2 * Math.sin(a), p.rear_cover_z0], { kind: 'static' });
      addInstance(scene, 'rear_thread_insert_' + (k + 1), 'thread_insert',
        [p.rear_bolt_pcd / 2 * Math.cos(a), p.rear_bolt_pcd / 2 * Math.sin(a), -0.2], { kind: 'static' });
    }
    for (let k = 0; k < p.front_bolt_n; k++) {
      const a = (p.front_bolt_angle0 + k * 360 / p.front_bolt_n) * DEG;
      addInstance(scene, 'front_screw_' + (k + 1), 'cap_screw',
        [p.front_bolt_pcd / 2 * Math.cos(a), p.front_bolt_pcd / 2 * Math.sin(a), p.front_cover_z1],
        { kind: 'static', rotX: Math.PI });
      addInstance(scene, 'front_thread_insert_' + (k + 1), 'thread_insert',
        [p.front_bolt_pcd / 2 * Math.cos(a), p.front_bolt_pcd / 2 * Math.sin(a), 42.6], { kind: 'static' });
    }
    for (let k = 0; k < p.rear_dowel_angles_deg.length; k++) {
      const a = p.rear_dowel_angles_deg[k] * DEG;
      addInstance(scene, 'dowel_pin_' + (k + 1), 'dowel_pin',
        [p.rear_dowel_r * Math.cos(a), p.rear_dowel_r * Math.sin(a), 0], { kind: 'static' });
    }
    for (let k = 0; k < p.oil_plug_angles_deg.length; k++) {
      addInstance(scene, 'oil_plug_' + (k + 1), 'oil_plug', [0, 0, p.oil_port_z_deg[k]],
        { kind: 'static', rotZ: p.oil_plug_angles_deg[k] * DEG });
    }
    addInstance(scene, 'sun_shaft', 'sun_shaft', [0, 0, 0], { kind: 'sun' });
    addInstance(scene, 'ring_gear', 'ring_gear', [0, 0, 0], { kind: 'ring' });
    for (let k = 0; k < 3; k++) {
      addInstance(scene, 'crankshaft_' + (k + 1), 'crank', [0, 0, 0], { kind: 'crank', station: 120 * k });
      addInstance(scene, 'planet_gear_' + (k + 1), 'planet', [0, 0, 0], { kind: 'planet', station: 120 * k });
      for (const [tag, zc] of [['front', p.front_crank_bearing_z], ['rear', p.rear_crank_bearing_z]]) {
        for (const typ of ['crank_bearing_inner', 'crank_bearing_outer', 'crank_bearing_cage']) {
          addInstance(scene, tag + '_' + typ + '_' + (k + 1), typ, [0, 0, 0],
            { kind: 'support_bearing', station: 120 * k, zCenter: zc });
        }
        for (let b = 0; b < p.cb_ball_n; b++) {
          addInstance(scene, tag + '_crank_ball_' + (k + 1) + '_' + (b + 1), 'crank_ball', [0, 0, 0],
            { kind: 'crank_ball', station: 120 * k, zCenter: zc, ballAngle: b * 2 * Math.PI / p.cb_ball_n });
        }
      }
    }
    addInstance(scene, 'disc_1', 'disc', [0, 0, p.disc1_center_z], { kind: 'disc1' });
    addInstance(scene, 'disc_2', 'disc_phased', [0, 0, p.disc2_center_z], { kind: 'disc2' });
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 3; k++) {
        addInstance(scene, 'needle_cup_' + (j + 1) + '_' + (k + 1), 'needle_cup', [0, 0, 0],
          { kind: 'needle_part', discIndex: j, station: 120 * k, radialOffset: 0, localAngle: 0 });
        addInstance(scene, 'needle_cage_' + (j + 1) + '_' + (k + 1), 'needle_cage', [0, 0, 0],
          { kind: 'needle_part', discIndex: j, station: 120 * k, radialOffset: 0, localAngle: 0 });
        for (let b = 0; b < p.nb_roller_n; b++) {
          addInstance(scene, 'needle_roller_' + (j + 1) + '_' + (k + 1) + '_' + (b + 1), 'needle_roller', [0, 0, 0],
            { kind: 'needle_part', discIndex: j, station: 120 * k, radialOffset: p.nb_roller_pitch_r,
              localAngle: b * 2 * Math.PI / p.nb_roller_n });
        }
      }
    }
    addInstance(scene, 'output_flange', 'output_flange', [0, 0, 0], { kind: 'flange' });
  }

  function applyMotion() {
    const p = state.data.params;
    const t = state.outDeg;
    const tRad = t * DEG;
    const ratio = 1 + p.z_planet * (p.lobes + 1) / p.z_sun;
    const ringFactor = 1 - (p.z_planet / p.z_ring) * (p.lobes + 1);
    const rc = p.planet_centers_radius;
    const phi = -p.lobes * tRad;
    for (const it of state.items) {
      const o = it.obj;
      if (it.kind === 'static') continue;
      if (it.kind === 'sun') { o.rotation.z = ratio * tRad; o.position.set(0, 0, 0); }
      else if (it.kind === 'ring') { o.rotation.z = ringFactor * tRad; o.position.set(0, 0, 0); }
      else if (it.kind === 'crank') {
        const a = (it.station + t) * DEG;
        o.position.set(rc * Math.cos(a), rc * Math.sin(a), 0);
        o.rotation.z = -p.lobes * tRad;
      } else if (it.kind === 'planet') {
        const a = (it.station + t) * DEG;
        o.position.set(rc * Math.cos(a), rc * Math.sin(a), 0);
        o.rotation.z = (180 - 180 / p.z_planet - p.lobes * t) * DEG;
      } else if (it.kind === 'disc1') {
        o.position.set(p.eccentricity * Math.cos(phi), p.eccentricity * Math.sin(phi), p.disc1_center_z);
        o.rotation.z = tRad;
      } else if (it.kind === 'disc2') {
        o.position.set(-p.eccentricity * Math.cos(phi), -p.eccentricity * Math.sin(phi), p.disc2_center_z);
        o.rotation.z = tRad;
      } else if (it.kind === 'support_bearing') {
        const a = (it.station + t) * DEG;
        o.position.set(rc * Math.cos(a), rc * Math.sin(a), it.zCenter);
        o.rotation.z = 0;
      } else if (it.kind === 'crank_ball') {
        const a = (it.station + t) * DEG;
        const cx = rc * Math.cos(a), cy = rc * Math.sin(a);
        o.position.set(cx + p.cb_ball_pitch_r * Math.cos(it.ballAngle),
          cy + p.cb_ball_pitch_r * Math.sin(it.ballAngle), it.zCenter);
        o.rotation.z = 0;
      } else if (it.kind === 'needle_part') {
        const sgn = it.discIndex === 0 ? 1 : -1;
        const dx = sgn * p.eccentricity * Math.cos(phi);
        const dy = sgn * p.eccentricity * Math.sin(phi);
        const zc = it.discIndex === 0 ? p.disc1_center_z : p.disc2_center_z;
        const a = (it.station + t) * DEG;
        const bx = dx + rc * Math.cos(a), by = dy + rc * Math.sin(a);
        o.position.set(bx + it.radialOffset * Math.cos(it.localAngle),
          by + it.radialOffset * Math.sin(it.localAngle), zc);
        o.rotation.z = 0;
      } else if (it.kind === 'flange') { o.rotation.z = tRad; o.position.set(0, 0, 0); }
    }
    const out = document.getElementById('outVal');
    if (out) out.textContent = t.toFixed(3) + '°';
    const inT = document.getElementById('inTurns');
    if (inT) {
      inT.textContent = (t * ratio / 360).toFixed(3);
      document.getElementById('ringTurns').textContent = (t * ringFactor / 360).toFixed(3);
      document.getElementById('crankTurns').textContent = (-p.lobes * t / 360).toFixed(3);
    }
  }

  function applyMode(mode) {
    state.mode = mode;
    const m = MODE[mode] || MODE.assembly;
    for (const t of Object.keys(state.materials)) {
      const mat = state.materials[t];
      const hidden = m.hide.indexOf(t) >= 0;
      mat.visible = !hidden;
      mat.transparent = false; mat.opacity = 1; mat.depthWrite = true;
      if (t === 'housing' && !hidden && m.housingOpacity < 1) {
        mat.transparent = true; mat.opacity = m.housingOpacity; mat.depthWrite = false;
      }
      if (t === 'output_flange' && m.flangeOpacity < 1) {
        mat.transparent = true; mat.opacity = m.flangeOpacity; mat.depthWrite = false;
      }
      mat.needsUpdate = true;
    }
    for (const it of state.items) { it.obj.visible = m.hide.indexOf(it.type) < 0; }
    const v = VIEW[mode] || VIEW.assembly;
    state.camera.fov = v.fov;
    resetOrbit(v);
    document.querySelectorAll('.modes button').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    render();
  }

  function render() { state.renderer.render(state.scene, state.camera); }

  function setup() {
    const holder = document.getElementById('stage');
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    holder.appendChild(renderer.domElement);
    state.renderer = renderer;
    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.style.touchAction = 'none';
    let drag = null;
    dom.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, az: state.orbit.az, polar: state.orbit.polar };
      try { dom.setPointerCapture(e.pointerId); } catch (err) { /* no-op */ }
      dom.style.cursor = 'grabbing';
    });
    dom.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      state.orbit.az = drag.az - dx * 0.006;
      state.orbit.polar = Math.max(0.12, Math.min(Math.PI - 0.12, drag.polar - dy * 0.006));
      applyOrbit();
      render();
    });
    const endDrag = () => { drag = null; dom.style.cursor = 'grab'; };
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      state.orbit.dist = Math.max(80, Math.min(900, state.orbit.dist * Math.exp(e.deltaY * 0.001)));
      applyOrbit();
      render();
    }, { passive: false });

    const scene = new THREE.Scene();
    scene.background = null;
    state.scene = scene;
    // key / fill / rim; coordinates follow CAD Z-up
    const hemi = new THREE.HemisphereLight(0xd6e9ef, 0x3d3027, 0.55);
    scene.add(hemi);
    scene.add(new THREE.AmbientLight(0x72858c, 0.15));
    const key = new THREE.DirectionalLight(0xfff0db, 2.0);
    key.position.set(-150, -110, 250);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -90; key.shadow.camera.right = 90;
    key.shadow.camera.top = 90; key.shadow.camera.bottom = -90;
    key.shadow.camera.near = 1; key.shadow.camera.far = 520;
    key.shadow.bias = -0.0002;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x8bc6dd, 0.55);
    fill.position.set(180, 40, 180);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffb36b, 0.65);
    rim.position.set(30, 160, 150);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 1, 1500);
    camera.up.set(0, 0, 1);
    state.camera = camera;
    build(scene);
    applyMotion();
    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      render();
    });
    document.querySelectorAll('.modes button').forEach(b => b.addEventListener('click', () => applyMode(b.dataset.mode)));
    const slider = document.getElementById('outSlider');
    if (slider) slider.addEventListener('input', () => { state.outDeg = parseFloat(slider.value); applyMotion(); render(); });
    window.rvSetMode = applyMode;
    window.rvSetOut = (v) => { state.outDeg = v; const s = document.getElementById('outSlider'); if (s) s.value = v; applyMotion(); render(); };
    window.rvReady = true;
    applyMode('assembly');
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hidden');
  }

  fetch('data/rv_meshes.json').then(r => r.json()).then(data => {
    state.data = data;
    setup();
  }).catch(err => {
    const el = document.getElementById('loading');
    if (el) { el.textContent = 'LOAD ERROR: ' + err; el.classList.remove('hidden'); }
    console.error(err);
  });
})();
