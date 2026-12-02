/* ACES procedure scrollytelling: 3D scenes driven by scroll through the step captions.
   Anatomy: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan (simplified meshes).
   Needs three.js r147 + GLTFLoader (UMD). Captions stay readable as plain text without WebGL. */
(function () {
  'use strict';
  var LM = {"gb_neck":[-0.427,-0.169,0.537],"gb_fundus":[-0.613,-0.582,0.125],"gb_center":[-0.533,-0.405,0.301],"ports":{"umbilical":[0.0,-0.798,-0.859],"epigastric":[0.05,-0.934,1.316],"subcostal":[-0.55,-1.059,0.617],"lateral":[-0.95,-0.751,0.106]},"hernia_ring":[-0.575,-0.598,-1.756],"inguinal_mid":[-0.676,-0.372,-1.936],"ijv_r":[[-0.26,0.037,0.034],[-0.262,0.036,0.044],[-0.272,0.041,0.073],[-0.278,0.049,0.116],[-0.265,0.048,0.132],[-0.257,0.056,0.197],[-0.25,0.055,0.21],[-0.246,0.053,0.236],[-0.241,0.048,0.271],[-0.253,0.053,0.311],[-0.274,0.067,0.323],[-0.247,0.047,0.42],[-0.247,0.048,0.421]],"svc":[[-0.146,0.065,-0.636],[-0.149,0.065,-0.631],[-0.151,0.103,-0.601],[-0.175,0.121,-0.564],[-0.14,0.143,-0.538],[-0.132,0.123,-0.506],[-0.138,0.106,-0.489],[-0.159,0.109,-0.453],[-0.156,0.134,-0.432],[-0.171,0.102,-0.403],[-0.173,0.081,-0.374],[-0.135,0.082,-0.344],[-0.14,0.042,-0.309],[-0.142,0.04,-0.303]],"subclavian_r":[[-0.845,0.1,-0.076],[-0.837,0.101,-0.075],[-0.771,0.102,-0.054],[-0.707,0.09,-0.034],[-0.654,0.078,-0.02],[-0.616,0.082,-0.01],[-0.575,0.099,0.013],[-0.493,0.105,0.069],[-0.457,0.09,0.082],[-0.409,0.084,0.097],[-0.366,0.076,0.094],[-0.307,0.056,0.076],[-0.258,0.042,0.06],[-0.238,0.042,0.057]],"brachio_r":[[-0.176,0.051,-0.386],[-0.177,0.053,-0.368],[-0.172,0.065,-0.328],[-0.153,0.067,-0.288],[-0.14,0.057,-0.253],[-0.155,0.018,-0.211],[-0.187,-0.045,-0.155],[-0.192,-0.038,-0.118],[-0.189,-0.038,-0.088],[-0.205,-0.028,-0.043],[-0.223,0.009,0.004],[-0.248,0.031,0.042],[-0.259,0.038,0.078],[-0.261,0.036,0.099]],"clavicle_r":[[-1.494,-0.249,-0.179],[-0.108,0.746,0.172]],"pocket":[-0.6,-0.908,-0.324],"node":[-0.205,-0.334,0.249],"neck_front_y":-0.384};
  var THREE = window.THREE;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function webgl() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
    catch (e) { return false; }
  }
  if (!THREE || !THREE.GLTFLoader || !webgl()) { document.documentElement.classList.add('no-3d'); return; }

  /* ---------- helpers ---------- */
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var seg = function (p, a, b) { return smooth((p - a) / (b - a)); };          // 0..1 as p goes a -> b
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var V = function (a) { return new THREE.Vector3(a[0], a[1], a[2]); };        // model coords (z up, -y = front)
  var W = function (a) { return new THREE.Vector3(a[0], a[2], -a[1]); };       // model -> world (y up, +z = front)

  var COL = {
    bone: 0xdfe7ee, wall: 0x7cc1e6, organ: 0x2b5f86, organ2: 0x6a9cc0, vein: 0x4f8fc4,
    target: 0x9fd8ff, glow: 0x3aa0d8, steel: 0xcfd8de, mesh: 0xbfe6ff, line: 0xffffff
  };
  function mat(color, opts) {
    var m = new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 1, depthWrite: true }, opts || {}));
    return m;
  }
  function setOpacity(obj, o) {
    if (!obj) return;
    obj.traverse(function (n) { if (n.material) { n.material.opacity = o; n.material.depthWrite = o > 0.95; n.visible = o > 0.01; } });
  }
  function rod(len, r, color, metal) {
    var g = new THREE.CylinderGeometry(r, r, len, 20); g.translate(0, len / 2, 0); // base at origin, along +Y
    return new THREE.Mesh(g, mat(color, { metalness: metal ? 0.7 : 0.1, roughness: metal ? 0.3 : 0.5 }));
  }
  function aim(obj, from, dir) { obj.position.copy(from); obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); }
  function dashLine(points, color) {
    var g = new THREE.BufferGeometry().setFromPoints(points);
    var l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: color || COL.line, transparent: true, opacity: 0 }));
    return l;
  }
  function stitches(a, b, n, w, normal) {
    var pts = [], A = V(a), B = V(b), d = B.clone().sub(A), perp = new THREE.Vector3().crossVectors(d, normal).normalize().multiplyScalar(w);
    for (var i = 0; i <= n; i++) { var c = A.clone().add(d.clone().multiplyScalar(i / n)); pts.push(c.clone().add(perp), c.clone().sub(perp)); }
    return dashLine(pts, COL.line);
  }
  function lineThrough(a, b) {
    var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(a), V(b)]), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    return l;
  }

  /* ---------- scene definitions (model coordinates inside a z-up group) ---------- */
  var SCENES = {};

  SCENES.gallbladder = {
    model: 'abdomen',
    look: { liver: ['organ', 0.92], gallbladder: ['target', 1], stomach: ['organ2', 0.75], duodenum: ['organ2', 0.85],
            rectus_r: ['wall', 0.14], rectus_l: ['wall', 0.14], extoblique_r: ['wall', 0.1], extoblique_l: ['wall', 0.1],
            transversus_r: ['wall', 0], transversus_l: ['wall', 0], linea_alba: ['wall', 0], inguinal_r: ['bone', 0], inguinal_l: ['bone', 0],
            hip_r: ['bone', 0.35], hip_l: ['bone', 0.35], rib5_r: ['bone', 0.8], rib6_r: ['bone', 0.8], rib7_r: ['bone', 0.8], rib5_l: ['bone', 0.8], rib6_l: ['bone', 0.8], rib7_l: ['bone', 0.8] },
    cams: [
      { pos: [-0.15, 0.4, 4.4], look: [-0.2, 0.3, 0.2] },
      { pos: [-0.35, 0.4, 3.9], look: [-0.35, 0.25, 0.3] },
      { pos: [-1.05, 0.55, 2.7], look: W(LM.gb_center).toArray() },
      { pos: [-0.95, 0.7, 2.2], look: W(LM.gb_neck).toArray() },
      { pos: [-0.6, 0.2, 3.4], look: [-0.3, -0.1, 0.6] },
      { pos: [-0.1, 0.1, 5.4], look: [-0.2, 0.1, 0.2] }
    ],
    build: function (s) {
      var g = s.group, P = LM.ports, gbC = V(LM.gb_center), neck = V(LM.gb_neck), fund = V(LM.gb_fundus);
      s.ports = Object.keys(P).map(function (k) {
        var entry = V(P[k]), dir = gbC.clone().sub(entry).normalize();
        var t = rod(0.95, 0.032, COL.steel, true); g.add(t);
        return { k: k, entry: entry, dir: dir, mesh: t };
      });
      var gr = rod(1, 0.012, COL.steel, true); g.add(gr); s.grasper = gr;
      var axis = neck.clone().sub(fund).normalize();
      s.clips = [0.04, 0.1].map(function (o) {
        var c = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.035), mat(0xffffff, { metalness: 0.6, roughness: 0.2, emissive: 0x7cc1e6, emissiveIntensity: 0.5 }));
        c.position.copy(neck.clone().add(axis.clone().multiplyScalar(o))); c.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3().crossVectors(axis, new THREE.Vector3(0, 1, 0)).normalize());
        g.add(c); return c;
      });
      s.inc = Object.keys(P).map(function (k) { var e = P[k]; var l = lineThrough([e[0] - 0.05, e[1] - 0.01, e[2]], [e[0] + 0.05, e[1] - 0.01, e[2]]); g.add(l); return l; });
      s.gbHome = s.parts.gallbladder.position.clone();
    },
    update: function (s, p) {
      var parts = s.parts;
      var wallO = mix(0.14, 0.05, seg(p, 0.6, 1.6)) * (1 - seg(p, 4.4, 5)) + 0.14 * seg(p, 4.4, 5);
      ['rectus_r', 'rectus_l'].forEach(function (k) { setOpacity(parts[k], wallO); });
      ['extoblique_r', 'extoblique_l'].forEach(function (k) { setOpacity(parts[k], wallO * 0.8); });
      setOpacity(parts.liver, mix(0.92, 0.45, seg(p, 1.6, 2.4)) + 0.47 * seg(p, 4.4, 5));
      var ins = seg(p, 0.7, 1.5) * (1 - seg(p, 4.3, 4.9));
      s.ports.forEach(function (o, i) {
        var d = seg(p, 0.5 + i * 0.1, 1.0 + i * 0.1) * (1 - seg(p, 4.2, 4.7));
        aim(o.mesh, o.entry.clone().add(o.dir.clone().multiplyScalar(-1.25 + 0.6 * d)), o.dir);
        setOpacity(o.mesh, d > 0.01 ? 1 : 0);
      });
      var sub = s.ports[2], gt = seg(p, 1.8, 2.5) * (1 - seg(p, 3.6, 4.1));
      var tip = V(LM.gb_fundus), from = sub.entry.clone().add(sub.dir.clone().multiplyScalar(-0.2));
      var len = from.distanceTo(tip) * mix(0.2, 1, gt);
      s.grasper.scale.set(1, len, 1); aim(s.grasper, from, tip.clone().sub(from)); setOpacity(s.grasper, gt);
      s.clips.forEach(function (c, i) { var t = seg(p, 2.7 + i * 0.25, 3.1 + i * 0.25) * (1 - seg(p, 3.6, 3.9)); c.scale.setScalar(Math.max(0.001, t)); setOpacity(c, t); });
      var out = seg(p, 3.4, 4.2), umb = s.ports[0].entry;
      var gb = parts.gallbladder;
      gb.position.copy(s.gbHome).lerp(umb.clone().sub(V(LM.gb_center)).add(new THREE.Vector3(0, -0.35, 0)), out);
      gb.scale.setScalar(1 - 0.75 * seg(p, 3.8, 4.3));
      setOpacity(gb, 1 - seg(p, 4.1, 4.4));
      gb.traverse(function (n) { if (n.material) n.material.emissiveIntensity = 0.35 + 0.35 * Math.sin(s.time * 3) * (p < 3.4 ? 1 : 0); });
      s.inc.forEach(function (l) { l.material.opacity = seg(p, 4.5, 5); });
    }
  };

  var UMB = LM.ports.umbilical;                                              // belly button
  var INC = [UMB[0], mix(UMB[1], LM.ports.epigastric[1], 0.42), mix(UMB[2], LM.ports.epigastric[2], 0.42)]; // midline scar above it
  SCENES.hernia = {
    model: 'abdomen',
    look: { liver: ['organ', 0], gallbladder: ['organ', 0], stomach: ['organ2', 0], duodenum: ['organ2', 0],
            rectus_r: ['wall', 0.5], rectus_l: ['wall', 0.35], extoblique_r: ['wall', 0.45], extoblique_l: ['wall', 0.3],
            transversus_r: ['organ', 0.35], transversus_l: ['organ', 0.25], linea_alba: ['wall', 0.5], inguinal_r: ['target', 1], inguinal_l: ['bone', 0.8],
            hip_r: ['bone', 0.38], hip_l: ['bone', 0.38], rib5_r: ['bone', 0], rib6_r: ['bone', 0], rib7_r: ['bone', 0], rib5_l: ['bone', 0], rib6_l: ['bone', 0], rib7_l: ['bone', 0] },
    cams: [
      { pos: [0.1, -0.9, 5.6], look: [-0.15, -1.3, 0.3] },
      { pos: [-0.5, -1.25, 4.0], look: W(LM.hernia_ring).toArray() },
      { pos: [-0.85, -1.15, 3.6], look: W(LM.hernia_ring).toArray() },
      { pos: [-0.6, -1.35, 3.3], look: W(LM.hernia_ring).toArray() },
      { pos: [0.0, -1.0, 5.2], look: [-0.25, -1.45, 0.4] },
      { pos: [0.55, -0.75, 4.1], look: W(UMB).toArray() },
      { pos: [0.7, -0.15, 4.3], look: W(INC).toArray() }
    ],
    build: function (s) {
      var ring = V(LM.hernia_ring);
      // umbilical: the natural weak spot at the belly button
      var ub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 36, 28), mat(COL.target, { emissive: COL.glow, emissiveIntensity: 0.5, roughness: 0.4 }));
      s.group.add(ub); s.umb = ub;
      // incisional: along an old midline scar
      var ib = new THREE.Mesh(new THREE.SphereGeometry(0.12, 36, 28), mat(COL.target, { emissive: COL.glow, emissiveIntensity: 0.5, roughness: 0.4 }));
      s.group.add(ib); s.inc = ib;
      s.scar = stitches([INC[0], INC[1] + 0.02, INC[2] - 0.55], [INC[0], INC[1] - 0.06, INC[2] + 0.5], 10, 0.035, new THREE.Vector3(0, 1, 0));
      s.scarLine = lineThrough([INC[0], INC[1] - 0.005, INC[2] - 0.58], [INC[0], INC[1] - 0.085, INC[2] + 0.53]);
      s.group.add(s.scar, s.scarLine);
      var b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 40, 30), mat(COL.target, { emissive: COL.glow, emissiveIntensity: 0.5, roughness: 0.4 }));
      s.group.add(b); s.bulge = b; s.ring = ring;
      var pg = new THREE.PlaneGeometry(0.62, 0.42, 12, 8);
      var mesh = new THREE.Group();
      var fill = new THREE.Mesh(pg, mat(COL.mesh, { side: THREE.DoubleSide, opacity: 0 }));
      var wire = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0 }));
      mesh.add(fill, wire); mesh.rotation.x = Math.PI / 2; mesh.position.copy(ring).add(new THREE.Vector3(0.03, 0.06, 0.02));
      s.group.add(mesh); s.mesh = mesh; s.fill = fill; s.wire = wire;
      s.tacks = [[-0.27, -0.17], [0.27, -0.17], [-0.27, 0.17], [0.27, 0.17], [0, 0.19]].map(function (c) {
        var t = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), mat(0xffffff, { metalness: 0.6 }));
        t.position.set(c[0], c[1], 0.01); mesh.add(t); return t;
      });
      var r = LM.hernia_ring; s.cut = lineThrough([r[0] - 0.12, r[1] - 0.04, r[2] - 0.06], [r[0] + 0.1, r[1] - 0.04, r[2] + 0.04]); s.group.add(s.cut);
    },
    update: function (s, p) {
      var parts = s.parts;
      var grow = seg(p, 0.4, 1.1), back = seg(p, 1.5, 2.3);
      var pulse = 1 + 0.06 * Math.sin(s.time * 4) * (1 - back);
      s.bulge.position.copy(s.ring).add(new THREE.Vector3(0, mix(0.05, -0.12, grow) + 0.32 * back, 0));
      s.bulge.scale.set(pulse * Math.max(0.001, grow * (1 - 0.6 * back)), pulse * Math.max(0.001, grow * (1 - 0.6 * back)), Math.max(0.001, grow * (1 - 0.6 * back)));
      setOpacity(s.bulge, grow * (1 - seg(p, 2.1, 2.5)));
      var wallO = mix(0.6, 0.18, seg(p, 1.6, 2.3)) * (1 - seg(p, 3.4, 4)) + 0.6 * seg(p, 3.4, 4);
      setOpacity(parts.rectus_r, wallO); setOpacity(parts.extoblique_r, wallO * 0.9);
      var m = seg(p, 2.3, 3.0);
      s.mesh.scale.set(Math.max(0.001, m), Math.max(0.001, m), 1);
      s.wire.material.opacity = 0.85 * m; s.fill.material.opacity = 0.25 * m + 0.35 * seg(p, 3, 3.6);
      s.tacks.forEach(function (t, i) { var k = seg(p, 3.0 + i * 0.08, 3.25 + i * 0.08); t.scale.setScalar(Math.max(0.001, k)); setOpacity(t, k); });
      s.cut.material.opacity = seg(p, 3.6, 4) * 0.9;
      parts.inguinal_r.traverse(function (n) { if (n.material) n.material.emissiveIntensity = 0.25 + 0.25 * Math.sin(s.time * 2.5) * (1 - seg(p, 1, 2)); });
      // step 6: umbilical hernia at the belly button
      var ug = seg(p, 4.3, 4.9) * (1 - seg(p, 5.35, 5.7)), up = 1 + 0.07 * Math.sin(s.time * 4);
      s.umb.position.copy(V(UMB)).add(new THREE.Vector3(0, mix(0.04, -0.07, ug), 0));
      s.umb.scale.set(Math.max(0.001, ug * up), Math.max(0.001, ug * up * 0.85), Math.max(0.001, ug * up));
      setOpacity(s.umb, ug);
      // step 7: incisional hernia along an old scar
      var sc = seg(p, 5.2, 5.6);
      s.scar.material.opacity = 0.9 * sc; s.scarLine.material.opacity = 0.9 * sc;
      var ig = seg(p, 5.45, 5.95), ip = 1 + 0.06 * Math.sin(s.time * 4);
      s.inc.position.copy(V(INC)).add(new THREE.Vector3(0, mix(0.04, -0.08, ig), 0));
      s.inc.scale.set(Math.max(0.001, ig * ip), Math.max(0.001, ig * ip * 0.8), Math.max(0.001, ig * ip * 1.35));
      setOpacity(s.inc, ig);
      var la = 0.5 + 0.25 * seg(p, 4.4, 5);
      setOpacity(parts.linea_alba, la);
    }
  };

  function catheterCurve() {
    var pk = LM.pocket, ijv = LM.ijv_r.slice().sort(function (a, b) { return b[2] - a[2]; });
    var entry = ijv[Math.min(3, ijv.length - 1)], cl = LM.clavicle_r;
    var down = ijv.filter(function (q) { return q[2] < entry[2]; });
    var br = LM.brachio_r.slice().sort(function (a, b) { return b[2] - a[2]; });
    var svc = LM.svc.slice().sort(function (a, b) { return b[2] - a[2]; });
    var pts = [pk, [pk[0] * 0.85, pk[1] * 0.75, pk[2] + 0.25], [entry[0] - 0.08, cl[0][1] - 0.15, cl[1][2] + 0.12], [entry[0], entry[1] - 0.08, entry[2] + 0.02]]
      .concat(down.slice(0, 2), br.filter(function (q) { return q[2] < (down.length ? down[down.length - 1][2] : entry[2]); }).slice(0, 2), svc.slice(Math.floor(svc.length / 2)));
    return new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
  }

  SCENES.port = {
    model: 'chest',
    look: { clavicle_r: ['bone', 0.95], clavicle_l: ['bone', 0.95], rib1_r: ['bone', 0.8], rib1_l: ['bone', 0.8], rib2_r: ['bone', 0.75], rib2_l: ['bone', 0.75],
            rib3_r: ['bone', 0.7], rib3_l: ['bone', 0.7], manubrium: ['bone', 0.9], sternum: ['bone', 0.85], svc: ['vein', 0.95], ijv_r: ['target', 1], ijv_l: ['vein', 0.8],
            subclavian_r: ['vein', 0.9], subclavian_l: ['vein', 0.8], brachio_r: ['vein', 0.95], brachio_l: ['vein', 0.85], scm_r: ['wall', 0.3], scm_l: ['wall', 0.3], aortic_arch: ['organ2', 0.55] },
    cams: [
      { pos: [-0.05, 0.15, 3.8], look: [-0.15, -0.1, 0.2] },
      { pos: [-0.55, 0.35, 2.4], look: [-0.3, 0.15, 0.1] },
      { pos: [-0.5, 0.05, 2.9], look: [-0.3, -0.15, 0.3] },
      { pos: [-0.9, -0.1, 2.5], look: W(LM.pocket).toArray() },
      { pos: [-0.2, 0.05, 3.6], look: [-0.25, -0.15, 0.3] }
    ],
    build: function (s) {
      var curve = catheterCurve();
      var tg = new THREE.TubeGeometry(curve, 160, 0.016, 10, false);
      var tube = new THREE.Mesh(tg, mat(0xf4f7fa, { emissive: COL.glow, emissiveIntensity: 0.25 }));
      s.group.add(tube); s.tube = tube; s.tubeCount = tg.index.count;
      var port = new THREE.Group();
      var base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 40), mat(0xe9eef2, { metalness: 0.5, roughness: 0.3 }));
      var sep = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 40), mat(COL.target, { emissive: COL.glow, emissiveIntensity: 0.4 }));
      sep.position.y = 0.035; port.add(base, sep);
      port.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0));
      s.portHome = V(LM.pocket); port.position.copy(s.portHome); s.group.add(port); s.port = port;
      var probe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.1), mat(0xdfe7ee, { roughness: 0.4 }));
      var ijv = LM.ijv_r.slice().sort(function (a, b) { return b[2] - a[2]; })[2];
      s.probeAt = new THREE.Vector3(ijv[0], LM.neck_front_y - 0.06, ijv[2]); probe.position.copy(s.probeAt); s.group.add(probe); s.probe = probe;
      var needle = rod(0.35, 0.008, COL.steel, true); s.group.add(needle); s.needle = needle;
      var pk = LM.pocket; s.sut = stitches([pk[0] - 0.14, pk[1] - 0.05, pk[2] + 0.16], [pk[0] + 0.14, pk[1] - 0.05, pk[2] + 0.16], 6, 0.025, new THREE.Vector3(0, 1, 0)); s.group.add(s.sut);
    },
    update: function (s, p) {
      var parts = s.parts;
      parts.ijv_r.traverse(function (n) { if (n.material) n.material.emissiveIntensity = 0.3 + 0.35 * Math.max(0, Math.sin(s.time * 3)) * seg(p, 0.5, 1.2) * (1 - seg(p, 2.2, 2.8)); });
      var pr = seg(p, 0.5, 1.1) * (1 - seg(p, 1.9, 2.3));
      s.probe.position.copy(s.probeAt).add(new THREE.Vector3(0, -0.4 * (1 - pr), 0)); setOpacity(s.probe, pr);
      var grow = seg(p, 1.4, 2.6);
      s.tube.geometry.setDrawRange(0, Math.floor(s.tubeCount * grow / 3) * 3); setOpacity(s.tube, grow > 0.002 ? 1 : 0);
      var pin = seg(p, 2.5, 3.2);
      s.port.position.copy(s.portHome).add(new THREE.Vector3(0, -0.45 * (1 - pin), 0)); s.port.scale.setScalar(Math.max(0.001, pin)); setOpacity(s.port, pin);
      ['scm_r', 'scm_l'].forEach(function (k) { setOpacity(parts[k], 0.3 * (1 - seg(p, 0.5, 1.2)) + 0.3 * seg(p, 3.4, 4)); });
      s.sut.material.opacity = seg(p, 3.2, 3.7);
      var nd = seg(p, 3.6, 4.0), pk = V(LM.pocket);
      var from = pk.clone().add(new THREE.Vector3(0, -0.6 + 0.48 * nd, 0));
      s.needle.scale.set(1, 1, 1); aim(s.needle, from, new THREE.Vector3(0, -1, 0)); setOpacity(s.needle, nd);
    }
  };

  SCENES.lymph = {
    model: 'chest',
    look: { clavicle_r: ['bone', 0.95], clavicle_l: ['bone', 0.7], rib1_r: ['bone', 0.6], rib1_l: ['bone', 0.5], rib2_r: ['bone', 0], rib2_l: ['bone', 0],
            rib3_r: ['bone', 0], rib3_l: ['bone', 0], manubrium: ['bone', 0.8], sternum: ['bone', 0], svc: ['vein', 0.5], ijv_r: ['vein', 0.95], ijv_l: ['vein', 0.6],
            subclavian_r: ['vein', 0.8], subclavian_l: ['vein', 0.5], brachio_r: ['vein', 0.6], brachio_l: ['vein', 0.4], scm_r: ['wall', 0.55], scm_l: ['wall', 0.35], aortic_arch: ['organ2', 0] },
    cams: [
      { pos: [-0.2, 0.55, 3.2], look: [-0.2, 0.35, 0.2] },
      { pos: [-1.2, 0.45, 1.9], look: W(LM.node).toArray() },
      { pos: [-1.0, 0.35, 1.7], look: W(LM.node).toArray() },
      { pos: [-0.9, 0.55, 2.2], look: [-0.25, 0.4, 0.5] },
      { pos: [-0.5, 0.5, 2.9], look: [-0.25, 0.3, 0.3] }
    ],
    build: function (s) {
      var n = LM.node, ijv = LM.ijv_r.slice().sort(function (a, b) { return a[2] - b[2]; });
      s.nodes = ijv.filter(function (q, i) { return i % 3 === 1 && Math.abs(q[2] - n[2]) > 0.07; }).map(function (q, i) {
        var m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 20, 14), mat(0x8fb4cf, { roughness: 0.5, opacity: 0.75 }));
        m.scale.set(1, 1.5, 1); m.position.set(q[0] + (i % 2 ? 0.05 : -0.04), q[1] - 0.1, q[2]); s.group.add(m); return m;
      });
      var t = new THREE.Mesh(new THREE.SphereGeometry(0.075, 32, 24), mat(COL.target, { emissive: COL.glow, emissiveIntensity: 0.5 }));
      t.scale.set(1, 1.35, 1); s.home = V(n); t.position.copy(s.home); s.group.add(t); s.node = t;
      var y = LM.neck_front_y - 0.04; s.cut = lineThrough([n[0] - 0.13, y, n[2] - 0.02], [n[0] + 0.11, y, n[2] + 0.02]); s.group.add(s.cut);
      s.sut = stitches([n[0] - 0.12, y - 0.005, n[2] - 0.02], [n[0] + 0.1, y - 0.005, n[2] + 0.02], 5, 0.02, new THREE.Vector3(0, 1, 0)); s.group.add(s.sut);
    },
    update: function (s, p) {
      var parts = s.parts;
      s.node.traverse(function (n) { if (n.material) n.material.emissiveIntensity = 0.35 + 0.3 * Math.sin(s.time * 3); });
      s.cut.material.opacity = seg(p, 0.6, 1.1) * (1 - seg(p, 3.4, 3.7));
      setOpacity(parts.scm_r, mix(0.55, 0.12, seg(p, 0.8, 1.6)) + 0.4 * seg(p, 3.4, 4));
      var lift = seg(p, 1.6, 2.4), away = seg(p, 2.5, 3.3);
      s.node.position.copy(s.home).add(new THREE.Vector3(-0.1 * away, -0.42 * lift - 0.2 * away, 0.35 * away));
      s.node.scale.set(Math.max(0.001, 1 - 0.7 * away), Math.max(0.001, 1.35 * (1 - 0.7 * away)), Math.max(0.001, 1 - 0.7 * away));
      setOpacity(s.node, 1 - seg(p, 3.0, 3.4));
      s.sut.material.opacity = seg(p, 3.4, 3.9);
    }
  };

  SCENES.cyst = {
    model: null,
    cams: [
      { pos: [3.2, 2.4, 4.6], look: [0, -0.35, 0] },
      { pos: [1.6, 3.6, 3.2], look: [0, -0.1, 0] },
      { pos: [3.4, 1.4, 3.6], look: [0, -0.4, 0] },
      { pos: [3.0, 2.2, 3.9], look: [0, 0.25, 0] },
      { pos: [3.2, 2.6, 4.4], look: [0, -0.3, 0] }
    ],
    build: function (s) {
      var L = [['Skin (epidermis)', 0.06, 0x7f9fb8], ['Dermis', 0.34, 0x5f93b8], ['Fat under the skin', 0.58, 0x2f6189], ['Muscle layer', 0.2, 0x1b3e5c]];
      var W_ = 2.4, D = 1.6, top = 0.2;
      s.halves = [-1, 1].map(function (side) {
        var h = new THREE.Group(), y = top;
        L.forEach(function (l) {
          var g = new THREE.BoxGeometry(W_ / 2, l[1], D); g.translate(side * W_ / 4, y - l[1] / 2, 0);
          h.add(new THREE.Mesh(g, mat(l[2], { roughness: 0.8, opacity: 0.62, depthWrite: false }))); y -= l[1];
        });
        s.group.add(h); return h;
      });
      var cy = new THREE.Group();
      var core = new THREE.Mesh(new THREE.SphereGeometry(0.26, 40, 30), mat(0xf6f1e3, { roughness: 0.4, emissive: 0x3aa0d8, emissiveIntensity: 0.15 }));
      var wall = new THREE.Mesh(new THREE.SphereGeometry(0.285, 40, 30), mat(COL.target, { opacity: 0.55, emissive: COL.glow, emissiveIntensity: 0.4 }));
      cy.add(core, wall); s.cyHome = new THREE.Vector3(0, top - 0.45, 0); cy.position.copy(s.cyHome); s.group.add(cy); s.cyst = cy;
      var ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
      ring.rotation.x = Math.PI / 2; ring.scale.set(0.16, 0.55, 1); ring.position.y = top + 0.01; s.group.add(ring); s.ellipse = ring;
      s.sut = stitches([0, top + 0.004, -0.55], [0, top + 0.004, 0.55], 7, 0.07, new THREE.Vector3(0, 1, 0)); s.sut.material.color.set(0x0b3a5c); s.group.add(s.sut);
      s.group.rotation.x = 0;
    },
    update: function (s, p) {
      s.ellipse.material.opacity = seg(p, 0.6, 1.1) * (1 - seg(p, 1.6, 2));
      var open = seg(p, 1.3, 2.0) * (1 - seg(p, 3.0, 3.7));
      s.halves[0].position.x = -0.32 * open; s.halves[1].position.x = 0.32 * open;
      s.halves.forEach(function (h) { h.children.forEach(function (m) { m.material.opacity = mix(0.62, 0.8, seg(p, 1.2, 2)) * (1 - seg(p, 3.2, 3.8)) + 0.95 * seg(p, 3.2, 3.8); m.material.depthWrite = m.material.opacity > 0.9; }); });
      var up = seg(p, 2.0, 2.9);
      s.cyst.position.copy(s.cyHome).add(new THREE.Vector3(0, 1.25 * up, 0.15 * up)); s.cyst.rotation.y = up * 1.2;
      setOpacity(s.cyst, 1 - seg(p, 2.8, 3.2));
      s.sut.material.opacity = seg(p, 3.4, 3.9);
    }
  };

  /* ---------- engine ---------- */
  var loader = new THREE.GLTFLoader(), cache = {};
  function getModel(name, base) {
    // Fetch the glTF JSON ourselves and turn its embedded base64 buffer into an in-memory GLB,
    // so the loader never has to fetch a data: URI (blocked by strict CSP hosts).
    if (!cache[name]) cache[name] = fetch(base + name + '.json').then(function (r) {
      if (!r.ok) throw new Error('model ' + r.status); return r.json();
    }).then(function (j) {
      var uri = j.buffers[0].uri, b64 = uri.slice(uri.indexOf(',') + 1), bin = atob(b64);
      var data = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
      delete j.buffers[0].uri; j.buffers[0].byteLength = data.length;
      var jsonBytes = new TextEncoder().encode(JSON.stringify(j));
      var jl = (jsonBytes.length + 3) & ~3, bl = (data.length + 3) & ~3, total = 12 + 8 + jl + 8 + bl;
      var out = new ArrayBuffer(total), dv = new DataView(out), u8 = new Uint8Array(out);
      dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
      dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true);
      u8.fill(0x20, 20, 20 + jl); u8.set(jsonBytes, 20);
      dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); u8.set(data, 28 + jl);
      return new Promise(function (res, rej) { loader.parse(out, '', res, rej); });
    });
    return cache[name];
  }

  function init(sec) {
    var def = SCENES[sec.getAttribute('data-scene')]; if (!def) return;
    var canvas = sec.querySelector('.op3d__canvas'), stage = sec.querySelector('.op3d__stage');
    var steps = [].slice.call(sec.querySelectorAll('.op3d__step')), N = steps.length;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.05, 50);
    scene.add(new THREE.HemisphereLight(0xdff2ff, 0x0a1a28, 0.95));
    var key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(2, 3, 4); scene.add(key);
    var rim = new THREE.DirectionalLight(0x7cc1e6, 0.6); rim.position.set(-3, 1, -3); scene.add(rim);
    var group = new THREE.Group(); scene.add(group);
    var s = { group: group, parts: {}, time: 0 };
    var ready = false, p = 0, shown = 0, visible = false;

    function size() {
      var r = stage.getBoundingClientRect(); var w = Math.max(10, r.width), h = Math.max(10, r.height);
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 600 ? 40 : 32; camera.updateProjectionMatrix();
    }
    function progress() {
      var sb = stage.getBoundingClientRect().bottom, mid = window.innerWidth <= 820 ? (Math.max(0, sb) + window.innerHeight) / 2 : window.innerHeight * 0.55, c = steps.map(function (el) { var r = el.getBoundingClientRect(); return r.top + r.height / 2; });
      if (mid <= c[0]) return 0; if (mid >= c[N - 1]) return N - 1;
      for (var i = 0; i < N - 1; i++) if (mid < c[i + 1]) return i + (mid - c[i]) / (c[i + 1] - c[i]);
      return N - 1;
    }
    var cA = new THREE.Vector3(), cB = new THREE.Vector3(), lA = new THREE.Vector3(), lB = new THREE.Vector3(), look = new THREE.Vector3();
    function placeCamera(q) {
      var cams = def.cams, i = Math.min(cams.length - 1, Math.floor(q)), j = Math.min(cams.length - 1, i + 1), t = smooth(q - i);
      cA.fromArray(cams[i].pos); cB.fromArray(cams[j].pos); lA.fromArray(cams[i].look); lB.fromArray(cams[j].look);
      look.copy(lA.lerp(lB, t)); camera.position.copy(cA.lerp(cB, t));
      var m = camera.aspect < 1 ? clamp(0.92 / camera.aspect, 1, 1.6) : 1; if (m > 1) camera.position.sub(look).multiplyScalar(m).add(look);
      camera.position.x += Math.sin(s.time * 0.35) * 0.04; camera.lookAt(look);
    }
    function frame(ts) {
      s.time = ts / 1000;
      var target = progress();
      shown = reduce ? target : shown + (target - shown) * 0.16;
      var active = Math.round(shown);
      steps.forEach(function (el, i) { el.classList.toggle('is-on', i === active); });
      if (ready) { def.update(s, shown); placeCamera(shown); renderer.render(scene, camera); }
      if (visible) requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (e) {
      var was = visible; visible = e[0].isIntersecting;
      if (visible && !was) requestAnimationFrame(frame);
    }, { rootMargin: '200px' }).observe(sec);
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener('resize', size);
    size();

    function finish() {
      def.build(s); ready = true; sec.classList.add('is-ready');
      if (visible) { def.update(s, shown); placeCamera(shown); renderer.render(scene, camera); }
    }
    if (!def.model) { finish(); return; }
    getModel(def.model, sec.getAttribute('data-models') || window.ACES_3D_BASE || 'media3d/').then(function (gltf) {
      var root = gltf.scene.clone(true);
      root.rotation.x = -Math.PI / 2; group.add(root); s.group = root;
      root.traverse(function (n) {
        if (!n.isMesh) return; var spec = def.look[n.name] || def.look[n.parent && n.parent.name] || ['organ', 0.6];
        var isT = spec[0] === 'target';
        n.material = mat(COL[spec[0]] || COL.organ, { emissive: isT ? COL.glow : 0x000000, emissiveIntensity: isT ? 0.35 : 0, roughness: spec[0] === 'bone' ? 0.75 : 0.5 });
        n.geometry.computeVertexNormals();
        setOpacity(n, spec[1]); s.parts[n.name] = n;
      });
      finish();
    }).catch(function () { sec.classList.add('is-failed'); document.documentElement.classList.add('no-3d'); });
  }

  var go = function () { [].forEach.call(document.querySelectorAll('.op3d:not([data-3d-done])'), function (sec) { sec.setAttribute('data-3d-done', '1'); init(sec); }); };
  window.__acesInit3d = go;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
