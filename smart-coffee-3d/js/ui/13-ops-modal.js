// SMART COFFEE 3D - ui/13-ops-modal.js
// Modal nghiep vu 8 tab
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 10. FULL 8-TAB INTERACTIVE MODAL: HỆ THỐNG NGHIỆP VỤ SMART COFFEE
  // =========================================================================
  const OPS_TABS = [
    { id: 'criteria',  label: '🧭 5 Công nghệ' },
    { id: 'hitl',      label: '🧑‍💼 Duyệt HITL (<span id="hitl-tab-badge">2</span>)' },
    { id: 'overview',  label: '☕ Tổng quan' },
    { id: 'skills',    label: '⚡ Skills (21)' },
    { id: 'pos',       label: '🧋 POS · Đặt món' },
    { id: 'inventory', label: '🫘 Kho · BOM & PO' },
    { id: 'finance',   label: '📊 Tài chính' },
    { id: 'crm',       label: '🎁 CRM · KM' },
    { id: 'hr',        label: '👥 Ca Barista' },
    { id: 'iot',       label: '🔧 IoT & QC' },
    { id: 'directory', label: '👥 18 Nhân sự' }
  ];

  let skillZoneFilter = 'all';

  function openOpsModal(tabId = 'overview', zoneFilter = null) {
    const modal = document.getElementById('ops-modal');
    if (!modal) return;
    state.activeOpsTab = tabId;
    if (zoneFilter !== null) skillZoneFilter = zoneFilter;
    modal.classList.remove('hidden');
    renderOpsTabs();
    renderOpsModalBody();
  }

  function renderOpsTabs() {
    const el = document.getElementById('ops-tabs');
    el.innerHTML = OPS_TABS.map(t => {
      const a = t.id === state.activeOpsTab;
      return `
        <button data-opstab="${t.id}"
                class="text-xs font-semibold px-3 py-2 rounded-t-xl whitespace-nowrap border-b-2 transition-colors"
                style="border-color:${a ? 'var(--accent)' : 'transparent'}; color:${a ? 'var(--accent)' : 'var(--muted)'}; background:${a ? 'var(--accent-soft)' : 'transparent'};">
          ${t.label}
        </button>
      `;
    }).join('');
    el.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => {
        state.activeOpsTab = b.dataset.opstab;
        renderOpsTabs();
        renderOpsModalBody();
      });
    });
    syncHITLBadges();
  }

  function renderOpsModalBody(isBackground = false) {
    const body = document.getElementById('ops-body');
    const tab = state.activeOpsTab;

    // Never wipe an input / select / textarea while the user is actively typing in the modal!
    if (isBackground && isEditingInside(body)) return;

    if (tab === 'criteria') {
      const pending = db.approvals.filter(a => a.status === 'pending').length;
      const enabledSk = DEPT_SKILLS.filter(s => s.enabled).length;
      body.innerHTML = `
        <div class="surface-card rounded-xl border p-3.5 shadow-sm">
          <div class="text-sm font-extrabold" style="color:#0f172a">Kiến trúc 5 Công nghệ Cốt lõi — SMART COFFEE 3D</div>
          <p class="text-xs text-muted mt-0.5">Đáp ứng đầy đủ cả 5 trụ cột công nghệ mô phỏng thế giới số tương tác kết hợp AI (theo chuẩn DNUVERSE) cho chuỗi 12 cửa hàng cà phê Smart Coffee.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold" style="color:#0284c7">1. Digital Twin & 3D Simulation</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full" style="background:#d1fae5; color:#047857">✓ Hoàn chỉnh</span>
            </div>
            <p class="text-xs text-muted leading-relaxed">Bản sao số 3D gồm 7 khu nghiệp vụ cà phê + khuôn viên sân vườn. Đồng bộ trực tiếp <strong>12 nút chi nhánh hologram</strong> (KV1), <strong>cột đo tồn kho Arabica realtime</strong> (KV3), <strong>hơi nước & đèn máy Espresso</strong> (KV2) và <strong>tín hiệu cảm biến IoT</strong> (KV7).</p>
            <div class="flex flex-wrap gap-1.5">
              <button id="crit-walk" class="btn-cyan text-xs font-semibold px-2.5 py-1 rounded-lg">🚶 Vào đi bộ 3D (WASD)</button>
              <button id="crit-kv3" class="btn-light text-xs font-semibold px-2.5 py-1 rounded-lg">🫘 Xem cột kho Arabica</button>
            </div>
          </div>

          <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold" style="color:#7c3aed">2. AI Multi-Agent System</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full" style="background:#d1fae5; color:#047857">✓ 18 Agents</span>
            </div>
            <p class="text-xs text-muted leading-relaxed">7 AI Agent trưởng phòng & 11 Agent chuyên viên hoạt động độc lập và <strong>tự di chuyển qua hành lang sang phòng ban khác</strong> để phối hợp, bàn giao trực tiếp tận tay (chờ → mang → trao → về → kiểm tra) và thực hiện quy trình liên phòng ban.</p>
            <div class="flex flex-wrap gap-1.5">
              <button id="crit-wf" class="btn-cyan text-xs font-semibold px-2.5 py-1 rounded-lg">▶ Chạy luồng 5 Agent</button>
              <button id="crit-dir" class="btn-light text-xs font-semibold px-2.5 py-1 rounded-lg">👥 Xem 18 Nhân sự</button>
            </div>
          </div>

          <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold" style="color:#d97706">3. AI Skills (Kỹ năng Nghiệp vụ)</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full" style="background:#d1fae5; color:#047857">✓ ${enabledSk}/${DEPT_SKILLS.length} Bật</span>
            </div>
            <p class="text-xs text-muted leading-relaxed">21 kỹ năng chuyên biệt (3 Skills / phòng ban) phân quyền theo 3 mức tự chủ <strong>L1 (Chủ duyệt) · L2 (Giới hạn) · L3 (Tự động)</strong>. Có thể bật/tắt, chạy thử trên 3D và tự gán thêm Skill mới.</p>
            <button id="crit-skills" class="btn-amber text-xs font-semibold px-2.5 py-1 rounded-lg">⚡ Quản lý 21 Skills</button>
          </div>

          <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold" style="color:#059669">5. Human-in-the-loop (HITL)</span>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full" style="background:#fef3c7; color:#b45309">⏳ ${pending} Chờ duyệt</span>
            </div>
            <p class="text-xs text-muted leading-relaxed">AI hỗ trợ phân tích & đề xuất kèm chuỗi suy luận logic 3 bước; con người giữ quyền <strong>Phê duyệt / Từ chối / Ghi chú điều chỉnh</strong> với mọi quyết định quan trọng (Auto-PO, Flash Sale, đơn lớn) và lưu vết kiểm toán.</p>
            <button id="crit-hitl" class="btn-cyan text-xs font-semibold px-2.5 py-1 rounded-lg">🧑‍💼 Mở hàng đợi phê duyệt</button>
          </div>
        </div>

        <!-- 4. Interactive NLP Quick Tester -->
        <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
          <div class="flex items-center justify-between flex-wrap gap-1">
            <span class="text-xs font-extrabold" style="color:#db2777">4. Natural Language Processing (NLP tiếng Việt · Mô phỏng dò từ khóa)</span>
            <span class="text-xs font-semibold px-2 py-0.5 rounded-full" style="background:#e0f2fe; color:#0369a1">Rule-based Demo (Offline)</span>
          </div>
          <p class="text-xs text-muted">Bộ phân tích lệnh tiếng Việt mô phỏng (dò từ khóa, xử lý phủ định, tách số lượng khỏi tên quận và ưu tiên đặt hàng NCC trước đặt ly). Bấm thử các câu mẫu bên dưới:</p>
          <div class="flex flex-wrap gap-1.5">
            ${[
              'Đặt 6 ly Latte tại Quận 1',
              'Đặt hàng NCC 50kg Arabica',
              'Nhập thêm hạt cho quận 3',
              'Đừng tạo đơn nào cả',
              'Tung Flash Sale Cold Brew 14h-16h tại Bình Thạnh',
              'Báo cáo doanh thu hôm nay'
            ].map(cmd => `<button data-nlptest="${escapeHTML(cmd)}" class="text-xs font-medium px-2.5 py-1 rounded-lg border" style="border-color:#7dd3fc; background:#f0f9ff; color:#0369a1">"${escapeHTML(cmd)}"</button>`).join('')}
          </div>
        </div>
      `;
      document.getElementById('crit-walk').addEventListener('click', () => { document.getElementById('ops-modal').classList.add('hidden'); toggleWalkMode(true); });
      document.getElementById('crit-kv3').addEventListener('click', () => { document.getElementById('ops-modal').classList.add('hidden'); focusZone('kv3'); });
      document.getElementById('crit-wf').addEventListener('click', () => { document.getElementById('ops-modal').classList.add('hidden'); runWorkflow('order'); });
      document.getElementById('crit-dir').addEventListener('click', () => { state.activeOpsTab = 'directory'; renderOpsTabs(); renderOpsModalBody(); });
      document.getElementById('crit-skills').addEventListener('click', () => { state.activeOpsTab = 'skills'; renderOpsTabs(); renderOpsModalBody(); });
      document.getElementById('crit-hitl').addEventListener('click', () => { state.activeOpsTab = 'hitl'; renderOpsTabs(); renderOpsModalBody(); });
      body.querySelectorAll('[data-nlptest]').forEach(b => b.addEventListener('click', () => {
        document.getElementById('ops-modal').classList.add('hidden');
        panelOpen.bottom = true; syncPanelsUI();
        dispatchCustomTask('orch', b.dataset.nlptest);
      }));
    } else if (tab === 'hitl') {
      const pendingItems = db.approvals.filter(a => a.status === 'pending');
      body.innerHTML = `
        <div class="surface-card rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div>
            <div class="text-xs font-extrabold" style="color:#0f172a">Chính sách Giám sát Con người (Human-in-the-loop Policy)</div>
            <div class="text-xs text-muted">Kiểm soát mức độ AI được phép tự hành trước khi cần bạn phê duyệt.</div>
          </div>
          <div class="flex items-center gap-1 flex-wrap">
            ${[
              { k: 'L1', label: 'Giám sát L1 (Khuyên dùng)' },
              { k: 'L1_L2', label: 'Giám sát chặt (L1 + L2)' },
              { k: 'auto', label: 'Tự động hoàn toàn' }
            ].map(p => `<button data-pol="${p.k}" class="text-xs font-semibold px-2.5 py-1.5 rounded-lg ${db.hitlPolicy === p.k ? 'btn-cyan' : 'btn-light'}">${p.label}</button>`).join('')}
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="text-xs font-extrabold uppercase tracking-wider" style="color:#b45309">⏳ Yêu cầu chờ con người phê duyệt (${pendingItems.length})</div>
          ${pendingItems.length === 0
            ? `<div class="surface-card rounded-xl border p-4 text-center text-xs text-muted">Tuyệt vời! Không có quyết định nào đang chờ duyệt. Hãy thử chạy một Skill <strong>L1 Chủ duyệt</strong> hoặc gõ lệnh NLP (VD: <em>"Nhập thêm 40kg hạt Arabica"</em>) để kiểm chứng HITL.</div>`
            : pendingItems.map(item => {
              const ag = STAFF_MAP[item.agent] || STAFF[0];
              return `
                <div class="surface-card rounded-xl border p-3.5 space-y-2 shadow-sm" style="border-color:#f59e0b !important">
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-xs font-mono font-bold px-2 py-0.5 rounded" style="background:#fef3c7; color:#b45309">${escapeHTML(item.id)}</span>
                        <span class="text-xs font-semibold px-2 py-0.5 rounded" style="background:${ag.color}20; color:${ag.color}">${ag.icon} ${escapeHTML(ag.short)}</span>
                        <span class="text-xs font-bold">${escapeHTML(item.title)}</span>
                      </div>
                      <div class="text-xs text-muted mt-1">Rủi ro/Tác động: <strong style="color:#dc2626">${escapeHTML(item.risk)}</strong> · Lúc ${escapeHTML(item.ts)}</div>
                    </div>
                    <span class="text-xs font-semibold px-2 py-0.5 rounded-full" style="background:#fef3c7; color:#b45309">${escapeHTML(item.level)}</span>
                  </div>
                  <div class="surface-subtle rounded-lg border p-2 text-xs">
                    <strong>Đề xuất AI:</strong> ${escapeHTML(item.recommendation)}
                    <ol class="mt-1 pl-4 list-decimal text-muted space-y-0.5">${(item.reason || []).map(r => `<li>${escapeHTML(r)}</li>`).join('')}</ol>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 pt-1">
                    <input id="note-${escapeHTML(item.id)}" data-noteid="${escapeHTML(item.id)}" type="text"
                           value="${escapeHTML(uiDrafts.hitlNotes[item.id] || '')}"
                           placeholder="Ghi chú / điều chỉnh của quản lý (tùy chọn)..." class="input-light flex-1 min-w-[180px] text-xs px-2.5 py-1.5 rounded-lg" />
                    <button data-approve="${escapeHTML(item.id)}" class="text-xs font-bold px-3 py-1.5 rounded-lg text-white" style="background:#059669">✅ Phê duyệt thực thi</button>
                    <button data-reject="${escapeHTML(item.id)}" class="text-xs font-bold px-3 py-1.5 rounded-lg text-white" style="background:#dc2626">❌ Từ chối</button>
                  </div>
                </div>
              `;
            }).join('')
          }
        </div>

        <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
          <div class="text-xs font-extrabold uppercase tracking-wider" style="color:#1e3a5f">📜 Nhật ký quyết định con người (Audit Trail)</div>
          <div class="space-y-1.5">
            ${db.hitlAudit.map(a => `
              <div class="surface-subtle rounded-lg px-2.5 py-1.5 text-xs flex items-start justify-between gap-2">
                <div>
                  <span class="font-bold" style="color:${a.decision === 'approved' ? '#059669' : '#dc2626'}">${a.decision === 'approved' ? '✅ Đã duyệt' : '❌ Từ chối'}</span>
                  <span class="font-mono font-semibold ml-1">${escapeHTML(a.id)}</span> · <strong>${escapeHTML(a.title)}</strong>
                  <div class="text-muted mt-0.5">Ghi chú: ${escapeHTML(a.note)}</div>
                </div>
                <span class="font-mono text-muted shrink-0">${escapeHTML(a.ts)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      body.querySelectorAll('[data-noteid]').forEach(inp => inp.addEventListener('input', () => {
        uiDrafts.hitlNotes[inp.dataset.noteid] = inp.value;
      }));
      body.querySelectorAll('[data-pol]').forEach(b => b.addEventListener('click', () => {
        db.hitlPolicy = b.dataset.pol;
        renderOpsModalBody(false);
      }));
      body.querySelectorAll('[data-approve]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.approve;
        const note = (uiDrafts.hitlNotes[id] ?? document.getElementById(`note-${id}`)?.value ?? '').trim();
        resolveHITL(id, 'approved', note);
      }));
      body.querySelectorAll('[data-reject]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.reject;
        const note = (uiDrafts.hitlNotes[id] ?? document.getElementById(`note-${id}`)?.value ?? '').trim();
        resolveHITL(id, 'rejected', note);
      }));
    } else if (tab === 'overview') {
      body.innerHTML = `
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="surface-card rounded-xl border p-3 shadow-sm">
            <div class="text-xs text-muted">Tổng ly bán hôm nay</div>
            <div class="text-xl font-extrabold font-mono mt-1" style="color:#d97706">${db.totalCups.toLocaleString()}</div>
            <div class="text-xs mt-0.5 font-semibold" style="color:#059669">+15.4% vs hôm qua</div>
          </div>
          <div class="surface-card rounded-xl border p-3 shadow-sm">
            <div class="text-xs text-muted">Doanh thu toàn chuỗi</div>
            <div class="text-xl font-extrabold font-mono mt-1" style="color:#0284c7">${db.revenueTr} tr ₫</div>
            <div class="text-xs text-muted mt-0.5">Biên LN gộp ${(100 - db.cogsPct).toFixed(1)}%</div>
          </div>
          <div class="surface-card rounded-xl border p-3 shadow-sm">
            <div class="text-xs text-muted">Kho Arabica Cầu Đất</div>
            <div class="text-xl font-extrabold font-mono mt-1" style="color:#059669">${db.inventory[0].stock} kg</div>
            <div class="text-xs text-muted mt-0.5">Tự động trừ BOM realtime</div>
          </div>
          <div class="surface-card rounded-xl border p-3 shadow-sm">
            <div class="text-xs text-muted">Thiết bị & Barista</div>
            <div class="text-xl font-extrabold font-mono mt-1" style="color:#7c3aed">54 NV · 48 IoT</div>
            <div class="text-xs mt-0.5 font-semibold" style="color:#059669">12/12 Cửa hàng ổn định</div>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="modal-run-order-wf" class="btn-cyan text-xs font-semibold px-3.5 py-2 rounded-xl">▶ Chạy luồng Cao điểm (5 bước) trên 3D</button>
          <button id="modal-run-stock-wf" class="btn-amber text-xs font-semibold px-3.5 py-2 rounded-xl">🫘 Mô phỏng Bổ sung Hạt Arabica</button>
        </div>
        <div class="surface-card rounded-xl border overflow-x-auto shadow-sm">
          <table class="w-full text-xs text-left">
            <thead class="surface-subtle border-b" style="border-color:#cbd5e1; color:#475569">
              <tr><th class="p-2.5">Mã đơn</th><th class="p-2.5">Chi nhánh</th><th class="p-2.5">Đồ uống</th><th class="p-2.5">Kênh</th><th class="p-2.5">Tổng tiền</th><th class="p-2.5">Trạng thái</th></tr>
            </thead>
            <tbody class="divide-y" style="border-color:#e2e8f0">
              ${db.orders.map(o => `
                <tr>
                  <td class="p-2.5 font-mono font-bold">${escapeHTML(o.id)}</td>
                  <td class="p-2.5">${escapeHTML(o.branch)}</td>
                  <td class="p-2.5 font-medium">${escapeHTML(o.item)}</td>
                  <td class="p-2.5">${escapeHTML(o.channel)}</td>
                  <td class="p-2.5 font-mono font-semibold">${o.totalK}k ₫</td>
                  <td class="p-2.5"><span class="px-2 py-0.5 rounded-full font-semibold" style="background:#d1fae5;color:#047857">${escapeHTML(o.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      document.getElementById('modal-run-order-wf').addEventListener('click', () => {
        document.getElementById('ops-modal').classList.add('hidden');
        runWorkflow('order');
      });
      document.getElementById('modal-run-stock-wf').addEventListener('click', () => {
        document.getElementById('ops-modal').classList.add('hidden');
        runWorkflow('stock');
      });
    } else if (tab === 'skills') {
      const filtered = skillZoneFilter === 'all' ? DEPT_SKILLS : DEPT_SKILLS.filter(sk => sk.zone === skillZoneFilter);
      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1">
            <button data-skz="all" class="text-xs font-semibold px-2.5 py-1 rounded-lg ${skillZoneFilter === 'all' ? 'btn-cyan' : 'btn-light'}">Tất cả (${DEPT_SKILLS.length})</button>
            ${ZONES.map(z => `<button data-skz="${z.id}" class="text-xs font-semibold px-2.5 py-1 rounded-lg ${skillZoneFilter === z.id ? 'btn-cyan' : 'btn-light'}">${z.icon} ${z.code}</button>`).join('')}
          </div>
          <span class="text-xs text-muted">Đang bật: <strong style="color:#059669">${DEPT_SKILLS.filter(x=>x.enabled).length}/${DEPT_SKILLS.length} Skills</strong></span>
        </div>

        <!-- Add Custom Skill Form -->
        <form id="add-skill-form" class="surface-card rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end shadow-sm">
          <div>
            <label class="text-xs text-muted block mb-1 font-medium">Gán cho Khu vực</label>
            <select id="new-sk-zone" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg">
              ${ZONES.map(z => `<option value="${z.id}" ${uiDrafts.newSkZone === z.id ? 'selected' : ''}>${escapeHTML(z.code)} · ${escapeHTML(z.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-xs text-muted block mb-1 font-medium">Tên Skill AI mới</label>
            <input id="new-sk-name" type="text" value="${escapeHTML(uiDrafts.newSkName)}" placeholder="VD: Dự báo Thời tiết Giao Hàng" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg" />
          </div>
          <div>
            <label class="text-xs text-muted block mb-1 font-medium">Mức tự chủ</label>
            <select id="new-sk-lvl" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg">
              ${['L3 Tự động', 'L2 Giới hạn', 'L1 Chủ duyệt'].map(lv => `<option ${uiDrafts.newSkLvl === lv ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          </div>
          <button type="submit" class="btn-amber text-xs font-semibold py-2 px-3 rounded-lg">+ Gán Skill mới</button>
        </form>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${filtered.map(sk => {
            const z = ZONE_MAP[sk.zone];
            const lvlBg = sk.level.startsWith('L3') ? '#d1fae5' : (sk.level.startsWith('L2') ? '#e0f2fe' : '#fef3c7');
            const lvlCol = sk.level.startsWith('L3') ? '#047857' : (sk.level.startsWith('L2') ? '#0369a1' : '#b45309');
            return `
              <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm" style="opacity:${sk.enabled ? '1' : '0.62'}">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="text-xs font-bold px-2 py-0.5 rounded-md" style="background:${z.color}20; color:${z.color}">${z.icon} ${escapeHTML(z.code)}</span>
                      <span class="text-xs font-extrabold">${escapeHTML(sk.name)}</span>
                    </div>
                    <div class="text-xs font-mono text-muted mt-0.5">Tool: ${escapeHTML(sk.tool)} · ${sk.runs || 0} lượt chạy</div>
                  </div>
                  <span class="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0" style="background:${lvlBg}; color:${lvlCol}">${escapeHTML(sk.level)}</span>
                </div>
                <p class="text-xs text-muted leading-relaxed">${escapeHTML(sk.desc)}</p>
                <div class="flex items-center justify-between pt-1 border-t" style="border-color:#e2e8f0">
                  <button data-togglesk="${escapeHTML(sk.id)}" class="btn-light text-xs font-semibold px-2.5 py-1 rounded-lg">
                    ${sk.enabled ? '🟢 Đang BẬT' : '⚪ Đang TẮT'}
                  </button>
                  <button data-runsk3d="${escapeHTML(sk.id)}" ${sk.enabled ? '' : 'disabled'} class="btn-cyan text-xs font-semibold px-3 py-1 rounded-lg disabled:opacity-40">
                    ▶ Chạy Skill trên 3D
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      const skZ = document.getElementById('new-sk-zone');
      const skN = document.getElementById('new-sk-name');
      const skL = document.getElementById('new-sk-lvl');
      skZ.addEventListener('change', () => { uiDrafts.newSkZone = skZ.value; });
      skN.addEventListener('input', () => { uiDrafts.newSkName = skN.value; });
      skL.addEventListener('change', () => { uiDrafts.newSkLvl = skL.value; });
      body.querySelectorAll('[data-skz]').forEach(b => b.addEventListener('click', () => {
        skillZoneFilter = b.dataset.skz;
        renderOpsModalBody(false);
      }));
      body.querySelectorAll('[data-togglesk]').forEach(b => b.addEventListener('click', () => {
        const sk = DEPT_SKILLS.find(x => x.id === b.dataset.togglesk);
        if (sk) {
          sk.enabled = !sk.enabled;
          renderRightSidebar(false);
          renderOpsModalBody(false);
          document.getElementById('btn-open-skills').textContent = `⚡ Skills (${DEPT_SKILLS.filter(x=>x.enabled).length})`;
        }
      }));
      body.querySelectorAll('[data-runsk3d]').forEach(b => b.addEventListener('click', () => {
        const sk = DEPT_SKILLS.find(x => x.id === b.dataset.runsk3d);
        if (sk) {
          document.getElementById('ops-modal').classList.add('hidden');
          focusZone(sk.zone);
          executeSkill(sk.id);
        }
      }));
      document.getElementById('add-skill-form').addEventListener('submit', e => {
        e.preventDefault();
        const zone = skZ.value;
        const name = skN.value.trim();
        const level = skL.value;
        if (!name) return;
        const lead = STAFF.find(s => s.zone === zone && s.isLead) || STAFF[0];
        const newSk = {
          id: 'sk_' + Date.now(), zone, agent: lead.id, target: lead.id === 'orch' ? 'pos_lead' : 'orch',
          name, tool: 'CustomCoffeeSkill', level, enabled: true, runs: 0, lastRun: '—',
          desc: `Kỹ năng tùy chỉnh gán trực tiếp cho ${ZONE_MAP[zone].name} trên hệ thống Smart Coffee.`,
          steps: [`Kích hoạt kỹ năng "${name}" tại ${ZONE_MAP[zone].code}.`, 'Xử lý dữ liệu 12 chi nhánh Smart Coffee theo cấu hình.', 'Trả kết quả đồng bộ về AI Điều Phối Trung tâm.']
        };
        DEPT_SKILLS.unshift(newSk);
        uiDrafts.newSkName = '';
        skillZoneFilter = zone;
        document.getElementById('btn-open-skills').textContent = `⚡ Skills (${DEPT_SKILLS.filter(x=>x.enabled).length})`;
        renderRightSidebar(false);
        renderOpsModalBody(false);
      });
    } else if (tab === 'pos') {
      body.innerHTML = `
        <form id="new-order-form" class="surface-card rounded-xl border p-3 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end shadow-sm">
          <div>
            <label class="text-xs text-muted block mb-1 font-medium">Chi nhánh</label>
            <select id="ord-branch" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg">
              ${['CN Quận 1','CN Bình Thạnh','CN Quận 3','CN Thủ Đức'].map(br => `<option ${uiDrafts.ordBranch === br ? 'selected' : ''}>${br}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-xs text-muted block mb-1 font-medium">Món cà phê</label>
            <select id="ord-item" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg">
              ${[
                ['Latte Arabica|65','Latte Arabica (65k)'],
                ['Bạc Xỉu Đá|55','Bạc Xỉu Đá (55k)'],
                ['Cold Brew Cam Vàng|68','Cold Brew Cam Vàng (68k)'],
                ['Espresso Double|50','Espresso Double (50k)']
              ].map(([val, lbl]) => `<option value="${val}" ${uiDrafts.ordItem === val ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="text-xs text-muted block mb-1 font-medium">Số ly (≥10 ly qua duyệt HITL)</label>
            <input id="ord-qty" type="number" min="1" max="50" value="${escapeHTML(uiDrafts.ordQty)}" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg" />
          </div>
          <button type="submit" class="btn-cyan text-xs font-semibold py-2 px-3 rounded-lg">☕ Tạo đơn & Chạy luồng 3D</button>
        </form>
        <div class="surface-card rounded-xl border overflow-x-auto shadow-sm">
          <table class="w-full text-xs text-left">
            <thead class="surface-subtle border-b" style="border-color:#cbd5e1; color:#475569">
              <tr><th class="p-2.5">Mã đơn</th><th class="p-2.5">Chi nhánh</th><th class="p-2.5">Đồ uống</th><th class="p-2.5">Thành tiền</th><th class="p-2.5">Trạng thái</th></tr>
            </thead>
            <tbody class="divide-y" style="border-color:#e2e8f0">
              ${db.orders.map(o => `<tr><td class="p-2.5 font-mono font-bold">${escapeHTML(o.id)}</td><td class="p-2.5">${escapeHTML(o.branch)}</td><td class="p-2.5">${escapeHTML(o.item)}</td><td class="p-2.5 font-mono">${o.totalK}k ₫</td><td class="p-2.5 font-semibold" style="color:#059669">${escapeHTML(o.status)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
      const oBr = document.getElementById('ord-branch');
      const oIt = document.getElementById('ord-item');
      const oQt = document.getElementById('ord-qty');
      oBr.addEventListener('change', () => { uiDrafts.ordBranch = oBr.value; });
      oIt.addEventListener('change', () => { uiDrafts.ordItem = oIt.value; });
      oQt.addEventListener('input', () => { uiDrafts.ordQty = oQt.value; });
      document.getElementById('new-order-form').addEventListener('submit', e => {
        e.preventDefault();
        const br = oBr.value;
        const [itemName, priceStr] = oIt.value.split('|');
        const qty = Math.max(1, Number(oQt.value) || 1);
        const totalK = qty * Number(priceStr);
        if (qty >= 10 && needsHITL('L1 Chủ duyệt')) {
          document.getElementById('ops-modal').classList.add('hidden');
          focusZone('kv2');
          queueHITLApproval({
            agent: 'pos_lead', target: 'inv_lead', zone: 'kv2', level: 'L1 Chủ duyệt',
            title: `Đơn POS số lượng lớn: ${qty} ly ${itemName} tại ${br} (${totalK}k ₫)`,
            risk: 'Đơn ≥ 10 ly ảnh hưởng tồn kho ca',
            recommendation: 'Tách 2 mẻ pha song song & xác nhận thanh toán trước.',
            reason: [`Tạo từ tab POS · Đặt món (${br}).`, `Số lượng ${qty} ly vượt ngưỡng tự động (10 ly).`, 'Chờ con người phê duyệt trước khi đẩy xuống KDS.'],
            payload: { type: 'order', branch: br, item: itemName, qty, totalK }
          });
          return;
        }
        const oid = `SC-2026-${101 + db.orders.length}`;
        db.orders.unshift({ id: oid, branch: br, item: `${itemName} (x${qty})`, totalK, channel: 'Tại quầy POS', status: 'Đang pha' });
        db.totalCups += qty;
        db.revenueTr = +(db.revenueTr + totalK / 1000).toFixed(2);
        db.inventory[0].stock = Math.max(5, +(db.inventory[0].stock - qty * 0.02).toFixed(1));
        document.getElementById('ops-modal').classList.add('hidden');
        triggerStepVisual('pos_lead', 'inv_lead', 'kv2', `Tạo đơn mới ${oid} (${itemName} x${qty} · ${totalK}k ₫) tại ${br} → Tự động trừ BOM!`, ['Xác nhận đơn POS & đẩy KDS tới Barista.', `Khấu hao ${(qty*18)}g hạt Arabica từ Kho BOM.`, 'Cập nhật doanh thu realtime cho Tài chính BI.']);
      });
    } else if (tab === 'inventory') {
      const poLabel = needsHITL('L1 Chủ duyệt') ? '+ Gửi duyệt Auto-PO (+30kg Arabica)' : '+ Tạo Auto-PO (+30kg Arabica)';
      body.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs text-muted">Tồn kho nguyên liệu chuẩn hóa theo định mức BOM (18g hạt / 180ml sữa mỗi ly).</div>
          <button id="btn-add-po" class="btn-amber text-xs font-semibold px-3 py-1.5 rounded-xl shrink-0">${poLabel}</button>
        </div>
        <div class="surface-card rounded-xl border overflow-x-auto shadow-sm">
          <table class="w-full text-xs text-left">
            <thead class="surface-subtle border-b" style="border-color:#cbd5e1; color:#475569">
              <tr><th class="p-2.5">Mã NL</th><th class="p-2.5">Nguyên liệu cà phê</th><th class="p-2.5">Tồn hiện tại</th><th class="p-2.5">Ngưỡng tối thiểu</th><th class="p-2.5">Trạng thái</th></tr>
            </thead>
            <tbody class="divide-y" style="border-color:#e2e8f0">
              ${db.inventory.map(i => `
                <tr>
                  <td class="p-2.5 font-mono font-bold">${escapeHTML(i.code)}</td>
                  <td class="p-2.5 font-medium">${escapeHTML(i.name)}</td>
                  <td class="p-2.5 font-mono font-bold">${i.stock} ${escapeHTML(i.unit)}</td>
                  <td class="p-2.5 text-muted">${i.min} ${escapeHTML(i.unit)}</td>
                  <td class="p-2.5"><span class="font-semibold" style="color:${i.stock <= i.min + 5 ? '#d97706' : '#059669'}">${escapeHTML(i.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      document.getElementById('btn-add-po').addEventListener('click', () => {
        if (needsHITL('L1 Chủ duyệt')) {
          queueHITLApproval({
            agent: 'inv_lead', target: 'bi_lead', zone: 'kv3', level: 'L1 Chủ duyệt',
            title: 'Auto-PO từ Kho: Nhập +30kg Hạt Arabica Cầu Đất',
            risk: 'Chi ngân sách nhập nguyên liệu',
            recommendation: 'Bổ sung kho trung tâm trước giờ cao điểm ngày mai.',
            reason: [`Tồn Arabica hiện tại: ${db.inventory[0].stock} kg.`, 'Chính sách HITL đang bật — không tự động cộng tồn kho.', 'Chỉ nhập kho sau khi bạn bấm Phê duyệt tại tab Duyệt HITL.'],
            payload: { type: 'po', itemIdx: 0, addQty: 30 }
          });
          return;
        }
        db.inventory[0].stock = +(db.inventory[0].stock + 30).toFixed(1);
        db.inventory[0].status = 'An toàn';
        renderOpsModalBody(false);
        triggerStepVisual('inv_lead', 'bi_lead', 'kv3', 'Auto-PO (Chế độ tự động) đã nhập thêm +30kg Hạt Arabica Cầu Đất!', ['Phát hành đơn đặt hàng nhà cung cấp Cầu Đất.', 'Cập nhật tồn kho Arabica lên ' + db.inventory[0].stock + 'kg.', 'Đồng bộ chi phí nguyên liệu sang Tài chính BI.']);
      });
    } else if (tab === 'finance') {
      body.innerHTML = `
        <div class="surface-card rounded-xl border overflow-x-auto shadow-sm">
          <table class="w-full text-xs text-left">
            <thead class="surface-subtle border-b" style="border-color:#cbd5e1; color:#475569">
              <tr><th class="p-2.5">Chi nhánh tiêu biểu</th><th class="p-2.5">Số ly bán</th><th class="p-2.5">Doanh thu</th><th class="p-2.5">Biên LN gộp</th><th class="p-2.5">Trạng thái</th></tr>
            </thead>
            <tbody class="divide-y" style="border-color:#e2e8f0">
              ${db.branches.map(b => `<tr><td class="p-2.5 font-semibold">${escapeHTML(b.name)}</td><td class="p-2.5 font-mono">${b.cups} ly</td><td class="p-2.5 font-mono font-bold" style="color:#0284c7">${b.revTr} tr ₫</td><td class="p-2.5 font-semibold" style="color:#059669">${escapeHTML(b.margin)}</td><td class="p-2.5">${escapeHTML(b.status)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (tab === 'crm') {
      const campBtnLabel = needsHITL('L1 Chủ duyệt') ? '+ Gửi duyệt chiến dịch' : '+ Kích hoạt chiến dịch';
      body.innerHTML = `
        <form id="new-camp-form" class="surface-card rounded-xl border p-3 flex flex-wrap gap-2 items-end shadow-sm">
          <div class="flex-1 min-w-[180px]">
            <label class="text-xs text-muted block mb-1 font-medium">Tên chiến dịch khuyến mãi cà phê</label>
            <input id="camp-name" type="text" value="${escapeHTML(uiDrafts.campName)}" placeholder="VD: Giảm 30% Cold Brew khung 14h–16h" class="input-light w-full text-xs px-2.5 py-1.5 rounded-lg" />
          </div>
          <button type="submit" class="btn-cyan text-xs font-semibold px-3 py-2 rounded-lg">${campBtnLabel}</button>
        </form>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
            <div class="text-xs font-bold">📣 Chiến dịch đang chạy</div>
            ${db.campaigns.map(c => `<div class="surface-subtle rounded-lg p-2 text-xs flex justify-between"><div><div class="font-semibold">${escapeHTML(c.name)}</div><div class="text-muted">${escapeHTML(c.channel)}</div></div><div class="text-right font-mono font-bold" style="color:#db2777">${c.orders} đơn</div></div>`).join('')}
          </div>
          <div class="surface-card rounded-xl border p-3 space-y-2 shadow-sm">
            <div class="text-xs font-bold">💬 Phản hồi & Đặt trước khách hàng</div>
            ${db.tickets.map(t => `<div class="surface-subtle rounded-lg p-2 text-xs"><div class="font-semibold">${escapeHTML(t.id)} · ${escapeHTML(t.customer)}</div><div class="text-muted">${escapeHTML(t.issue)}</div></div>`).join('')}
          </div>
        </div>
      `;
      const cInp = document.getElementById('camp-name');
      cInp.addEventListener('input', () => { uiDrafts.campName = cInp.value; });
      document.getElementById('new-camp-form').addEventListener('submit', e => {
        e.preventDefault();
        const name = cInp.value.trim() || 'Ưu đãi Thành viên Smart Coffee';
        uiDrafts.campName = '';
        cInp.value = '';
        if (needsHITL('L1 Chủ duyệt')) {
          queueHITLApproval({
            agent: 'crm_lead', target: 'pos_lead', zone: 'kv5', level: 'L1 Chủ duyệt',
            title: `Chiến dịch mới từ CRM: "${name}"`,
            risk: 'Tác động ngân sách khuyến mãi & biên lợi nhuận',
            recommendation: 'Giới hạn khung giờ vắng & bán kính 2km để tối ưu ROI.',
            reason: [`Đề xuất khởi tạo từ tab CRM · Khuyến mãi.`, 'Chính sách HITL đang bật — chờ con người duyệt trước khi đẩy thông báo.', 'Sau khi duyệt sẽ tự động thêm vào danh sách chiến dịch & gửi POS.'],
            payload: { type: 'campaign', name, cups: 24, rev: 1.35 }
          });
          return;
        }
        db.campaigns.unshift({ id: `KM-0${db.campaigns.length+1}`, name, channel: 'App Push · Loyalty', budgetTr: 2.5, orders: 24, status: 'Đang chạy' });
        renderOpsModalBody(false);
        triggerStepVisual('crm_lead', 'pos_lead', 'kv5', `Kích hoạt chiến dịch "${name}" tới thành viên Smart Coffee!`, ['Phân khúc tệp khách phù hợp bán kính 2km.', 'Phát hành mã ưu đãi vào ví App thành viên.', 'Đồng bộ bảng giá khuyến mãi lên POS các chi nhánh.']);
      });
    } else if (tab === 'hr') {
      body.innerHTML = `
        <div class="surface-card rounded-xl border overflow-x-auto shadow-sm">
          <table class="w-full text-xs text-left">
            <thead class="surface-subtle border-b" style="border-color:#cbd5e1; color:#475569">
              <tr><th class="p-2.5">Nhân sự cửa hàng</th><th class="p-2.5">Vị trí</th><th class="p-2.5">Chi nhánh</th><th class="p-2.5">Ca trực</th><th class="p-2.5">KPI Pha chế / Bán hàng</th></tr>
            </thead>
            <tbody class="divide-y" style="border-color:#e2e8f0">
              ${db.shifts.map(s => `<tr><td class="p-2.5 font-semibold">${escapeHTML(s.name)}</td><td class="p-2.5">${escapeHTML(s.role)}</td><td class="p-2.5">${escapeHTML(s.branch)}</td><td class="p-2.5">${escapeHTML(s.shift)}</td><td class="p-2.5 font-semibold" style="color:#0284c7">${escapeHTML(s.kpi)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (tab === 'iot') {
      body.innerHTML = `
        <div class="surface-card rounded-xl border overflow-x-auto shadow-sm">
          <table class="w-full text-xs text-left">
            <thead class="surface-subtle border-b" style="border-color:#cbd5e1; color:#475569">
              <tr><th class="p-2.5">Thiết bị IoT quán cà phê</th><th class="p-2.5">Áp suất / Độ mịn</th><th class="p-2.5">Nhiệt độ</th><th class="p-2.5">Độ bền</th><th class="p-2.5">Trạng thái</th></tr>
            </thead>
            <tbody class="divide-y" style="border-color:#e2e8f0">
              ${db.iotDevices.map(d => `<tr><td class="p-2.5 font-semibold">${escapeHTML(d.name)}</td><td class="p-2.5 font-mono">${escapeHTML(d.pressure)}</td><td class="p-2.5 font-mono">${escapeHTML(d.temp)}</td><td class="p-2.5 font-bold" style="color:#059669">${escapeHTML(d.health)}</td><td class="p-2.5"><span class="px-2 py-0.5 rounded-full font-semibold" style="background:#d1fae5;color:#047857">${escapeHTML(d.status)}</span></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (tab === 'directory') {
      body.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          ${STAFF.map(s => {
            const z = ZONE_MAP[s.zone];
            return `
              <div class="surface-card rounded-xl border p-2.5 flex items-center justify-between gap-2 shadow-sm">
                <div class="min-w-0">
                  <div class="text-xs font-bold truncate">${s.icon} ${escapeHTML(s.name)}</div>
                  <div class="text-xs text-muted truncate">${escapeHTML(z.code)} · ${escapeHTML(s.role)}</div>
                </div>
                <button data-view3d="${escapeHTML(s.id)}" class="btn-cyan text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0">Xem 3D</button>
              </div>
            `;
          }).join('')}
        </div>
      `;
      body.querySelectorAll('[data-view3d]').forEach(b => {
        b.addEventListener('click', () => {
          document.getElementById('ops-modal').classList.add('hidden');
          selectAgent(b.dataset.view3d, true);
        });
      });
    }
  }

