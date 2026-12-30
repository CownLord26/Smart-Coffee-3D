// SMART COFFEE 3D - view/09-render-controls.js
// Vong lap render, dieu khien chuot/camera
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 7. RENDER LOOP & AUTONOMOUS SIMULATION
  // =========================================================================
  function bindAndDraw(buf, count) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(LOC.aPos);
    gl.vertexAttribPointer(LOC.aPos, 3, gl.FLOAT, false, 40, 0);
    gl.enableVertexAttribArray(LOC.aNorm);
    gl.vertexAttribPointer(LOC.aNorm, 3, gl.FLOAT, false, 40, 12);
    gl.enableVertexAttribArray(LOC.aCol);
    gl.vertexAttribPointer(LOC.aCol, 4, gl.FLOAT, false, 40, 24);
    gl.drawArrays(gl.TRIANGLES, 0, count);
  }

  let lastTs = performance.now();
  function animate(ts) {
    // Guard against negative dt on first frame / mobile throttled tabs!
    const rawDt = (Number(ts) - Number(lastTs)) / 1000;
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 0.016;
    lastTs = Number(ts) || lastTs;
    state.time += dt;

    // Update cafe fulfillment: brewing timers, baristas, servers, shippers, walk-in customers, trucks & auto-doors
    if (typeof updateFulfillment === 'function') updateFulfillment(dt);

    updatePlayer(dt);
    updateCamera(dt);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) gl.clearColor(0.078, 0.071, 0.063, 1.0); // #141210 dark stage
    else gl.clearColor(0.890, 0.878, 0.863, 1.0); // #e3e0dc BillCafe3D warm stage
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.uniformMatrix4fv(LOC.uMVP, false, cam.mvp);
    gl.uniform3fv(LOC.uCamPos, cam.eye);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    bindAndDraw(staticOpaqueBuf.buf, staticOpaqueBuf.count);

    const dynData = buildDynamicMesh();
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
    bindAndDraw(dynBuf, dynData.length / 10);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    bindAndDraw(staticGlassBuf.buf, staticGlassBuf.count);
    gl.depthMask(true);

    renderHUD();
    requestAnimationFrame(animate);
  }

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
      cam.tPitch = Math.max(state.playerMode ? 0.12 : 0.18, Math.min(state.playerMode ? 1.25 : 1.42, cam.tPitch + dy * 0.0055));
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
    if (!state.walkMode) {
      const minD = state.playerMode ? 6 : 10;
      const maxD = state.playerMode ? 45 : 190;
      cam.tDist = Math.max(minD, Math.min(maxD, cam.tDist + e.deltaY * 0.03));
    }
  }, { passive: false });

  function setCameraPreset(preset) {
    if (state.walkMode) toggleWalkMode(false);
    if (state.playerMode) setPlayerMode(false);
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
      const active = !state.walkMode && !state.playerMode && b.dataset.cam === state.activeCam;
      b.className = `cam-btn bc-zoom-btn${active ? ' active' : ''}`;
    });
  }

  function setPlayerMode(force) {
    state.playerMode = typeof force === 'boolean' ? force : !state.playerMode;
    if (state.playerMode) {
      if (state.walkMode) {
        player.x = cam.fpX; player.z = cam.fpZ;
        player.facing = Math.atan2(-Math.sin(cam.fpYaw), Math.cos(cam.fpYaw));
      }
      state.walkMode = false;
      state.activeCam = 'player';
      const walkBtn = document.getElementById('btn-walk');
      walkBtn.textContent = '🚶';
      walkBtn.title = 'Chế độ đi bộ (góc nhìn thứ 1)';
      walkBtn.className = 'bc-zoom-btn';
      cam.tTx = player.x; cam.tTy = 1.0; cam.tTz = player.z;
      cam.tDist = Math.max(6, Math.min(24, cam.tDist > 24 ? 13 : cam.tDist));
      cam.tPitch = Math.max(0.12, Math.min(1.25, cam.tPitch));
    }
    const btn = document.getElementById('btn-player');
    btn.className = state.playerMode ? 'bc-zoom-btn active' : 'bc-zoom-btn';
    updateCamButtons();
    updateInteractPrompt();
  }

  function toggleWalkMode(force) {
    state.walkMode = typeof force === 'boolean' ? force : !state.walkMode;
    const btn = document.getElementById('btn-walk');
    if (state.walkMode) {
      if (state.playerMode) setPlayerMode(false);
      cam.fpX = player.x; cam.fpY = 1.65; cam.fpZ = player.z;
      cam.fpYaw = Math.atan2(-Math.sin(player.facing), Math.cos(player.facing));
      cam.fpPitch = -0.04;
      btn.textContent = '🚪';
      btn.title = 'Thoát chế độ đi bộ (Esc)';
      btn.className = 'bc-zoom-btn active';
    } else {
      player.x = cam.fpX; player.z = cam.fpZ;
      player.facing = Math.atan2(-Math.sin(cam.fpYaw), Math.cos(cam.fpYaw));
      btn.textContent = '🚶';
      btn.title = 'Chế độ đi bộ (góc nhìn thứ 1)';
      btn.className = 'bc-zoom-btn';
    }
    updateCamButtons();
    updateInteractPrompt();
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

