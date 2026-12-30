// SMART COFFEE 3D - shop/15-shop-management.js
// Don hang, thuc don, kho, ca lam, bao cao, tuyen nhan vien
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

(function () {
  const STORE_KEY = 'smartcoffee3d_shop_v3';

  const ROLE_CONFIG = {
    barista:   { label: 'Pha chế',       zone: 'kv2', hireFee: 500000, salary: 250000, color: '#8b4a1f', outfit: '#6b4423', hair: '#292524', homeX: -16.0, homeZ: -3.8, facing: -Math.PI / 2 },
    server:    { label: 'Phục vụ',       zone: 'kv1', hireFee: 350000, salary: 200000, color: '#1f9d55', outfit: '#1f4d3a', hair: '#1e293b', homeX: -16.0, homeZ: 0.6,  facing: -Math.PI / 2 },
    warehouse: { label: 'Nhân viên kho', zone: 'kv3', hireFee: 400000, salary: 220000, color: '#3b6fd1', outfit: '#334155', hair: '#3f2718', homeX: 13.6,  homeZ: 0.4,  facing: Math.PI / 2 }
  };

  const DEFAULT_NAMES = [
    'Anh Tú', 'Minh Châu', 'Đức Anh', 'Thu Hà', 'Gia Bảo', 'Ngọc Mai',
    'Quốc Huy', 'Thanh Trúc', 'Hoàng Long', 'Khánh Linh', 'Tuấn Kiệt', 'Phương Anh',
    'Hải Nam', 'Bích Ngọc', 'Văn Đạt', 'Lan Hương', 'Trung Hiếu', 'Mỹ Duyên',
    'Nhật Minh', 'Thùy Trang', 'Hữu Nghĩa', 'Yến Nhi', 'Đăng Khoa', 'Bảo Trâm'
  ];

  function pickUniqueStaffName() {
    const used = new Set(STAFF.map(s => String(s.name || '').trim().toLowerCase()));
    const unused = DEFAULT_NAMES.filter(n => !used.has(n.toLowerCase()));
    if (unused.length > 0) return unused[Math.floor(Math.random() * unused.length)];
    // Fallback if all 24 names are taken
    return `${DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)]} #${STAFF.length + 1}`;
  }

  const DEFAULT_SHOP = {
    menu: [
      { id: 'm1', name: 'Latte Arabica', price: 65000, grab: 79000, shopee: 78000, cost: 21000, cat: 'Cà phê', available: true },
      { id: 'm2', name: 'Bạc Xỉu Đá', price: 55000, grab: 68000, shopee: 67000, cost: 16000, cat: 'Cà phê', available: true },
      { id: 'm3', name: 'Cold Brew Cam Vàng', price: 68000, grab: 82000, shopee: 80000, cost: 22000, cat: 'Cold Brew', available: true },
      { id: 'm4', name: 'Espresso Double', price: 50000, grab: 62000, shopee: 60000, cost: 13000, cat: 'Cà phê', available: true },
      { id: 'm5', name: 'Cappuccino Nóng', price: 60000, grab: 74000, shopee: 72000, cost: 19000, cat: 'Cà phê', available: true },
      { id: 'm6', name: 'Bánh Croissant Bơ', price: 42000, grab: 52000, shopee: 50000, cost: 18000, cat: 'Bánh ngọt', available: true }
    ],
    inventory: null,     // persisted copy of db.inventory
    hiredStaff: [],      // persisted hired staff list
    takeawayOrders: [],
    completedOrders: [],
    shift: {
      open: true,
      startedAt: '06:30',
      cashStart: 2000000,
      cashIn: 0,
      cashOut: 0,
      logs: []
    },
    nextOrderNum: 1
  };

  function loadShop() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_SHOP));
      const parsed = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULT_SHOP)), parsed);
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_SHOP));
    }
  }

  const shop = loadShop();

  // Restore persisted inventory into global db.inventory
  if (typeof db !== 'undefined' && Array.isArray(db.inventory)) {
    if (Array.isArray(shop.inventory) && shop.inventory.length > 0) {
      db.inventory = shop.inventory;
    } else {
      shop.inventory = db.inventory;
    }
  }

  function spawnStaffObject(rec) {
    const cfg = ROLE_CONFIG[rec.role] || ROLE_CONFIG.server;
    const sameRoleCount = STAFF.filter(s => s.role === rec.role).length;
    const offset = (sameRoleCount % 4) * 1.1;
    // Pha che va phuc vu deu dung cho ben trong quay bar (x = -16), khong dung ngoai quay.
    const inBar = rec.role === 'barista' || rec.role === 'server';
    const hx = inBar ? cfg.homeX : (cfg.homeX + offset * 0.7);
    const hz = rec.role === 'barista' ? (cfg.homeZ + offset * 1.2)
      : rec.role === 'server' ? (cfg.homeZ + (sameRoleCount % 3) * 1.05)
      : cfg.homeZ;
    const obj = {
      id: rec.id,
      code: rec.code || 'NV',
      name: rec.name,
      short: rec.name.split(' ').slice(-2).join(' '),
      isLead: false,
      hired: true,
      icon: rec.role === 'barista' ? '☕' : (rec.role === 'warehouse' ? '📦' : '🍽️'),
      zone: cfg.zone,
      role: rec.role,
      roleLabel: cfg.label,
      salary: cfg.salary,
      color: cfg.color,
      outfit: cfg.outfit,
      hair: cfg.hair,
      x: hx, z: hz,
      homeX: hx, homeZ: hz,
      facing: cfg.facing, homeFacing: cfg.facing,
      seated: false, homeSeated: false,
      status: 'Rảnh',
      task: 'Sẵn sàng làm việc',
      carryPose: null,
      walkPhase: 0,
      walking: false,
      busy: false,
      presets: [],
      history: []
    };
    STAFF.push(obj);
    STAFF_MAP[obj.id] = obj;
    return obj;
  }

  // Restore persisted hired staff into 3D cafe on load!
  if (Array.isArray(shop.hiredStaff)) {
    shop.hiredStaff.forEach(rec => {
      if (!STAFF_MAP[rec.id]) spawnStaffObject(rec);
    });
  }

  function saveShop() {
    if (typeof db !== 'undefined') shop.inventory = db.inventory;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(shop)); } catch (_) {}
  }

  let activeSection = null;
  let draftCart = [];
  let draftChannel = 'Tại quán';
  let kitchenRefreshTimer = null;

  function fmtMoney(v) {
    return `${Math.round(Number(v) || 0).toLocaleString('vi-VN')}đ`;
  }

  function channelBadge(channel) {
    if (channel === 'ShopeeFood') return `<span class="shop-pill" style="background:#ee4d2d;color:#fff;">ShopeeFood</span>`;
    if (channel === 'GrabFood') return `<span class="shop-pill" style="background:#00b14f;color:#fff;">GrabFood</span>`;
    return `<span class="shop-pill amber">Tại quán</span>`;
  }

  const SECTION_META = {
    takeaway:  { title: 'Mang đi / Đặt món', sub: 'Tại quán · GrabFood · ShopeeFood' },
    kitchen:   { title: 'Pha chế',           sub: 'Tự động pha & chuyển sang Đã pha xong' },
    menu:      { title: 'Thực đơn',          sub: 'Quản lý giá bán tại quán, Grab & Shopee' },
    inventory: { title: 'Kho',               sub: 'Tự động lưu tồn kho · Xe tải xếp hàng dỡ vào kho' },
    report:    { title: 'Báo cáo',           sub: 'Doanh thu hôm nay & xếp hạng chi nhánh' },
    shift:     { title: 'Ca làm',            sub: 'Quản lý quỹ tiền mặt & phiếu thu/chi' },
    staff:     { title: 'Tuyển nhân viên',   sub: 'Thuê thêm Pha chế, Phục vụ, Kho (lưu tự động)' }
  };

  function syncNavBadges() {
    const kitchenCount = shop.takeawayOrders.filter(o => o.status !== 'done').length;
    const badge = document.getElementById('shop-kitchen-badge');
    if (badge) {
      badge.textContent = kitchenCount;
      badge.classList.toggle('hidden', kitchenCount === 0);
    }
    document.querySelectorAll('[data-shop-section]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.shopSection === activeSection);
    });
  }

  // Single authoritative order completion function (ALWAYS adds cash to shift EXACTLY ONCE!)
  function completeOrderById(orderId) {
    const idx = shop.takeawayOrders.findIndex(o => o.id === orderId);
    if (idx < 0) return false;
    const [done] = shop.takeawayOrders.splice(idx, 1);
    if (done.paid) return false;
    done.paid = true;
    done.status = 'done';
    shop.completedOrders.unshift(done);
    shop.shift.cashIn += done.total;
    shop.shift.logs.unshift({
      time: new Date().toTimeString().slice(0, 5),
      type: 'in',
      note: `Thu tiền đơn ${done.code} (${done.channel})`,
      amount: done.total
    });
    if (typeof releaseDineInOrder === 'function') releaseDineInOrder(done.id);
    saveShop();
    syncNavBadges();
    if (activeSection === 'takeaway' || activeSection === 'kitchen' || activeSection === 'shift' || activeSection === 'report') {
      renderShopSection();
    }
    return true;
  }
  window.completeOrderById = completeOrderById;
  window.getOrderTotal = (orderId) => (shop.takeawayOrders.find(o => o.id === orderId) || {}).total || 0;

  // Auto-called by shop/14-fulfillment.js when an autonomous GrabFood/ShopeeFood shipper spawns!
  window.createAutoShipperOrder = function (channel) {
    const avail = shop.menu.filter(m => m.available);
    if (!avail.length) return null;
    const count = Math.random() > 0.5 ? 2 : 1;
    const items = [];
    for (let i = 0; i < count; i++) {
      const m = avail[Math.floor(Math.random() * avail.length)];
      const unitPrice = channel === 'GrabFood' ? m.grab : (channel === 'ShopeeFood' ? m.shopee : m.price);
      const existing = items.find(x => x.id === m.id);
      if (existing) existing.qty += 1;
      else items.push({ id: m.id, name: m.name, price: unitPrice, qty: 1 });
    }
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const prefix = channel === 'GrabFood' ? 'GF' : 'SF';
    const code = `${prefix}-${String(shop.nextOrderNum++).padStart(2, '0')}`;
    const order = {
      id: 'autoship_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      code,
      channel,
      time: new Date().toTimeString().slice(0, 5),
      items,
      total,
      status: 'preparing',
      paid: false,
      tableId: null
    };
    shop.takeawayOrders.unshift(order);
    const cups = items.reduce((s, i) => s + i.qty, 0);
    if (typeof db !== 'undefined') {
      db.totalCups += cups;
      db.revenueTr = +(db.revenueTr + total / 1000000).toFixed(2);
    }
    saveShop();
    syncNavBadges();
    if (activeSection === 'kitchen' || activeSection === 'takeaway') renderShopSection();
    return order;
  };

  // Auto-called by shop/14-fulfillment.js when brewing countdown finishes!
  window.onOrderBrewReady = function (orderId) {
    const o = shop.takeawayOrders.find(x => x.id === orderId);
    if (o && o.status !== 'ready') {
      o.status = 'ready';
      saveShop();
      if (typeof addWorkflowLog === 'function') {
        addWorkflowLog('barista_1', 'server_1', `✅ Đơn ${o.code} (${o.channel}) đã pha xong — sẵn sàng giao!`);
      }
      if (activeSection === 'kitchen' || activeSection === 'takeaway') renderShopSection();
    }
  };

  // Auto-called by shop/14-fulfillment.js when a walk-in customer sits down!
  window.createAutoDineInOrder = function (tableId) {
    const avail = shop.menu.filter(m => m.available);
    if (!avail.length) return null;
    const count = Math.random() > 0.55 ? 2 : 1;
    const items = [];
    for (let i = 0; i < count; i++) {
      const m = avail[Math.floor(Math.random() * avail.length)];
      const existing = items.find(x => x.id === m.id);
      if (existing) existing.qty += 1;
      else items.push({ id: m.id, name: m.name, price: m.price, qty: 1 });
    }
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const code = `KH-${String(shop.nextOrderNum++).padStart(2, '0')}`;
    const order = {
      id: 'auto_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      code,
      channel: 'Tại quán',
      time: new Date().toTimeString().slice(0, 5),
      items,
      total,
      status: 'preparing',
      tableId
    };
    shop.takeawayOrders.unshift(order);
    const cups = items.reduce((s, i) => s + i.qty, 0);
    if (typeof db !== 'undefined') {
      db.totalCups += cups;
      db.revenueTr = +(db.revenueTr + total / 1000000).toFixed(2);
    }
    saveShop();
    syncNavBadges();
    if (activeSection === 'kitchen' || activeSection === 'takeaway') renderShopSection();
    if (typeof addWorkflowLog === 'function') {
      addWorkflowLog('server_1', 'barista_1', `🪑 Khách mới tự vào bàn ${tableId}, gọi ${code} (${cups} món · ${fmtMoney(total)}).`);
    }
    return order;
  };

  function closeShopPanel() {
    activeSection = null;
    if (kitchenRefreshTimer) { clearInterval(kitchenRefreshTimer); kitchenRefreshTimer = null; }
    const panel = document.getElementById('shop-panel');
    if (panel) panel.classList.add('hidden');
    syncNavBadges();
  }

  function openShopSection(section) {
    if (!SECTION_META[section]) return;
    if (activeSection === section) {
      closeShopPanel();
      return;
    }
    activeSection = section;
    const panel = document.getElementById('shop-panel');
    const titleEl = document.getElementById('shop-panel-title');
    const subEl = panel.querySelector('.shop-panel-subtitle');
    titleEl.textContent = SECTION_META[section].title;
    if (subEl) subEl.textContent = SECTION_META[section].sub;
    panel.classList.remove('hidden');
    renderShopSection();
    syncNavBadges();

    if (kitchenRefreshTimer) { clearInterval(kitchenRefreshTimer); kitchenRefreshTimer = null; }
    if (section === 'kitchen') {
      kitchenRefreshTimer = setInterval(() => {
        if (activeSection === 'kitchen') renderShopSection();
      }, 600);
    } else if (section === 'staff') {
      // Only patch live status labels in place — NEVER re-render the hire form!
      kitchenRefreshTimer = setInterval(() => {
        if (activeSection !== 'staff') return;
        STAFF.forEach(s => {
          const el = document.querySelector(`[data-staff-status="${s.id}"]`);
          if (el) el.textContent = s.status;
        });
      }, 600);
    }
  }
  window.openShopSection = openShopSection;

  function renderShopSection() {
    const body = document.getElementById('shop-panel-body');
    if (!body || !activeSection) return;

    if (activeSection === 'takeaway') {
      const cartTotal = draftCart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const processing = shop.takeawayOrders.length;
      const doneToday = shop.completedOrders.length;
      const doneRev = shop.completedOrders.reduce((s, o) => s + o.total, 0);
      body.innerHTML = `
        <div class="shop-grid-3" style="margin-bottom:12px;">
          <div class="shop-stat"><span>Đang xử lý</span><strong>${processing}</strong></div>
          <div class="shop-stat"><span>Đã xong</span><strong>${doneToday}</strong></div>
          <div class="shop-stat"><span>Thực nhận</span><strong>${fmtMoney(doneRev)}</strong></div>
        </div>

        <div class="shop-section-title">Tạo đơn mới</div>
        <div class="shop-card">
          <div class="shop-field" style="margin-bottom:8px;">
            <label>Kênh bán</label>
            <select id="shop-ta-channel" class="shop-select">
              ${['Tại quán', 'GrabFood', 'ShopeeFood'].map(c =>
                `<option value="${escapeHTML(c)}" ${draftChannel === c ? 'selected' : ''}>${escapeHTML(c)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="shop-menu-grid">
            ${shop.menu.filter(m => m.available).map(m => {
              const p = draftChannel === 'GrabFood' ? m.grab : (draftChannel === 'ShopeeFood' ? m.shopee : m.price);
              return `
                <button data-add-item="${escapeHTML(m.id)}" class="shop-item-btn">
                  <div class="shop-name" style="font-size:12px;">${escapeHTML(m.name)}</div>
                  <div class="shop-small" style="color:var(--accent);font-weight:700;">${fmtMoney(p)}</div>
                </button>
              `;
            }).join('')}
          </div>
          ${draftCart.length ? `
            <div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px;">
              ${draftCart.map((c, idx) => `
                <div class="shop-line">
                  <div>
                    <div class="shop-name" style="font-size:12px;">${escapeHTML(c.name)}</div>
                    <div class="shop-small">${fmtMoney(c.price)} × ${c.qty}</div>
                  </div>
                  <div class="shop-qty">
                    <button data-cart-dec="${idx}">−</button>
                    <span class="shop-money" style="font-size:12px;">${c.qty}</span>
                    <button data-cart-inc="${idx}">+</button>
                  </div>
                </div>
              `).join('')}
              <div class="shop-total grand"><span>Tổng cộng</span><span>${fmtMoney(cartTotal)}</span></div>
              <div class="shop-actions">
                <button id="shop-ta-submit" class="shop-btn green" style="flex:1;">Chốt đơn & đưa vào pha chế</button>
                <button id="shop-ta-clear" class="shop-btn red">Xóa</button>
              </div>
            </div>
          ` : `<div class="shop-small" style="margin-top:8px;text-align:center;">Chọn món ở trên để thêm vào đơn.</div>`}
        </div>

        <div class="shop-section-title">Đơn đang xử lý (${processing})</div>
        ${processing === 0
          ? `<div class="shop-empty">Chưa có đơn nào đang chờ.</div>`
          : shop.takeawayOrders.map(o => `
            <div class="shop-card">
              <div class="shop-row-top">
                <div>
                  <span class="shop-name">${escapeHTML(o.code)}</span>
                  <span style="margin-left:5px;">${channelBadge(o.channel)}</span>
                  ${o.tableId ? `<span class="shop-pill blue" style="margin-left:4px;">Bàn ${escapeHTML(o.tableId)}</span>` : ''}
                  <div class="shop-small" style="margin-top:2px;">${escapeHTML(o.time)} · ${o.status === 'ready' ? 'Đã pha xong' : 'Đang pha'}</div>
                </div>
                <span class="shop-money">${fmtMoney(o.total)}</span>
              </div>
              <div class="shop-small" style="margin-top:6px;">
                ${o.items.map(i => `${escapeHTML(i.name)} ×${i.qty}`).join(', ')}
              </div>
              <div class="shop-actions">
                <button data-ta-complete="${escapeHTML(o.id)}" class="shop-btn green">Giao khách & thu tiền</button>
                <button data-ta-cancel="${escapeHTML(o.id)}" class="shop-btn red">Hủy</button>
              </div>
            </div>
          `).join('')}
      `;

      document.getElementById('shop-ta-channel').addEventListener('change', e => {
        draftChannel = e.target.value;
        draftCart = draftCart.map(c => {
          const m = shop.menu.find(x => x.id === c.id);
          if (!m) return c;
          const p = draftChannel === 'GrabFood' ? m.grab : (draftChannel === 'ShopeeFood' ? m.shopee : m.price);
          return Object.assign({}, c, { price: p });
        });
        renderShopSection();
      });
      body.querySelectorAll('[data-add-item]').forEach(btn => btn.addEventListener('click', () => {
        const m = shop.menu.find(x => x.id === btn.dataset.addItem);
        if (!m) return;
        const p = draftChannel === 'GrabFood' ? m.grab : (draftChannel === 'ShopeeFood' ? m.shopee : m.price);
        const found = draftCart.find(c => c.id === m.id);
        if (found) found.qty += 1;
        else draftCart.push({ id: m.id, name: m.name, price: p, qty: 1 });
        renderShopSection();
      }));
      body.querySelectorAll('[data-cart-dec]').forEach(btn => btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cartDec);
        draftCart[idx].qty -= 1;
        if (draftCart[idx].qty <= 0) draftCart.splice(idx, 1);
        renderShopSection();
      }));
      body.querySelectorAll('[data-cart-inc]').forEach(btn => btn.addEventListener('click', () => {
        draftCart[Number(btn.dataset.cartInc)].qty += 1;
        renderShopSection();
      }));
      const clearBtn = document.getElementById('shop-ta-clear');
      if (clearBtn) clearBtn.addEventListener('click', () => { draftCart = []; renderShopSection(); });
      const subBtn = document.getElementById('shop-ta-submit');
      if (subBtn) subBtn.addEventListener('click', () => {
        const code = `MD-${String(shop.nextOrderNum++).padStart(2, '0')}`;
        const order = {
          id: 'ta_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          code,
          channel: draftChannel,
          time: new Date().toTimeString().slice(0, 5),
          items: draftCart.slice(),
          total: cartTotal,
          status: 'preparing',
          tableId: null
        };
        if (typeof dispatchOrderAnimation === 'function') {
          const res = dispatchOrderAnimation(order);
          if (res && res.tableId) order.tableId = res.tableId;
        }
        shop.takeawayOrders.unshift(order);
        const cups = order.items.reduce((s, i) => s + i.qty, 0);
        if (typeof db !== 'undefined') {
          db.totalCups += cups;
          db.revenueTr = +(db.revenueTr + order.total / 1000000).toFixed(2);
        }
        draftCart = [];
        saveShop();
        syncNavBadges();
        renderShopSection();
      });
      body.querySelectorAll('[data-ta-complete]').forEach(btn => btn.addEventListener('click', () => {
        completeOrderById(btn.dataset.taComplete);
      }));
      body.querySelectorAll('[data-ta-cancel]').forEach(btn => btn.addEventListener('click', () => {
        const oid = btn.dataset.taCancel;
        shop.takeawayOrders = shop.takeawayOrders.filter(o => o.id !== oid);
        if (typeof releaseDineInOrder === 'function') releaseDineInOrder(oid, true);
        saveShop();
        syncNavBadges();
        renderShopSection();
      }));
    } else if (activeSection === 'kitchen') {
      body.innerHTML = `
        <div class="shop-section-title">Hàng đợi pha chế (${shop.takeawayOrders.length})</div>
        ${shop.takeawayOrders.length === 0
          ? `<div class="shop-empty">Quầy pha chế đang trống. Khách tự đến hoặc tạo đơn ở mục <strong>Mang đi</strong> sẽ xuất hiện ở đây.</div>`
          : shop.takeawayOrders.map(o => {
            const info = typeof getOrderBrewInfo === 'function' ? getOrderBrewInfo(o.id) : null;
            const payText = typeof getPayStatus === 'function' ? getPayStatus(o.id) : null;
            const statusText = o.status === 'ready'
              ? (payText || 'Đã pha xong')
              : (info && info.status === 'brewing' ? `Đang pha (${Math.ceil(info.brewLeft)}s)` : 'Chờ barista');
            const pillCls = o.status === 'ready' ? 'green' : (info && info.status === 'brewing' ? 'amber' : 'blue');
            return `
            <div class="shop-card">
              <div class="shop-row-top">
                <div>
                  <span class="shop-name">${escapeHTML(o.code)}</span>
                  <span style="margin-left:5px;">${channelBadge(o.channel)}</span>
                  ${o.tableId ? `<span class="shop-pill blue" style="margin-left:4px;">Bàn ${escapeHTML(o.tableId)}</span>` : ''}
                  <div class="shop-small">Nhận lúc ${escapeHTML(o.time)}</div>
                </div>
                <span class="shop-pill ${pillCls}">${statusText}</span>
              </div>
              <div style="margin-top:8px;">
                ${o.items.map(i => `<div class="shop-line"><span>${escapeHTML(i.name)}</span><strong>×${i.qty}</strong></div>`).join('')}
              </div>
              <div class="shop-actions">
                ${o.status !== 'ready'
                  ? `<button data-k-ready="${escapeHTML(o.id)}" class="shop-btn primary">Báo xong ngay</button>`
                  : `<button data-k-done="${escapeHTML(o.id)}" class="shop-btn green">Giao khách & thu tiền</button>`}
              </div>
            </div>
          `;
          }).join('')}
      `;
      body.querySelectorAll('[data-k-ready]').forEach(btn => btn.addEventListener('click', () => {
        const oid = btn.dataset.kReady;
        const o = shop.takeawayOrders.find(x => x.id === oid);
        if (o) o.status = 'ready';
        if (typeof markManualOrderReady === 'function') markManualOrderReady(oid);
        saveShop();
        renderShopSection();
      }));
      body.querySelectorAll('[data-k-done]').forEach(btn => btn.addEventListener('click', () => {
        completeOrderById(btn.dataset.kDone);
      }));
    } else if (activeSection === 'menu') {
      body.innerHTML = `
        <div class="shop-section-title">Danh sách món (${shop.menu.length})</div>
        <div class="shop-card" style="padding:4px 10px;">
          <table class="shop-table">
            <thead>
              <tr><th>Món</th><th class="text-right">Tại quán</th><th class="text-right">Lãi gộp</th><th class="text-right">Trạng thái</th></tr>
            </thead>
            <tbody>
              ${shop.menu.map(m => `
                <tr>
                  <td>
                    <div class="shop-name" style="font-size:12px;">${escapeHTML(m.name)}</div>
                    <div class="shop-small">${escapeHTML(m.cat)} · Vốn ${fmtMoney(m.cost)}</div>
                  </td>
                  <td class="text-right font-mono">${fmtMoney(m.price)}</td>
                  <td class="text-right font-mono" style="color:var(--green);font-weight:700;">${fmtMoney(m.price - m.cost)}</td>
                  <td class="text-right">
                    <button data-toggle-menu="${escapeHTML(m.id)}" class="shop-pill ${m.available ? 'green' : 'red'}">
                      ${m.available ? 'Còn bán' : 'Tạm hết'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="shop-section-title">Thêm món mới</div>
        <form id="shop-add-menu" class="shop-card shop-form">
          <div class="shop-field"><label>Tên món</label><input id="sm-name" class="shop-input" placeholder="VD: Trà đào cam sả" required /></div>
          <div class="shop-grid-2">
            <div class="shop-field"><label>Giá bán (đ)</label><input id="sm-price" type="number" class="shop-input" value="55000" min="1000" required /></div>
            <div class="shop-field"><label>Giá vốn (đ)</label><input id="sm-cost" type="number" class="shop-input" value="18000" min="0" required /></div>
          </div>
          <button type="submit" class="shop-btn primary">+ Thêm vào thực đơn</button>
        </form>
      `;
      body.querySelectorAll('[data-toggle-menu]').forEach(btn => btn.addEventListener('click', () => {
        const m = shop.menu.find(x => x.id === btn.dataset.toggleMenu);
        if (m) m.available = !m.available;
        saveShop();
        renderShopSection();
      }));
      document.getElementById('shop-add-menu').addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('sm-name').value.trim();
        const price = Math.max(1000, Number(document.getElementById('sm-price').value) || 0);
        const cost = Math.max(0, Number(document.getElementById('sm-cost').value) || 0);
        if (!name) return;
        shop.menu.push({
          id: 'm_' + Date.now(), name, price,
          grab: Math.round(price * 1.2), shopee: Math.round(price * 1.18),
          cost, cat: 'Đồ uống', available: true
        });
        saveShop();
        renderShopSection();
      });
    } else if (activeSection === 'inventory') {
      const items = db.inventory;
      const lowCount = items.filter(i => i.stock <= i.min + 5).length;
      body.innerHTML = `
        <div class="shop-grid-2" style="margin-bottom:12px;">
          <div class="shop-stat"><span>Nguyên liệu</span><strong>${items.length}</strong></div>
          <div class="shop-stat"><span>Cần nhập thêm</span><strong style="color:${lowCount ? 'var(--danger)' : 'var(--green)'};">${lowCount}</strong></div>
        </div>
        ${items.map((i, idx) => {
          const isLow = i.stock <= i.min + 5;
          return `
            <div class="shop-card ${isLow ? 'warn' : ''}">
              <div class="shop-row">
                <div>
                  <div class="shop-name">${escapeHTML(i.name)}</div>
                  <div class="shop-small">${escapeHTML(i.code)} · Ngưỡng: ${i.min} ${escapeHTML(i.unit)}</div>
                </div>
                <span class="shop-money">${i.stock} ${escapeHTML(i.unit)}</span>
              </div>
              <div class="shop-actions">
                <button data-restock="${idx}" data-qty="10" class="shop-btn">🚚 Nhập +10 ${escapeHTML(i.unit)}</button>
                <button data-restock="${idx}" data-qty="30" class="shop-btn primary">🚚 Nhập +30 ${escapeHTML(i.unit)}</button>
              </div>
            </div>
          `;
        }).join('')}
      `;
      body.querySelectorAll('[data-restock]').forEach(btn => btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.restock);
        const qty = Number(btn.dataset.qty);
        const item = db.inventory[idx];
        if (item) {
          item.stock = +(item.stock + qty).toFixed(1);
          item.status = item.stock <= item.min + 5 ? 'Sắp chạm ngưỡng' : 'An toàn';
          saveShop(); // Persist immediately!
          if (typeof dispatchTruckDelivery === 'function') {
            dispatchTruckDelivery(item.name, qty, item.unit);
          }
        }
        renderShopSection();
      }));
    } else if (activeSection === 'report') {
      const cups = typeof db !== 'undefined' ? db.totalCups : 0;
      const rev = typeof db !== 'undefined' ? db.revenueTr : 0;
      const cogs = typeof db !== 'undefined' ? db.cogsPct : 31;
      const branches = typeof db !== 'undefined' ? db.branches : [];
      body.innerHTML = `
        <div class="shop-grid-2" style="margin-bottom:12px;">
          <div class="shop-stat"><span>Doanh thu hôm nay</span><strong>${rev} tr đ</strong></div>
          <div class="shop-stat"><span>Tổng ly đã bán</span><strong>${cups.toLocaleString('vi-VN')}</strong></div>
          <div class="shop-stat"><span>Biên lãi gộp</span><strong style="color:var(--green);">${(100 - cogs).toFixed(1)}%</strong></div>
          <div class="shop-stat"><span>Đơn đã hoàn tất</span><strong>${shop.completedOrders.length}</strong></div>
        </div>
        <div class="shop-section-title">Hiệu suất chi nhánh</div>
        <div class="shop-card" style="padding:4px 10px;">
          <table class="shop-table">
            <thead><tr><th>Chi nhánh</th><th class="text-right">Ly</th><th class="text-right">Doanh thu</th></tr></thead>
            <tbody>
              ${branches.map(b => `
                <tr>
                  <td><div class="shop-name" style="font-size:12px;">${escapeHTML(b.name)}</div><div class="shop-small">LN ${escapeHTML(b.margin)}</div></td>
                  <td class="text-right font-mono">${b.cups}</td>
                  <td class="text-right font-mono" style="color:var(--accent);font-weight:700;">${b.revTr} tr</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (activeSection === 'shift') {
      const cashNow = shop.shift.cashStart + shop.shift.cashIn - shop.shift.cashOut;
      body.innerHTML = `
        <div class="shop-card">
          <div class="shop-row">
            <div>
              <div class="shop-name">Ca làm hiện tại</div>
              <div class="shop-small">Mở lúc ${escapeHTML(shop.shift.startedAt)}</div>
            </div>
            <span class="shop-pill ${shop.shift.open ? 'green' : 'red'}">${shop.shift.open ? 'Đang mở' : 'Đã kết ca'}</span>
          </div>
          <div class="shop-total" style="margin-top:8px;"><span>Tiền đầu ca</span><strong class="font-mono">${fmtMoney(shop.shift.cashStart)}</strong></div>
          <div class="shop-total"><span>Thu trong ca</span><strong class="font-mono" style="color:var(--green);">+${fmtMoney(shop.shift.cashIn)}</strong></div>
          <div class="shop-total"><span>Chi trong ca</span><strong class="font-mono" style="color:var(--danger);">−${fmtMoney(shop.shift.cashOut)}</strong></div>
          <div class="shop-total grand"><span>Tiền mặt dự kiến</span><span>${fmtMoney(cashNow)}</span></div>
        </div>
        <div class="shop-section-title">Lập phiếu thu / chi</div>
        <form id="shop-cash-form" class="shop-card shop-form">
          <div class="shop-grid-2">
            <div class="shop-field"><label>Loại phiếu</label><select id="sc-type" class="shop-select"><option value="in">Phiếu thu</option><option value="out">Phiếu chi</option></select></div>
            <div class="shop-field"><label>Số tiền (đ)</label><input id="sc-amt" type="number" class="shop-input" value="100000" min="1000" required /></div>
          </div>
          <div class="shop-field"><label>Lý do</label><input id="sc-note" class="shop-input" placeholder="VD: Mua đá viên / Đổi tiền lẻ" required /></div>
          <button type="submit" class="shop-btn primary">Lưu phiếu</button>
        </form>
        <div class="shop-section-title">Nhật ký thu chi (${shop.shift.logs.length})</div>
        ${shop.shift.logs.length === 0
          ? `<div class="shop-empty">Chưa có phiếu thu/chi nào trong ca.</div>`
          : shop.shift.logs.slice(0, 15).map(l => `
            <div class="shop-line">
              <div><div class="shop-name" style="font-size:12px;">${escapeHTML(l.note)}</div><div class="shop-small">${escapeHTML(l.time)}</div></div>
              <strong class="font-mono" style="color:${l.type === 'in' ? 'var(--green)' : 'var(--danger)'};">${l.type === 'in' ? '+' : '−'}${fmtMoney(l.amount)}</strong>
            </div>
          `).join('')}
      `;
      document.getElementById('shop-cash-form').addEventListener('submit', e => {
        e.preventDefault();
        const type = document.getElementById('sc-type').value;
        const amount = Math.max(1000, Number(document.getElementById('sc-amt').value) || 0);
        const note = document.getElementById('sc-note').value.trim();
        if (!note) return;
        if (type === 'in') shop.shift.cashIn += amount;
        else shop.shift.cashOut += amount;
        shop.shift.logs.unshift({ time: new Date().toTimeString().slice(0, 5), type, note, amount });
        saveShop();
        renderShopSection();
      });
    } else if (activeSection === 'staff') {
      const cashNow = shop.shift.cashStart + shop.shift.cashIn - shop.shift.cashOut;
      const totalSalary = STAFF.reduce((s, x) => s + (x.salary || 0), 0);
      body.innerHTML = `
        <div class="shop-grid-2" style="margin-bottom:12px;">
          <div class="shop-stat"><span>Nhân sự hiện tại</span><strong>${STAFF.length} người</strong></div>
          <div class="shop-stat"><span>Tổng lương/ngày</span><strong>${fmtMoney(totalSalary)}</strong></div>
        </div>

        <div class="shop-section-title">Tuyển nhân viên mới</div>
        <form id="shop-hire-form" class="shop-card shop-form">
          <div class="shop-field">
            <label>Vị trí</label>
            <select id="sh-role" class="shop-select">
              <option value="barista">Pha chế — phí 500.000đ · lương 250.000đ/ngày</option>
              <option value="server">Phục vụ — phí 350.000đ · lương 200.000đ/ngày</option>
              <option value="warehouse">Nhân viên kho — phí 400.000đ · lương 220.000đ/ngày</option>
            </select>
          </div>
          <div class="shop-small">Tên sẽ được tự động chọn ngẫu nhiên (ưu tiên tên chưa trùng).</div>
          <div class="shop-small">Tiền mặt khả dụng: <strong>${fmtMoney(cashNow)}</strong></div>
          <button type="submit" class="shop-btn green">Tuyển & cho vào quán làm việc</button>
        </form>

        <div class="shop-section-title">Danh sách nhân viên (${STAFF.length})</div>
        ${STAFF.map(s => `
          <div class="shop-card">
            <div class="shop-row">
              <div>
                <div class="shop-name">${escapeHTML(s.name)} <span class="shop-pill">${escapeHTML(s.roleLabel || s.role)}</span></div>
                <div class="shop-small">Lương: ${fmtMoney(s.salary || 0)}/ngày · <span data-staff-status="${escapeHTML(s.id)}">${escapeHTML(s.status)}</span></div>
              </div>
              ${s.hired ? `<button data-fire-staff="${escapeHTML(s.id)}" class="shop-btn red" style="padding:4px 8px;font-size:11px;">Cho nghỉ</button>` : ''}
            </div>
          </div>
        `).join('')}
      `;
      document.getElementById('shop-hire-form').addEventListener('submit', e => {
        e.preventDefault();
        const role = document.getElementById('sh-role').value;
        const cfg = ROLE_CONFIG[role];
        const name = pickUniqueStaffName();
        const cashNowCheck = shop.shift.cashStart + shop.shift.cashIn - shop.shift.cashOut;
        if (cashNowCheck < cfg.hireFee) {
          alert(`Không đủ tiền mặt để trả phí tuyển dụng (${fmtMoney(cfg.hireFee)}).`);
          return;
        }
        const rec = {
          id: 'hire_' + Date.now(),
          code: 'NV-' + String(STAFF.length + 1).padStart(2, '0'),
          name,
          role
        };
        shop.hiredStaff.push(rec);
        shop.shift.cashOut += cfg.hireFee;
        shop.shift.logs.unshift({
          time: new Date().toTimeString().slice(0, 5),
          type: 'out',
          note: `Phí tuyển dụng ${cfg.label}: ${name}`,
          amount: cfg.hireFee
        });
        spawnStaffObject(rec);
        saveShop();
        if (typeof addWorkflowLog === 'function') {
          addWorkflowLog(rec.id, rec.id, `👥 Đã tuyển ${cfg.label} mới: ${name} (đã vào vị trí làm việc).`);
        }
        renderShopSection();
      });
      body.querySelectorAll('[data-fire-staff]').forEach(btn => btn.addEventListener('click', () => {
        const sid = btn.dataset.fireStaff;
        const idx = STAFF.findIndex(s => s.id === sid);
        if (idx >= 0) STAFF.splice(idx, 1);
        delete STAFF_MAP[sid];
        shop.hiredStaff = shop.hiredStaff.filter(x => x.id !== sid);
        saveShop();
        renderShopSection();
      }));
    }
  }

  document.querySelectorAll('[data-shop-section]').forEach(btn => {
    btn.addEventListener('click', () => openShopSection(btn.dataset.shopSection));
  });
  const closeBtn = document.getElementById('shop-panel-close');
  if (closeBtn) closeBtn.addEventListener('click', closeShopPanel);
  // Tai lai trang thi khach/shipper cu khong con nua -> don dep don bi ket tu phien truoc:
  // don da pha xong coi nhu da giao (thu tien), don chua pha xong thi bo.
  shop.takeawayOrders.filter(o => o.status === 'ready').forEach(o => completeOrderById(o.id));
  shop.takeawayOrders = [];
  saveShop();

  syncNavBadges();
})();
