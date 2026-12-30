// SMART COFFEE 3D - view/08-camera-hud.js
// Camera, di chuyen nhan vat, tuong tac, HUD 2D
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 6. CAMERA, MATRICES & 2D PROJECTED FLOATING PILLS
  // =========================================================================
  const cam = {
    yaw: 0, pitch: 0.48, dist: 13,
    tx: player.x, ty: 1.0, tz: player.z,
    tYaw: 0, tPitch: 0.48, tDist: 13,
    tTx: player.x, tTy: 1.0, tTz: player.z,
    fpX: player.x, fpY: 1.65, fpZ: player.z,
    fpYaw: Math.PI, fpPitch: -0.04,
    eye: [20, 24, 30],
    mvp: new Float32Array(16),
    W: 900, H: 700
  };

  function mat4Perspective(fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy * 0.5), nf = 1.0 / (near - far);
    const out = new Float32Array(16);
    out[0] = f / aspect; out[5] = f;
    out[10] = (far + near) * nf; out[11] = -1;
    out[14] = (2 * far * near) * nf;
    return out;
  }

  function mat4LookAt(ex, ey, ez, tx, ty, tz) {
    let zx = ex - tx, zy = ey - ty, zz = ez - tz;
    let zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    let xx = zz, xy = 0, xz = -zx;
    let xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    const out = new Float32Array(16);
    out[0]=xx; out[1]=yx; out[2]=zx; out[3]=0;
    out[4]=xy; out[5]=yy; out[6]=zy; out[7]=0;
    out[8]=xz; out[9]=yz; out[10]=zz; out[11]=0;
    out[12]=-(xx*ex+xy*ey+xz*ez);
    out[13]=-(yx*ex+yy*ey+yz*ez);
    out[14]=-(zx*ex+zy*ey+zz*ez);
    out[15]=1;
    return out;
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      }
    }
    return out;
  }

  function project(wx, wy, wz) {
    const m = cam.mvp;
    const cx = m[0]*wx + m[4]*wy + m[8]*wz + m[12];
    const cy = m[1]*wx + m[5]*wy + m[9]*wz + m[13];
    const cw = m[3]*wx + m[7]*wy + m[11]*wz + m[15];
    if (cw <= 0.25) return null;
    return { x: (cx / cw * 0.5 + 0.5) * cam.W, y: (0.5 - cy / cw * 0.5) * cam.H, w: cw };
  }

  const keys = {};
  function isTypingTarget() {
    const el = document.activeElement;
    return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
  }
  window.addEventListener('keydown', e => {
    if (isTypingTarget()) return;
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'Escape' && state.walkMode) toggleWalkMode(false);
    else if (e.code === 'KeyE' && state.playerMode && !e.repeat) handleInteract();
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  let currentInteract = null;
  function nearestInteract() {
    const candidates = [];
    const counterDist = Math.hypot(player.x + 13.2, player.z - 0.6);
    if (counterDist < 2.5) candidates.push({ dist: counterDist, label: 'Nhấn E để mở đặt món', action: () => { if (typeof openShopSection === 'function') openShopSection('takeaway'); } });
    for (const tb of CAFE_TABLES) {
      const d = Math.hypot(player.x - tb.x, player.z - tb.z);
      if (d < 2.3) candidates.push({ dist: d, label: `Nhấn E để xem bàn ${tb.id} · ${tb.status}`, action: () => addWorkflowLog('orch', 'pos_lead', `Bàn ${tb.id} đang ${tb.status.toLowerCase()}. Gọi món tại bàn sẽ được nối ở giai đoạn 3.`, null) });
    }
    for (const s of STAFF) {
      const d = Math.hypot(player.x - s.x, player.z - s.z);
      if (d < 2.3) candidates.push({ dist: d, label: `Nhấn E để xem hồ sơ ${s.short}`, action: () => selectAgent(s.id, false) });
    }
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  }
  function updateInteractPrompt() {
    const el = document.getElementById('interact-prompt');
    const opsEl = document.getElementById('ops-modal');
    const modalOpen = opsEl ? !opsEl.classList.contains('hidden') : false;
    currentInteract = (state.playerMode && !state.walkMode && !modalOpen) ? nearestInteract() : null;
    if (currentInteract) {
      el.textContent = currentInteract.label;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }
  function handleInteract() {
    if (currentInteract) currentInteract.action();
  }
  function updatePlayer(dt) {
    const opsEl = document.getElementById('ops-modal');
    const modalOpen = opsEl ? !opsEl.classList.contains('hidden') : false;
    if (!state.playerMode || state.walkMode || isTypingTarget() || modalOpen) {
      player.moving = false;
      updateInteractPrompt();
      return;
    }
    let ix = 0, iz = 0;
    if (keys['KeyW'] || keys['ArrowUp']) iz += 1;
    if (keys['KeyS'] || keys['ArrowDown']) iz -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (ix !== 0 || iz !== 0) {
      const len = Math.hypot(ix, iz);
      ix /= len; iz /= len;
      // Camera sits at target + (sin yaw, cos yaw), so W moves away from camera.
      const fwdX = -Math.sin(cam.yaw), fwdZ = -Math.cos(cam.yaw);
      const rgtX = Math.cos(cam.yaw), rgtZ = -Math.sin(cam.yaw);
      const dx = fwdX * iz + rgtX * ix;
      const dz = fwdZ * iz + rgtZ * ix;
      const targetFacing = Math.atan2(-dx, dz);
      let diff = targetFacing - player.facing;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      player.facing += diff * Math.min(1, dt * 12);
      const running = keys['ShiftLeft'] || keys['ShiftRight'];
      const speed = running ? 7.6 : 4.3;
      moveWithCollision(player, dx * speed * dt, dz * speed * dt);
      player.moving = true;
      player.walkPhase += dt * (running ? 11.5 : 8.5);
    } else {
      player.moving = false;
    }
    updateInteractPrompt();
  }

  function updateCamera(dt) {
    if (state.walkMode) {
      const spd = (keys['ShiftLeft'] || keys['ShiftRight'] ? 9.5 : 5.0) * dt;
      const fwdX = Math.sin(cam.fpYaw), fwdZ = Math.cos(cam.fpYaw);
      const rgtX = -Math.cos(cam.fpYaw), rgtZ = Math.sin(cam.fpYaw);
      let mdx = 0, mdz = 0;
      if (keys['KeyW'] || keys['ArrowUp'])    { mdx += fwdX * spd; mdz += fwdZ * spd; }
      if (keys['KeyS'] || keys['ArrowDown'])  { mdx -= fwdX * spd; mdz -= fwdZ * spd; }
      if (keys['KeyA'] || keys['ArrowLeft'])  { mdx -= rgtX * spd; mdz -= rgtZ * spd; }
      if (keys['KeyD'] || keys['ArrowRight']) { mdx += rgtX * spd; mdz += rgtZ * spd; }
      if (!collidesAt(cam.fpX + mdx, cam.fpZ)) cam.fpX += mdx;
      if (!collidesAt(cam.fpX, cam.fpZ + mdz)) cam.fpZ += mdz;
      cam.fpX = Math.max(-30.5, Math.min(30.5, cam.fpX));
      cam.fpZ = Math.max(-25.5, Math.min(27.5, cam.fpZ));
      const ex = cam.fpX, ey = cam.fpY, ez = cam.fpZ;
      const tx = ex + Math.sin(cam.fpYaw)*Math.cos(cam.fpPitch);
      const ty = ey + Math.sin(cam.fpPitch);
      const tz = ez + Math.cos(cam.fpYaw)*Math.cos(cam.fpPitch);
      cam.eye = [ex, ey, ez];
      cam.mvp = mat4Mul(mat4Perspective(60 * Math.PI/180, cam.W/Math.max(1,cam.H), 0.2, 450), mat4LookAt(ex,ey,ez,tx,ty,tz));
    } else {
      if (state.playerMode) { cam.tTx = player.x; cam.tTy = 1.0; cam.tTz = player.z; }
      const ease = 1 - Math.pow(0.001, dt);
      cam.yaw += (cam.tYaw - cam.yaw) * ease;
      cam.pitch += (cam.tPitch - cam.pitch) * ease;
      cam.dist += (cam.tDist - cam.dist) * ease;
      cam.tx += (cam.tTx - cam.tx) * ease;
      cam.ty += (cam.tTy - cam.ty) * ease;
      cam.tz += (cam.tTz - cam.tz) * ease;
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const ex = cam.tx + cam.dist * cp * Math.sin(cam.yaw);
      const ey = cam.ty + cam.dist * sp;
      const ez = cam.tz + cam.dist * cp * Math.cos(cam.yaw);
      cam.eye = [ex, ey, ez];
      cam.mvp = mat4Mul(mat4Perspective(40 * Math.PI/180, cam.W/Math.max(1,cam.H), 0.5, 600), mat4LookAt(ex,ey,ez,cam.tx,cam.ty,cam.tz));
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x+r, y); c.arcTo(x+w, y, x+w, y+h, r);
    c.arcTo(x+w, y+h, x, y+h, r); c.arcTo(x, y+h, x, y, r);
    c.arcTo(x, y, x+w, y, r); c.closePath();
  }

  function renderHUD() {
    hud.clearRect(0, 0, cam.W, cam.H);

    // Shop sign text on the storefront board
    const emb = project(0, 3.95, 12.55);
    if (emb && emb.w < 60) {
      hud.save();
      hud.font = `800 ${Math.max(10, Math.min(26, Math.round(620/emb.w)))}px system-ui, sans-serif`;
      hud.textAlign = 'center'; hud.textBaseline = 'middle';
      hud.fillStyle = '#1f4d3a';
      hud.fillText('☕ SMART COFFEE', emb.x, emb.y);
      hud.restore();
    }

    // Chalk menu board text above the back bar
    const menuP = project(-17.8, 3.0, -3.6);
    if (menuP && menuP.w < 46) {
      hud.save();
      hud.font = `700 ${Math.max(9, Math.min(14, Math.round(220/menuP.w)))}px system-ui, sans-serif`;
      hud.textAlign = 'center'; hud.textBaseline = 'middle';
      hud.fillStyle = '#fef3c7';
      hud.fillText('MENU · ESPRESSO · LATTE · BẠC XỈU', menuP.x, menuP.y);
      hud.restore();
    }

    // Overhead name labels removed for all characters (player, staff, customers, shippers).
    // Keep hitboxes quietly so clicking staff in 3D still works if needed.
    for (const s of STAFF) {
      const hit = project(s.x, 0.95, s.z);
      s.screenHit = hit ? { x: hit.x, y: hit.y, r: Math.max(18, Math.min(44, 420 / hit.w)), w: hit.w } : null;
    }

    if (typeof renderFulfillmentHUD === 'function') renderFulfillmentHUD();
  }

