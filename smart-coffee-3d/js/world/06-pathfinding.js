// SMART COFFEE 3D - world/06-pathfinding.js
// Tim duong A* theo COLLIDERS
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  const PATH_GRID = {
    minX: -24.5, maxX: 22.0,
    minZ: -12.0, maxZ: 23.0,
    cell: 0.4,
    cols: 0, rows: 0, free: null,
    agentRadius: 0.34
  };

  function invalidatePathGrid() {
    PATH_GRID.free = null;
  }

  function buildPathGrid() {
    if (PATH_GRID.free) return PATH_GRID;
    const g = PATH_GRID;
    g.cols = Math.floor((g.maxX - g.minX) / g.cell) + 1;
    g.rows = Math.floor((g.maxZ - g.minZ) / g.cell) + 1;
    g.free = new Uint8Array(g.cols * g.rows);
    for (let j = 0; j < g.rows; j++) {
      const z = g.minZ + j * g.cell;
      for (let i = 0; i < g.cols; i++) {
        const x = g.minX + i * g.cell;
        g.free[j * g.cols + i] = collidesAt(x, z, g.agentRadius) ? 0 : 1;
      }
    }
    return g;
  }

  function snapFreeCell(g, x, z) {
    let best = -1, bestD = Infinity;
    for (let j = 0; j < g.rows; j++) {
      const dz = g.minZ + j * g.cell - z;
      if (dz * dz > bestD) continue;
      for (let i = 0; i < g.cols; i++) {
        const idx = j * g.cols + i;
        if (!g.free[idx]) continue;
        const dx = g.minX + i * g.cell - x;
        const d = dx * dx + dz * dz;
        if (d < bestD) { bestD = d; best = idx; }
      }
    }
    return best;
  }

  function lineClearForPath(x0, z0, x1, z1, radius = 0.33) {
    const dist = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(1, Math.ceil(dist / 0.16));
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      if (collidesAt(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, radius)) return false;
    }
    return true;
  }

  // A* pathfinder strictly respecting COLLIDERS across indoor, patio, sidewalk & street.
  function findHandoverPath(sx, sz, gx, gz) {
    const g = buildPathGrid();
    const start = snapFreeCell(g, sx, sz);
    const goal = snapFreeCell(g, gx, gz);
    if (start < 0 || goal < 0) return null;
    if (start === goal) return [{ x: gx, z: gz }];

    const total = g.cols * g.rows;
    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const came = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);

    const gi = goal % g.cols, gj = Math.floor(goal / g.cols);
    const heur = idx => Math.hypot((idx % g.cols) - gi, Math.floor(idx / g.cols) - gj);

    gScore[start] = 0;
    fScore[start] = heur(start);
    inOpen[start] = 1;
    const open = [start];
    let found = false;

    while (open.length) {
      let bi = 0;
      for (let k = 1; k < open.length; k++) {
        if (fScore[open[k]] < fScore[open[bi]]) bi = k;
      }
      const cur = open.splice(bi, 1)[0];
      inOpen[cur] = 0;
      if (cur === goal) { found = true; break; }
      if (closed[cur]) continue;
      closed[cur] = 1;

      const ci = cur % g.cols, cj = Math.floor(cur / g.cols);
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const ni = ci + di, nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= g.cols || nj >= g.rows) continue;
          const nIdx = nj * g.cols + ni;
          if (!g.free[nIdx] || closed[nIdx]) continue;
          if (di && dj && (!g.free[cj * g.cols + ni] || !g.free[nj * g.cols + ci])) continue;
          const cost = gScore[cur] + Math.hypot(di, dj);
          if (cost < gScore[nIdx]) {
            gScore[nIdx] = cost;
            fScore[nIdx] = cost + heur(nIdx);
            came[nIdx] = cur;
            if (!inOpen[nIdx]) {
              open.push(nIdx);
              inOpen[nIdx] = 1;
            }
          }
        }
      }
    }

    if (!found) return null;
    const cells = [];
    let cur = goal;
    while (cur !== -1) {
      cells.push(cur);
      if (cur === start) break;
      cur = came[cur];
    }
    cells.reverse();

    const rawPts = cells.map(idx => ({
      x: g.minX + (idx % g.cols) * g.cell,
      z: g.minZ + Math.floor(idx / g.cols) * g.cell
    }));
    const goalSafe = !collidesAt(gx, gz, g.agentRadius);
    if (goalSafe) rawPts.push({ x: gx, z: gz });

    // String-pulling smoothing that never cuts through any collider
    const smooth = [];
    let ax = sx, az = sz, idx = 0;
    while (idx < rawPts.length) {
      let far = idx;
      for (let k = rawPts.length - 1; k > idx; k--) {
        if (lineClearForPath(ax, az, rawPts[k].x, rawPts[k].z, g.agentRadius)) {
          far = k;
          break;
        }
      }
      smooth.push(rawPts[far]);
      ax = rawPts[far].x;
      az = rawPts[far].z;
      idx = far + 1;
    }
    return smooth;
  }

  // No-op stubs kept so legacy callers never throw
  function requestHandover() { return false; }
  function updateHandovers() {}
  function drawHandoverItems() {}
