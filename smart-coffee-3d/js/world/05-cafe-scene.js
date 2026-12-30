// SMART COFFEE 3D - world/05-cafe-scene.js
// Dung canh quan ca phe, colliders, GPU buffers
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 5. REAL-WORLD CAFE DIORAMA: street + patio + bar + seating + back office
  // Floor plan (36m x 24m): bar along the west wall, customer seating in the
  // centre, management / storage behind a glass partition on the east side,
  // storefront + entrance on the south side facing the street.
  // =========================================================================
  const staticOpaque = new MeshBuilder();
  const staticGlass = new MeshBuilder();

  // Sơ đồ bàn theo ảnh mẫu: B1-B6 trong nhà, VH1-VH6 ngoài vỉa hè.
  const CAFE_TABLES = [
    { id: 'B6', x: -7.5, z: -5.0, shape: 'rect', w: 2.3, d: 1.35, status: 'Trống' },
    { id: 'B5', x: -3.2, z: -5.0, shape: 'round', r: 0.9, status: 'Trống' },
    { id: 'B4', x: 1.2, z: -5.0, shape: 'round', r: 0.9, status: 'Trống' },
    { id: 'B3', x: -7.5, z: 1.4, shape: 'rect', w: 2.3, d: 1.35, status: 'Trống' },
    { id: 'B2', x: -3.2, z: 1.4, shape: 'rect', w: 2.3, d: 1.35, status: 'Trống' },
    { id: 'B1', x: 1.2, z: 1.4, shape: 'rect', w: 2.3, d: 1.35, status: 'Trống' },
    { id: 'VH1', x: 12.5, z: 15.2, shape: 'round', r: 0.8, status: 'Trống' },
    { id: 'VH2', x: 4.5, z: 15.2, shape: 'round', r: 0.8, status: 'Trống' },
    { id: 'VH3', x: -1.5, z: 15.4, shape: 'round', r: 0.8, status: 'Trống' },
    { id: 'VH4', x: -10.5, z: 15.2, shape: 'round', r: 0.8, status: 'Trống' },
    { id: 'VH6', x: -20.4, z: 2.5, shape: 'round', r: 0.9, status: 'Trống' },
    { id: 'VH5', x: -20.4, z: 9.0, shape: 'round', r: 1.0, status: 'Trống' }
  ];

  function buildSceneGeometry() {
    const O = staticOpaque;
    const G = staticGlass;
    const B = (x, y, z, w, h, d, c, o) => O.box(x, y, z, w, h, d, c, o);
    const CY = (x, y, z, r, h, s, c, o) => O.cylinder(x, y, z, r, h, s, c, o);
    const SP = (x, y, z, r, c, o) => O.sphere(x, y, z, r, 7, 10, c, o);
    const rotPt = (x, z, lx, lz, rot) => [x + lx * Math.cos(rot) - lz * Math.sin(rot), z + lx * Math.sin(rot) + lz * Math.cos(rot)];

    const WOOD_D = '#6b4423', WOOD_M = '#8a5a34', WOOD_L = '#c99a63', CREAM = '#f3ead9';
    const GREEN_D = '#1f4d3a', GREEN_M = '#2e6b4f', BLACK = '#2b2622', STEEL = '#9aa3ab';

    function plant(px, pz, s = 1) {
      CY(px, 0.26 * s, pz, 0.3 * s, 0.52 * s, 10, '#b85c38', { top: '#5d3a1e' });
      CY(px, 0.62 * s, pz, 0.05 * s, 0.5 * s, 6, WOOD_D);
      SP(px, 1.05 * s, pz, 0.48 * s, '#2f7d3b');
      SP(px + 0.3 * s, 1.28 * s, pz - 0.14 * s, 0.34 * s, '#4da653');
      SP(px - 0.3 * s, 1.22 * s, pz + 0.16 * s, 0.3 * s, '#63b96a');
    }
    function pendant(px, pz, drop = 2.55) {
      CY(px, (drop + 4.1) / 2, pz, 0.02, 4.1 - drop, 5, BLACK);
      CY(px, drop + 0.1, pz, 0.27, 0.24, 12, GREEN_D, { top: '#173b2c' });
      SP(px, drop - 0.06, pz, 0.09, '#ffd98a', { emissive: true });
    }
    function chair(x, z, rot, seatCol = '#a9713f') {
      B(x, 0.46, z, 0.46, 0.06, 0.44, seatCol, { rotY: rot, top: '#c08a52' });
      const [bx, bz] = rotPt(x, z, 0, 0.24, rot);
      B(bx, 0.78, bz, 0.44, 0.55, 0.05, seatCol, { rotY: rot });
      for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
        const [gx, gz] = rotPt(x, z, lx, lz, rot);
        CY(gx, 0.22, gz, 0.025, 0.44, 6, BLACK);
      }
    }
    function cup(x, y, z, col = '#ffffff') {
      CY(x, y + 0.05, z, 0.055, 0.1, 9, col, { top: '#5b3418' });
      CY(x, y + 0.008, z, 0.085, 0.016, 10, '#e8e2d6');
    }
    function roundTable(x, z, opts = {}) {
      CY(x, 0.04, z, 0.34, 0.07, 14, BLACK);
      CY(x, 0.4, z, 0.05, 0.72, 8, BLACK);
      CY(x, 0.76, z, 0.58, 0.06, 18, WOOD_M, { top: '#d9ab72' });
      cup(x - 0.22, 0.79, z + 0.1);
      if (opts.laptop) {
        B(x + 0.18, 0.8, z - 0.08, 0.36, 0.025, 0.26, STEEL, { rotY: 0.4 });
        const [sx, sz] = rotPt(x + 0.18, z - 0.08, 0, -0.15, 0.4);
        B(sx, 0.93, sz, 0.36, 0.26, 0.02, '#334155', { rotY: 0.4 });
      } else if (opts.book) {
        B(x + 0.2, 0.81, z - 0.12, 0.24, 0.04, 0.32, '#b3402e', { rotY: -0.5, top: '#e8dcc4' });
      } else {
        cup(x + 0.24, 0.79, z - 0.14, '#f3e5cf');
        CY(x + 0.02, 0.86, z + 0.28, 0.045, 0.14, 7, '#7ba7bc');
        SP(x + 0.02, 0.98, z + 0.28, 0.07, '#e58bb1');
      }
      chair(x, z + 0.95, 0);
      chair(x, z - 0.95, Math.PI);
      if (opts.four) { chair(x + 0.95, z, -Math.PI / 2); chair(x - 0.95, z, Math.PI / 2); }
    }
    function sofa(x, z, rot, len = 2.6, col = '#7a4a35') {
      const put = (lx, y, lz, w, h, d, c, o) => { const [gx, gz] = rotPt(x, z, lx, lz, rot); B(gx, y, gz, w, h, d, c, Object.assign({ rotY: rot }, o)); };
      put(0, 0.32, 0, len, 0.5, 0.95, col);
      put(0, 0.78, 0.4, len, 0.75, 0.22, col);
      put(-len / 2 + 0.14, 0.62, 0, 0.28, 0.55, 0.95, col);
      put(len / 2 - 0.14, 0.62, 0, 0.28, 0.55, 0.95, col);
      const n = Math.max(2, Math.round(len / 0.85));
      for (let i = 0; i < n; i++) {
        const lx = -len / 2 + (i + 0.5) * (len / n);
        put(lx, 0.6, -0.08, len / n - 0.08, 0.14, 0.72, '#8a5a40', { top: '#96684a' });
        put(lx, 0.82, 0.26, len / n - 0.14, 0.42, 0.14, i % 2 ? '#c9a86a' : '#4f7263');
      }
    }
    function officeDesk(x, z, rot) {
      const put = (lx, y, lz, w, h, d, c, o) => { const [gx, gz] = rotPt(x, z, lx, lz, rot); B(gx, y, gz, w, h, d, c, Object.assign({ rotY: rot }, o)); };
      put(0, 0.74, 0, 2.3, 0.07, 1.0, '#d9c3a3', { top: '#e9d8bc' });
      put(-1.05, 0.37, 0, 0.07, 0.74, 0.9, '#6b7280');
      put(1.05, 0.37, 0, 0.07, 0.74, 0.9, '#6b7280');
      put(-0.25, 1.12, -0.28, 1.0, 0.56, 0.06, '#1e293b');
      put(-0.25, 1.12, -0.24, 0.9, 0.46, 0.03, '#cfe8f5', { emissive: true });
      put(-0.25, 0.8, 0.12, 0.72, 0.03, 0.26, '#374151');
      put(0.72, 0.86, -0.1, 0.34, 0.18, 0.5, '#e5e0d5');
      const [cupX, cupZ] = rotPt(x, z, 0.55, 0.25, rot);
      cup(cupX, 0.78, cupZ);
    }
    function officeChair(x, z, rot, col = '#3f4a56') {
      CY(x, 0.26, z, 0.3, 0.08, 10, BLACK);
      CY(x, 0.42, z, 0.05, 0.3, 7, STEEL);
      B(x, 0.52, z, 0.55, 0.09, 0.52, col, { rotY: rot });
      const [bx, bz] = rotPt(x, z, 0, 0.28, rot);
      B(bx, 0.92, bz, 0.52, 0.68, 0.08, col, { rotY: rot });
    }
    function shelfRack(x, z, rot, len = 3.2) {
      const put = (lx, y, lz, w, h, d, c, o) => { const [gx, gz] = rotPt(x, z, lx, lz, rot); B(gx, y, gz, w, h, d, c, Object.assign({ rotY: rot }, o)); };
      for (const sx of [-len / 2, len / 2]) put(sx, 1.25, 0, 0.09, 2.5, 0.8, '#4b5563');
      const goods = ['#92400e', '#b45309', '#e8e2d6', '#2e6b4f', '#c9a86a', '#7c4a2d'];
      [0.28, 0.95, 1.62, 2.29].forEach((sy, si) => {
        put(0, sy, 0, len, 0.07, 0.85, '#6b7280');
        if (si === 3) return;
        const n = Math.floor(len / 0.72);
        for (let i = 0; i < n; i++) {
          const lx = -len / 2 + 0.42 + i * 0.72;
          put(lx, sy + 0.3, 0, 0.6, 0.52, 0.62, goods[(i + si * 2) % goods.length], { top: '#e8dcc4' });
        }
      });
    }
    function tree(tx, tz, s = 1) {
      CY(tx, -0.24, tz, 1.1 * s, 0.22, 12, '#b9ac99', { top: '#5d3a1e' });
      CY(tx, 1.15 * s, tz, 0.24 * s, 2.6 * s, 8, '#5d3a1e');
      CY(tx + 0.35 * s, 2.2 * s, tz, 0.1 * s, 1.1 * s, 6, '#5d3a1e');
      SP(tx, 3.15 * s, tz, 1.55 * s, '#2f6b35');
      SP(tx - 0.85 * s, 2.7 * s, tz + 0.5 * s, 1.05 * s, '#3f8a45');
      SP(tx + 0.85 * s, 2.8 * s, tz - 0.45 * s, 1.1 * s, '#357a3c');
      SP(tx + 0.15 * s, 3.95 * s, tz + 0.2 * s, 0.95 * s, '#4da653');
    }
    function car(x, z, rot, col) {
      const put = (lx, y, lz, w, h, d, c, o) => { const [gx, gz] = rotPt(x, z, lx, lz, rot); B(gx, y, gz, w, h, d, c, Object.assign({ rotY: rot }, o)); };
      put(0, 0.42, 0, 4.3, 0.62, 1.85, col, { top: col });
      put(-0.2, 0.98, 0, 2.2, 0.55, 1.65, '#22303c');
      put(-0.2, 1.28, 0, 2.3, 0.07, 1.72, col);
      for (const [lx, lz] of [[-1.45, -0.92], [1.45, -0.92], [-1.45, 0.92], [1.45, 0.92]]) put(lx, 0.3, lz, 0.62, 0.6, 0.18, '#17181a');
      put(2.16, 0.5, -0.55, 0.06, 0.16, 0.42, '#ffe9a8', { emissive: true });
      put(2.16, 0.5, 0.55, 0.06, 0.16, 0.42, '#ffe9a8', { emissive: true });
    }

    // 1. Street, sidewalk, neighbouring buildings
    B(0, -0.72, 0, 260, 0.4, 260, '#7d9c5f', { top: '#86a968' });
    B(0, -0.48, 0, 80, 0.08, 66, '#93b874', { top: '#9dc47e' });
    B(-1, -0.36, 15.1, 48, 0.16, 4.8, '#c9beb0', { top: '#ddd3c4' });
    B(-20.4, -0.36, 1, 4.6, 0.16, 36, '#c9beb0', { top: '#ddd3c4' });
    for (let x = -24; x <= 22; x += 2.4) B(x, -0.27, 15.1, 0.06, 0.02, 4.6, '#b3a693');
    for (let z = -16; z <= 18; z += 2.4) B(-20.4, -0.27, z, 4.4, 0.02, 0.06, '#b3a693');
    B(-1, -0.4, 17.65, 48, 0.22, 0.3, '#a89a87');
    B(-4, -0.42, 21.4, 66, 0.14, 7.4, '#33373f', { top: '#3b4049' });
    B(-26.4, -0.42, 2, 7.4, 0.14, 46, '#33373f', { top: '#3b4049' });
    for (let x = -34; x <= 26; x += 4) { if (x > -4 && x < 5) continue; B(x, -0.33, 21.4, 1.9, 0.03, 0.18, '#e8e4da'); }
    for (let z = -19; z <= 15; z += 4) B(-26.4, -0.33, z, 0.18, 0.03, 1.9, '#e8e4da');
    for (let i = 0; i < 6; i++) B(-2.6 + i * 1.05, -0.32, 21.4, 0.66, 0.03, 6.2, '#f4f1e9');
    car(-28.2, -8, Math.PI / 2, '#c7c9cc');
    const blocks = [
      [-10, -21, 11, 8, 8.5, '#c08552'], [1.5, -22, 10, 9, 11, '#d9b878'],
      [13, -21, 11, 8, 9.5, '#7d9a94'], [24.5, -14, 9, 10, 8, '#a58bb8'],
      [-19.5, -20, 5, 8, 7, '#c98d6b'], [25, 9, 10, 12, 10, '#b7a284']
    ];
    for (const [bx, bz, bw, bd, bh, col] of blocks) {
      B(bx, bh / 2 - 0.45, bz, bw, bh, bd, col);
      B(bx, bh - 0.32, bz, bw + 0.6, 0.35, bd + 0.6, '#6e4a35');
      for (let wy = 1.6; wy < bh - 1; wy += 2.1) {
        for (let wx = bx - bw / 2 + 1.3; wx < bx + bw / 2 - 0.7; wx += 2.0) {
          B(wx, wy, bz + bd / 2 + 0.05, 0.95, 1.25, 0.08, (Math.round(wx * 3 + wy) % 3 === 0) ? '#f6d98a' : '#a9c9d8', { emissive: true });
        }
      }
    }
    for (const [tx, tz, s] of [[-22, -13, 1.05], [-13, -15.5, 0.95], [20, -14.5, 1], [24, -5, 1.1], [-21, 16.5, 0.9], [9, 16.3, 0.85], [17.5, 15.8, 0.95], [-30, -11, 1.15], [30, -17, 1.15], [-30, 13, 1.05], [28, 16, 1]]) tree(tx, tz, s);
    for (const [lx, lz] of [[-14, 17], [-5.5, 17], [6, 17], [14.5, 17], [-22.2, -5], [-22.2, 11]]) {
      CY(lx, 1.7, lz, 0.07, 3.9, 8, '#2f3a42');
      SP(lx, 3.75, lz, 0.2, '#ffe3a1', { emissive: true });
      CY(lx, 3.98, lz, 0.3, 0.1, 10, '#2f3a42');
    }
    B(20.4, 0.18, -2, 0.75, 0.12, 2.6, WOOD_M, { top: WOOD_L });
    B(20.4, -0.05, -3, 0.6, 0.4, 0.14, BLACK); B(20.4, -0.05, -1, 0.6, 0.4, 0.14, BLACK);

    function umbrella(x, z, col) {
      CY(x, 1.35, z, 0.04, 2.7, 7, WOOD_D);
      const segs = 12;
      for (let i = 0; i < segs; i++) {
        const a0 = i / segs * Math.PI * 2, a1 = (i + 1) / segs * Math.PI * 2;
        O.quad([x, 2.85, z], [x + Math.cos(a0) * 1.7, 2.4, z + Math.sin(a0) * 1.7], [x + Math.cos(a1) * 1.7, 2.4, z + Math.sin(a1) * 1.7], [x + Math.cos(a1) * 1.7, 2.4, z + Math.sin(a1) * 1.7], 0, 1, 0, O.hex(i % 2 ? '#fff6e6' : col), 1);
      }
      SP(x, 2.92, z, 0.09, WOOD_D);
    }
    // Bàn vỉa hè VH1-VH6: mặt bàn tròn màu gỗ nhạt, ghế nhỏ hai phía.
    for (const tb of CAFE_TABLES.filter(t => t.id.startsWith('VH'))) {
      CY(tb.x, 0.02, tb.z, 0.34, 0.08, 14, BLACK);
      CY(tb.x, 0.38, tb.z, 0.06, 0.72, 8, BLACK);
      CY(tb.x, 0.76, tb.z, tb.r, 0.07, 22, '#c99a63', { top: '#eccd9f' });
      if (tb.x < -18) { chair(tb.x + tb.r + 0.42, tb.z, -Math.PI / 2, '#4a4038'); chair(tb.x - tb.r - 0.42, tb.z, Math.PI / 2, '#4a4038'); }
      else { chair(tb.x, tb.z + tb.r + 0.42, 0, '#4a4038'); chair(tb.x, tb.z - tb.r - 0.42, Math.PI, '#4a4038'); }
    }
    for (const px of [-15.5, -8, 8, 15.5]) {
      B(px, 0.05, 13.3, 3.4, 0.65, 0.8, WOOD_D, { top: '#5d3a1e' });
      for (let i = -1; i <= 1; i++) SP(px + i * 1.05, 0.72, 13.3, 0.52, i === 0 ? '#3f8a45' : '#2f7d3b');
    }
    B(3.1, 0.55, 13.6, 0.75, 1.1, 0.07, '#26332c', { rotY: 0.35 });
    B(3.1, 0.62, 13.53, 0.6, 0.85, 0.03, CREAM, { rotY: 0.35 });
    for (let i = 0; i < 4; i++) CY(-5.6 + i * 0.75, 0.35, 13.4, 0.035, 0.7, 6, STEEL);

    // 2. Floors: warm wood planks in the cafe, carpet in the office
    B(0, -0.24, 0, 37, 0.48, 25, '#8d8578', { top: '#a79c8c' });
    const plankTones = ['#b98a5a', '#c29468', '#ad7f52', '#bd9063'];
    for (let i = 0, z = -11.7; z < 12; z += 0.6, i++) {
      B(-5.1, 0.015, z, 25.8, 0.03, 0.56, plankTones[i % 4]);
      const seamX = -17 + ((i * 5.3) % 22);
      B(seamX, 0.035, z, 0.05, 0.012, 0.56, '#8a6540');
    }
    for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 20; iz++) {
      B(-17.4 + ix * 0.62, 0.04, -11.2 + iz * 0.62, 0.58, 0.025, 0.58, (ix + iz) % 2 ? '#e9e0cd' : '#44584c');
    }
    B(12.9, 0.02, 0, 10.2, 0.04, 24, '#7c8894', { top: '#8b97a3' });
    B(12.9, 0.045, -10.2, 10.2, 0.02, 3.4, '#9aa0a3');
    B(-4, 0.045, 4.2, 13.5, 0.025, 10.5, '#8c4a3a', { top: '#9c5543' });
    B(-4, 0.06, 4.2, 12.7, 0.012, 9.7, '#a35d47');
    B(0, 0.04, 11.2, 3.4, 0.03, 1.7, '#3d4a42');

    // 3. Walls, storefront, signage (south/east kept low = cutaway view)
    const WALL = '#efe3d0', WALL_TOP = '#d8c6a8';
    B(0, 1.8, -12.15, 36.6, 3.6, 0.3, WALL, { top: WALL_TOP });
    B(-18.15, 1.8, 0, 0.3, 3.6, 24.6, WALL, { top: WALL_TOP });
    B(0, 3.68, -12.15, 36.8, 0.18, 0.55, WOOD_D);
    B(-18.15, 3.68, 0, 0.55, 0.18, 24.8, WOOD_D);
    B(-4, 1.55, -11.96, 15, 3.1, 0.08, '#a05f43');
    for (let y = 0.35; y < 3.05; y += 0.34) B(-4, y, -11.9, 15, 0.045, 0.03, '#8a4f36');
    for (let x = 4.2; x <= 7.4; x += 0.42) B(x, 1.7, -11.92, 0.2, 3.4, 0.07, WOOD_M);
    for (const [ax, col] of [[-9.5, '#d9b878'], [-6.2, '#7d9a94'], [0.8, '#c08552']]) {
      B(ax, 2.15, -11.88, 1.5, 1.15, 0.07, WOOD_D);
      B(ax, 2.15, -11.83, 1.3, 0.95, 0.03, col, { emissive: true });
    }
    B(-2.6, 2.5, -11.88, 0.85, 0.85, 0.07, BLACK);
    B(-2.6, 2.5, -11.83, 0.72, 0.72, 0.03, '#fffaf0');
    B(-2.6, 2.62, -11.8, 0.05, 0.3, 0.02, BLACK); B(-2.45, 2.5, -11.8, 0.3, 0.05, 0.02, BLACK);
    for (const wz of [5.5, 8.5, 10.8]) {
      B(-17.97, 2.45, wz, 0.08, 1.7, 2.2, WOOD_D);
      G.box(-17.95, 2.45, wz, 0.05, 1.52, 2.02, '#bfe0ee', { alpha: 0.55 });
      B(-17.93, 2.45, wz, 0.04, 1.52, 0.07, WOOD_D);
    }
    B(-9.7, 0.42, 12.15, 16.6, 0.85, 0.28, GREEN_D, { top: WOOD_M });
    B(9.7, 0.42, 12.15, 16.6, 0.85, 0.28, GREEN_D, { top: WOOD_M });
    B(18.15, 0.42, 0, 0.28, 0.85, 24.6, GREEN_D, { top: WOOD_M });
    for (const px of [-17.8, -12, -6, -1.35, 1.35, 6, 12, 17.8]) B(px, 1.75, 12.15, 0.3, 3.5, 0.3, WOOD_D);
    for (const pz of [-11.8, -6, 0, 6, 11.8]) B(18.15, 1.75, pz, 0.3, 3.5, 0.3, WOOD_D);
    B(0, 3.42, 12.15, 36.4, 0.3, 0.34, WOOD_D);
    B(18.15, 3.42, 0, 0.34, 0.3, 24.4, WOOD_D);
    for (let i = 0, x = -17.4; x < 17.6; x += 1.45, i++) {
      if (x > -2.2 && x < 1.2) continue;
      B(x + 0.72, 3.02, 13.05, 1.45, 0.07, 1.85, i % 2 ? CREAM : GREEN_M);
    }
    B(0, 3.95, 12.3, 9.5, 0.95, 0.22, GREEN_D, { top: '#173b2c' });
    B(0, 3.95, 12.44, 9.1, 0.68, 0.04, '#f7ecd2', { emissive: true });
    // Cua tu dong truot o loi vao: canh kinh dong ve trong world/07-dynamic-mesh.js,
    // giu nguyen mau kinh trang cu #bfe0ee, chi them ray tren o day.
    B(0, 2.64, 12.15, 3.1, 0.18, 0.2, WOOD_D);
    B(0, -0.06, 12.9, 3.6, 0.14, 1.5, '#c9beb0', { top: '#ddd3c4' });
    // Trang tri cua ra vao: cong hoa + long den, tham chao, bon hoa, cay don khach
    const BLOOM = ['#e85d75', '#f6b93b', '#f7ecd2', '#d6336c'];
    function leafBloom(x, y, z, i) {
      SP(x, y, z, 0.19, i % 2 ? '#2f7d3b' : '#4da653');
      SP(x + (i % 3 - 1) * 0.08, y + 0.06, z + 0.16, 0.09, BLOOM[i % 4]);
    }
    for (const side of [-1, 1]) {
      B(side * 1.75, 1.45, 12.45, 0.14, 2.9, 0.14, WOOD_D);
      for (let i = 0; i < 9; i++) leafBloom(side * (1.75 + (i % 2) * 0.1), 0.35 + i * 0.31, 12.52, i + (side > 0 ? 1 : 0));
      // Long den treo hai ben cua
      B(side * 1.45, 2.42, 12.62, 0.6, 0.04, 0.04, BLACK);
      CY(side * 1.3, 2.3, 12.62, 0.012, 0.22, 5, BLACK);
      CY(side * 1.3, 2.06, 12.62, 0.17, 0.3, 10, '#c0392b', { emissive: true });
      CY(side * 1.3, 2.23, 12.62, 0.09, 0.05, 10, '#f6b93b');
      CY(side * 1.3, 1.89, 12.62, 0.09, 0.05, 10, '#f6b93b');
      // Bon hoa doc tuong mat tien
      B(side * 4.0, 0.02, 12.6, 2.6, 0.55, 0.5, WOOD_M, { top: '#5d3a1e' });
      for (let i = 0; i < 8; i++) leafBloom(side * 4.0 - 1.1 + i * 0.31, 0.45, 12.6, i);
      // Cay xanh don khach phia trong cua
      plant(side * 2.3, 11.1, 0.95);
    }
    for (let i = 0; i < 13; i++) leafBloom(-1.65 + i * 0.275, 3.02 + Math.sin(i / 12 * Math.PI) * 0.22, 12.52, i);
    B(0, 0.02, 13.05, 2.3, 0.02, 1.0, CREAM);
    B(0, 0.035, 13.05, 2.05, 0.015, 0.76, GREEN_M);
    B(0, -0.265, 14.15, 1.7, 0.02, 0.9, '#9c3b32');
    for (const ex of [-0.75, 0.75]) B(ex, -0.25, 14.15, 0.09, 0.015, 0.9, '#f6b93b');
    // Ong cam du canh loi vao
    CY(-1.55, 0.34, 10.45, 0.2, 0.62, 10, '#33566e', { top: '#1e293b' });
    for (const [ux, col] of [[-1.62, '#b3402e'], [-1.5, '#f6b93b']]) {
      CY(ux, 0.85, 10.45, 0.035, 0.55, 6, col); SP(ux, 1.15, 10.45, 0.05, BLACK);
    }

    for (const bz of [-8, -4, 0, 4, 8]) B(-5, 3.78, bz, 26, 0.24, 0.3, WOOD_D);

    function partition(z1, z2) {
      const len = z2 - z1, mid = (z1 + z2) / 2;
      B(7.8, 0.12, mid, 0.14, 0.24, len, WOOD_D);
      B(7.8, 2.62, mid, 0.14, 0.16, len, WOOD_D);
      G.box(7.8, 1.42, mid, 0.05, 2.25, len, '#c4dde8', { alpha: 0.28 });
      const n = Math.max(2, Math.round(len / 2.2));
      for (let i = 0; i <= n; i++) B(7.8, 1.42, z1 + len * i / n, 0.12, 2.6, 0.12, WOOD_D);
    }
    partition(-12, -2.1); partition(0.1, 3.9); partition(6.1, 12);

    // 4. The bar: front counter, back counter, shelves, menu boards
    B(-14.6, 0.55, -3.5, 1.5, 1.1, 13.4, '#5d3a1e');
    B(-14.6, 1.14, -3.5, 1.75, 0.09, 13.8, '#e8e0d0', { top: '#f5efe2' });
    for (let z = -10; z <= 3; z += 0.55) B(-13.82, 0.55, z, 0.06, 1.02, 0.34, Math.round((z + 10) / 0.55) % 2 ? WOOD_L : WOOD_M);
    B(-13.55, 0.22, -3.5, 0.07, 0.07, 12.8, '#c9a86a');
    for (const rz of [-9.5, -5.5, -1.5, 2.5]) CY(-13.55, 0.11, rz, 0.03, 0.22, 6, '#c9a86a');
    B(-17.35, 0.5, -3.5, 1.0, 1.0, 13.4, '#4a3626');
    B(-17.35, 1.04, -3.5, 1.15, 0.08, 13.8, WOOD_M, { top: WOOD_L });
    for (const fz of [-8.5, -4.5, -0.5]) {
      B(-16.82, 0.45, fz, 0.06, 0.8, 1.7, STEEL);
      B(-16.78, 0.72, fz - 0.6, 0.05, 0.06, 0.5, BLACK);
    }
    for (const sy of [1.75, 2.25]) {
      B(-17.7, sy, -3.5, 0.55, 0.06, 12.6, WOOD_M, { top: WOOD_L });
      for (let i = 0, z = -9.3; z <= 2.4; z += 0.78, i++) {
        const kind = (i + (sy > 2 ? 2 : 0)) % 4;
        if (kind === 0) CY(-17.7, sy + 0.14, z, 0.11, 0.22, 9, '#ffffff', { top: '#e8e2d6' });
        else if (kind === 1) CY(-17.7, sy + 0.19, z, 0.13, 0.32, 9, '#7c4a2d', { top: '#3d2412' });
        else if (kind === 2) { CY(-17.7, sy + 0.17, z, 0.07, 0.3, 8, ['#b3402e', '#c9862b', '#2e6b4f'][i % 3]); CY(-17.7, sy + 0.36, z, 0.035, 0.09, 6, BLACK); }
        else B(-17.7, sy + 0.17, z, 0.3, 0.34, 0.42, '#a9713f', { top: '#c9a86a' });
      }
    }
    for (const mz of [-7.6, -3.6, 0.4]) {
      B(-17.95, 3.0, mz, 0.08, 0.95, 3.4, WOOD_D);
      B(-17.89, 3.0, mz, 0.04, 0.8, 3.2, '#26332c');
      for (let r = 0; r < 3; r++) B(-17.86, 3.22 - r * 0.24, mz - 0.6, 0.02, 0.05, 1.7, '#e8e2d6');
    }
    for (const mz of [-7.5, -3.5]) {
      B(-14.75, 1.52, mz, 0.95, 0.68, 1.7, '#c8ccd0', { top: '#e6e9ec' });
      B(-14.75, 1.9, mz, 0.8, 0.1, 1.5, STEEL);
      B(-14.22, 1.32, mz, 0.14, 0.18, 1.45, BLACK);
      for (const dz of [-0.42, 0.42]) {
        CY(-14.18, 1.24, mz + dz, 0.09, 0.1, 8, '#3d2412');
        cup(-14.18, 1.19, mz + dz);
      }
      CY(-15.55, 1.5, mz + 1.25, 0.24, 0.62, 10, BLACK, { top: '#5b3418' });
      CY(-15.55, 1.95, mz + 1.25, 0.3, 0.3, 10, '#4a3626', { top: '#2e1c0e' });
    }
    B(-14.6, 1.3, -5.5, 1.15, 0.24, 1.7, WOOD_D);
    G.box(-14.6, 1.62, -5.5, 1.2, 0.42, 1.76, '#cfe6ef', { alpha: 0.32 });
    for (let i = 0; i < 4; i++) CY(-14.6, 1.48, -6.05 + i * 0.37, 0.14, 0.13, 10, ['#e8b4b8', '#f3d9a4', '#8a5a34', '#f7ecd2'][i], { top: '#fff6e6' });
    B(-14.9, 1.42, 0.6, 0.08, 0.5, 0.72, '#1e293b');
    B(-14.84, 1.42, 0.6, 0.03, 0.42, 0.62, '#cfe8f5', { emissive: true });
    B(-14.45, 1.24, 0.6, 0.4, 0.1, 0.55, '#374151');
    B(-14.5, 1.3, 1.45, 0.22, 0.24, 0.3, BLACK);
    B(-14.6, 1.28, 2.7, 1.3, 0.18, 1.3, WOOD_M, { top: WOOD_L });
    cup(-14.85, 1.37, 2.45); cup(-14.35, 1.37, 2.9, '#f3e5cf');
    for (const cz of [-9.6, -1.6]) CY(-14.9, 1.42, cz, 0.14, 0.48, 10, '#f7ecd2', { top: '#e0d2b4' });
    for (let i = 0; i < 5; i++) CY(-14.25, 1.32, -9.9 + i * 0.34, 0.06, 0.26, 8, ['#b3402e', '#c9862b', '#2e6b4f', '#7c4a2d', '#c9a86a'][i]);
    for (const qz of [-0.6, 1.8]) { CY(-11.9, 0.45, qz, 0.04, 0.9, 8, BLACK); SP(-11.9, 0.93, qz, 0.07, '#c9a86a'); CY(-11.9, 0.04, qz, 0.2, 0.07, 10, BLACK); }
    B(-11.9, 0.82, 0.6, 0.05, 0.09, 2.4, '#7a2e2e');
    for (const sz of [-9, -6.8, -2.2, 0.2]) {
      CY(-12.9, 0.04, sz, 0.26, 0.07, 12, BLACK);
      CY(-12.9, 0.42, sz, 0.04, 0.72, 7, STEEL);
      CY(-12.9, 0.8, sz, 0.34, 0.09, 14, '#7a4a35', { top: '#96684a' });
    }
    for (const pz of [-8.5, -5.5, -2.5, 0.5, 2.8]) pendant(-14.6, pz, 2.45);
    // Anh 1: bo cay dinh ban, doi ban xuong xa quay bar o phia tay.
    B(-10.8, 0.52, -10.9, 5.2, 1.04, 1.15, '#4a3626');
    B(-10.8, 1.08, -10.9, 5.5, 0.08, 1.35, WOOD_L, { top: '#dcb57f' });
    for (let i = 0; i < 4; i++) cup(-12.2 + i * 0.85, 1.12, -10.75);
    CY(-8.8, 1.32, -10.95, 0.22, 0.4, 10, STEEL, { top: BLACK });
    for (const sx of [-12.0, -10.2, -8.5]) { CY(sx, 0.4, -9.7, 0.04, 0.78, 7, BLACK); CY(sx, 0.82, -9.7, 0.33, 0.08, 13, WOOD_M, { top: WOOD_L }); }

    // 5. Sơ đồ bàn trong nhà B1-B6 theo ảnh mẫu, quầy dài phía trước.
    function planChair(x, z, rot) { chair(x, z, rot, '#4a4038'); }
    for (const tb of CAFE_TABLES.filter(t => t.id.startsWith('B'))) {
      if (tb.shape === 'rect') {
        B(tb.x, 0.76, tb.z, tb.w, 0.08, tb.d, '#c99a63', { top: '#eccd9f' });
        for (const [lx, lz] of [[-0.95, -0.5], [0.95, -0.5], [-0.95, 0.5], [0.95, 0.5]]) CY(tb.x + lx, 0.37, tb.z + lz, 0.04, 0.74, 7, BLACK);
        for (const off of [-0.58, 0.58]) { planChair(tb.x + off, tb.z - 1.08, Math.PI); planChair(tb.x + off, tb.z + 1.08, 0); }
      } else {
        CY(tb.x, 0.04, tb.z, 0.36, 0.08, 14, BLACK);
        CY(tb.x, 0.4, tb.z, 0.06, 0.72, 8, BLACK);
        CY(tb.x, 0.76, tb.z, tb.r, 0.07, 24, '#c99a63', { top: '#eccd9f' });
        planChair(tb.x, tb.z - 1.3, Math.PI); planChair(tb.x, tb.z + 1.3, 0);
        planChair(tb.x - 1.3, tb.z, Math.PI / 2); planChair(tb.x + 1.3, tb.z, -Math.PI / 2);
      }
      pendant(tb.x, tb.z, 2.6);
    }
    // Anh 3: doi ban, hai sofa ra goc dong-nam o anh 2 (da xoa ban va cay o do).
    sofa(4.6, 10.85, 0, 3.4, '#5f7263');
    sofa(6.85, 8.0, -Math.PI / 2, 2.6, '#7a4a35');
    B(4.6, 0.42, 9.35, 2.8, 0.1, 1.35, WOOD_D, { top: WOOD_M });
    for (const [lx, lz] of [[3.35, 8.85], [5.85, 8.85], [3.35, 9.85], [5.85, 9.85]]) CY(lx, 0.2, lz, 0.05, 0.4, 6, BLACK);
    cup(4.0, 0.47, 9.2); B(5.2, 0.5, 9.5, 0.42, 0.05, 0.58, '#33566e', { rotY: 0.3, top: '#e8dcc4' });
    B(-13.2, 1.1, 9.9, 0.45, 2.2, 3.6, WOOD_D);
    const bookCols = ['#b3402e', '#33566e', '#2e6b4f', '#c9862b', '#7a4a6e', '#e8dcc4'];
    for (const sy of [0.45, 1.05, 1.65]) {
      B(-12.95, sy, 9.9, 0.06, 0.05, 3.4, WOOD_L);
      for (let i = 0, z = 8.35; z < 11.4; z += 0.17, i++) {
        if (i % 7 === 5) continue;
        B(-13.05, sy + 0.24, z, 0.3, 0.42, 0.13, bookCols[i % 6]);
      }
    }
    // Den cay di cung bo sofa ra goc dong-nam.
    CY(6.75, 0.05, 10.8, 0.26, 0.09, 12, BLACK);
    CY(6.75, 0.85, 10.8, 0.035, 1.6, 7, BLACK);
    CY(6.75, 1.78, 10.8, 0.34, 0.42, 14, '#f3e5cf', { emissive: true });
    // Anh 1 va 2: bo cay dinh ban o quay bar va cay o goc dong-nam.
    plant(-12.6, 5.6, 1.15); plant(6.4, -9.8, 1.2);
    // Cat bo phan ban dai thua keo qua tu sach (x < -13), chi giu doan phia dong tu sach.
    for (const [wx1, wx2] of [[-13.0, -4]]) {
      B((wx1 + wx2) / 2, 0.92, 11.55, wx2 - wx1, 0.07, 0.55, WOOD_M, { top: WOOD_L });
      for (let x = wx1 + 0.8; x < wx2 - 0.4; x += 1.55) {
        CY(x, 0.4, 10.95, 0.04, 0.78, 7, BLACK);
        CY(x, 0.82, 10.95, 0.33, 0.08, 13, '#7a4a35', { top: '#96684a' });
        cup(x + 0.3, 0.96, 11.55);
      }
    }
    for (const bz of [-7.5, -4.2, 1.8]) {
      B(6.95, 0.45, bz, 0.85, 0.9, 2.5, GREEN_D);
      B(6.95, 1.05, bz, 0.8, 0.55, 2.5, GREEN_M);
      B(5.95, 0.74, bz, 1.15, 0.07, 1.9, WOOD_M, { top: '#d9ab72' });
      B(5.95, 0.36, bz, 0.14, 0.72, 1.5, BLACK);
      chair(5.05, bz - 0.55, -Math.PI / 2); chair(5.05, bz + 0.55, -Math.PI / 2);
      cup(6.1, 0.78, bz - 0.4); cup(5.8, 0.78, bz + 0.45, '#f3e5cf');
      pendant(5.95, bz, 2.5);
    }
    // Da bo khu pha che tu phuc vu ngoai quay nay;
    // pha che chi duoc lam ben trong quay bar phia tay (barista dung sau quay).

    // 6. Phia dong: bo het khu van phong, lam mot san kho rieng chi de chua hang.
    B(12.9, 0.03, 0, 10.0, 0.06, 23.6, '#8f969c', { top: '#b4b9bc' });
    for (let z = -11; z < 11.5; z += 1.6) B(11.2, 0.075, z, 0.14, 0.02, 0.9, '#e3b505');
    for (let z = -11; z < 11.5; z += 1.6) B(16.4, 0.075, z, 0.14, 0.02, 0.9, '#e3b505');
    shelfRack(10.6, -11.3, 0, 4.2);
    shelfRack(15.2, -11.3, 0, 4.2);
    shelfRack(10.6, 11.3, 0, 4.2);
    shelfRack(15.2, 11.3, 0, 4.2);
    shelfRack(17.35, -4.2, Math.PI / 2, 6.4);
    shelfRack(17.35, 4.6, Math.PI / 2, 6.4);
    for (const pz of [-7.2, 4.8]) {
      // Keep north doorway (z=-1.0) and south doorway (z=5.0) completely unobstructed!
      const pzz = pz === 4.8 ? 8.0 : pz;
      B(9.35, 0.09, pzz, 1.7, 0.12, 1.7, WOOD_D, { top: WOOD_M });
      for (const [ox, oz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) {
        B(9.35 + ox, 0.42, pzz + oz, 0.76, 0.55, 0.76, '#8a5a33', { top: '#a9713f' });
        B(9.35 + ox, 0.95, pzz + oz, 0.7, 0.5, 0.7, '#7c4a2d', { top: '#96684a' });
      }
    }
    for (const [px, pz] of [[11.9, -1.2], [9.35, -4.4], [9.35, 1.8], [11.9, 4.8]]) {
      B(px, 0.09, pz, 1.7, 0.12, 1.7, WOOD_D, { top: WOOD_M });
      for (let layer = 0; layer < 3; layer++)
        for (const [ox, oz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]])
          B(px + ox, 0.34 + layer * 0.38, pz + oz, 0.72, 0.36, 0.72, layer % 2 ? '#31556e' : '#416b86', { top: '#dbeafe' });
    }
    for (const [sx, sz] of [[8.7, -9.6], [9.5, -9.9], [9.1, -8.9]]) B(sx, 0.32, sz, 0.72, 0.64, 0.55, '#a9713f', { rotY: sx, top: '#c9a86a' });
    B(17.2, 1.05, -8.6, 1.15, 2.1, 1.6, '#dfe5e8', { top: '#cbd5da' });
    G.box(16.6, 1.1, -8.6, 0.06, 1.6, 1.35, '#9fc6d8', { alpha: 0.4 });
    B(17.2, 1.05, 9.8, 1.15, 2.1, 1.6, '#dfe5e8', { top: '#cbd5da' });
    G.box(16.6, 1.1, 9.8, 0.06, 1.6, 1.35, '#9fc6d8', { alpha: 0.4 });
    for (const [sx, sz] of [[13.2, -9.7], [14.1, -9.9], [13.7, -8.9], [13.2, 9.7], [14.1, 9.9]]) B(sx, 0.32, sz, 0.72, 0.64, 0.55, '#a9713f', { rotY: sx, top: '#c9a86a' });
    for (const [px, pz] of [[11, -6], [15, -6], [11, 0.8], [15, 0.8], [11, 6], [15, 6]]) pendant(px, pz, 2.9);
  }

  buildSceneGeometry();

  // Collision volumes matching the static scene above (doors stay open).
  (function registerColliders() {
    addColliderRect(-18.4, 18.4, -12.45, -11.85);
    addColliderRect(-18.45, -17.85, -12.3, 12.3);
    addColliderRect(17.85, 18.45, -12.3, 12.3);
    addColliderRect(-18.3, -1.15, 11.8, 12.5);
    addColliderRect(1.15, 18.3, 11.8, 12.5);
    addColliderRect(7.6, 8.0, -12, -2.1);
    addColliderRect(7.6, 8.0, 0.1, 3.9);
    addColliderRect(7.6, 8.0, 6.1, 12);
    // Bar counters: leave a comfortable entry/exit aisle behind the bar (x: -16.82 to -15.38 = 1.44m clear!)
    addCollider(-14.6, -3.5, 1.56, 13.5);
    addCollider(-17.35, -3.5, 1.04, 13.5);
    addCollider(-10.8, -10.9, 5.4, 1.25);
    addCollider(-11.9, 0.6, 0.4, 2.5);
    for (const tb of CAFE_TABLES) {
      if (tb.shape === 'rect') addCollider(tb.x, tb.z, tb.w + 0.25, tb.d + 0.25);
      else addCollider(tb.x, tb.z, tb.r * 2 + 0.2, tb.r * 2 + 0.2);
    }
    for (const side of [-1, 1]) {
      addCollider(side * 4.0, 12.6, 2.6, 0.5);
      addCollider(side * 2.3, 11.1, 0.7, 0.7);
    }
    addCollider(-1.55, 10.45, 0.45, 0.45);
    addCollider(4.6, 10.85, 3.6, 1.15);
    addCollider(6.85, 8.0, 1.15, 2.8);
    addCollider(4.6, 9.35, 2.95, 1.5);
    addCollider(-13.2, 9.9, 0.7, 3.8);
    for (const bz of [-7.5, -4.2, 1.8]) addCollider(6.4, bz, 2.1, 2.6);
    addCollider(10.6, -11.3, 4.4, 1.0);
    addCollider(15.2, -11.3, 4.4, 1.0);
    addCollider(10.6, 11.3, 4.4, 1.0);
    addCollider(15.2, 11.3, 4.4, 1.0);
    addCollider(17.35, -4.2, 1.0, 6.6);
    addCollider(17.35, 4.6, 1.0, 6.6);
    addCollider(17.2, -8.6, 1.3, 1.75);
    addCollider(17.2, 9.8, 1.3, 1.75);
    // Pallets matching exact visual positions, keeping both warehouse door openings clear
    for (const [px, pz] of [[9.35, -7.2], [9.35, -4.4], [9.35, 1.8], [9.35, 8.0], [11.9, -1.2], [11.9, 4.8]]) {
      addCollider(px, pz, 1.75, 1.75);
    }
    addCollider(9.1, -9.4, 1.7, 1.5);
    for (const px of [-15.5, -8, 8, 15.5]) addCollider(px, 13.3, 3.6, 1.0);
    for (const [tx, tz] of [[-22, -13], [-13, -15.5], [20, -14.5], [24, -5], [-21, 16.5], [9, 16.3], [17.5, 15.8]]) addCollider(tx, tz, 0.9, 0.9);
    addCollider(20.4, -2, 0.95, 2.8);
  })();

  buildCity(staticOpaque, addCollider, staticGlass);

  function makeBuf(arr, usage) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, usage);
    return { buf, count: arr.length / 10 };
  }

  const staticOpaqueBuf = makeBuf(staticOpaque.toFloat32(), gl.STATIC_DRAW);
  const staticGlassBuf = makeBuf(staticGlass.toFloat32(), gl.STATIC_DRAW);
  const dynBuf = gl.createBuffer();
