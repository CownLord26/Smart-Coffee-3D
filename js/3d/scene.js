  // =========================================================================
  // 5. BUILD NOVA-POLISH 3D SMART COFFEE ARCHITECTURAL DIORAMA (7 ZONES)
  // =========================================================================
  const staticOpaque = new MeshBuilder();
  const staticGlass = new MeshBuilder();

  function buildSceneGeometry() {
    const O = staticOpaque;
    const G = staticGlass;

    // 1. Lush Sunny Garden Campus, Courtyard, Ornamental Trees, Hedges, Patio & Pond!
    // Outer park lawn & manicured inner grass garden
    O.box(0, -0.68, 0, 240, 0.4, 240, '#69a152');
    O.box(0, -0.46, 0, 68, 0.08, 54, '#7ec260', { top: '#86cb67' });
    // Warm cream stone plaza surrounding the Smart Coffee building
    O.box(0, -0.34, 0, 44.5, 0.16, 32.5, '#cbd5e1', { top: '#e7e1d6' });
    // Wooden deck terrace at South front entrance + stone walkway
    O.box(0, -0.24, 15.6, 32.0, 0.14, 5.2, '#9a6b43', { top: '#b88356' });
    O.box(0, -0.30, 22.8, 7.6, 0.12, 11.5, '#d6cfc4', { top: '#ebe5dc' });
    // Decorative stepping stones leading to garden pond
    for (let s = 0; s < 5; s++) {
      O.cylinder(20.0 + s * 1.15, -0.36, 7.2 - s * 0.6, 0.55, 0.08, 8, '#e2e8f0');
    }

    // Helper: Lush Multi-Sphere Ornamental Tree (Green / Blossom / Golden / Cypress)
    function gardenTree(tx, tz, type = 'green', scale = 1.0) {
      // Stone tree-bed curb + soil
      O.cylinder(tx, -0.26, tz, 1.15 * scale, 0.22, 10, '#cbd5e1', { top: '#6b4423' });
      // Trunk
      O.cylinder(tx, 1.1 * scale, tz, 0.28 * scale, 2.5 * scale, 8, '#784421');
      if (type === 'cypress') {
        O.cylinder(tx, 2.3 * scale, tz, 1.15 * scale, 1.8 * scale, 8, '#14532d', { top: '#166534' });
        O.cylinder(tx, 3.6 * scale, tz, 0.82 * scale, 1.6 * scale, 8, '#166534', { top: '#15803d' });
        O.cylinder(tx, 4.7 * scale, tz, 0.45 * scale, 1.1 * scale, 8, '#15803d', { top: '#22c55e' });
      } else {
        const pal = type === 'blossom'
          ? ['#f9a8d4', '#fbcfe8', '#fff1f2']
          : (type === 'gold'
            ? ['#d97706', '#f59e0b', '#fbbf24']
            : ['#15803d', '#16a34a', '#4ade80']);
        O.sphere(tx, 2.75 * scale, tz, 1.48 * scale, 7, 10, pal[0]);
        O.sphere(tx - 0.72 * scale, 2.45 * scale, tz + 0.48 * scale, 1.05 * scale, 6, 9, pal[1]);
        O.sphere(tx + 0.74 * scale, 2.55 * scale, tz - 0.45 * scale, 1.08 * scale, 6, 9, pal[1]);
        O.sphere(tx + 0.15 * scale, 3.55 * scale, tz + 0.18 * scale, 0.96 * scale, 6, 9, pal[2]);
      }
    }

    // Helper: Trimmed Flowering Garden Hedge Row
    function flowerHedge(x1, z1, x2, z2, flowerCol = '#fef08a') {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const midX = (x1 + x2) * 0.5, midZ = (z1 + z2) * 0.5;
      const rot = Math.atan2(x2 - x1, z2 - z1);
      // Planter box + boxwood hedge
      O.box(midX, -0.04, midZ, 1.1, 0.44, len, '#d6d3d1', { rotY: rot });
      O.box(midX, 0.42, midZ, 0.95, 0.65, len - 0.15, '#166534', { rotY: rot, top: '#16a34a' });
      // Little flower clusters along top of hedge
      const count = Math.max(3, Math.floor(len / 1.4));
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5) / count;
        const fx = x1 + (x2 - x1) * f, fz = z1 + (z2 - z1) * f;
        O.sphere(fx, 0.78, fz, 0.18, 5, 7, i % 2 === 0 ? flowerCol : '#ffffff');
      }
    }

    // Trimmed Flower Hedges hugging the outside of the building walls!
    flowerHedge(-18.8, -13.2, -3.5, -13.2, '#fde047');
    flowerHedge(3.5,   -13.2, 18.8, -13.2, '#f9a8d4');
    flowerHedge(-19.4, -11.5, -19.4, 11.5, '#ffffff');
    flowerHedge(19.4,  -11.5, 19.4,  11.5, '#fbbf24');
    flowerHedge(-18.5, 12.9,  -6.5,  12.9, '#f472b6');
    flowerHedge(6.5,   12.9,  18.5,  12.9, '#fde047');

    // 32+ Lush Ornamental Trees framing all 4 sides of the Smart Coffee HQ!
    const treeSpecs = [
      // North back garden grove
      [-24,-18,'green',1.15], [-17,-18.5,'blossom',1.0], [-10,-19,'cypress',1.15], [-3,-18.5,'green',1.2],
      [4,-19,'gold',1.05],    [11,-18.5,'green',1.15],   [18,-18.5,'cypress',1.1], [24,-18,'blossom',1.05],
      // West garden alley
      [-24.5,-11,'green',1.1], [-25,-4,'gold',0.95], [-24.5,3,'green',1.15], [-25,10,'blossom',1.0], [-24,17,'green',1.1],
      // East garden alley (framing Koi pond)
      [25,-11,'cypress',1.1], [26,-4,'green',1.15], [27,4,'blossom',1.05], [25.5,12,'green',1.1], [24,18,'gold',1.0],
      // South front entrance boulevard (kept wide open in center so front view stays unobstructed!)
      [-19,20.5,'green',1.05], [-12,21.5,'blossom',0.92], [-6.5,22,'green',0.88],
      [6.5,22,'green',0.88],   [12,21.5,'gold',0.92],     [19,20.5,'green',1.05],
      // Outer park clusters for rich 360° skyline depth
      [-31,-14,'green',1.3], [-32,6,'cypress',1.25], [32,-12,'green',1.3], [32,9,'cypress',1.2],
      [-28,-24,'green',1.25], [0,-25,'green',1.3], [28,-24,'green',1.25], [-15,-25,'gold',1.1]
    ];
    for (const [tx, tz, tp, sc] of treeSpecs) gardenTree(tx, tz, tp, sc);

    // Outdoor Coffee Garden Patio (4 Café Table Sets with Sun Umbrellas on Front Deck!)
    const patioSets = [
      { x: -12.8, z: 16.0, umb: '#d97706' },
      { x: -7.8,  z: 16.0, umb: '#059669' },
      { x: 7.8,   z: 16.0, umb: '#0284c7' },
      { x: 12.8,  z: 16.0, umb: '#d97706' }
    ];
    for (const ps of patioSets) {
      // Round wooden café table
      O.cylinder(ps.x, 0.36, ps.z, 0.12, 0.72, 8, '#334155');
      O.cylinder(ps.x, 0.74, ps.z, 0.78, 0.08, 12, '#78350f', { top: '#b87a4b' });
      // Two coffee cups on outdoor table
      O.cylinder(ps.x - 0.25, 0.86, ps.z, 0.09, 0.16, 8, '#ffffff', { top: '#78350f' });
      O.cylinder(ps.x + 0.25, 0.86, ps.z, 0.09, 0.16, 8, '#ffffff', { top: '#78350f' });
      // Outdoor chairs
      O.box(ps.x - 1.05, 0.38, ps.z, 0.48, 0.42, 0.48, '#475569');
      O.box(ps.x + 1.05, 0.38, ps.z, 0.48, 0.42, 0.48, '#475569');
      // Café Sun Umbrella pole + canopy
      O.cylinder(ps.x, 1.55, ps.z, 0.05, 2.3, 8, '#475569');
      O.cylinder(ps.x, 2.68, ps.z, 1.55, 0.22, 10, ps.umb, { top: '#fef3c7' });
    }

    // Ornamental Garden Koi Pond & Wooden Bench on East Lawn!
    O.cylinder(23.2, -0.34, 2.2, 3.2, 0.16, 18, '#94a3b8'); // Stone pond rim
    O.cylinder(23.2, -0.30, 2.2, 2.8, 0.14, 18, '#0ea5e9', { top: '#38bdf8', emissive: true }); // Clear water
    O.cylinder(22.4, -0.21, 1.6, 0.38, 0.04, 8, '#16a34a'); // Lily pad 1
    O.cylinder(24.0, -0.21, 2.7, 0.44, 0.04, 8, '#22c55e'); // Lily pad 2
    O.sphere(23.9, -0.14, 2.7, 0.13, 5, 7, '#f472b6');      // Lotus blossom
    // Decorative garden boulders + wooden bench
    O.sphere(20.6, -0.05, 0.4, 0.65, 6, 8, '#94a3b8');
    O.sphere(21.2, -0.15, -0.2, 0.45, 6, 8, '#cbd5e1');
    O.box(23.2, 0.16, -2.0, 2.4, 0.14, 0.72, '#92400e', { top: '#b45309' });
    O.box(22.2, -0.08, -2.0, 0.14, 0.45, 0.65, '#334155');
    O.box(24.2, -0.08, -2.0, 0.14, 0.45, 0.65, '#334155');

    // Warm Glowing Garden Lantern Posts flanking Entrance Walkway
    for (const [lx, lz] of [[-4.4, 18.6], [4.4, 18.6], [-4.4, 23.8], [4.4, 23.8]]) {
      O.cylinder(lx, 0.85, lz, 0.08, 2.1, 8, '#1e293b');
      O.box(lx, 1.98, lz, 0.34, 0.38, 0.34, '#fde68a', { emissive: true });
      O.box(lx, 2.22, lz, 0.44, 0.08, 0.44, '#1e293b');
    }

    // 2. Architectural Cutaway Floor Slab (36m × 24m: X in [-18, 18], Z in [-12, 12])
    O.box(0, -0.22, 0, 36.8, 0.44, 24.8, '#94a3b8', { top: '#eef2f6' });
    // Subtle crisp tile grid lines across bright office floor
    for (let x = -18; x <= 18; x += 3) O.box(x, 0.01, 0, 0.04, 0.01, 24.0, '#cbd5e1');
    for (let z = -12; z <= 12; z += 3) O.box(0, 0.01, z, 36.0, 0.01, 0.04, '#cbd5e1');

    // Subtle Accent Zone Pads on floor (clean light-architectural palette like NOVA!)
    O.box(-11.5, 0.02, -7.2, 12.6, 0.02, 9.2, '#f5ebe0'); // KV2 POS & Bar (Warm cream)
    O.box(1.5,   0.02, -7.2, 12.6, 0.02, 9.2, '#e6f4ef'); // KV3 Kho Hạt (Soft mint-stone)
    O.box(13.0,  0.02, -7.2,  9.6, 0.02, 9.2, '#ede9fe'); // KV4 Doanh thu BI (Soft lavender)
    O.box(-11.5, 0.02,  7.8, 12.6, 0.02, 8.0, '#fce7f3'); // KV5 CSKH CRM (Soft blush)
    O.box(0.5,   0.02,  7.8, 10.6, 0.02, 8.0, '#e0f2fe'); // KV6 Ca Barista (Soft sky)
    O.box(12.0,  0.02,  7.8, 11.6, 0.02, 8.0, '#e2e8f0'); // KV7 IoT & QC (Cool slate)

    // Prominent Circular Central Floor Emblem ("SMART COFFEE") placed cleanly in front of command desk!
    O.cylinder(0, 0.03, 2.0, 1.95, 0.04, 32, '#0284c7', { top: '#0ea5e9', emissive: true });
    O.cylinder(0, 0.045, 2.0, 1.68, 0.04, 32, '#f8fafc', { top: '#ffffff' });
    O.ring(0, 0.068, 2.0, 1.32, 1.46, 32, '#f59e0b', { emissive: true });

    // 3. Clean Architectural Cutaway Back Walls & Translucent Cyan Glass Partitions
    const wallCol = '#e2e8f0', wallTop = '#cbd5e1', glassTrim = '#38bdf8', steel = '#64748b';
    // Tall North Back Wall + West Back Wall
    O.box(0, 1.65, -12.1, 36.6, 3.3, 0.3, wallCol, { top: wallTop });
    O.box(-18.1, 1.65, 0, 0.3, 3.3, 24.6, wallCol, { top: wallTop });
    // Low architectural cutaway rims on East & South so interior stays 100% open & readable
    O.box(18.1, 0.45, 0, 0.24, 0.9, 24.6, wallCol, { top: wallTop });
    O.box(0, 0.35, 12.1, 36.6, 0.7, 0.24, wallCol, { top: wallTop });

    // Translucent cyan-tinted glass partition helper (Exact NOVA look!)
    function glassX(x1, x2, z, doorX = null) {
      const segs = doorX !== null ? [[x1, doorX - 1.3], [doorX + 1.3, x2]] : [[x1, x2]];
      for (const [a, b] of segs) {
        const len = b - a;
        if (len < 0.3) continue;
        const mid = (a + b) * 0.5;
        O.box(mid, 0.09, z, len, 0.18, 0.12, steel);
        O.box(mid, 2.25, z, len, 0.08, 0.10, glassTrim, { emissive: true });
        G.box(mid, 1.18, z, len, 2.1, 0.05, '#7dd3fc', { alpha: 0.24 });
        const n = Math.max(2, Math.ceil(len / 4));
        for (let i = 0; i <= n; i++) O.box(a + (len*i)/n, 1.18, z, 0.08, 2.22, 0.10, steel);
      }
    }
    function glassZ(x, z1, z2) {
      const len = z2 - z1, mid = (z1 + z2) * 0.5;
      O.box(x, 0.09, mid, 0.12, 0.18, len, steel);
      O.box(x, 2.25, mid, 0.10, 0.08, len, glassTrim, { emissive: true });
      G.box(x, 1.18, mid, 0.05, 2.1, len, '#7dd3fc', { alpha: 0.24 });
      const n = Math.max(2, Math.ceil(len / 4));
      for (let i = 0; i <= n; i++) O.box(x, 1.18, z1 + (len*i)/n, 0.10, 2.22, 0.08, steel);
    }

    // North Wing Dividers (KV2 | KV3 | KV4)
    glassZ(-5.0, -12.0, -2.5);
    glassZ(8.0, -12.0, -2.5);
    glassX(-18.0, -5.0, -2.5, -11.5);
    glassX(-5.0, 8.0, -2.5, 1.5);
    glassX(8.0, 18.0, -2.5, 13.0);

    // South Wing Dividers (KV5 | KV6 | KV7)
    glassZ(-5.0, 3.6, 12.0);
    glassZ(6.0, 3.6, 12.0);
    glassX(-18.0, -5.0, 3.6, -11.5);
    glassX(-5.0, 6.0, 3.6, 0.5);
    glassX(6.0, 18.0, 3.6, 12.0);

    // Helper: Modern Wood Desk + Dual Glowing Monitor + Colored Swivel Chair
    function desk(x, z, rotY = 0, chairCol = '#0ea5e9', scrCol = '#e0f2fe') {
      O.box(x, 0.72, z, 2.2, 0.08, 1.1, '#d9a773', { rotY, top: '#e7bc8e' });
      O.box(x - Math.cos(rotY)*0.9, 0.36, z - Math.sin(rotY)*0.9, 0.08, 0.72, 0.9, '#64748b', { rotY });
      O.box(x + Math.cos(rotY)*0.9, 0.36, z + Math.sin(rotY)*0.9, 0.08, 0.72, 0.9, '#64748b', { rotY });
      const mx = x + Math.sin(rotY)*0.22, mz = z - Math.cos(rotY)*0.22;
      O.box(mx, 1.12, mz, 1.05, 0.56, 0.07, '#1e293b', { rotY });
      O.box(mx - Math.sin(rotY)*0.04, 1.12, mz + Math.cos(rotY)*0.04, 0.94, 0.46, 0.03, scrCol, { rotY, emissive: true });
      const cx = x - Math.sin(rotY)*0.8, cz = z + Math.cos(rotY)*0.8;
      O.cylinder(cx, 0.24, cz, 0.24, 0.44, 8, '#334155');
      O.box(cx, 0.48, cz, 0.62, 0.10, 0.62, chairCol, { rotY });
      O.box(cx - Math.sin(rotY)*0.26, 0.84, cz + Math.cos(rotY)*0.26, 0.58, 0.66, 0.1, chairCol, { rotY });
    }

    // Potted Stylized Plants (Bright green round canopy like NOVA!)
    function plant(px, pz) {
      O.cylinder(px, 0.28, pz, 0.34, 0.56, 10, '#f8fafc', { top: '#78350f' });
      O.sphere(px, 0.98, pz, 0.56, 7, 10, '#16a34a');
      O.sphere(px + 0.18, 1.24, pz - 0.12, 0.36, 6, 8, '#22c55e');
    }

    // 4. KV1: TRUNG TÂM ĐIỀU HÀNH CHUỖI (Center Command Desk + Holographic Screen)
    O.box(0, 0.50, 0.8, 4.4, 1.0, 1.0, '#1e3a5f', { top: '#38bdf8' });
    O.box(0, 1.22, 0.72, 1.5, 0.6, 0.08, '#0f172a');
    O.box(0, 1.22, 0.77, 1.38, 0.5, 0.03, '#e0f2fe', { emissive: true });
    plant(-3.4, 0.6); plant(3.4, 0.6);

    // 5. KV2: QUẦY BAR & POS ĐA KÊNH (L-Bar + 2 Espresso Machines + Pastry Display + Menu Board!)
    O.box(-12.8, 0.54, -9.6, 8.6, 1.08, 1.2, '#78350f', { top: '#d9a773' });
    O.box(-16.5, 0.54, -6.6, 1.2, 1.08, 4.8, '#78350f', { top: '#d9a773' });
    for (const ex of [-14.4, -10.8]) {
      O.box(ex, 1.42, -9.6, 1.55, 0.66, 0.74, '#cbd5e1', { top: '#f8fafc' });
      O.box(ex, 1.26, -9.2, 1.25, 0.16, 0.22, '#334155');
      O.cylinder(ex - 0.3, 1.18, -9.2, 0.1, 0.16, 8, '#ffffff');
      O.cylinder(ex + 0.3, 1.18, -9.2, 0.1, 0.16, 8, '#ffffff');
    }
    // Pastry Glass Showcase & Cup Stacks
    O.box(-16.5, 1.34, -5.6, 0.9, 0.54, 1.6, '#f59e0b');
    G.box(-16.5, 1.42, -5.6, 1.02, 0.66, 1.72, '#bae6fd', { alpha: 0.35 });
    O.cylinder(-16.5, 1.25, -7.8, 0.17, 0.36, 10, '#fef3c7', { top: '#92400e' });
    // Glowing Coffee Menu Board on North Wall
    O.box(-12.2, 2.25, -11.88, 7.6, 1.35, 0.10, '#1e293b');
    O.box(-12.2, 2.25, -11.82, 7.2, 1.12, 0.04, '#92400e', { emissive: true });
    desk(-7.8, -4.5, Math.PI, '#f97316', '#ffedd5');
    plant(-16.8, -3.5);

    // 6. KV3: KHO HẠT & CHUỖI CUNG ỨNG (Open Steel Racks showing Arabica/Robusta Bags & Milk Cartons!)
    for (const rx of [-2.4, 1.4, 5.2]) {
      // Open rack back frame + 2 side posts + 3 horizontal shelf planks
      O.box(rx, 1.35, -11.52, 2.8, 2.7, 0.10, '#475569');
      O.box(rx - 1.35, 1.35, -11.05, 0.10, 2.7, 0.96, '#334155');
      O.box(rx + 1.35, 1.35, -11.05, 0.10, 2.7, 0.96, '#334155');
      for (const py of [0.32, 1.15, 1.98, 2.66]) {
        O.box(rx, py, -11.05, 2.8, 0.08, 0.96, '#64748b');
      }
      // Colorful Arabica sacks, Matcha/Robusta boxes & fresh milk crates visibly resting on open shelves!
      for (const sy of [0.64, 1.47, 2.30]) {
        O.box(rx - 0.80, sy, -10.95, 0.72, 0.52, 0.66, '#92400e', { top: '#b45309' }); // Arabica bean sack
        O.box(rx + 0.00, sy, -10.95, 0.68, 0.52, 0.66, '#10b981', { top: '#34d399' }); // Robusta / Matcha crate
        O.box(rx + 0.80, sy, -10.95, 0.68, 0.52, 0.66, '#f8fafc', { top: '#e0f2fe' }); // Fresh milk box
      }
    }
    O.box(-4.1, 1.15, -5.8, 0.95, 2.3, 2.0, '#e2e8f0', { top: '#cbd5e1' });
    G.box(-3.6, 1.2, -5.8, 0.08, 1.7, 1.65, '#38bdf8', { alpha: 0.32 });
    desk(-1.8, -8.7, 0, '#10b981', '#d1fae5');
    desk(2.6,  -8.7, 0, '#059669', '#d1fae5');
    desk(4.8,  -3.9, Math.PI, '#14b8a6', '#ccfbf1');

    // 7. KV4: DOANH THU & GIÁ VỐN BI (Giant Analytics Wall Display + Desks)
    O.box(13.0, 2.05, -11.88, 7.2, 1.95, 0.12, '#1e293b');
    O.box(13.0, 2.05, -11.80, 6.8, 1.68, 0.04, '#f8fafc', { emissive: true });
    const barCols = ['#8b5cf6','#0ea5e9','#10b981','#f59e0b','#ec4899','#06b6d4'];
    for (let i = 0; i < 6; i++) {
      const h = 0.42 + (i % 3) * 0.32 + i * 0.07;
      O.box(10.5 + i * 1.0, 1.35 + h*0.5, -11.74, 0.52, h, 0.05, barCols[i], { emissive: true });
    }
    desk(10.8, -8.7, 0, '#8b5cf6', '#ede9fe');
    desk(15.0, -8.7, 0, '#7c3aed', '#ede9fe');
    plant(16.8, -4.0);

    // 8. KV5: CSKH & KHUYẾN MÃI CRM (Creative Desks + Cozy Coffee Lounge Corner)
    desk(-14.8, 5.9, 0, '#ec4899', '#fce7f3');
    desk(-10.6, 5.9, 0, '#f43f5e', '#ffe4e6');
    desk(-8.6, 10.7, Math.PI, '#db2777', '#fce7f3');
    O.cylinder(-14.6, 0.36, 9.8, 0.9, 0.72, 14, '#78350f', { top: '#d9a773' });
    O.box(-16.4, 0.38, 9.8, 0.72, 0.76, 1.8, '#be185d');
    plant(-16.8, 5.0);

    // 9. KV6: CA BARISTA & NHÂN SỰ (Shift Board + 2 HR Workstations)
    desk(-1.8, 6.1, 0, '#0284c7', '#e0f2fe');
    desk(2.6,  6.1, 0, '#0ea5e9', '#e0f2fe');
    O.box(0.5, 1.55, 10.6, 5.6, 1.65, 0.14, '#1e293b');
    O.box(0.5, 1.55, 10.52, 5.2, 1.38, 0.04, '#e0f2fe', { emissive: true });
    // Mini shift blocks on digital board
    for (let i = 0; i < 4; i++) {
      O.box(-1.3 + i * 1.2, 1.65, 10.48, 0.85, 0.34, 0.04, i % 2 === 0 ? '#0ea5e9' : '#f59e0b', { emissive: true });
    }

    // 10. KV7: IOT MÁY PHA & QC HƯƠNG VỊ (Server Racks + Cupping QC Bar)
    for (let i = 0; i < 3; i++) {
      const sz = 5.4 + i * 2.1;
      O.box(16.9, 1.35, sz, 1.0, 2.7, 1.2, '#1e293b', { top: '#334155' });
      for (let b = 0; b < 5; b++) {
        O.box(16.36, 0.45 + b * 0.44, sz, 0.04, 0.12, 0.85, b % 2 === 0 ? '#22d3ee' : '#10b981', { emissive: true });
      }
    }
    desk(9.2, 5.9, 0, '#06b6d4', '#cffafe');
    desk(13.8, 5.9, 0, '#0891b2', '#cffafe');
    // QC Cupping Bar
    O.box(11.8, 0.48, 10.6, 4.8, 0.96, 1.1, '#334155', { top: '#f8fafc' });
    O.box(10.6, 1.28, 10.6, 1.1, 0.54, 0.6, '#cbd5e1', { top: '#ffffff' });
    for (let k = 0; k < 4; k++) O.cylinder(11.9 + k * 0.52, 1.08, 10.6, 0.12, 0.18, 8, '#ffffff', { top: '#78350f' });
    plant(7.2, 10.5);
  }

  buildSceneGeometry();

  function makeBuf(arr, usage) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, usage);
    return { buf, count: arr.length / 10 };
  }

  const staticOpaqueBuf = makeBuf(staticOpaque.toFloat32(), gl.STATIC_DRAW);
  const staticGlassBuf = makeBuf(staticGlass.toFloat32(), gl.STATIC_DRAW);
  const dynBuf = gl.createBuffer();
