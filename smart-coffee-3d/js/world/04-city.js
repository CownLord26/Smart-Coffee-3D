// SMART COFFEE 3D - world/04-city.js
// Khu pho quanh quan: nha, xe, den giao thong, dong vat
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.
  const CITY_V = [-75, -26.4, 40, 85];      // duong doc (x)
  const CITY_H = [-85, -40, 21.4, 65];      // duong ngang (z)
  const CITY_CARS = [];
  const CITY_PEOPLE = [];

  function buildCity(O, addCollider, G) {
    buildDecor(O, G);
    const B = (x, y, z, w, h, d, c, o) => O.box(x, y, z, w, h, d, c, o);
    const hash = n => { const v = Math.sin(n * 91.7) * 4371.3; return v - Math.floor(v); };
    const near = (v, list, gap) => list.some(l => Math.abs(v - l) < gap);

    // Duong + via he (doan quanh quan da co san)
    for (const x of CITY_V) {
      const parts = x === -26.4 ? [[-125, -21], [25, 125]] : [[-125, 125]];
      for (const [a, b] of parts) B(x, -0.425, (a + b) / 2, 7.4, 0.14, b - a, '#3b4049');
      for (let z = -120; z < 120; z += 5) if (!near(z, CITY_H, 5)) B(x, -0.33, z, 0.18, 0.03, 2, '#e8e4da');
    }
    for (const z of CITY_H) {
      B(0, -0.42, z, 250, 0.14, 7.4, '#3b4049');
      for (let x = -120; x < 120; x += 5) if (!near(x, CITY_V, 5) && !(z === 21.4 && x > -36 && x < 30)) B(x, -0.33, z, 2, 0.03, 0.18, '#e8e4da');
    }
    // Via he, den duong, vach qua duong
    const inCafe = (x, z) => x > -38 && x < 34 && z > -34 && z < 30;
    const walk = (x, z, w, d) => B(x, -0.39, z, w, 0.14, d, '#c9beb0', { top: '#ddd3c4' });
    for (const horiz of [false, true]) {
      const roads = horiz ? CITY_H : CITY_V, cross = horiz ? CITY_V : CITY_H;
      for (const l of roads) for (const s of [-1, 1]) {
        const line = l + s * 4.5;
        for (let t = -124; t <= 124; t += 1) {
          const x = horiz ? t : line, z = horiz ? line : t;
          if (near(t, cross, 4) || (Math.abs(x) < 19 && Math.abs(z) < 13)) continue;
          walk(x, z, horiz ? 1.02 : 1.6, horiz ? 1.6 : 1.02);
          if (t % 20 === 0 && !near(t, cross, 6) && !inCafe(x, z)) {
            B(x, 1.6, z, 0.14, 4, 0.14, '#2f3a42');
            B(x, 3.7, z, 0.55, 0.3, 0.55, '#ffe3a1', { emissive: true });
            addCollider(x, z, 0.25, 0.25);
          }
        }
      }
    }
    for (const x of CITY_V) for (const z of CITY_H) for (const s of [-1, 1]) for (let k = -3; k <= 3; k++) {
      B(x + k, -0.33, z + s * 5, 0.55, 0.03, 2, '#f4f1e9');
      B(x + s * 5, -0.33, z + k, 2, 0.03, 0.55, '#f4f1e9');
    }
    // Ghe da, thung rac, bon hoa, tram xe buyt
    let k = 0;
    for (const l of CITY_H) for (let t = -110; t <= 110; t += 10) {
      const z = l - 5.8, x = t + 2; k++;
      if (near(x, CITY_V, 8) || inCafe(x, z) || Math.abs(x + 101) < 10) continue;
      if (k % 7 === 0) {
        for (const o of [-1.5, 1.5]) B(x + o, 1, z, 0.12, 2.8, 0.12, '#2f3a42');
        B(x, 2.45, z, 3.8, 0.15, 1.5, '#1f9d55'); B(x, 1.3, z - 0.55, 3, 1.3, 0.08, '#bfe0ee');
      } else if (k % 3 === 0) {
        B(x, 0.2, z, 1.8, 0.15, 0.6, '#a9713f'); B(x, 0.6, z - 0.3, 1.8, 0.6, 0.12, '#a9713f');
        // bon chan ghe cham dat
        for (const o of [-0.75, 0.75]) for (const oz of [-0.2, 0.2]) B(x + o, -0.18, z + oz, 0.12, 0.62, 0.12, '#4a3626');
        // thung rac ben canh ghe
        B(x + 1.45, 0, z, 0.55, 0.9, 0.55, '#2e6b4f', { top: '#17181a' });
      } else if (k % 3 === 1) {
        B(x, 0.05, z, 2, 0.5, 0.7, '#8d8578');
        for (let i = 0; i < 4; i++) B(x - 0.7 + i * 0.47, 0.45, z, 0.36, 0.34, 0.36, ['#e11d48', '#f59e0b', '#a855f7'][(i + k) % 3]);
      } else B(x, 0.15, z, 0.55, 0.9, 0.55, '#2e6b4f', { top: '#17181a' });
      addCollider(k % 7 !== 0 && k % 3 === 0 ? x + 0.65 : x, z, k % 7 === 0 ? 3.2 : k % 3 === 0 ? 3.1 : 1.6, 0.6);
    }
    // Den giao thong o moi nga tu
    for (const x of CITY_V) for (const z of CITY_H) {
      const px = x + 4.5, pz = z - 4.5;
      B(px, 1.2, pz, 0.18, 3.4, 0.18, '#2f3a42');
      B(px, 3.1, pz, 0.45, 0.9, 0.45, '#192638');
      addCollider(px, pz, 0.3, 0.3);
    }
    // Song phia tay, chi mot cau o duong truoc quan (z = 21.4)
    let from = -125;
    for (const z of [21.4, 129]) {
      const to = z - 5.4;
      if (to > from) {
        B(-101, -0.45, (from + to) / 2, 14, 0.1, to - from, '#59b3d1');
        addCollider(-101, (from + to) / 2, 14, to - from);
      }
      from = z + 5.4;
    }
    // Cau bac qua song: lan can, tru, nhip vom
    for (const z of [21.4]) {
      for (const s of [-1, 1]) {
        const rz = z + s * 5.45;
        B(-101, -0.55, rz, 16, 0.35, 0.35, '#8d8578');
        B(-101, 0.75, rz, 16, 0.16, 0.22, '#b5482f');
        B(-101, 0.3, rz, 16, 0.08, 0.1, '#b5482f');
        for (let x = -109; x <= -93; x += 1.6) B(x, 0.25, rz, 0.16, 1.1, 0.16, '#8f3524');
        // vom do tren cau
        for (let i = 0; i < 24; i++) {
          const x = -108.7 + i * 0.67, y = 0.8 + Math.sin((i + 0.5) / 24 * Math.PI) * 2.6;
          B(x, y, rz, 0.75, 0.32, 0.3, '#b5482f');
          if (i % 4 === 2) B(x, (y + 0.7) / 2, rz, 0.12, y - 0.7, 0.12, '#8f3524');
        }
        for (const px of [-109, -93]) {
          B(px, 0.5, rz, 0.9, 1.9, 0.7, '#c9beb0', { top: '#efe3d0' });
          O.sphere(px, 1.65, rz, 0.24, 5, 8, '#ffe3a1', { emissive: true });
        }
        for (const px of [-105, -97]) B(px, -0.75, rz, 1, 0.8, 0.8, '#8d8578');
        addCollider(-101, rz, 16, 0.35);
      }
    }
    // Toa nha va cay
    const cols = ['#c08552', '#d9b878', '#7d9a94', '#a58bb8', '#c98d6b', '#b7a284', '#8fa9c4'];
    let n = 0;
    for (let x = -116; x <= 116; x += 13) for (let z = -112; z <= 112; z += 13) {
      n++;
      if (near(x, CITY_V, 9) || near(z, CITY_H, 9) || Math.abs(x + 101) < 13) continue;
      if (x > -38 && x < 34 && z > -34 && z < 30) continue;   // chua cho cho quan
      if (hash(n) < 0.22) {                                    // cong vien nho
        for (const [ox, oz] of [[-3, -2], [3, 1], [-1, 4]]) {
          B(x + ox, 0.4, z + oz, 0.45, 1.8, 0.45, '#6e4a35');
          O.sphere(x + ox, 2.2, z + oz, 1.35, 6, 9, '#3f8a45');
          O.sphere(x + ox + 0.7, 2.9, z + oz + 0.3, 0.9, 5, 8, '#57a551');
          O.sphere(x + ox - 0.6, 2.7, z + oz - 0.4, 0.8, 5, 8, '#2f7d3b');
          G.box(x + ox - 0.8, -0.505, z + oz - 0.6, 3, 0.02, 2.6, '#0b1a10', { alpha: 0.2 });
          addCollider(x + ox, z + oz, 0.7, 0.7);
        }
        continue;
      }
      const h = 4 + hash(n + 7) * 11, w = 7 + hash(n + 3) * 2.5;
      B(x, h / 2 - 0.45, z, w, h, w, cols[n % cols.length]);
      B(x, h - 0.32, z, w + 0.5, 0.35, w + 0.5, '#6e4a35');
      // cua so tung o tren 4 mat
      for (let y = 3.3; y < h - 1.2; y += 2.1) for (let k = -w / 2 + 1.3; k < w / 2 - 0.8; k += 2) {
        const lit = hash(n + y * 3 + k) > 0.75 ? '#f6d98a' : '#a9c9d8';
        for (const s of [-1, 1]) {
          B(x + k, y, z + s * (w / 2 + 0.04), 1, 1.2, 0.08, lit, { emissive: true });
          B(x + s * (w / 2 + 0.04), y, z + k, 0.08, 1.2, 1, lit, { emissive: true });
        }
      }
      // cua ra vao, mai hien soc, may lanh va bon nuoc tren noc
      const face = z + w / 2;
      B(x, 0.7, face + 0.07, 1.3, 2.2, 0.12, '#4a3626');
      for (let i = 0; i < 6; i++) B(x - 2 + i * 0.8, 2.1, face + 0.6, 0.8, 0.12, 1.2, i % 2 ? '#fff6e6' : cols[(n + 3) % cols.length]);
      for (const s of [-1, 1]) B(x + s * 2.3, 0.7, face + 0.06, 1.8, 1.5, 0.08, '#bfe0ee', { emissive: true });
      B(x - w / 4, h + 0.15, z, 1.4, 0.7, 1.1, '#dfe5e8');
      if (n % 2) O.cylinder(x + w / 4, h + 0.55, z - w / 5, 0.8, 1.4, 10, '#8d8578', { top: '#6e4a35' });
      // bong do, chan tuong, go mai, ban cong, bien hieu
      G.box(x - 1.6, -0.505, z - 1.1, w + 1.6, 0.02, w + 1.2, '#10141c', { alpha: 0.24 });
      B(x, 0.15, z, w + 0.16, 1.2, w + 0.16, '#5b4a42');
      B(x, 2.65, z, w + 0.45, 0.22, w + 0.45, '#efe3d0');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(x + sx * w / 2, h / 2 - 0.45, z + sz * w / 2, 0.35, h, 0.35, '#efe3d0');
      for (let y = 4.4; y < h - 1.5; y += 4.2) {
        B(x, y - 0.75, face + 0.45, w * 0.6, 0.14, 0.9, '#efe3d0');
        B(x, y - 0.35, face + 0.86, w * 0.6, 0.08, 0.08, '#2f3a42');
        for (let i = -3; i <= 3; i++) B(x + i * w * 0.095, y - 0.55, face + 0.86, 0.06, 0.45, 0.06, '#2f3a42');
      }
      B(x, 3.15, face + 0.14, w * 0.55, 0.6, 0.12, cols[(n + 2) % cols.length], { emissive: true });
      addCollider(x, z, w, w);
    }
    // Xe chay: moi duong 2 xe, moi chieu 1 lan
    const paint = ['#eb564c', '#ecc24a', '#2978be', '#dee9f6', '#1b9984'];
    const lanes = CITY_V.filter(v => v !== -26.4).map(v => [false, v]).concat(CITY_H.map(h => [true, h]));
    lanes.forEach(([horiz, line], i) => {
      for (const dir of [-1, 1]) for (let j = 0; j < 4; j++) {
        addCollider(0, 0, 0, 0);
        let start = -115 + j * 60 + hash(i * 3 + dir) * 20;
        while ((horiz ? CITY_V : CITY_H).some(l => Math.abs(start - l) < 9)) start += 3;
        CITY_CARS.push({ horiz, line: line + dir * 1.6, dir, p: start,
          kind: (i * 3 + j + dir + 6) % 5, col: paint[(i + j + dir + 6) % 5], box: COLLIDERS[COLLIDERS.length - 1] });
      }
    });
    // Nguoi di bo tren via he
    for (let i = 0; i < 220; i++) {
      const horiz = i % 2 === 0, list = horiz ? CITY_H : CITY_V;
      const line = list[i % 3 + (i % 5 === 0 ? 1 : 0)] + (hash(i) > 0.5 ? 4.5 : -4.5);
      // khong dat nguoi vao vung cam (quanh quan, song) vi se dung yen mai
      const blocked = q => { const x = horiz ? q : line, z = horiz ? line : q;
        return (Math.abs(x) < 19 && Math.abs(z) < 13) ; };
      let start = -115 + hash(i + 9) * 230;
      for (let k = 0; k < 80 && blocked(start); k++) start = start > 110 ? -115 : start + 3;
      if (blocked(start)) continue;   // ca doan duong nay bi cam
      CITY_PEOPLE.push({ horiz, line, dir: hash(i + 5) > 0.5 ? 1 : -1, p: start,
        v: 1.4 + hash(i + 2) * 1.2, col: cols[i % cols.length] });
    }
  }

  const carLen = c => [4.2, 4.2, 4.2, 1.8, 7][c.kind];
  let cityLast = 0;
  function drawCity(D, t) {
    const dt = Math.min(0.05, Math.max(0, t - cityLast)); cityLast = t;
    const redForHoriz = Math.floor(t / 6) % 2 === 1;
    for (const x of CITY_V) for (const z of CITY_H)
      D.box(x + 4.5, redForHoriz ? 3.4 : 2.9, z - 4.5, 0.52, 0.28, 0.52, redForHoriz ? '#ff5650' : '#2effa3', { emissive: true });
    for (const c of CITY_CARS) {
      const red = c.horiz ? redForHoriz : !redForHoriz;
      const L = carLen(c), W = c.kind === 3 ? 0.6 : 1.9;
      let np = c.p + c.dir * 9 * dt;
      // 1. Nga tu: dung o vach neu den do hoac con xe huong khac ben trong
      const stopAt = 5.2 + L / 2;
      for (const l of (c.horiz ? CITY_V : CITY_H)) {
        const d = (l - c.p) * c.dir;
        if (d < stopAt || d - 9 * dt >= stopAt) continue;    // chua toi vach trong khung nay
        const busy = CITY_CARS.some(o => o.horiz !== c.horiz && Math.abs(o.line - l) < 2 &&
          Math.abs(o.p - (c.line - c.dir * 1.6)) < 5.1999 + carLen(o) / 2);   // chi tinh xe da qua vach
        // khong vao nga tu neu phia ben kia chua du cho (tranh ket xe vong tron)
        const full = CITY_CARS.some(o => o !== c && o.line === c.line && o.horiz === c.horiz &&
          (o.p - c.p) * c.dir > 0 && (o.p - c.p) * c.dir < 2 * stopAt + (L + carLen(o)) / 2 + 2);
        if (red || busy || full) np = c.p;
      }
      // 2. Giu khoang cach voi xe truoc (tinh ca khi vong lai dau duong)
      const queued = CITY_CARS.some(o => {
        if (o === c || o.line !== c.line || o.horiz !== c.horiz) return false;
        const gap = (((o.p - c.p) * c.dir) % 244 + 244) % 244;
        return gap < (L + carLen(o)) / 2 + 1.5;
      });
      // 3. Khong de len nguoi choi va nguoi di bo
      const hw = (c.horiz ? L : W) / 2 + 0.7, hd = (c.horiz ? W : L) / 2 + 0.7;
      const inWay = (px, pz) => {
        const ahead = ((c.horiz ? px : pz) - c.p) * c.dir > 0;
        return ahead && Math.abs(px - (c.horiz ? np : c.line)) < hw && Math.abs(pz - (c.horiz ? c.line : np)) < hd;
      };
      const person = inWay(player.x, player.z) || CITY_PEOPLE.some(m => inWay(m.horiz ? m.p : m.line, m.horiz ? m.line : m.p));
      if (!queued && !person) c.p = np;
      if (c.p > 122) c.p -= 244; if (c.p < -122) c.p += 244;
      const x = c.horiz ? c.p : c.line, z = c.horiz ? c.line : c.p;
      const len = L, wid = c.kind === 3 ? 0.6 : 1.9;
      const w = c.horiz ? len : wid, d = c.horiz ? wid : len;
      const part = (along, y, l, h, wd, col, o) => D.box(x + (c.horiz ? along * c.dir : 0), y, z + (c.horiz ? 0 : along * c.dir), c.horiz ? l : wd, h, c.horiz ? wd : l, col, o);
      if (c.kind === 3) {                       // xe may co nguoi lai
        part(0, 0.3, 1.8, 0.45, 0.4, c.col);
        part(-0.1, 0.95, 0.4, 0.8, 0.55, '#334155');
        D.sphere(x, 1.55, z, 0.25, 4, 6, '#ee4d2d');
      } else if (c.kind === 4) {                // xe buyt
        part(0, 1.15, 7, 1.9, 2, c.col);
        part(0, 1.45, 6.4, 0.6, 2.06, '#22303c');
      } else {
        part(0, 0.2, 4.2, 0.7, 1.9, c.col);
        part(-0.2, 0.8, 2.3, 0.55, 1.7, '#22303c');
        part(-0.2, 1.12, 2.4, 0.1, 1.76, c.col);
      }
      if (c.kind !== 3) for (const s of [-len * 0.32, len * 0.32]) part(s, -0.08, 0.7, 0.55, 2.02, '#17181a');
      part(len / 2 + 0.02, 0.3, 0.06, 0.18, wid * 0.7, '#ffe9a8', { emissive: true });
      part(-len / 2 - 0.02, 0.3, 0.06, 0.18, wid * 0.7, '#fb3137', { emissive: true });
      Object.assign(c.box, { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    }
      drawAnimals(D, t);
    for (const m of CITY_PEOPLE) {
      const cross = m.horiz ? CITY_V : CITY_H;
      const wait = (m.horiz ? redForHoriz : !redForHoriz) && cross.some(l => { const g = (l - m.p) * m.dir; return g > 4 && g < 4.6; });
      let next = m.p + m.dir * m.v * (wait ? 0 : dt);
      const nx = m.horiz ? next : m.line, nz = m.horiz ? m.line : next;
      if (Math.abs(next) > 118 || (Math.abs(nx) < 19 && Math.abs(nz) < 13)) m.dir *= -1;
      else m.p = next;   // nguoi di bo cu di tiep, xe la ben nhuong
      const x = m.horiz ? m.p : m.line, z = m.horiz ? m.line : m.p;
      if (Math.hypot(x - player.x, z - player.z) > 75) continue;
      const step = wait ? 0 : Math.sin(t * 8 + m.line + m.v * 9) * 0.18;
      for (const s of [-1, 1]) D.box(x + (m.horiz ? step * s : 0.13 * s), 0.02, z + (m.horiz ? 0.13 * s : step * s), 0.16, 0.6, 0.16, '#1e293b');
      D.cylinder(x, 0.6, z, 0.24, 0.6, 7, m.col);
      D.sphere(x, 1.15, z, 0.25, 4, 7, '#fde2c4');
      D.sphere(x, 1.27, z, 0.23, 3, 7, '#292524');
    }
  }

  // Trang tri quan: du che, day den, chau cay, hoa, co
  function buildDecor(O, G) {
    const B = (x, y, z, w, h, d, c, o) => O.box(x, y, z, w, h, d, c, o);
    const rnd = n => { const v = Math.sin(n * 53.3) * 9137.7; return v - Math.floor(v); };
    // bong mem duoi ban ghe
    for (const tb of CAFE_TABLES) {
      const out = tb.id.startsWith('VH');
      G.cylinder(tb.x - 0.2, out ? -0.27 : 0.075, tb.z - 0.15, 1.1, 0.008, 18, '#1a120c', { alpha: 0.2 });
      // binh hoa nho tren ban
      O.cylinder(tb.x - 0.12, 0.89, tb.z - 0.12, 0.07, 0.18, 8, '#e8e2d6');
      O.sphere(tb.x - 0.12, 1.07, tb.z - 0.12, 0.1, 4, 7, ['#e11d48', '#f59e0b', '#a855f7'][Math.abs(Math.round(tb.x)) % 3]);
    }
    // day den treo truoc mai hien
    for (let x = -17; x <= 17; x += 0.85) {
      const sag = Math.abs(Math.sin(x * 0.55)) * 0.28;
      B(x, 2.92 - sag, 13.95, 0.85, 0.025, 0.025, '#2a211b');
      O.sphere(x, 2.82 - sag, 13.95, 0.085, 4, 6, '#ffd98a', { emissive: true });
    }
    // chau cay hai ben cua va doc tuong
    for (const [px, pz] of [[-2.3, 12.9], [2.3, 12.9], [-17, 12.9], [17, 12.9], [-18.9, -8], [-18.9, 0], [-18.9, 8]]) {
      O.cylinder(px, 0, pz, 0.36, 0.65, 10, '#b5623c', { top: '#3d2412' });
      for (let i = 0; i < 5; i++) O.sphere(px + (rnd(px + i) - 0.5) * 0.45, 0.55 + i * 0.17, pz + (rnd(pz + i) - 0.5) * 0.45, 0.32 - i * 0.03, 5, 8, i % 2 ? '#3f8a45' : '#2f7d3b');
    }
    // hoa giay leo tren dam mai
    for (let i = 0; i < 150; i++) {
      const x = -17.6 + rnd(i) * 35.2;
      if (Math.abs(x) < 5.2) continue;
      O.sphere(x, 3.55 + rnd(i + 3) * 0.3, 12.25 + rnd(i + 7) * 0.2, 0.11 + rnd(i + 1) * 0.1, 4, 6, i % 3 ? '#d6336c' : '#2f7d3b');
    }
    // co va hoa dai quanh quan
    for (let i = 0; i < 900; i++) {
      const x = -38 + rnd(i * 2) * 72, z = -32 + rnd(i * 2 + 1) * 62;
      if ((Math.abs(x) < 24 && z > -13 && z < 27) || Math.abs(x + 26.4) < 6 || Math.abs(z - 21.4) < 6 || (Math.abs(z + 21) < 6 && Math.abs(x) < 30)) continue;
      B(x, -0.36, z, 0.07, 0.3, 0.07, '#5f9a48', { rotY: i });
      if (i % 6 === 0) O.sphere(x, -0.18, z, 0.1, 3, 6, i % 12 ? '#fde047' : '#fff7ed');
    }
  }

  // Dong vat: cho, meo dao quanh; vit boi duoi song; chim bay
  let ANIMALS = null;
  function initAnimals() {
    const spots = [[-6, 15], [7, 15.5], [-13, 15], [13, 15]];
    for (let i = 0; spots.length < 24 && i < 600; i++) {
      const x = -68 + (i * 37.7) % 140, z = -70 + (i * 53.3) % 125;
      const onRoad = CITY_V.some(v => Math.abs(x - v) < 7) || CITY_H.some(h => Math.abs(z - h) < 7);
      if (!onRoad && !(Math.abs(x) < 22 && Math.abs(z) < 18) && !collidesAt(x, z, 2.2)) spots.push([x, z]);
    }
    ANIMALS = spots.map(([x, z], i) => ({ x, z, cat: i % 3 === 1, k: i,
      col: ['#a9713f', '#e8dcc4', '#3b3b3b', '#d97706', '#f8fafc'][i % 5] }));
  }
  function drawAnimals(D, t) {
    if (!ANIMALS) initAnimals();
    for (const a of ANIMALS) {
      const r = a.k < 4 ? 0.9 : 1.6, g = t * (0.45 + (a.k % 4) * 0.08) + a.k;
      const x = a.x + Math.cos(g) * r, z = a.z + Math.sin(g) * r * 0.55;
      if (Math.hypot(x - player.x, z - player.z) > 60) continue;
      const fx = -Math.sin(g), fz = Math.cos(g) * 0.55, len = Math.hypot(fx, fz), ux = fx / len, uz = fz / len;
      const rot = Math.atan2(uz, ux), sz = a.cat ? 0.7 : 1;
      const at = (f, side) => [x + ux * f * sz - uz * side * sz, z + uz * f * sz + ux * side * sz];
      for (const f of [-0.28, 0.28]) for (const sd of [-0.13, 0.13]) {
        const [lx, lz] = at(f, sd);
        D.box(lx + ux * Math.sin(t * 9 + f * 9 + sd * 20) * 0.07, -0.13 * sz, lz, 0.09, 0.34 * sz, 0.09, a.col);
      }
      D.box(x, 0.16 * sz, z, 0.8 * sz, 0.32 * sz, 0.36 * sz, a.col, { rotY: rot });
      const [hx, hz] = at(0.5, 0);
      D.sphere(hx, 0.42 * sz, hz, 0.22 * sz, 4, 7, a.col);
      for (const sd of [-0.13, 0.13]) {
        const [ex, ez] = at(0.48, sd);
        D.box(ex, 0.65 * sz, ez, 0.08 * sz, (a.cat ? 0.18 : 0.14) * sz, 0.08 * sz, '#4a2c17');
        const [ix, iz] = at(0.7, sd * 0.6);
        D.sphere(ix, 0.45 * sz, iz, 0.035, 3, 5, '#0f172a');
      }
      const [tx, tz] = at(-0.48, 0);
      D.box(tx, (a.cat ? 0.42 : 0.32) * sz, tz, 0.08, (a.cat ? 0.4 : 0.24) * sz, 0.08, a.col);
    }
    for (let i = 0; i < 16; i++) {             // vit
      const x = -101 + Math.sin(t * 0.2 + i) * 4, z = -74 + i * 9.3 + Math.cos(t * 0.3 + i) * 2;
      if (CITY_H.some(h => Math.abs(z - h) < 7)) continue;
      D.sphere(x, -0.24, z, 0.36, 4, 7, i % 3 ? '#f8fafc' : '#facc15');
      D.sphere(x + 0.28, 0.12, z, 0.19, 4, 6, i % 3 ? '#f8fafc' : '#facc15');
      D.box(x + 0.5, 0.1, z, 0.18, 0.07, 0.14, '#f97316');
    }
    for (let i = 0; i < 14; i++) {             // chim bay thanh dan
      const g = t * 0.25 + i * 0.12 + (i % 2) * 3.14;
      const x = Math.cos(g) * (30 + i), z = Math.sin(g) * (24 + i), y = 9 + (i % 4) * 0.6;
      const flap = Math.sin(t * 9 + i) * 0.22;
      D.box(x, y, z, 0.28, 0.16, 0.28, '#334155');
      for (const s of [-1, 1]) D.box(x + Math.cos(g) * s * 0.38, y + flap, z + Math.sin(g) * s * 0.38, 0.5, 0.05, 0.24, '#64748b', { rotY: g });
    }
  }
