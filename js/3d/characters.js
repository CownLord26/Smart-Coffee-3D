
  // Build Cute Rounded Chibi 3D Characters + Concentric Selection Ring + Data Packets!
  function buildDynamicMesh() {
    const D = new MeshBuilder();
    const t = state.time;

    for (const s of STAFF) {
      const isSel = state.selectedAgentId === s.id;
      const isWalk = !!s.path || (s.visit && s.visit.phase !== 'wait');
      const hasPending = db.approvals.some(ap => ap.status === 'pending' && ap.agent === s.id);
      const stride = isWalk ? Math.sin(t * 7.8 + s.x) * 0.22 : 0;
      const bob = isWalk ? Math.abs(Math.sin(t * 7.8 + s.x)) * 0.08 : Math.sin(t * 2.6 + s.x) * 0.025;
      const yOff = s.seated ? -0.24 : 0;
      const rot = s.facing;
      const cr = Math.cos(rot), sr = Math.sin(rot);

      // NOVA-style glowing Gold + Cyan Concentric Floor Ring for Selected Agent!
      if (isSel) {
        const pulse = Math.sin(t * 5) * 0.08;
        D.ring(s.x, 0.06, s.z, 0.65 + pulse, 0.86 + pulse, 28, '#f59e0b', { emissive: true });
        D.ring(s.x, 0.06, s.z, 0.98 + pulse, 1.12 + pulse, 28, '#38bdf8', { emissive: true });
      } else if (hasPending) {
        // Human-in-the-loop pulsing amber alert ring around agent awaiting approval!
        const pulse = Math.sin(t * 6.5) * 0.10;
        D.ring(s.x, 0.07, s.z, 0.62 + pulse, 0.84 + pulse, 24, '#f59e0b', { emissive: true });
      } else if (s.isLead) {
        D.ring(s.x, 0.05, s.z, 0.56, 0.64, 20, s.color, { emissive: true });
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
      // Arms
      const armSwing = isWalk ? -stride * 0.8 : Math.sin(t * 4.5 + s.z) * 0.05;
      D.cylinder(s.x - 0.31*cr, 0.84 + yOff + bob + armSwing, s.z - 0.31*sr, 0.08, 0.42, 7, s.outfit);
      D.cylinder(s.x + 0.31*cr, 0.84 + yOff + bob - armSwing, s.z + 0.31*sr, 0.08, 0.42, 7, s.outfit);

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

    // === DIGITAL TWIN LIVE 3D TELEMETRY ===
    // 1. KV1 Central Hub: 12 orbiting holographic branch nodes synced live!
    for (let i = 0; i < 12; i++) {
      const ang = t * 0.45 + (i / 12) * Math.PI * 2;
      const hx = Math.cos(ang) * 1.48;
      const hz = 2.0 + Math.sin(ang) * 1.48;
      const hy = 0.55 + Math.sin(t * 2.4 + i) * 0.08;
      const bCol = i === 0 ? '#f59e0b' : (i === 1 ? '#0ea5e9' : '#10b981');
      D.sphere(hx, hy, hz, 0.11, 5, 7, bCol, { emissive: true });
    }
    // 2. KV3 Kho Hạt: Live Arabica Stock Gauge Pillar driven directly by db.inventory[0].stock!
    const stockPct = Math.max(0.08, Math.min(1.0, db.inventory[0].stock / 80));
    const stockH = 0.25 + stockPct * 2.1;
    const stockCol = db.inventory[0].stock < 25 ? '#ef4444' : (db.inventory[0].stock < 38 ? '#f59e0b' : '#10b981');
    D.cylinder(-4.1, 2.38, -5.8, 0.34, 0.10, 12, '#334155');
    D.cylinder(-4.1, 2.43 + stockH * 0.45, -5.8, 0.24, stockH * 0.9, 12, stockCol, { emissive: true });
    // 3. KV2 Espresso Machines: Rising coffee steam puffs & IoT green status LEDs
    for (const ex of [-14.4, -10.8]) {
      D.sphere(ex, 1.84, -9.2, 0.075, 4, 6, Math.sin(t * 3 + ex) > -0.3 ? '#10b981' : '#34d399', { emissive: true });
      for (let p = 0; p < 2; p++) {
        const ph = (t * 0.65 + p * 0.5 + ex * 0.1) % 1.0;
        const sx = ex + Math.sin(ph * 6 + p) * 0.16;
        const sy = 1.9 + ph * 1.15;
        D.sphere(sx, sy, -9.55, 0.12 * (1 - ph * 0.45), 4, 6, '#f8fafc', { emissive: true });
      }
    }
    // 4. KV7 IoT Server Racks: Live pulsing telemetry beacons
    for (let i = 0; i < 3; i++) {
      const sz = 5.4 + i * 2.1;
      const blink = Math.sin(t * 4.5 + i * 1.7) > 0;
      D.sphere(16.9, 2.86, sz, 0.11, 5, 7, blink ? '#22d3ee' : '#0284c7', { emissive: true });
    }

    // Glowing 3D Data Orbs flying between departments!
    for (const p of state.packets) {
      const mx = (p.fx + p.tx) * 0.5, mz = (p.fz + p.tz) * 0.5, my = 4.2;
      for (let k = 0; k < 3; k++) {
        const uk = Math.max(0, Math.min(1, p.t - k * 0.045));
        const ik = 1 - uk;
        const px = ik*ik*p.fx + 2*ik*uk*mx + uk*uk*p.tx;
        const py = ik*ik*1.8  + 2*ik*uk*my + uk*uk*1.8;
        const pz = ik*ik*p.fz + 2*ik*uk*mz + uk*uk*p.tz;
        D.sphere(px, py, pz, 0.24 - k * 0.06, 5, 8, k === 0 ? '#ffffff' : p.color, { emissive: true });
      }
    }

    return D.toFloat32();
  }
