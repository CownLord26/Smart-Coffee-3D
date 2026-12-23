  // =========================================================================
  // 8. POINTER CONTROLS & CAMERA PRESETS
  // =========================================================================
  let dragging = false, dragBtn = 0, lx = 0, ly = 0, moved = 0;
  glCanvas.addEventListener('contextmenu', e => e.preventDefault());
  glCanvas.addEventListener('pointerdown', e => {
    glCanvas.setPointerCapture(e.pointerId);
    dragging = true;
    dragBtn = (e.button === 2 || e.shiftKey) ? 2 : 0;
    lx = e.clientX; ly = e.clientY; moved = 0;
  });
  glCanvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY; moved += Math.hypot(dx, dy);
    if (state.walkMode) {
      cam.fpYaw -= dx * 0.0055;
      cam.fpPitch = Math.max(-0.55, Math.min(0.55, cam.fpPitch - dy * 0.0045));
    } else if (dragBtn === 0) {
      cam.tYaw -= dx * 0.0065;
      cam.tPitch = Math.max(0.18, Math.min(1.42, cam.tPitch + dy * 0.0055));
    } else {
      const ps = cam.dist * 0.0015;
      const rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
      cam.tTx = Math.max(-20, Math.min(20, cam.tTx - (rx*dx + fx*dy)*ps));
      cam.tTz = Math.max(-14, Math.min(14, cam.tTz - (rz*dx + fz*dy)*ps));
    }
  });
  glCanvas.addEventListener('pointerup', e => {
    dragging = false;
    if (moved < 6) {
      const rect = glCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      let hit = null, bestW = Infinity;
      for (const s of STAFF) {
        if (!s.screenHit) continue;
        if (Math.hypot(mx - s.screenHit.x, my - s.screenHit.y) <= s.screenHit.r && s.screenHit.w < bestW) {
          hit = s; bestW = s.screenHit.w;
        }
      }
      if (hit) selectAgent(hit.id, false);
    }
  });
  glCanvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (!state.walkMode) cam.tDist = Math.max(10, Math.min(68, cam.tDist + e.deltaY * 0.03));
  }, { passive: false });

  function setCameraPreset(preset) {
    if (state.walkMode) toggleWalkMode(false);
    state.activeCam = preset;
    if (preset === 'iso') {
      cam.tYaw = 0.48; cam.tPitch = 0.56; cam.tDist = 48; cam.tTx = 0; cam.tTy = 0.4; cam.tTz = 1.5;
    } else if (preset === 'top') {
      cam.tYaw = 0.01; cam.tPitch = 1.40; cam.tDist = 48; cam.tTx = 0; cam.tTy = 0.0; cam.tTz = 1.0;
    } else if (preset === 'front') {
      cam.tYaw = 0.02; cam.tPitch = 0.28; cam.tDist = 42; cam.tTx = 0; cam.tTy = 1.4; cam.tTz = 2.0;
    }
    updateCamButtons();
  }

  function updateCamButtons() {
    document.querySelectorAll('.cam-btn').forEach(b => {
      const active = !state.walkMode && b.dataset.cam === state.activeCam;
      b.className = `cam-btn text-xs font-semibold px-2.5 py-1.5 rounded-xl transition-all ${active ? 'btn-cyan shadow-sm' : 'btn-light'}`;
    });
  }

  function toggleWalkMode(force) {
    state.walkMode = typeof force === 'boolean' ? force : !state.walkMode;
    const btn = document.getElementById('btn-walk');
    const banner = document.getElementById('walk-banner');
    if (state.walkMode) {
      cam.fpX = 0; cam.fpY = 1.65; cam.fpZ = 3.1; cam.fpYaw = Math.PI; cam.fpPitch = -0.04;
      btn.textContent = '🚪 Thoát đi bộ';
      btn.className = 'btn-amber text-xs font-semibold px-2.5 py-1.5 rounded-xl shadow-sm transition-all';
      banner.classList.remove('hidden');
    } else {
      btn.textContent = '🚶 Đi bộ';
      btn.className = 'btn-light text-xs font-semibold px-2.5 py-1.5 rounded-xl transition-all';
      banner.classList.add('hidden');
    }
    updateCamButtons();
  }

  function resizeView() {
    const wrap = document.getElementById('viewport-wrap');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cam.W = Math.max(1, wrap.clientWidth);
    cam.H = Math.max(1, wrap.clientHeight);
    glCanvas.width = Math.floor(cam.W * dpr);
    glCanvas.height = Math.floor(cam.H * dpr);
    hudCanvas.width = Math.floor(cam.W * dpr);
    hudCanvas.height = Math.floor(cam.H * dpr);
    hud.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resizeView).observe(document.getElementById('viewport-wrap'));
