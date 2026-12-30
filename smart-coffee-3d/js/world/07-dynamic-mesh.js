// SMART COFFEE 3D - world/07-dynamic-mesh.js
// Mesh dong: nhan vat chibi, cua tu dong, telemetry
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // Cua tu dong o loi vao quan (z = 12.15): hai canh kinh truot sang hai ben
  // khi co nguoi lai gan. Mau kinh giu nguyen trang cu #bfe0ee, alpha 0.35.
  let entranceDoorOpen = 0, entranceDoorLast = null;
  function drawEntranceDoor(D, t) {
    const dt = entranceDoorLast === null ? 0 : Math.min(0.05, Math.max(0, t - entranceDoorLast));
    entranceDoorLast = t;
    const actors = [player, ...STAFF,
      ...(typeof FULFILL !== 'undefined' ? [...FULFILL.customers, ...FULFILL.shippers] : [])];
    const near = actors.some(a => a && Math.hypot(a.x, a.z - 12.15) < 2.6);
    const target = near ? 1 : 0, speed = near ? 3.2 : 2.2;
    entranceDoorOpen += Math.sign(target - entranceDoorOpen) *
      Math.min(Math.abs(target - entranceDoorOpen), speed * dt);
    const slide = entranceDoorOpen * 1.08, dz = 11.94;   // ray trong, truot sau tru cua
    for (const side of [-1, 1]) {
      const cx = side * (0.575 + slide);
      D.box(cx, 1.3, dz, 1.15, 2.5, 0.06, '#bfe0ee', { alpha: 0.35 });
      D.box(cx, 2.52, dz, 1.19, 0.1, 0.1, '#6b4423');
      D.box(cx, 0.08, dz, 1.19, 0.12, 0.1, '#6b4423');
      D.box(cx - side * 0.55, 1.3, dz, 0.08, 2.5, 0.1, '#6b4423');
      D.box(cx + side * 0.55, 1.3, dz, 0.08, 2.5, 0.1, '#6b4423');
      D.box(cx, 1.05, dz, 1.15, 0.07, 0.09, '#6b4423');
    }
    // Mat cam bien tren ray, den xanh khi dang mo, do khi dong
    D.box(0, 2.68, 12.15, 0.34, 0.12, 0.16, '#2b2622');
    D.sphere(0, 2.68, 12.26, 0.045, 4, 6, near ? '#2effa3' : '#ff5650', { emissive: true });
  }

  // Build Cute Rounded Chibi 3D Characters + Concentric Selection Ring + Data Packets!
  function buildDynamicMesh() {
    const D = new MeshBuilder();
    const t = state.time;

    for (const s of STAFF) {
      const isSel = state.selectedAgentId === s.id;
      const isWalk = !!s.walking || !!s.handoverWalking;
      const stride = isWalk ? Math.sin(s.walkPhase || t * 8.0) * 0.22 : 0;
      const bob = isWalk ? Math.abs(Math.sin(s.walkPhase || t * 8.0)) * 0.08 : Math.sin(t * 2.6 + s.x) * 0.025;
      const yOff = s.seated ? -0.24 : 0;
      const rot = s.facing;
      const cr = Math.cos(rot), sr = Math.sin(rot);

      // Subtle role ring on floor
      if (isSel) {
        const pulse = Math.sin(t * 5) * 0.06;
        D.ring(s.x, 0.06, s.z, 0.56 + pulse, 0.72 + pulse, 24, s.color || '#8b4a1f', { emissive: true });
      } else {
        D.ring(s.x, 0.05, s.z, 0.44, 0.50, 18, s.color || '#64748b', { emissive: true });
      }

      // Legs
      if (!s.seated) {
        D.cylinder(s.x - 0.13*cr - stride*sr, 0.30 + bob, s.z - 0.13*sr + stride*cr, 0.09, 0.56, 8, '#1e293b');
        D.cylinder(s.x + 0.13*cr + stride*sr, 0.30 + bob, s.z + 0.13*sr - stride*cr, 0.09, 0.56, 8, '#1e293b');
      } else {
        D.box(s.x, 0.42, s.z, 0.42, 0.22, 0.42, '#1e293b', { rotY: rot });
      }

      // Rounded Chibi Body / Uniform
      D.cylinder(s.x, 0.84 + yOff + bob, s.z, 0.26, 0.56, 10, s.outfit, { top: s.color });
      // Arms: dang ban giao thi hai tay dua ra truoc do lay do, khong danh tay.
      if (s.carryPose) {
        const carryFx = -Math.sin(rot), carryFz = Math.cos(rot);
        const handY = s.seated ? 0.80 : 0.98;
        for (const side of [-1, 1]) {
          D.cylinder(s.x + side * 0.29 * cr + carryFx * 0.30, handY - 0.14, s.z + side * 0.29 * sr + carryFz * 0.30, 0.08, 0.42, 7, s.outfit);
          D.sphere(s.x + side * 0.24 * cr + carryFx * 0.48, handY - 0.03, s.z + side * 0.24 * sr + carryFz * 0.48, 0.075, 4, 7, '#fde2c4');
        }
      } else {
        const armSwing = isWalk ? -stride * 0.8 : Math.sin(t * 4.5 + s.z) * 0.05;
        D.cylinder(s.x - 0.31*cr, 0.84 + yOff + bob + armSwing, s.z - 0.31*sr, 0.08, 0.42, 7, s.outfit);
        D.cylinder(s.x + 0.31*cr, 0.84 + yOff + bob - armSwing, s.z + 0.31*sr, 0.08, 0.42, 7, s.outfit);
      }

      // Cute Smooth Rounded Chibi Head!
      D.sphere(s.x, 1.38 + yOff + bob, s.z, 0.29, 7, 12, '#fde2c4');
      // Hair Cap
      D.sphere(s.x, 1.48 + yOff + bob, s.z - Math.cos(rot)*0.04, 0.27, 5, 10, s.hair);
      // Cute Expressive Eyes (facing local +Z: (-sin, 0, cos))
      const fx = -Math.sin(rot) * 0.26, fz = Math.cos(rot) * 0.26;
      const ex = Math.cos(rot) * 0.09, ez = Math.sin(rot) * 0.09;
      D.sphere(s.x + fx + ex, 1.38 + yOff + bob, s.z + fz + ez, 0.04, 4, 6, '#0f172a');
      D.sphere(s.x + fx - ex, 1.38 + yOff + bob, s.z + fz - ez, 0.04, 4, 6, '#0f172a');
    }

    // Player character: yellow outfit + orange ring, distinct from every NPC
    if (!state.walkMode) {
      const pStride = player.moving ? Math.sin(player.walkPhase) * 0.24 : 0;
      const pBob = player.moving ? Math.abs(Math.sin(player.walkPhase)) * 0.09 : Math.sin(t * 2.6) * 0.025;
      const pRot = player.facing, pCr = Math.cos(pRot), pSr = Math.sin(pRot);
      const pulse = Math.sin(t * 5) * 0.06;
      D.ring(player.x, 0.07, player.z, 0.52 + pulse, 0.68 + pulse, 28, '#f97316', { emissive: true });
      D.cylinder(player.x - 0.13*pCr - pStride*pSr, 0.30 + pBob, player.z - 0.13*pSr + pStride*pCr, 0.09, 0.56, 8, '#7c2d12');
      D.cylinder(player.x + 0.13*pCr + pStride*pSr, 0.30 + pBob, player.z + 0.13*pSr - pStride*pCr, 0.09, 0.56, 8, '#7c2d12');
      D.cylinder(player.x, 0.84 + pBob, player.z, 0.27, 0.58, 10, '#f59e0b', { top: '#fbbf24' });
      const pArm = player.moving ? -pStride * 0.85 : Math.sin(t * 4.5) * 0.05;
      D.cylinder(player.x - 0.32*pCr, 0.84 + pBob + pArm, player.z - 0.32*pSr, 0.08, 0.44, 7, '#d97706');
      D.cylinder(player.x + 0.32*pCr, 0.84 + pBob - pArm, player.z + 0.32*pSr, 0.08, 0.44, 7, '#d97706');
      // Backpack behind the body (opposite the facing direction)
      D.box(player.x + Math.sin(pRot) * 0.30, 0.92 + pBob, player.z - Math.cos(pRot) * 0.30, 0.42, 0.52, 0.2, '#0369a1', { rotY: pRot });
      D.sphere(player.x, 1.40 + pBob, player.z, 0.30, 7, 12, '#fde2c4');
      D.sphere(player.x, 1.52 + pBob, player.z - Math.cos(pRot) * 0.04, 0.28, 5, 10, '#111827');
      const pFx = -Math.sin(pRot) * 0.27, pFz = Math.cos(pRot) * 0.27;
      const pEx = Math.cos(pRot) * 0.09, pEz = Math.sin(pRot) * 0.09;
      D.sphere(player.x + pFx + pEx, 1.40 + pBob, player.z + pFz + pEz, 0.04, 4, 6, '#0f172a');
      D.sphere(player.x + pFx - pEx, 1.40 + pBob, player.z + pFz - pEz, 0.04, 4, 6, '#0f172a');
    }

    // === DIGITAL TWIN LIVE 3D TELEMETRY ===
    // 1. Shop sign: 12 orbiting branch nodes synced live!
    for (let i = 0; i < 12; i++) {
      const ang = t * 0.45 + (i / 12) * Math.PI * 2;
      const hx = Math.cos(ang) * 3.4;
      const hz = 12.62;
      const hy = 3.95 + Math.sin(ang) * 0.38;
      const bCol = i === 0 ? '#f59e0b' : (i === 1 ? '#0ea5e9' : '#10b981');
      D.sphere(hx, hy, hz, 0.11, 5, 7, bCol, { emissive: true });
    }
    // 2. KV3 Kho Hạt: Live Arabica Stock Gauge Pillar driven directly by db.inventory[0].stock!
    const stockPct = Math.max(0.08, Math.min(1.0, db.inventory[0].stock / 80));
    const stockH = 0.25 + stockPct * 2.1;
    const stockCol = db.inventory[0].stock < 25 ? '#ef4444' : (db.inventory[0].stock < 38 ? '#f59e0b' : '#10b981');
    D.cylinder(8.7, 0.08, -10.4, 0.34, 0.10, 12, '#334155');
    D.cylinder(8.7, 0.13 + stockH * 0.45, -10.4, 0.24, stockH * 0.9, 12, stockCol, { emissive: true });
    // 3. KV2 Espresso Machines: Rising coffee steam puffs & IoT green status LEDs
    for (const mz of [-7.5, -3.5]) {
      D.sphere(-14.18, 1.98, mz, 0.075, 4, 6, Math.sin(t * 3 + mz) > -0.3 ? '#10b981' : '#34d399', { emissive: true });
      for (let p = 0; p < 2; p++) {
        const ph = (t * 0.65 + p * 0.5 + mz * 0.1) % 1.0;
        const sz = mz + Math.sin(ph * 6 + p) * 0.3;
        const sy = 2.0 + ph * 1.0;
        D.sphere(-14.5, sy, sz, 0.12 * (1 - ph * 0.45), 4, 6, '#f8fafc', { emissive: true });
      }
    }
    // 4. KV7 IoT Server Racks: Live pulsing telemetry beacons
    for (let i = 0; i < 3; i++) {
      const sz = 3.0 + i * 0.5;
      const blink = Math.sin(t * 4.5 + i * 1.7) > 0;
      D.sphere(17.45, 2.72, sz, 0.11, 5, 7, blink ? '#22d3ee' : '#0284c7', { emissive: true });
    }

    // Warehouse auto-sliding doors (shop/14-fulfillment.js) + shippers, customers & trucks
    if (typeof drawWarehouseDoors === 'function') drawWarehouseDoors(D);
    if (typeof drawFulfillmentMeshes === 'function') drawFulfillmentMeshes(D);

    drawEntranceDoor(D, t);
    drawCity(D, state.time);

    return D.toFloat32();
  }

