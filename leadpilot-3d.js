/* LeadPilot — standalone 3D hero enhancement
   Load this file with: <script src="leadpilot-3d.js" defer></script>
   It does not replace or modify LeadPilot's existing dashboard/auth code.
*/
(function () {
  'use strict';
  if (window.__leadPilot3DLoaded) return;
  window.__leadPilot3DLoaded = true;

  var host = document.querySelector('.hero-visual');
  if (!host) return;

  var style = document.createElement('style');
  style.textContent = [
    '.lp3d-layer{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;opacity:.9}',
    '.hero-visual{position:relative;isolation:isolate}',
    '.hero-visual>*:not(.lp3d-layer){position:relative;z-index:1}',
    '.lp3d-layer canvas{display:block;width:100%;height:100%}',
    '@media(max-width:600px){.lp3d-layer{opacity:.52}}',
    '@media(prefers-reduced-motion:reduce){.lp3d-layer{opacity:.35}}'
  ].join('\n');
  document.head.appendChild(style);

  var layer = document.createElement('div');
  layer.className = 'lp3d-layer';
  layer.setAttribute('aria-hidden', 'true');
  host.insertBefore(layer, host.firstChild);

  function loadThree(done) {
    if (window.THREE) return done();
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
    script.async = true;
    script.onload = done;
    script.onerror = function () { layer.style.display = 'none'; };
    document.head.appendChild(script);
  }

  loadThree(function () {
    try {
      var THREE = window.THREE;
      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 9);
      var renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(layer.clientWidth || 500, layer.clientHeight || 400);
      renderer.setClearColor(0x000000, 0);
      layer.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0x9fcaff, 1.7));
      var key = new THREE.PointLight(0x55c9ff, 3.2, 30);
      key.position.set(3, 4, 6); scene.add(key);
      var violet = new THREE.PointLight(0x786cff, 2.2, 25);
      violet.position.set(-4, -2, 4); scene.add(violet);

      var group = new THREE.Group(); scene.add(group);
      var orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.12, 2),
        new THREE.MeshPhysicalMaterial({ color: 0x6b9dff, metalness: .62, roughness: .2, transparent: true, opacity: .62, wireframe: false, emissive: 0x142e77, emissiveIntensity: .55 })
      );
      orb.position.set(2.65, 1.25, -.5); group.add(orb);

      var ringMaterial = new THREE.MeshBasicMaterial({ color: 0x72dfff, transparent: true, opacity: .68 });
      var ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, .018, 8, 100), ringMaterial);
      ring1.position.copy(orb.position); ring1.rotation.set(.8, .35, .2); group.add(ring1);
      var ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.7, .012, 8, 100), new THREE.MeshBasicMaterial({ color: 0x8b83ff, transparent: true, opacity: .48 }));
      ring2.position.copy(orb.position); ring2.rotation.set(1.25, -.5, .7); group.add(ring2);

      var nodes = new THREE.Group(); group.add(nodes);
      var nodeGeo = new THREE.SphereGeometry(.055, 12, 12);
      var nodeMat = new THREE.MeshStandardMaterial({ color: 0x9ceaff, emissive: 0x267dff, emissiveIntensity: 1.4 });
      for (var i = 0; i < 24; i++) {
        var a = (i / 24) * Math.PI * 2;
        var r = 2.2 + (i % 3) * .22;
        var dot = new THREE.Mesh(nodeGeo, nodeMat);
        dot.position.set(Math.cos(a) * r, Math.sin(a) * r * .58, (i % 4) * -.18);
        nodes.add(dot);
      }

      var grid = new THREE.GridHelper(12, 24, 0x3c79b8, 0x233d68);
      grid.position.set(0, -2.25, -1.8); grid.material.transparent = true; grid.material.opacity = .16; group.add(grid);

      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var visible = true, frame = 0;
      var observer = new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; });
      observer.observe(host);
      function resize() {
        var w = Math.max(1, layer.clientWidth), h = Math.max(1, layer.clientHeight);
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
      }
      window.addEventListener('resize', resize, { passive: true });
      resize();
      function animate() {
        frame = requestAnimationFrame(animate);
        if (!visible || document.hidden) return;
        if (!reduced) {
          orb.rotation.x += .0025; orb.rotation.y += .004;
          ring1.rotation.z += .0018; ring2.rotation.x -= .0012;
          nodes.rotation.z += .0015;
          group.position.y = Math.sin(performance.now() * .00055) * .055;
        }
        renderer.render(scene, camera);
      }
      animate();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) renderer.render(scene, camera); });
    } catch (e) {
      layer.style.display = 'none';
      console.warn('LeadPilot 3D enhancement unavailable; original hero remains visible.', e);
    }
  });
})();
