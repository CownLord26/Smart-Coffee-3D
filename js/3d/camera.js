  // =========================================================================
  // 6. CAMERA, MATRICES & 2D PROJECTED FLOATING PILLS
  // =========================================================================
  const cam = {
    yaw: 0.48, pitch: 0.56, dist: 48,
    tx: 0, ty: 0.4, tz: 1.5,
    tYaw: 0.48, tPitch: 0.56, tDist: 48,
    tTx: 0, tTy: 0.4, tTz: 1.5,
    fpX: 0, fpY: 1.65, fpZ: 3.1,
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
  window.addEventListener('keydown', e => {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'SELECT')) return;
    keys[e.code] = true;
    if (e.code === 'Escape' && state.walkMode) toggleWalkMode(false);
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  function updateCamera(dt) {
    if (state.walkMode) {
      const spd = (keys['ShiftLeft'] || keys['ShiftRight'] ? 9.5 : 5.0) * dt;
      const fwdX = Math.sin(cam.fpYaw), fwdZ = Math.cos(cam.fpYaw);
      const rgtX = -Math.cos(cam.fpYaw), rgtZ = Math.sin(cam.fpYaw);
      if (keys['KeyW'] || keys['ArrowUp'])    { cam.fpX += fwdX * spd; cam.fpZ += fwdZ * spd; }
      if (keys['KeyS'] || keys['ArrowDown'])  { cam.fpX -= fwdX * spd; cam.fpZ -= fwdZ * spd; }
      if (keys['KeyA'] || keys['ArrowLeft'])  { cam.fpX -= rgtX * spd; cam.fpZ -= rgtZ * spd; }
      if (keys['KeyD'] || keys['ArrowRight']) { cam.fpX += rgtX * spd; cam.fpZ += rgtZ * spd; }
      cam.fpX = Math.max(-17.2, Math.min(17.2, cam.fpX));
      cam.fpZ = Math.max(-11.2, Math.min(11.2, cam.fpZ));
      const ex = cam.fpX, ey = cam.fpY, ez = cam.fpZ;
      const tx = ex + Math.sin(cam.fpYaw)*Math.cos(cam.fpPitch);
      const ty = ey + Math.sin(cam.fpPitch);
      const tz = ez + Math.cos(cam.fpYaw)*Math.cos(cam.fpPitch);
      cam.eye = [ex, ey, ez];
      cam.mvp = mat4Mul(mat4Perspective(60 * Math.PI/180, cam.W/Math.max(1,cam.H), 0.2, 200), mat4LookAt(ex,ey,ez,tx,ty,tz));
    } else {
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
      cam.mvp = mat4Mul(mat4Perspective(40 * Math.PI/180, cam.W/Math.max(1,cam.H), 0.5, 220), mat4LookAt(ex,ey,ez,cam.tx,cam.ty,cam.tz));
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

    // Floor Center Emblem text cleanly in front of command desk
    const emb = project(0, 0.12, 2.0);
    if (emb && emb.w < 44) {
      hud.save();
      hud.font = `800 ${Math.max(9, Math.min(13, Math.round(240/emb.w)))}px system-ui, sans-serif`;
      hud.textAlign = 'center'; hud.textBaseline = 'middle';
      hud.fillStyle = '#0369a1';
      hud.fillText('SMART COFFEE', emb.x, emb.y);
      hud.restore();
    }

    // Coffee Bar Wall Menu Text
    const menuP = project(-12.2, 2.28, -11.75);
    if (menuP && menuP.w < 46) {
      hud.save();
      hud.font = `700 ${Math.max(9, Math.min(14, Math.round(220/menuP.w)))}px system-ui, sans-serif`;
      hud.textAlign = 'center'; hud.textBaseline = 'middle';
      hud.fillStyle = '#fef3c7';
      hud.fillText('ESPRESSO · LATTE · COLD BREW · BẠC XỈU', menuP.x, menuP.y);
      hud.restore();
    }

    // Update hitboxes & draw floating frosted pill for Selected Agent, HITL-waiting Agents + Lead Agents
    for (const s of STAFF) {
      const hit = project(s.x, 0.95, s.z);
      s.screenHit = hit ? { x: hit.x, y: hit.y, r: Math.max(18, Math.min(44, 420 / hit.w)), w: hit.w } : null;
      const isSel = s.id === state.selectedAgentId;
      const hasPending = db.approvals.some(ap => ap.status === 'pending' && ap.agent === s.id);
      const showPill = isSel || hasPending || (s.isLead && (cam.dist < 32 || state.walkMode));
      if (!showPill) continue;
      const sp = project(s.x, 2.08, s.z);
      if (!sp || sp.w > 58) continue;
      hud.save();
      const label = hasPending
        ? `⏳ Chờ duyệt · ${s.short}`
        : (isSel ? `AI · ${s.short} · ${s.status}` : `${s.icon} ${s.short}`);
      hud.font = `${isSel || hasPending ? '700' : '600'} 12px system-ui, sans-serif`;
      const tw = hud.measureText(label).width;
      const pw = tw + 20, ph = 24;
      hud.fillStyle = hasPending ? '#fef3c7' : (isSel ? 'rgba(255,255,255,0.96)' : 'rgba(241,245,249,0.88)');
      hud.strokeStyle = hasPending ? '#f59e0b' : (isSel ? '#0ea5e9' : s.color);
      hud.lineWidth = isSel || hasPending ? 2 : 1.2;
      roundRect(hud, sp.x - pw*0.5, sp.y - ph*0.5, pw, ph, 12);
      hud.fill(); hud.stroke();
      hud.fillStyle = hasPending ? '#92400e' : '#0f172a';
      hud.textAlign = 'center'; hud.textBaseline = 'middle';
      hud.fillText(label, sp.x, sp.y + 0.5);
      hud.restore();
    }
  }
