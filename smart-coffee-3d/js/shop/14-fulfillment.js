// SMART COFFEE 3D - shop/14-fulfillment.js
// Pha che, phuc vu, khach, thanh toan, shipper, xe tai, cua kho
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

(function () {
  const FULFILL = {
    brewQueue: [],     // { orderId, code, cups, brewTotal, brewLeft, baristaId, status }
    serveQueue: [],    // { kind: 'serve'|'bill'|'cash', orderId, code, customer } - viec cua phuc vu
    moneyPops: [],     // { staffId, amount, born } - so tien bay len tren dau nguoi thu
    tableCash: [],     // Tien khach de lai tren ban, cho phuc vu ra lay
    shippers: [],      // Motorbike shippers (ShopeeFood / GrabFood)
    customers: [],     // Walk-in & manual dine-in customers
    servers: [],       // Active server delivery jobs (1 job per server!)
    trucks: [],        // Queued supply trucks
    doors: [           // Auto sliding doors in x = 7.8 partition gaps
      { x: 7.8, z: -1.0, width: 2.2, open: 0 },
      { x: 7.8, z: 5.0,  width: 2.2, open: 0 }
    ],
    walkInTimer: 3.5,
    autoShipperTimer: 30 + Math.random() * 30,
    seq: 0
  };

  // Verified walkable anchor coordinates (checked against COLLIDERS)
  const BAR_PICKUP = { x: -12.8, z: -3.5 };
  // Cho dung tra tien truoc may tinh tien (xep hang neu dong)
  const CASHIER_SPOTS = [1.4, 2.4, 3.4, 4.4].map(z => ({ x: -13.1, z }));
  const BIKE_SPOTS = [-6.8, -4.4, 4.4, 6.8, -9.2, 9.2];
  const WH_DROP_SPOTS = [
    { x: 13.8, z: -2.0 },
    { x: 13.8, z: -5.2 },
    { x: 14.4, z: 2.0 },
    { x: 13.8, z: 5.5 }
  ];
  const CUST_OUTFITS = ['#3b82f6', '#a855f7', '#0d9488', '#d97706', '#e11d48', '#4f46e5', '#0284c7'];
  const CUST_HAIRS = ['#1e293b', '#3f2718', '#292524', '#451a03'];
  const TRUCK_SPACING = 7.8;
  const TRUCK_STOP_X = 2.0;

  function findPath(sx, sz, gx, gz) {
    if (typeof findHandoverPath === 'function') {
      const p = findHandoverPath(sx, sz, gx, gz);
      if (p && p.length) return p;
    }
    return [{ x: gx, z: gz }];
  }

  function moveAlong(entity, path, speed, dt) {
    if (!path || path.length === 0) return true;
    const wp = path[0];
    const dx = wp.x - entity.x;
    const dz = wp.z - entity.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.14) {
      entity.x = wp.x;
      entity.z = wp.z;
      path.shift();
      return path.length === 0;
    }
    const step = Math.min(dist, speed * dt);
    const nx = entity.x + (dx / dist) * step;
    const nz = entity.z + (dz / dist) * step;
    entity.x = nx;
    entity.z = nz;
    const targetRot = Math.atan2(-dx, dz);
    let diff = targetRot - entity.facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    entity.facing += diff * Math.min(1, dt * 11);
    entity.walkPhase = (entity.walkPhase || 0) + dt * 9.5;
    return false;
  }

  function getStaffByRole(role, requireFree) {
    return STAFF.filter(s => s.role === role && (!requireFree || !s.busy));
  }

  function getOccupiedTableIds() {
    return new Set(FULFILL.customers.map(c => c.tableId));
  }

  function pickRandomEmptyTable() {
    if (typeof CAFE_TABLES === 'undefined' || !CAFE_TABLES.length) return null;
    const used = getOccupiedTableIds();
    const free = CAFE_TABLES.filter(t => !used.has(t.id));
    if (!free.length) return null;
    return free[Math.floor(Math.random() * free.length)];
  }

  function tableGeometry(tb) {
    if (tb.id.startsWith('VH')) {
      if (tb.x < -18) {
        return {
          seatX: tb.x + tb.r + 0.44, seatZ: tb.z, seatFacing: Math.PI / 2,
          approachX: tb.x + tb.r + 1.05, approachZ: tb.z,
          cupX: tb.x + 0.15, cupZ: tb.z
        };
      }
      return {
        seatX: tb.x, seatZ: tb.z + tb.r + 0.44, seatFacing: Math.PI,
        approachX: tb.x, approachZ: tb.z + tb.r + 1.05,
        cupX: tb.x, cupZ: tb.z + 0.12
      };
    }
    if (tb.shape === 'rect') {
      return {
        seatX: tb.x - 0.58, seatZ: tb.z + 1.08, seatFacing: Math.PI,
        approachX: tb.x + 0.58, approachZ: tb.z + 1.75,
        cupX: tb.x - 0.35, cupZ: tb.z + 0.12
      };
    }
    return {
      seatX: tb.x, seatZ: tb.z + 1.3, seatFacing: Math.PI,
      approachX: tb.x + 1.15, approachZ: tb.z + 1.7,
      cupX: tb.x, cupZ: tb.z + 0.15
    };
  }

  function pickFreeBikeSpot() {
    const taken = new Set(FULFILL.shippers.map(s => s.bikeSpot));
    for (const bx of BIKE_SPOTS) {
      if (!taken.has(bx)) return bx;
    }
    return BIKE_SPOTS[FULFILL.seq % BIKE_SPOTS.length];
  }

  // =========================================================================
  // 1. BREWING QUEUE (nhan don -> dang pha -> tu dong bao "Da pha xong")
  // =========================================================================
  function enqueueBrewing(order) {
    const cups = order.items.reduce((s, i) => s + i.qty, 0);
    const totalTime = Math.min(14, 5 + Math.max(0, cups - 1) * 1.5);
    FULFILL.brewQueue.push({
      orderId: order.id,
      code: order.code,
      channel: order.channel,
      cups,
      brewTotal: totalTime,
      brewLeft: totalTime,
      baristaId: null,
      status: 'waiting'
    });
  }

  function getOrderBrewInfo(orderId) {
    return FULFILL.brewQueue.find(b => b.orderId === orderId) || null;
  }
  window.getOrderBrewInfo = getOrderBrewInfo;

  window.getPayStatus = function (orderId) {
    const c = FULFILL.customers.find(x => x.orderId === orderId);
    if (!c) return null;
    if (c.phase === 'drinking') return 'Khách đang uống';
    if (c.phase === 'waiting_bill') return 'Gọi tính tiền';
    if (c.phase === 'to_cashier' || c.phase === 'paying') return 'Đang trả ở quầy';
    return null;
  };

  function markOrderReady(orderId) {
    // 1. Notify shop panel
    if (typeof window.onOrderBrewReady === 'function') {
      window.onOrderBrewReady(orderId);
    }
    // 2. If dine-in customer exists, push to serve queue (strictly 1 order per server!)
    const cust = FULFILL.customers.find(c => c.orderId === orderId);
    if (cust && !cust.hasDrink) {
      FULFILL.serveQueue.push({ kind: 'serve', orderId, code: cust.orderCode, customer: cust });
    }
    // 3. Shipper waiting for this order automatically gets signaled when checking status!
    const sh = FULFILL.shippers.find(s => s.orderId === orderId);
    if (sh) sh.orderReady = true;
    // Don tai quay khong co ban trong (khong co khach/shipper di theo): tu giao va thu tien
    if (!cust && !sh && typeof window.completeOrderById === 'function') window.completeOrderById(orderId);
  }

  // =========================================================================
  // 2. DISPATCH ORDERS (manual from UI OR auto from walk-in customer)
  // =========================================================================
  function spawnAutoShipper() {
    const activeAuto = FULFILL.shippers.filter(s => s.autoShipper).length;
    if (activeAuto >= 2) return; // Max 2 autonomous shippers at once
    const channel = Math.random() > 0.5 ? 'GrabFood' : 'ShopeeFood';
    if (typeof window.createAutoShipperOrder !== 'function') return;
    const order = window.createAutoShipperOrder(channel);
    if (!order) return;
    dispatchOrderAnimation(order, null, true);
  }

  function dispatchOrderAnimation(order, existingCustomer, isAutoShipper = false) {
    FULFILL.seq++;
    enqueueBrewing(order);

    if (order.channel === 'ShopeeFood' || order.channel === 'GrabFood') {
      const isShopee = order.channel === 'ShopeeFood';
      const bikeX = pickFreeBikeSpot();
      const bikeZ = 18.6;
      const startX = isShopee ? -34.0 : 34.0;
      FULFILL.shippers.push({
        id: 'shp_' + FULFILL.seq,
        orderId: order.id,
        orderCode: order.code,
        orderReady: false,
        autoShipper: isAutoShipper,
        brand: isShopee ? 'ShopeeFood' : 'GrabFood',
        color: isShopee ? '#ee4d2d' : '#00b14f',
        darkColor: isShopee ? '#c73a1e' : '#008a3d',
        bikeX: startX,
        bikeZ,
        bikeSpot: bikeX,
        bikeFacing: isShopee ? Math.PI / 2 : -Math.PI / 2,
        x: startX,
        z: bikeZ,
        facing: isShopee ? Math.PI / 2 : -Math.PI / 2,
        walkPhase: 0,
        phase: 'riding_in', // riding_in -> walk_in -> waiting -> pickup -> walk_out -> riding_out
        timer: 0,
        onBike: true,
        carrying: false,
        path: []
      });
      if (typeof addWorkflowLog === 'function') {
        addWorkflowLog('barista_1', 'barista_2', `🛵 Đơn ${order.channel} ${order.code} đã vào Pha chế — shipper áo ${isShopee ? 'cam' : 'xanh'} đang chạy xe tới!`);
      }
      return { tableId: null };
    }

    // "Tại quán": if already triggered by an autonomous walk-in customer, just return their table!
    if (existingCustomer) {
      return { tableId: existingCustomer.tableId };
    }

    // Manual "Tại quán" order: seat a customer at a random empty table right away
    const tb = pickRandomEmptyTable();
    if (!tb) {
      if (typeof addWorkflowLog === 'function') {
        addWorkflowLog('server_1', 'barista_1', `⚠️ Cả 12 bàn đều có khách! Đơn ${order.code} chờ tại quầy.`);
      }
      return { tableId: null };
    }
    const geo = tableGeometry(tb);
    tb.status = 'Có khách';
    const side = Math.random() > 0.5 ? 1 : -1;
    const spawnX = side * 9;
    const cust = {
      id: 'cust_' + FULFILL.seq,
      orderId: order.id,
      orderCode: order.code,
      tableId: tb.id,
      x: side * 34,
      z: 16.9,
      facing: Math.PI,
      seatX: geo.seatX, seatZ: geo.seatZ, seatFacing: geo.seatFacing,
      approachX: geo.approachX, approachZ: geo.approachZ,
      cupX: geo.cupX, cupZ: geo.cupZ,
      phase: 'walking_in', // walking_in -> waiting_order -> drinking -> leaving
      autoOrder: false,
      drinkTimer: 0,
      hasDrink: false,
      walkPhase: 0,
      outfit: CUST_OUTFITS[FULFILL.seq % CUST_OUTFITS.length],
      hair: CUST_HAIRS[FULFILL.seq % CUST_HAIRS.length],
      path: [{ x: spawnX, z: 17.5 }, ...findPath(spawnX, 17.5, geo.approachX, geo.approachZ)]
    };
    FULFILL.customers.push(cust);

    if (typeof addWorkflowLog === 'function') {
      addWorkflowLog('server_1', 'barista_1', `☕ Đơn tại quán ${order.code} → khách vào bàn ${tb.id}, đang pha chế.`);
    }
    return { tableId: tb.id };
  }
  window.dispatchOrderAnimation = dispatchOrderAnimation;

  function releaseDineInOrder(orderId, cancelled) {
    // Also remove from queues if cancelled/completed early
    FULFILL.brewQueue = FULFILL.brewQueue.filter(b => b.orderId !== orderId);
    FULFILL.serveQueue = FULFILL.serveQueue.filter(s => s.kind === 'cash' || s.orderId !== orderId);

    // Shipper dang cho don nay: don da giao thi lay tui di, don bi huy thi ve tay khong
    const sh = FULFILL.shippers.find(s => s.orderId === orderId);
    if (sh) {
      if (cancelled) sh.cancelled = true;
      else sh.orderReady = true;
    }

    const cust = FULFILL.customers.find(c => c.orderId === orderId);
    if (!cust) return;
    if (typeof CAFE_TABLES !== 'undefined') {
      const tb = CAFE_TABLES.find(t => t.id === cust.tableId);
      if (tb) tb.status = 'Trống';
    }
    if (cust.phase !== 'leaving') {
      // Chi dich ra canh ban neu khach dang ngoi; dang di / dang o quay thi di tiep tu cho hien tai
      if (['waiting_order', 'drinking', 'waiting_bill'].includes(cust.phase)) {
        cust.x = cust.approachX;
        cust.z = cust.approachZ;
      }
      cust.phase = 'leaving';
      const exitX = (FULFILL.seq % 2 === 0 ? -12 : 12);
      cust.path = findPath(cust.x, cust.z, exitX, 18.2);
    }
  }
  window.releaseDineInOrder = releaseDineInOrder;

  function markManualOrderReady(orderId) {
    // Remove from brew queue if player manually clicked "Báo xong món"
    const bIdx = FULFILL.brewQueue.findIndex(b => b.orderId === orderId);
    if (bIdx >= 0) {
      const b = FULFILL.brewQueue.splice(bIdx, 1)[0];
      if (b.baristaId && STAFF_MAP[b.baristaId]) {
        STAFF_MAP[b.baristaId].busy = false;
        STAFF_MAP[b.baristaId].status = 'Rảnh';
      }
    }
    const cust = FULFILL.customers.find(c => c.orderId === orderId);
    if (cust && !cust.hasDrink && !FULFILL.serveQueue.some(q => q.orderId === orderId)) {
      FULFILL.serveQueue.push({ kind: 'serve', orderId, code: cust.orderCode, customer: cust });
    }
    const sh = FULFILL.shippers.find(s => s.orderId === orderId);
    if (sh) sh.orderReady = true;
  }
  window.markManualOrderReady = markManualOrderReady;

  // =========================================================================
  // 2b. THANH TOAN: ra quay / goi nhan vien / de tien tren ban
  // =========================================================================
  function logPay(msg) {
    if (typeof addWorkflowLog === 'function') addWorkflowLog('server_1', 'barista_1', msg);
  }

  function settleOrder(orderId) {
    const ok = typeof window.completeOrderById === 'function' && window.completeOrderById(orderId);
    if (!ok) releaseDineInOrder(orderId);
    return !!ok;
  }

  function orderTotal(orderId) {
    return typeof window.getOrderTotal === 'function' ? window.getOrderTotal(orderId) : 0;
  }

  function popMoney(staffId, amount) {
    if (amount > 0) FULFILL.moneyPops.push({ staffId, amount, born: state.time });
  }

  // Thu o quay: barista dung gan khach nhat nhan tien (khong co thi phuc vu)
  function cashierStaff(c) {
    const pool = STAFF.filter(s => s.role === 'barista');
    const list = pool.length ? pool : STAFF.filter(s => s.role === 'server');
    return list.slice().sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
  }

  function startPayment(c) {
    const r = Math.random();
    if (r < 1 / 3) {
      const taken = new Set(FULFILL.customers.filter(o => o !== c && (o.phase === 'to_cashier' || o.phase === 'paying')).map(o => o.cashierSlot));
      let slot = CASHIER_SPOTS.findIndex((_, i) => !taken.has(i));
      if (slot < 0) slot = CASHIER_SPOTS.length - 1;
      c.cashierSlot = slot;
      c.x = c.approachX;
      c.z = c.approachZ;
      c.phase = 'to_cashier';
      c.path = findPath(c.x, c.z, CASHIER_SPOTS[slot].x, CASHIER_SPOTS[slot].z);
      logPay(`🧾 Khách bàn ${c.tableId} (${c.orderCode}) ra quầy bar tính tiền.`);
    } else if (r < 2 / 3) {
      c.phase = 'waiting_bill';
      FULFILL.serveQueue.push({ kind: 'bill', orderId: c.orderId, code: c.orderCode, customer: c });
      logPay(`🙋 Khách bàn ${c.tableId} (${c.orderCode}) gọi nhân viên ra thu tiền.`);
    } else {
      logPay(`💵 Khách bàn ${c.tableId} (${c.orderCode}) để tiền trên bàn rồi về.`);
      const amount = orderTotal(c.orderId);
      settleOrder(c.orderId);
      // Giu ban o trang thai "Cho don" den khi phuc vu lay tien
      const tb = CAFE_TABLES.find(t => t.id === c.tableId);
      if (tb) tb.status = 'Chờ dọn';
      const cash = { amount, tableId: c.tableId, x: c.cupX + 0.3, z: c.cupZ };
      FULFILL.tableCash.push(cash);
      FULFILL.serveQueue.push({ kind: 'cash', orderId: c.orderId, code: c.orderCode, customer: c, cash });
    }
  }

  // =========================================================================
  // 3. AUTONOMOUS WALK-IN CUSTOMERS (stop spawning when all 12 tables full!)
  // =========================================================================
  function spawnWalkInCustomer() {
    const tb = pickRandomEmptyTable();
    if (!tb) return; // All 12 tables occupied -> do not spawn more!
    FULFILL.seq++;
    const geo = tableGeometry(tb);
    tb.status = 'Có khách';
    const side = Math.random() > 0.5 ? 1 : -1;
    const spawnX = side * 9;
    const cust = {
      id: 'cust_' + FULFILL.seq,
      orderId: null,
      orderCode: null,
      tableId: tb.id,
      x: side * 34,
      z: 16.9,
      facing: Math.PI,
      seatX: geo.seatX, seatZ: geo.seatZ, seatFacing: geo.seatFacing,
      approachX: geo.approachX, approachZ: geo.approachZ,
      cupX: geo.cupX, cupZ: geo.cupZ,
      phase: 'walking_in',
      autoOrder: true,
      drinkTimer: 0,
      hasDrink: false,
      walkPhase: 0,
      outfit: CUST_OUTFITS[FULFILL.seq % CUST_OUTFITS.length],
      hair: CUST_HAIRS[FULFILL.seq % CUST_HAIRS.length],
      path: [{ x: spawnX, z: 17.8 }, ...findPath(spawnX, 17.8, geo.approachX, geo.approachZ)]
    };
    FULFILL.customers.push(cust);
  }

  // =========================================================================
  // 4. QUEUED DELIVERY TRUCKS (never overlap!)
  // =========================================================================
  function dispatchTruckDelivery(itemName, qty, unit) {
    FULFILL.seq++;
    const truck = {
      id: 'trk_' + FULFILL.seq,
      label: `+${qty} ${unit} ${itemName}`,
      x: -36.0 - FULFILL.trucks.filter(t => t.phase !== 'leaving').length * TRUCK_SPACING,
      z: 21.8,
      exitX: 40.0,
      phase: 'queued', // queued -> unloading -> closing -> leaving
      doorsOpen: 0,
      boxesLeft: 3,
      boxesDelivered: 0,
      totalBoxes: 3,
      workers: [],
      timer: 0
    };
    FULFILL.trucks.push(truck);

    if (typeof addWorkflowLog === 'function') {
      const qPos = FULFILL.trucks.filter(t => t.phase !== 'leaving').length;
      addWorkflowLog('warehouse_1', 'warehouse_1', `🚚 Xe tải nhập kho (+${qty} ${unit} ${itemName})${qPos > 1 ? ` — xếp hàng thứ ${qPos}` : ' đang tiến vào!'}`);
    }
  }
  window.dispatchTruckDelivery = dispatchTruckDelivery;

  function assignWarehouseWorkers(truck) {
    const workers = getStaffByRole('warehouse', true);
    workers.forEach((s, i) => {
      if (truck.boxesLeft <= 0) return;
      s.busy = true;
      s.walking = true;
      s.status = 'Đang dỡ hàng';
      s.carryPose = null;
      const rearX = truck.x - 3.6;
      const rearZ = truck.z - 0.6;
      truck.workers.push({
        staffId: s.id,
        phase: 'to_truck', // to_truck -> pick -> to_wh -> drop -> done
        timer: i * 0.3,
        carrying: false,
        dropSpot: WH_DROP_SPOTS[(truck.boxesDelivered + i) % WH_DROP_SPOTS.length],
        path: findPath(s.x, s.z, rearX, rearZ)
      });
    });
  }

  // =========================================================================
  // 5. AUTOMATIC WAREHOUSE DOORS (x = 7.8)
  // =========================================================================
  function updateWarehouseDoors(dt) {
    const actors = [player, ...STAFF, ...FULFILL.customers, ...FULFILL.shippers];
    for (const d of FULFILL.doors) {
      let near = false;
      for (const a of actors) {
        if (!a) continue;
        if (Math.hypot(a.x - d.x, a.z - d.z) < 2.6) { near = true; break; }
      }
      const target = near ? 1 : 0;
      const speed = near ? 4.2 : 2.8;
      if (d.open < target) d.open = Math.min(target, d.open + speed * dt);
      else if (d.open > target) d.open = Math.max(target, d.open - speed * dt);
    }
  }

  function drawWarehouseDoors(D) {
    for (const d of FULFILL.doors) {
      const half = d.width * 0.5;
      const panelW = half - 0.04;
      const slide = d.open * (panelW * 0.92);
      // Overhead metal rail frame
      D.box(d.x, 2.58, d.z, 0.22, 0.14, d.width + 0.32, '#4a3626');
      D.box(d.x, 1.3, d.z - half - 0.06, 0.18, 2.6, 0.12, '#4a3626');
      D.box(d.x, 1.3, d.z + half + 0.06, 0.18, 2.6, 0.12, '#4a3626');
      // Two sliding door leaves (wood frame + translucent cyan panel)
      for (const side of [-1, 1]) {
        const pz = d.z + side * (panelW * 0.5 + 0.01 + slide);
        D.box(d.x, 1.24, pz, 0.07, 2.46, panelW, '#8b5a34', { top: '#c99a63' });
        D.box(d.x, 1.32, pz, 0.085, 1.5, panelW * 0.68, '#b8dce8', { alpha: 0.72 });
      }
    }
  }
  window.drawWarehouseDoors = drawWarehouseDoors;

  // =========================================================================
  // 6. MAIN UPDATE LOOP
  // =========================================================================
  function updateFulfillment(dt) {
    // A. Autonomous walk-in customers
    FULFILL.walkInTimer -= dt;
    if (FULFILL.walkInTimer <= 0) {
      spawnWalkInCustomer();
      FULFILL.walkInTimer = 11 + Math.random() * 6;
    }

    // A2. Autonomous GrabFood / ShopeeFood shippers (random 30–60s, max 2 active)
    FULFILL.autoShipperTimer -= dt;
    if (FULFILL.autoShipperTimer <= 0) {
      spawnAutoShipper();
      FULFILL.autoShipperTimer = 30 + Math.random() * 30;
    }

    // B. Brewing Queue: assign free baristas, tick brew timers, auto-mark "Đã pha xong"
    const freeBaristas = getStaffByRole('barista', true);
    for (const job of FULFILL.brewQueue) {
      if (job.status === 'waiting' && freeBaristas.length > 0) {
        const b = freeBaristas.shift();
        b.busy = true;
        b.status = 'Đang pha';
        job.baristaId = b.id;
        job.status = 'brewing';
      }
    }
    for (let i = FULFILL.brewQueue.length - 1; i >= 0; i--) {
      const job = FULFILL.brewQueue[i];
      if (job.status !== 'brewing') continue;
      job.brewLeft -= dt;
      if (job.brewLeft <= 0) {
        const b = STAFF_MAP[job.baristaId];
        if (b) { b.busy = false; b.status = 'Rảnh'; }
        FULFILL.brewQueue.splice(i, 1);
        markOrderReady(job.orderId);
      }
    }

    // C. Dine-in Serve Queue: strictly 1 order per free server!
    while (FULFILL.serveQueue.length > 0) {
      const freeServers = getStaffByRole('server', true);
      if (freeServers.length === 0) break;
      const item = FULFILL.serveQueue.shift();
      const s = freeServers[0];
      s.busy = true;
      s.walking = true;
      s.status = item.kind === 'serve' ? 'Đang phục vụ' : 'Đang thu tiền';
      s.carryPose = null;
      const atBar = item.kind === 'serve';
      FULFILL.servers.push({
        kind: item.kind,
        cash: item.cash,
        staffId: s.id,
        orderId: item.orderId,
        code: item.code,
        customer: item.customer,
        phase: atBar ? 'to_bar' : 'to_table', // to_bar -> pick -> to_table -> serve -> return
        timer: 0,
        carrying: false,
        path: atBar ? findPath(s.x, s.z, BAR_PICKUP.x, BAR_PICKUP.z)
          : findPath(s.x, s.z, item.customer.approachX, item.customer.approachZ)
      });
    }

    // Update active servers
    for (let i = FULFILL.servers.length - 1; i >= 0; i--) {
      const sv = FULFILL.servers[i];
      const staff = STAFF_MAP[sv.staffId];
      if (!staff) { FULFILL.servers.splice(i, 1); continue; }

      // Khach da di (don huy / da thanh toan) -> phuc vu quay ve, khong keo khach ngoi lai
      const gone = sv.kind === 'serve' ? sv.customer.phase === 'leaving'
        : (sv.kind === 'bill' && sv.customer.phase !== 'waiting_bill');
      if (sv.phase !== 'return' && gone) {
        sv.carrying = false;
        staff.carryPose = null;
        staff.walking = true;
        sv.phase = 'return';
        sv.path = findPath(staff.x, staff.z, staff.homeX, staff.homeZ);
      }

      if (sv.phase === 'to_bar') {
        if (moveAlong(staff, sv.path, 6.6, dt)) {
          sv.phase = 'pick';
          sv.timer = 0.7;
          staff.walking = false;
          staff.facing = -Math.PI / 2;
          staff.carryPose = 'tray';
        }
      } else if (sv.phase === 'pick') {
        sv.timer -= dt;
        if (sv.timer <= 0) {
          sv.carrying = true;
          sv.phase = 'to_table';
          staff.walking = true;
          sv.path = findPath(staff.x, staff.z, sv.customer.approachX, sv.customer.approachZ);
        }
      } else if (sv.phase === 'to_table') {
        if (moveAlong(staff, sv.path, 6.2, dt)) {
          sv.phase = 'serve';
          sv.timer = 0.9;
          staff.walking = false;
          const dx = sv.customer.seatX - staff.x, dz = sv.customer.seatZ - staff.z;
          staff.facing = Math.atan2(-dx, dz);
        }
      } else if (sv.phase === 'serve') {
        sv.timer -= dt;
        if (sv.timer <= 0) {
          sv.carrying = false;
          if (sv.kind === 'serve') {
            sv.customer.hasDrink = true;
            sv.customer.phase = 'drinking';
            sv.customer.drinkTimer = 18 + Math.random() * 8;
          } else if (sv.kind === 'bill') {
            const amount = orderTotal(sv.orderId);
            if (settleOrder(sv.orderId)) popMoney(sv.staffId, amount);
          } else {
            FULFILL.tableCash = FULFILL.tableCash.filter(m => m !== sv.cash);
            popMoney(sv.staffId, sv.cash.amount);
            const tb = CAFE_TABLES.find(t => t.id === sv.cash.tableId);
            if (tb) tb.status = 'Trống';
          }
          staff.carryPose = null;
          sv.phase = 'return';
          staff.walking = true;
          sv.path = findPath(staff.x, staff.z, staff.homeX, staff.homeZ);
        }
      } else if (sv.phase === 'return') {
        // Con viec dang cho thi nhan luon, khoi di ve cho cu
        const arrived = moveAlong(staff, sv.path, 6.6, dt);
        if (arrived || FULFILL.serveQueue.length > 0) {
          staff.walking = false;
          if (arrived) staff.facing = staff.homeFacing;
          staff.busy = false;
          staff.status = 'Rảnh';
          FULFILL.servers.splice(i, 1);
        }
      }
    }

    // D. Update Walk-in & Dine-in Customers
    for (let i = FULFILL.customers.length - 1; i >= 0; i--) {
      const c = FULFILL.customers[i];
      if (c.phase === 'walking_in') {
        if (moveAlong(c, c.path, 3.6, dt)) {
          c.x = c.seatX;
          c.z = c.seatZ;
          c.facing = c.seatFacing;
          c.phase = 'waiting_order';
          if (c.autoOrder && !c.orderId && typeof window.createAutoDineInOrder === 'function') {
            const ord = window.createAutoDineInOrder(c.tableId);
            if (ord) {
              c.orderId = ord.id;
              c.orderCode = ord.code;
              enqueueBrewing(ord);
            }
          }
        }
      } else if (c.phase === 'drinking') {
        c.drinkTimer -= dt;
        if (c.drinkTimer <= 0) {
          startPayment(c);
        }
      } else if (c.phase === 'to_cashier') {
        if (moveAlong(c, c.path, 3.6, dt)) {
          c.facing = Math.PI / 2; // quay mat vao quay (huong tay)
          c.phase = 'paying';
          c.payTimer = 2.2;
        }
      } else if (c.phase === 'paying') {
        c.payTimer -= dt;
        if (c.payTimer <= 0) {
          const amount = orderTotal(c.orderId);
          const who = cashierStaff(c);
          if (settleOrder(c.orderId) && who) popMoney(who.id, amount);
        }
      } else if (c.phase === 'leaving') {
        if (moveAlong(c, c.path, 3.8, dt)) {
          FULFILL.customers.splice(i, 1);
        }
      }
    }

    // E. Update Motorbike Shippers (ShopeeFood / GrabFood)
    for (let i = FULFILL.shippers.length - 1; i >= 0; i--) {
      const sh = FULFILL.shippers[i];
      if (sh.phase === 'riding_in') {
        const dx = sh.bikeSpot - sh.bikeX;
        const step = Math.min(Math.abs(dx), 9.5 * dt);
        sh.bikeX += Math.sign(dx) * step;
        sh.x = sh.bikeX; sh.z = sh.bikeZ;
        if (Math.abs(dx) <= 0.12) {
          sh.bikeX = sh.bikeSpot;
          sh.onBike = false;
          sh.x = sh.bikeX;
          sh.z = sh.bikeZ - 1.1; // step onto sidewalk beside bike
          sh.path = findPath(sh.x, sh.z, BAR_PICKUP.x, BAR_PICKUP.z);
          sh.phase = 'walk_in';
        }
      } else if (sh.phase === 'walk_in') {
        if (moveAlong(sh, sh.path, 4.3, dt)) {
          sh.facing = -Math.PI / 2;
          sh.phase = 'waiting';
        }
      } else if (sh.phase === 'waiting') {
        if (sh.cancelled) {
          sh.path = findPath(sh.x, sh.z, sh.bikeX, sh.bikeZ - 1.1);
          sh.phase = 'walk_out';
        } else if (sh.orderReady) {
          sh.phase = 'pickup';
          sh.timer = 0.9;
        }
      } else if (sh.phase === 'pickup') {
        sh.timer -= dt;
        if (sh.timer <= 0) {
          sh.carrying = true;
          // Auto-settle order ONCE when shipper picks up bag (completeOrderById guards against double-counting!)
          // (ca don tu dong lan don tao tay tren Grab/Shopee)
          const amount = orderTotal(sh.orderId);
          const who = cashierStaff(sh);
          if (typeof window.completeOrderById === 'function' && window.completeOrderById(sh.orderId) && who) {
            popMoney(who.id, amount);
          }
          sh.path = findPath(sh.x, sh.z, sh.bikeX, sh.bikeZ - 1.1);
          sh.phase = 'walk_out';
        }
      } else if (sh.phase === 'walk_out') {
        if (moveAlong(sh, sh.path, 4.4, dt)) {
          sh.onBike = true;
          sh.x = sh.bikeX; sh.z = sh.bikeZ;
          sh.bikeFacing = Math.PI / 2;
          sh.phase = 'riding_out';
        }
      } else if (sh.phase === 'riding_out') {
        sh.bikeX += 11.5 * dt;
        sh.x = sh.bikeX;
        if (sh.bikeX > 36.0) {
          FULFILL.shippers.splice(i, 1);
        }
      }
    }

    // F. Update Queued Delivery Trucks (strict single-file line!)
    const activeLine = FULFILL.trucks.filter(t => t.phase !== 'leaving');
    activeLine.forEach((tr, slot) => {
      const targetX = TRUCK_STOP_X - slot * TRUCK_SPACING;
      if (tr.phase === 'queued') {
        if (tr.x < targetX) {
          const dist = targetX - tr.x;
          tr.x += Math.min(dist, Math.max(2.6, dist * 0.9) * dt);
        }
        if (slot === 0 && Math.abs(tr.x - TRUCK_STOP_X) <= 0.1) {
          tr.x = TRUCK_STOP_X;
          tr.phase = 'unloading';
          assignWarehouseWorkers(tr);
        }
      }
    });

    for (let i = FULFILL.trucks.length - 1; i >= 0; i--) {
      const tr = FULFILL.trucks[i];
      if (tr.phase === 'unloading') {
        tr.doorsOpen = Math.min(1, tr.doorsOpen + dt * 2.2);
        // Assign any newly free or hired warehouse staff to help unload!
        if (tr.boxesLeft > tr.workers.filter(w => w.phase === 'to_truck' || w.phase === 'pick').length) {
          assignWarehouseWorkers(tr);
        }
        for (let wi = tr.workers.length - 1; wi >= 0; wi--) {
          const w = tr.workers[wi];
          const staff = STAFF_MAP[w.staffId];
          if (!staff) { tr.workers.splice(wi, 1); continue; }

          if (w.phase === 'to_truck') {
            if (w.timer > 0) { w.timer -= dt; continue; }
            staff.walking = true;
            if (moveAlong(staff, w.path, 4.4, dt)) {
              staff.walking = false;
              w.phase = 'pick';
              w.timer = 0.65;
              staff.facing = 0;
            }
          } else if (w.phase === 'pick') {
            w.timer -= dt;
            if (w.timer <= 0) {
              if (tr.boxesLeft > 0) {
                tr.boxesLeft--;
                w.carrying = true;
                staff.carryPose = 'bean';
                staff.walking = true;
                w.phase = 'to_wh';
                w.path = findPath(staff.x, staff.z, w.dropSpot.x, w.dropSpot.z);
              } else {
                w.phase = 'done';
                staff.walking = true;
                w.path = findPath(staff.x, staff.z, staff.homeX, staff.homeZ);
              }
            }
          } else if (w.phase === 'to_wh') {
            if (moveAlong(staff, w.path, 3.8, dt)) {
              staff.walking = false;
              w.phase = 'drop';
              w.timer = 0.45;
            }
          } else if (w.phase === 'drop') {
            w.timer -= dt;
            if (w.timer <= 0) {
              w.carrying = false;
              staff.carryPose = null;
              tr.boxesDelivered++;
              if (tr.boxesLeft > 0) {
                w.phase = 'to_truck';
                staff.walking = true;
                w.path = findPath(staff.x, staff.z, tr.x - 3.6, tr.z - 0.6);
              } else {
                w.phase = 'done';
                staff.walking = true;
                w.path = findPath(staff.x, staff.z, staff.homeX, staff.homeZ);
              }
            }
          } else if (w.phase === 'done') {
            if (moveAlong(staff, w.path, 4.2, dt)) {
              staff.walking = false;
              staff.facing = staff.homeFacing;
              staff.busy = false;
              staff.status = 'Rảnh';
              tr.workers.splice(wi, 1);
            }
          }
        }
        if (tr.boxesLeft === 0 && tr.boxesDelivered >= tr.totalBoxes && tr.workers.length === 0) {
          tr.phase = 'closing';
          tr.timer = 0.55;
        }
      } else if (tr.phase === 'closing') {
        tr.doorsOpen = Math.max(0, tr.doorsOpen - dt * 2.5);
        tr.timer -= dt;
        if (tr.timer <= 0) tr.phase = 'leaving';
      } else if (tr.phase === 'leaving') {
        tr.x += 10.5 * dt;
        if (tr.x >= tr.exitX) FULFILL.trucks.splice(i, 1);
      }
    }

    // G. Automatic Warehouse Doors
    updateWarehouseDoors(dt);
  }
  window.updateFulfillment = updateFulfillment;

  // =========================================================================
  // 7. 3D MESH DRAWING (no overhead name labels!)
  // =========================================================================
  function drawPerson(D, x, z, rot, stride, bob, seated, outfit, topCol, hair, extra) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const yOff = seated ? -0.24 : 0;
    const fx = -Math.sin(rot), fz = Math.cos(rot);

    if (!seated) {
      D.cylinder(x - 0.13 * cr - stride * sr, 0.30 + bob, z - 0.13 * sr + stride * cr, 0.09, 0.56, 8, '#1e293b');
      D.cylinder(x + 0.13 * cr + stride * sr, 0.30 + bob, z + 0.13 * sr - stride * cr, 0.09, 0.56, 8, '#1e293b');
    } else {
      D.box(x, 0.42, z, 0.44, 0.22, 0.44, '#1e293b', { rotY: rot });
    }

    D.cylinder(x, 0.84 + yOff + bob, z, 0.26, 0.56, 10, outfit, { top: topCol || outfit });

    if (extra && extra.carrying) {
      for (const side of [-1, 1]) {
        D.cylinder(x + side * 0.29 * cr + fx * 0.30, 0.84 + yOff, z + side * 0.29 * sr + fz * 0.30, 0.08, 0.42, 7, outfit);
        D.sphere(x + side * 0.24 * cr + fx * 0.48, 0.95 + yOff, z + side * 0.24 * sr + fz * 0.48, 0.075, 4, 7, '#fde2c4');
      }
    } else {
      const armSwing = !seated ? -stride * 0.8 : 0.02;
      D.cylinder(x - 0.31 * cr, 0.84 + yOff + bob + armSwing, z - 0.31 * sr, 0.08, 0.42, 7, outfit);
      D.cylinder(x + 0.31 * cr, 0.84 + yOff + bob - armSwing, z + 0.31 * sr, 0.08, 0.42, 7, outfit);
    }

    D.sphere(x, 1.38 + yOff + bob, z, 0.29, 7, 12, '#fde2c4');
    if (extra && extra.helmetColor) {
      D.sphere(x, 1.50 + yOff + bob, z, 0.31, 6, 12, extra.helmetColor);
      D.box(x + fx * 0.27, 1.44 + yOff + bob, z + fz * 0.27, 0.34, 0.07, 0.14, '#f8fafc', { rotY: rot });
    } else {
      D.sphere(x, 1.48 + yOff + bob, z - Math.cos(rot) * 0.04, 0.27, 5, 10, hair);
    }

    const ex = Math.cos(rot) * 0.09, ez = Math.sin(rot) * 0.09;
    D.sphere(x + fx * 0.26 + ex, 1.38 + yOff + bob, z + fz * 0.26 + ez, 0.04, 4, 6, '#0f172a');
    D.sphere(x + fx * 0.26 - ex, 1.38 + yOff + bob, z + fz * 0.26 - ez, 0.04, 4, 6, '#0f172a');
  }

  function drawMotorbike(D, x, z, dir, color, darkColor) {
    // dir: +1 facing +X (right), -1 facing -X (left)
    const rot = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    // Shadow
    D.box(x, -0.34, z, 1.9, 0.02, 0.72, '#1f2329');
    // Wheels
    D.box(x - 0.68 * dir, 0.02, z, 0.56, 0.56, 0.18, '#17181a');
    D.box(x + 0.68 * dir, 0.02, z, 0.56, 0.56, 0.18, '#17181a');
    // Chassis + body panels
    D.box(x, 0.34, z, 1.32, 0.34, 0.42, color, { top: darkColor });
    D.box(x - 0.12 * dir, 0.56, z, 0.64, 0.12, 0.38, '#1e293b'); // seat
    // Front fork + handlebars + headlight
    D.box(x + 0.52 * dir, 0.62, z, 0.14, 0.62, 0.18, color);
    D.box(x + 0.48 * dir, 0.92, z, 0.10, 0.08, 0.72, '#334155');
    D.box(x + 0.62 * dir, 0.68, z, 0.08, 0.16, 0.22, '#fef08a', { emissive: true });
    // Rear thermal delivery box branded in Shopee/Grab color
    D.box(x - 0.62 * dir, 0.84, z, 0.62, 0.56, 0.52, color, { top: darkColor });
    D.box(x - 0.62 * dir, 0.86, z + 0.27, 0.36, 0.15, 0.03, '#ffffff', { emissive: true });
    D.box(x - 0.62 * dir, 0.86, z - 0.27, 0.36, 0.15, 0.03, '#ffffff', { emissive: true });
    void rot;
  }

  function drawFulfillmentMeshes(D) {
    const t = state.time;

    // 1. Motorbike Shippers (ShopeeFood #ee4d2d & GrabFood #00b14f)
    for (const sh of FULFILL.shippers) {
      const dir = sh.bikeFacing >= 0 ? 1 : -1;
      drawMotorbike(D, sh.bikeX, sh.bikeZ, dir, sh.color, sh.darkColor);

      if (sh.onBike) {
        // Seated rider on motorbike
        drawPerson(D, sh.bikeX - 0.08 * dir, sh.bikeZ, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0.22, true, sh.color, sh.darkColor, '#111827', {
          helmetColor: sh.color
        });
      } else {
        // Dismounted walking shipper
        const moving = sh.phase === 'walk_in' || sh.phase === 'walk_out';
        const stride = moving ? Math.sin(sh.walkPhase) * 0.22 : 0;
        const bob = moving ? Math.abs(Math.sin(sh.walkPhase)) * 0.08 : Math.sin(t * 3) * 0.02;
        const fx = -Math.sin(sh.facing), fz = Math.cos(sh.facing);
        D.ring(sh.x, 0.06, sh.z, 0.44, 0.54, 18, sh.color, { emissive: true });
        drawPerson(D, sh.x, sh.z, sh.facing, stride, bob, false, sh.color, sh.darkColor, '#111827', {
          helmetColor: sh.color,
          carrying: sh.carrying
        });
        if (sh.carrying) {
          D.box(sh.x + fx * 0.52, 0.98 + bob, sh.z + fz * 0.52, 0.32, 0.34, 0.22, '#e8d5bc', { rotY: sh.facing, top: '#c9a86a' });
          D.box(sh.x + fx * 0.52, 1.0 + bob, sh.z + fz * 0.52, 0.18, 0.14, 0.24, sh.color, { rotY: sh.facing });
        }
      }
    }

    // 2. Customers (walking in/out or seated drinking)
    for (const c of FULFILL.customers) {
      const seated = c.phase === 'waiting_order' || c.phase === 'drinking' || c.phase === 'waiting_bill';
      const moving = c.phase === 'walking_in' || c.phase === 'leaving' || c.phase === 'to_cashier';
      const stride = moving ? Math.sin(c.walkPhase) * 0.22 : 0;
      const bob = moving ? Math.abs(Math.sin(c.walkPhase)) * 0.08 : Math.sin(t * 2.2 + c.x) * 0.015;
      drawPerson(D, c.x, c.z, c.facing, stride, bob, seated, c.outfit, c.outfit, c.hair, null);
      const rx = Math.cos(c.facing), rz = Math.sin(c.facing);
      if (c.phase === 'waiting_bill') {
        // Gio tay vay nhan vien
        const hx = c.x + 0.42 * rx + Math.sin(t * 6) * 0.07, hz = c.z + 0.42 * rz;
        D.cylinder(c.x + 0.37 * rx, 1.12, c.z + 0.37 * rz, 0.08, 0.55, 7, c.outfit);
        D.sphere(hx, 1.5, hz, 0.1, 4, 7, '#fde2c4');
        D.box(hx, 1.72, hz, 0.26, 0.18, 0.04, '#fef08a', { emissive: true });
      } else if (c.phase === 'paying') {
        D.box(c.x - Math.sin(c.facing) * 0.45, 0.98, c.z + Math.cos(c.facing) * 0.45, 0.3, 0.04, 0.17, '#22c55e', { rotY: c.facing, emissive: true });
      }
      if (c.hasDrink && seated) {
        D.cylinder(c.cupX, 0.88, c.cupZ, 0.09, 0.16, 10, '#ffffff', { top: '#6b4423' });
        D.cylinder(c.cupX, 0.97, c.cupZ, 0.095, 0.025, 10, '#8b4a1f');
      }
    }

    // Tien khach de tren ban
    for (const m of FULFILL.tableCash) {
      D.box(m.x, 0.82, m.z, 0.36, 0.025, 0.2, '#22c55e', { rotY: 0.25, emissive: true });
      D.box(m.x + 0.03, 0.845, m.z + 0.03, 0.34, 0.02, 0.19, '#4ade80', { rotY: -0.15, emissive: true });
      D.cylinder(m.x + 0.22, 0.83, m.z - 0.12, 0.06, 0.03, 9, '#f6b93b', { emissive: true });
    }

    // 3. Trays carried by servers
    for (const sv of FULFILL.servers) {
      if (!sv.carrying) continue;
      const staff = STAFF_MAP[sv.staffId];
      if (!staff) continue;
      const fx = -Math.sin(staff.facing), fz = Math.cos(staff.facing);
      const tx = staff.x + fx * 0.52, tz = staff.z + fz * 0.52;
      D.box(tx, 0.96, tz, 0.48, 0.05, 0.34, '#6b4423', { rotY: staff.facing, top: '#a9713f' });
      D.cylinder(tx - 0.1, 1.06, tz, 0.075, 0.15, 9, '#ffffff', { top: '#5b3418' });
      D.cylinder(tx + 0.1, 1.06, tz, 0.075, 0.15, 9, '#f3e5cf', { top: '#6b4423' });
    }

    // 4. Queued Delivery Trucks & Warehouse Supply Boxes
    for (const tr of FULFILL.trucks) {
      const tx = tr.x, tz = tr.z;
      D.box(tx, -0.34, tz, 6.4, 0.02, 2.5, '#1f2329');
      D.box(tx - 0.95, 1.28, tz, 4.1, 2.2, 2.1, '#8b4a1f', { top: '#d6c7b4' });
      D.box(tx - 0.95, 1.32, tz + 1.06, 2.7, 0.65, 0.04, '#fff7ed', { emissive: true });
      D.box(tx - 0.95, 1.32, tz - 1.06, 2.7, 0.65, 0.04, '#fff7ed', { emissive: true });
      D.box(tx, 0.20, tz, 6.0, 0.28, 1.85, '#334155');
      D.box(tx + 1.88, 1.02, tz, 1.65, 1.68, 1.98, '#f8fafc', { top: '#e2e8f0' });
      D.box(tx + 2.71, 1.26, tz, 0.06, 0.68, 1.56, '#1e293b');
      D.box(tx + 2.72, 0.56, tz - 0.62, 0.06, 0.22, 0.42, '#ffe9a8', { emissive: true });
      D.box(tx + 2.72, 0.56, tz + 0.62, 0.06, 0.22, 0.42, '#ffe9a8', { emissive: true });
      for (const [wx, wz] of [[-2.05, -0.98], [-2.05, 0.98], [1.65, -0.98], [1.65, 0.98]]) {
        D.box(tx + wx, 0.08, tz + wz, 0.78, 0.76, 0.28, '#17181a');
      }
      const openAng = tr.doorsOpen * 1.65;
      for (const side of [-1, 1]) {
        const dx = Math.cos(openAng) * -0.52;
        const dz = side * (1.02 + Math.sin(openAng) * 0.52);
        D.box(tx - 3.0 + dx, 1.28, tz + dz, 0.08, 2.05, 1.0, '#6b4423', { rotY: side * openAng });
      }
      for (let b = 0; b < tr.boxesLeft; b++) {
        D.box(tx - 2.35 + b * 0.72, 0.62, tz + (b % 2 === 0 ? -0.35 : 0.35), 0.62, 0.56, 0.56, '#c99a63', { top: '#e8d5bc' });
      }
      for (const w of tr.workers) {
        if (!w.carrying) continue;
        const staff = STAFF_MAP[w.staffId];
        if (!staff) continue;
        const fx = -Math.sin(staff.facing), fz = Math.cos(staff.facing);
        D.box(staff.x + fx * 0.52, 0.98, staff.z + fz * 0.52, 0.56, 0.48, 0.52, '#c99a63', { rotY: staff.facing, top: '#e8d5bc' });
      }
    }
  }
  window.drawFulfillmentMeshes = drawFulfillmentMeshes;

  // All overhead name labels removed as requested (#9)
  // Chi ve so tien "+xx.000d" bay len roi mo dan, kieu game
  const POP_LIFE = 2.4;
  function renderFulfillmentHUD() {
    FULFILL.moneyPops = FULFILL.moneyPops.filter(m => state.time - m.born < POP_LIFE);
    for (const m of FULFILL.moneyPops) {
      const s = STAFF_MAP[m.staffId];
      if (!s) continue;
      const k = (state.time - m.born) / POP_LIFE;
      const p = project(s.x, 2.0 + k * 1.1, s.z);
      if (!p) continue;
      const size = Math.max(15, Math.min(28, Math.round(480 / p.w)));
      const text = `+${Math.round(m.amount).toLocaleString('vi-VN')}đ`;
      hud.save();
      hud.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      hud.font = `900 ${Math.round(size * (k < 0.12 ? 0.6 + k * 3.4 : 1))}px system-ui, sans-serif`;
      hud.textAlign = 'center'; hud.textBaseline = 'middle';
      hud.lineWidth = 4; hud.lineJoin = 'round';
      hud.strokeStyle = '#14361f';
      hud.strokeText(text, p.x, p.y);
      hud.fillStyle = '#ffd83d';
      hud.fillText(text, p.x, p.y);
      hud.restore();
    }
  }
  window.renderFulfillmentHUD = renderFulfillmentHUD;
})();
