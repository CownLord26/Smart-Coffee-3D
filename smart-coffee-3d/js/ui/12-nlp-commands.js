// SMART COFFEE 3D - ui/12-nlp-commands.js
// Lenh tieng Viet (NLP) va nhat ky dieu phoi
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 9C. RULE-BASED VIETNAMESE NLP (MÔ PHỎNG DÒ TỪ KHÓA — KHÔNG DÙNG API NGOÀI)
  // =========================================================================
  function stripVN(str) {
    return (str || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function parseVietnameseNLP(rawText, fallbackAgentId = 'orch') {
    const clean = stripVN(rawText);
    const entities = [];

    // 1. Extract Branch first
    let branch = 'CN Quận 1';
    let branchMatched = false;
    if (/(quan\s*3|\bq\s*3\b|vo van tan)/.test(clean)) { branch = 'CN Quận 3'; branchMatched = true; }
    else if (/(binh thanh|landmark)/.test(clean)) { branch = 'CN Bình Thạnh'; branchMatched = true; }
    else if (/(thu duc|gigamall)/.test(clean)) { branch = 'CN Thủ Đức'; branchMatched = true; }
    else if (/(quan\s*1|\bq\s*1\b|nguyen hue)/.test(clean)) { branch = 'CN Quận 1'; branchMatched = true; }
    else if (/(quan\s*\d+|\bq\s*\d+\b)/.test(clean)) {
      const m = clean.match(/(?:quan|\bq)\s*(\d+)/);
      branch = `CN Quận ${m[1]}`;
      branchMatched = true;
    }
    if (branchMatched) entities.push(`Chi nhánh: ${branch}`);

    // 2. Extract Time window
    const timeMatch = rawText.match(/\b(\d{1,2}h\s*[-–]\s*\d{1,2}h|\d{1,2}h\d{0,2})\b/i);
    if (timeMatch) entities.push(`Khung giờ: ${timeMatch[1]}`);
    else if (/(chieu)/.test(clean)) entities.push('Khung giờ: Buổi chiều');
    else if (/(sang)/.test(clean)) entities.push('Khung giờ: Buổi sáng');

    // 3. Extract Drink & Taste modifiers ("không đường", "không đá", "ít ngọt", "ít đá")
    let drink = null, priceK = 65;
    if (/(latte)/.test(clean)) { drink = 'Latte Arabica'; priceK = 65; }
    else if (/(bac xiu)/.test(clean)) { drink = 'Bạc Xỉu Đá'; priceK = 55; }
    else if (/(cold brew|coldbrew)/.test(clean)) { drink = 'Cold Brew Cam Vàng'; priceK = 68; }
    else if (/(espresso)/.test(clean)) { drink = 'Espresso Double'; priceK = 50; }
    if (drink) entities.push(`Đồ uống: ${drink}`);

    const tasteMods = [];
    if (/\bkhong duong\b/.test(clean)) tasteMods.push('không đường');
    else if (/\bit duong\b|\bit ngot\b/.test(clean)) tasteMods.push('ít đường');
    if (/\bkhong da\b/.test(clean)) tasteMods.push('không đá');
    else if (/\bit da\b/.test(clean)) tasteMods.push('ít đá');
    if (/\bkhong sua\b/.test(clean)) tasteMods.push('không sữa');
    if (tasteMods.length) entities.push(`Ghi chú pha chế: ${tasteMods.join(', ')}`);

    // 4. Strip branch numbers, time windows & chain count BEFORE extracting quantity!
    // Prevents "quận 3" -> "3kg", "14h-16h" -> "14 ly", "12 chi nhánh" -> "12 ly"
    const qtyClean = clean
      .replace(/\b(quan|q)\s*\d+\b/g, ' ')
      .replace(/\b\d{1,2}\s*h\s*(?:\d{1,2})?\b/g, ' ')
      .replace(/\b\d+\s*chi\s*nhanh\b/g, ' ')
      .replace(/\b\d+\s*gio\b/g, ' ')
      .replace(/\b\d+\s*km\b/g, ' ');

    // Prefer explicit unit quantity first (e.g., "50kg", "6 ly"), then standalone number
    const unitQty = qtyClean.match(/\b(\d{1,3})\s*(ly|coc|kg|kilogram|lit|l|chai|phan|hop|goi|thung)\b/);
    const bareQty = !unitQty ? qtyClean.match(/\b(\d{1,3})\b/) : null;
    const qty = unitQty
      ? Math.max(1, parseInt(unitQty[1], 10))
      : (bareQty ? Math.max(1, parseInt(bareQty[1], 10)) : null);
    const qtyUnit = unitQty ? unitQty[2] : '';
    if (qty) entities.push(`Số lượng: ${qty}${qtyUnit ? ' ' + qtyUnit : ''}`);

    // 5. CANCEL CAMPAIGN CHECK (e.g. "Huỷ flash sale", "Dừng khuyến mãi", "Tắt chiến dịch")
    if (/\b(?:huy|dung|ngung|tat|ket thuc|tam dung)\s+(?:chuong trinh\s+|dot\s+)?(?:flash sale|khuyen mai|giam gia|chien dich|voucher|happy hour)\b/.test(clean)) {
      return {
        intent: 'campaign_cancel',
        method: 'Dò từ khóa (mô phỏng)',
        agent: 'crm_lead', target: 'orch', zone: 'kv5', branch,
        entities,
        reply: `Đã nhận lệnh dừng / huỷ chiến dịch khuyến mãi (${branch}).`
      };
    }

    // 6. NEGATION CHECK: Matches negation RIGHT BEFORE an action verb (allows "không đường", "không đá"!)
    const rawLow = (rawText || '').toLowerCase();
    const negVerbClean = /\b(?:dung|khong|khoi|cam|huy|ngung|thoi|chua can)\s+(?:(?:co|duoc|nen|phep)\s+)?(?:tao|dat|mua|nhap|bo sung|len don|order|chay|kich hoat|gui|tung|bat|xoa|sua|cap nhat|lam)\b/.test(clean);
    const negVerbAccented = /(?:^|\s)chớ\s+(?:(?:có|được|nên)\s+)?(?:tạo|đặt|mua|nhập|bổ sung|lên đơn|chạy|kích hoạt|gửi|tung|bật|xóa|sửa|cập nhật|làm)\b/.test(rawLow);
    if (negVerbClean || negVerbAccented) {
      return {
        intent: 'negated_action',
        method: 'Dò từ khóa (mô phỏng)',
        agent: 'orch', target: 'orch', zone: 'kv1',
        entities,
        reply: `Đã nhận diện yêu cầu phủ định — KHÔNG thực thi thay đổi dữ liệu nào cho lệnh "${rawText}".`
      };
    }

    // 6. Classify Intent (STRICT PRIORITY: Supply/PO BEFORE Customer Order!)
    if (/(di bo|wasd|tham quan|dao quanh)/.test(clean)) {
      return { intent: 'walk_mode', method: 'Dò từ khóa (mô phỏng)', agent: 'orch', target: 'orch', zone: 'kv1', entities, reply: 'Đã bật chế độ đi bộ góc nhìn thứ nhất (WASD). Bạn có thể di chuyển khắp khuôn viên Smart Coffee 3D!' };
    }
    if (/(duyet|hitl|phe duyet|hang doi duyet|cho duyet)/.test(clean)) {
      return { intent: 'hitl_review', method: 'Dò từ khóa (mô phỏng)', agent: 'orch', target: 'orch', zone: 'kv1', entities, reply: `Đang mở Hộp thư Phê duyệt HITL (${db.approvals.filter(a=>a.status==='pending').length} yêu cầu chờ con người quyết định).` };
    }
    if (/(skill|ky nang)/.test(clean)) {
      return { intent: 'skill_list', method: 'Dò từ khóa (mô phỏng)', agent: 'orch', target: 'orch', zone: 'kv1', entities, reply: `Đã mở bảng quản lý ${DEPT_SKILLS.length} AI Skills đã gán cho 7 khu nghiệp vụ Smart Coffee.` };
    }
    // Check Supply Chain / Auto-PO (including "mua thêm sữa", "nhập hạt", "đặt hàng NCC", etc.) BEFORE customer order_create!
    const hasSupplyVerb = /(dat hang ncc|nha cung cap|\bncc\b|auto\s*po|\bpo\b|nhap\s*(?:them|hang|hat|sua|kho|nguyen lieu|syrup|ly)?|bo sung|mua\s*(?:them\s*)?(?:hat|arabica|robusta|sua|syrup|ly giay|nguyen lieu|duong|matcha|bot)|\bkg\b|\blit\b)/.test(clean);
    const isDrinkCupOrder = /(ly|coc)\b/.test(clean) && !!drink;
    if (hasSupplyVerb && !isDrinkCupOrder) {
      let poItemIdx = 0, poItemName = 'Hạt Arabica Cầu Đất', poUnit = 'kg', defQty = 30;
      if (/\brobusta\b/.test(clean)) { poItemIdx = 1; poItemName = 'Hạt Robusta Honey'; poUnit = 'kg'; defQty = 30; }
      else if (/\bsua\b/.test(clean) && !/\bkhong sua\b/.test(clean)) { poItemIdx = 2; poItemName = 'Sữa tươi thanh trùng DalatMilk'; poUnit = 'lít'; defQty = 40; }
      else if (/\bsyrup\b/.test(clean)) { poItemIdx = 3; poItemName = 'Syrup Caramel & Vanilla'; poUnit = 'chai'; defQty = 10; }
      else if (/\bly giay\b|\bcoc giay\b/.test(clean)) { poItemIdx = 4; poItemName = 'Ly giấy 2 lớp Smart Coffee'; poUnit = 'ly'; defQty = 500; }
      const poQty = qty || defQty;
      if (!entities.some(e => e.startsWith('Nguyên liệu:'))) entities.push(`Nguyên liệu: ${poItemName}`);
      return {
        intent: 'inventory_po', method: 'Dò từ khóa (mô phỏng)',
        agent: 'inv_lead', target: 'bi_lead', zone: 'kv3',
        qty: poQty, poItemIdx, poItemName, poUnit, branch, entities,
        reply: `Đã lập đề xuất Auto-PO nhập ${poQty} ${poUnit} ${poItemName} cho ${branch}.`
      };
    }
    if (/(ton kho|kiem tra kho|kiem ke|xem kho|het hat|\bbom\b|nguyen lieu|kho.*(?:arabica|robusta|sua))/.test(clean)) {
      return {
        intent: 'inventory_check', method: 'Dò từ khóa (mô phỏng)',
        agent: 'inv_lead', target: 'orch', zone: 'kv3', branch, entities,
        reply: `Tồn kho hiện tại (${branch}): Arabica ${db.inventory[0].stock} kg · Robusta ${db.inventory[1].stock} kg · Sữa tươi ${db.inventory[2].stock} lít.`
      };
    }
    if (/(flash sale|khuyen mai|giam gia|voucher|uu dai|chien dich|loyalty|happy hour)/.test(clean)) {
      return {
        intent: 'flash_sale', method: 'Dò từ khóa (mô phỏng)',
        agent: 'crm_lead', target: 'pos_lead', zone: 'kv5', branch, entities,
        reply: `Đã phân tích và đề xuất chiến dịch Flash Sale kích cầu đơn hàng (${branch}).`
      };
    }
    if (/(tao don|len don|dat mon|order|\bdat\b|\bmua\b)/.test(clean) || (drink && qty)) {
      const ordQty = qty || 4;
      const drinkLabel = drink || 'Latte Arabica';
      const fullDrink = tasteMods.length ? `${drinkLabel} (${tasteMods.join(', ')})` : drinkLabel;
      return {
        intent: 'order_create', method: 'Dò từ khóa (mô phỏng)',
        agent: 'pos_lead', target: 'inv_lead', zone: 'kv2',
        drink: fullDrink, priceK, qty: ordQty, branch, entities,
        reply: `Đã tạo đơn ${ordQty} ly ${fullDrink} tại ${branch} và tự động trừ định mức BOM.`
      };
    }
    if (/(doanh thu|loi nhuan|bao cao|cogs|gia von|that thoat|ban duoc|tien)/.test(clean)) {
      return {
        intent: 'revenue_report', method: 'Dò từ khóa (mô phỏng)',
        agent: 'bi_lead', target: 'orch', zone: 'kv4', branch, entities,
        reply: `Báo cáo realtime: ${db.totalCups.toLocaleString()} ly · Doanh thu ${db.revenueTr} tr ₫ · Biên LN gộp ${(100 - db.cogsPct).toFixed(1)}%.`
      };
    }
    if (/(ca lam|xep ca|barista|nhan su|cham cong|luong|kpi)/.test(clean)) {
      return {
        intent: 'shift_check', method: 'Dò từ khóa (mô phỏng)',
        agent: 'hr_lead', target: 'orch', zone: 'kv6', branch, entities,
        reply: `Ca trực hôm nay: 54/54 Barista & Thu ngân đầy đủ tại 12 chi nhánh · Tốc độ ra món TB 2m12s.`
      };
    }
    if (/(may pha|iot|ap suat|nhiet do|bao tri|tu sua|loi|qc|huong vi)/.test(clean)) {
      return {
        intent: 'iot_diagnose', method: 'Dò từ khóa (mô phỏng)',
        agent: 'iot_lead', target: 'qc_taste', zone: 'kv7', branch, entities,
        reply: `Chẩn đoán IoT (${branch}): Máy Espresso 9.0 bar · 93.1°C · Tủ sữa 3.8°C — 100% chuẩn vị.`
      };
    }
    if (/(toan canh|reset|ve giua)/.test(clean)) {
      return { intent: 'reset_view', method: 'Dò từ khóa (mô phỏng)', agent: 'orch', target: 'orch', zone: 'kv1', entities, reply: 'Đã đưa camera về góc nhìn Toàn cảnh Smart Coffee 3D.' };
    }
    return {
      intent: 'general_task', method: 'Dò từ khóa (mô phỏng)',
      agent: fallbackAgentId, target: fallbackAgentId === 'orch' ? 'pos_lead' : 'orch',
      zone: STAFF_MAP[fallbackAgentId]?.zone || 'kv1', entities,
      reply: `Chưa khớp ý định chuyên biệt — đã chuyển yêu cầu tới ${STAFF_MAP[fallbackAgentId]?.short || 'Điều Phối'} ghi nhận.`
    };
  }

  function dispatchCustomTask(agentId, taskText) {
    const nlp = parseVietnameseNLP(taskText, agentId || 'orch');
    const a = STAFF_MAP[nlp.agent] || STAFF_MAP.orch;
    const nlpMeta = { intent: nlp.intent, method: nlp.method, entities: nlp.entities, raw: taskText };

    if (nlp.intent === 'campaign_cancel') {
      const running = db.campaigns.find(c => c.status === 'Đang chạy');
      const stoppedName = running ? running.name : 'Chiến dịch khuyến mãi';
      if (running) running.status = 'Đã dừng';
      selectAgent('crm_lead', false);
      triggerStepVisual(
        'crm_lead', 'orch', 'kv5',
        running ? `🛑 [CSKH CRM] Đã dừng chiến dịch "${stoppedName}" theo lệnh người quản lý.` : '🛑 [CSKH CRM] Không có chiến dịch Flash Sale nào đang chạy để huỷ.',
        [
          `Nhận diện intent: campaign_cancel (${nlp.method}).`,
          running ? `Chuyển trạng thái chiến dịch "${stoppedName}" sang "Đã dừng".` : 'Đã kiểm tra danh sách chiến dịch hiện hành.',
          'Không đề xuất chạy chiến dịch mới.'
        ],
        null, nlpMeta
      );
      return;
    }
    if (nlp.intent === 'negated_action') {
      addWorkflowLog(nlp.agent, nlp.target, `🛑 [Đã bỏ qua theo phủ định] ${nlp.reply}`, [
        `Bộ dò từ khóa phát hiện cấu trúc phủ định ("đừng / không / hủy...") trong lệnh.`,
        `Không tạo đơn hàng, không nhập kho và không thay đổi dữ liệu hệ thống.`
      ], nlpMeta);
      return;
    }
    if (nlp.intent === 'walk_mode') {
      toggleWalkMode(true);
      addWorkflowLog(nlp.agent, nlp.target, `🗣️ [NLP] ${nlp.reply}`, [`Intent: ${nlp.intent} (${nlp.method}).`, `Thực thi chuyển góc nhìn 3D sang Walk Mode.`], nlpMeta);
      return;
    }
    if (nlp.intent === 'reset_view') {
      setCameraPreset('iso');
      addWorkflowLog(nlp.agent, nlp.target, `🗣️ [NLP] ${nlp.reply}`, [`Intent: ${nlp.intent} (${nlp.method}).`, `Khôi phục camera mặc định.`], nlpMeta);
      return;
    }
    if (nlp.intent === 'hitl_review') {
      openOpsModal('hitl');
      return;
    }
    if (nlp.intent === 'skill_list') {
      openOpsModal('skills', 'all');
      return;
    }
    if (nlp.intent === 'order_create') {
      const totalK = nlp.qty * nlp.priceK;
      if (nlp.qty >= 10 && needsHITL('L1 Chủ duyệt')) {
        focusZone('kv2');
        queueHITLApproval({
          agent: 'pos_lead', target: 'inv_lead', zone: 'kv2', level: 'L1 Chủ duyệt',
          title: `Đơn số lượng lớn: ${nlp.qty} ly ${nlp.drink} tại ${nlp.branch} (${totalK}k ₫)`,
          risk: 'Đơn ≥ 10 ly ảnh hưởng tồn kho ca',
          recommendation: `Tách 2 mẻ pha song song & xác nhận khách thanh toán trước.`,
          reason: [`Phân tích lệnh (mô phỏng): "${taskText}".`, `Entity: ${nlp.entities.join(', ') || 'Mặc định'}.`, `Chờ quản lý duyệt trước khi đẩy xuống quầy KDS.`],
          payload: { type: 'order', branch: nlp.branch, item: nlp.drink, qty: nlp.qty, totalK }
        });
        return;
      }
      db.orders.unshift({ id: `SC-2026-${101 + db.orders.length}`, branch: nlp.branch, item: `${nlp.drink} (x${nlp.qty})`, totalK, channel: 'NLP Chat Command', status: 'Đang pha' });
      db.totalCups += nlp.qty;
      db.revenueTr = +(db.revenueTr + totalK / 1000).toFixed(2);
      db.inventory[0].stock = Math.max(5, +(db.inventory[0].stock - nlp.qty * 0.02).toFixed(1));
    }
    if (nlp.intent === 'inventory_po') {
      const idx = nlp.poItemIdx ?? 0;
      const itemName = nlp.poItemName || 'Hạt Arabica Cầu Đất';
      const unit = nlp.poUnit || 'kg';
      if (needsHITL('L1 Chủ duyệt')) {
        focusZone('kv3');
        queueHITLApproval({
          agent: 'inv_lead', target: 'bi_lead', zone: 'kv3', level: 'L1 Chủ duyệt',
          title: `Auto-PO (${nlp.branch}): Nhập ${nlp.qty} ${unit} ${itemName}`,
          risk: 'Chi ngân sách nhập nguyên liệu',
          recommendation: `Chọn nhà cung cấp đạt chuẩn (giao sáng mai 06:00).`,
          reason: [`Phân tích ý định: inventory_po (${nlp.method}).`, `Nguyên liệu: ${itemName} · Số lượng: ${nlp.qty} ${unit}.`, `Trình Quản lý duyệt theo chính sách Human-in-the-loop.`],
          payload: { type: 'po', itemIdx: idx, addQty: nlp.qty }
        });
        return;
      }
      if (db.inventory[idx]) {
        db.inventory[idx].stock = +(db.inventory[idx].stock + nlp.qty).toFixed(1);
        db.inventory[idx].status = 'An toàn';
      }
    }
    if (nlp.intent === 'flash_sale') {
      if (needsHITL('L1 Chủ duyệt')) {
        focusZone('kv5');
        queueHITLApproval({
          agent: 'crm_lead', target: 'pos_lead', zone: 'kv5', level: 'L1 Chủ duyệt',
          title: `Chiến dịch khuyến mãi: "${taskText}"`,
          risk: 'Ảnh hưởng biên lợi nhuận gộp',
          recommendation: `Giới hạn bán kính 2km & khung giờ vắng để tối ưu ROI.`,
          reason: [`Ý định trích xuất: flash_sale (${nlp.method}).`, `Các thực thể: ${nlp.entities.join(', ') || 'Toàn chuỗi'}.`, `Chờ quản lý duyệt trước khi đẩy thông báo tới khách hàng.`],
          payload: { type: 'campaign', name: taskText, cups: 28, rev: 1.55 }
        });
        return;
      }
      db.campaigns.unshift({ id: `KM-0${db.campaigns.length + 1}`, name: taskText, channel: 'NLP Command', budgetTr: 2.5, orders: 20, status: 'Đang chạy' });
    }

    selectAgent(nlp.agent, false);
    if (!state.walkMode) {
      const z = ZONE_MAP[nlp.zone];
      if (z) { cam.tTx = z.cx; cam.tTz = z.cz; cam.tDist = 20; }
    }
    triggerStepVisual(
      nlp.agent, nlp.target, nlp.zone,
      `🗣️ [${a.short}] ${nlp.reply}`,
      [
        `Phân tích lệnh tiếng Việt → Intent: "${nlp.intent}" (${nlp.method}).`,
        `Thực thể trích xuất: ${nlp.entities.length ? nlp.entities.join(' · ') : 'Áp dụng mặc định toàn chuỗi'}.`,
        `Điều phối Agent "${a.name}" xử lý & đồng bộ mô hình 3D.`
      ],
      null,
      nlpMeta
    );
  }

  function renderWorkflowLog() {
    const el = document.getElementById('workflow-log');
    if (state.logs.length === 0) {
      el.innerHTML = `<div class="text-xs text-muted py-2">Hệ thống đang sẵn sàng. Bấm ▶ Chạy để mô phỏng luồng vận hành liên khu vực.</div>`;
      return;
    }
    el.innerHTML = state.logs.slice(0, 12).map(l => {
      const isOpen = state.openLogIds.has(l.id);
      return `
      <div class="surface-card rounded-xl border px-2.5 py-1.5 text-xs space-y-1 shadow-sm">
        <div class="flex items-start justify-between gap-2">
          <div class="leading-snug" style="color:var(--fg)">
            <span class="font-bold" style="color:${l.color}">${escapeHTML(l.fromName)} → ${escapeHTML(l.toName)}:</span>
            <span>${escapeHTML(l.text)}</span>
          </div>
          <span class="font-mono shrink-0" style="color:var(--muted)">${escapeHTML(l.ts)}</span>
        </div>
        ${l.nlpMeta ? `
          <div class="flex flex-wrap items-center gap-1 pt-0.5">
            <span class="text-xs font-mono px-1.5 py-0.5 rounded" style="background:#ede9fe; color:#6d28d9">NLP (mô phỏng): ${escapeHTML(l.nlpMeta.intent)}</span>
            ${(l.nlpMeta.entities || []).map(e => `<span class="text-xs px-1.5 py-0.5 rounded" style="background:var(--accent-soft); color:var(--accent)">${escapeHTML(e)}</span>`).join('')}
          </div>
        ` : ''}
        ${l.reason ? `
          <details class="group" data-logid="${escapeHTML(l.id)}" ${isOpen ? 'open' : ''}>
            <summary class="cursor-pointer font-semibold select-none" style="color:var(--accent)">
              Xem chuỗi suy luận logic (${l.reason.length} bước)
            </summary>
            <ol class="mt-1 pl-4 list-decimal space-y-0.5" style="color:var(--muted)">
              ${l.reason.map(r => `<li>${escapeHTML(r)}</li>`).join('')}
            </ol>
          </details>
        ` : ''}
      </div>
    `;
    }).join('');
    // Track open/closed state of every reasoning trace so new events never collapse it!
    el.querySelectorAll('details[data-logid]').forEach(d => {
      d.addEventListener('toggle', () => {
        if (d.open) state.openLogIds.add(d.dataset.logid);
        else state.openLogIds.delete(d.dataset.logid);
      });
    });
  }

