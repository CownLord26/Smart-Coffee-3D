  // =========================================================================
  // 9. LEFT SIDEBAR, RIGHT SIDEBAR & BOTTOM WORKFLOW LOG RENDERERS
  // =========================================================================
  function renderLeftSidebar() {
    const el = document.getElementById('zone-list');
    el.innerHTML = ZONES.map(z => {
      const active = z.id === state.selectedZoneId;
      const skCount = DEPT_SKILLS.filter(sk => sk.zone === z.id && sk.enabled).length;
      return `
        <button data-zone="${z.id}"
                class="w-full text-left p-2 rounded-xl border transition-all flex items-start gap-2.5 shadow-sm"
                style="border-color:${active ? '#0284c7' : '#cbd5e1'}; background:${active ? '#e0f2fe' : '#ffffff'}; color:#0f172a;">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
               style="background:${z.color}22; border:1px solid ${z.color}66;">
            ${z.icon}
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-bold leading-snug truncate" style="color:#0f172a">${z.code} · ${z.name}</div>
            <div class="flex items-center justify-between text-xs mt-0.5" style="color:#475569">
              <span>${z.staffCount} NV · <strong style="color:#d97706">⚡${skCount}</strong></span>
              <span class="font-semibold" style="color:${z.status === 'Đang xử lý' ? '#d97706' : (z.status === 'Hoàn thành' ? '#059669' : '#475569')}">${z.status}</span>
            </div>
          </div>
        </button>
      `;
    }).join('');
    el.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => focusZone(b.dataset.zone));
    });
  }

  function focusZone(zoneId) {
    if (state.walkMode) toggleWalkMode(false);
    state.selectedZoneId = zoneId;
    const z = ZONE_MAP[zoneId];
    if (z) {
      cam.tYaw = z.cam.yaw; cam.tPitch = z.cam.pitch; cam.tDist = z.cam.dist;
      cam.tTx = z.cam.tx; cam.tTy = z.cam.ty; cam.tTz = z.cam.tz;
    }
    const lead = STAFF.find(s => s.zone === zoneId && s.isLead);
    if (lead) state.selectedAgentId = lead.id;
    renderLeftSidebar();
    renderRightSidebar();
  }

  function selectAgent(id, flyTo = false) {
    const s = STAFF_MAP[id];
    if (!s) return;
    state.selectedAgentId = id;
    state.selectedZoneId = s.zone;
    if (flyTo) {
      if (state.walkMode) toggleWalkMode(false);
      cam.tTx = s.x; cam.tTy = 1.1; cam.tTz = s.z; cam.tDist = 14; cam.tPitch = 0.48;
    }
    renderLeftSidebar();
    renderRightSidebar();
  }

  function renderRightSidebar(isBackground = false) {
    const listEl = document.getElementById('agent-cards');
    listEl.innerHTML = LEAD_AGENTS.map(a => {
      const active = a.id === state.selectedAgentId;
      const z = ZONE_MAP[a.zone];
      const badgeBg = a.status.includes('Xử lý') ? '#fef3c7' : (a.status.includes('Xong') ? '#d1fae5' : '#e0f2fe');
      const badgeCol = a.status.includes('Xử lý') ? '#b45309' : (a.status.includes('Xong') ? '#047857' : '#0369a1');
      return `
        <button data-ag="${escapeHTML(a.id)}"
                class="w-full px-2.5 py-1.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all shadow-sm"
                style="border-color:${active ? '#0284c7' : '#cbd5e1'}; background:${active ? '#e0f2fe' : '#ffffff'}; color:#0f172a;">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-sm shrink-0">${a.icon}</span>
            <div class="min-w-0">
              <span class="text-xs font-bold" style="color:#0f172a">${escapeHTML(a.short)}</span>
              <span class="text-xs ml-1" style="color:#64748b">${escapeHTML(z.code)}</span>
            </div>
          </div>
          <span class="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0" style="background:${badgeBg}; color:${badgeCol};">${escapeHTML(a.status)}</span>
        </button>
      `;
    }).join('');
    listEl.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => selectAgent(b.dataset.ag, true));
    });

    const prof = document.getElementById('agent-profile');
    const s = STAFF_MAP[state.selectedAgentId] || STAFF[0];
    const z = ZONE_MAP[s.zone];
    const zoneSkills = DEPT_SKILLS.filter(sk => sk.zone === s.zone);

    // If this is a background auto-update while user is typing in "Giao việc", only patch live readouts in place!
    if (isBackground && isEditingInside(prof) && prof.dataset.agentId === s.id) {
      const stEl = document.getElementById('prof-live-status');
      const numEl = document.getElementById('prof-live-metrics');
      const taskEl = document.getElementById('prof-live-task');
      if (stEl) stEl.textContent = s.status;
      if (numEl) numEl.textContent = `${db.totalCups.toLocaleString()} ly · ${db.revenueTr} tr · 12 CN`;
      if (taskEl) taskEl.textContent = s.task;
      return;
    }

    // Save focus/caret before full redraw if same agent
    const prevInp = document.getElementById('prof-assign-input');
    const hadFocus = prevInp && document.activeElement === prevInp && prof.dataset.agentId === s.id;
    const prevStart = hadFocus ? prevInp.selectionStart : null;
    const prevEnd = hadFocus ? prevInp.selectionEnd : null;
    const draftVal = uiDrafts.profAssign[s.id] ?? '';

    prof.dataset.agentId = s.id;
    prof.innerHTML = `
      <div class="surface-card rounded-xl border p-2.5 space-y-2 shadow-sm">
        <div>
          <div class="text-xs font-extrabold flex items-center gap-1.5" style="color:#0f172a">
            <span>${s.icon}</span>
            <span class="truncate">${escapeHTML(s.name)}</span>
          </div>
          <div class="text-xs text-muted">${escapeHTML(z.code)} · ${escapeHTML(z.name)}</div>
        </div>

        <div class="surface-subtle rounded-lg border p-2 text-xs space-y-1">
          <div><span class="text-muted">Trạng thái:</span> <strong id="prof-live-status" style="color:#0f172a">${escapeHTML(s.status)}</strong></div>
          <div><span class="text-muted">Số liệu:</span> <strong id="prof-live-metrics" style="color:#0369a1">${db.totalCups.toLocaleString()} ly · ${db.revenueTr} tr · 12 CN</strong></div>
          <div class="leading-snug"><span class="text-muted">Nhiệm vụ:</span> <span id="prof-live-task" style="color:#1e293b">${escapeHTML(s.task)}</span></div>
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold" style="color:#1e3a5f">⚡ Skills đã gán (${zoneSkills.filter(x=>x.enabled).length}/${zoneSkills.length})</span>
            <button id="btn-prof-skills" class="font-semibold hover:underline" style="color:#d97706">Quản lý →</button>
          </div>
          ${zoneSkills.map(sk => `
            <div class="rounded-lg border p-1.5 flex items-center justify-between gap-1.5"
                 style="border-color:${sk.enabled ? '#7dd3fc' : '#e2e8f0'}; background:${sk.enabled ? '#f0f9ff' : '#f8fafc'}; opacity:${sk.enabled ? '1' : '0.6'};">
              <div class="min-w-0">
                <div class="text-xs font-bold truncate" style="color:#0f172a">${escapeHTML(sk.name)}</div>
                <div class="text-xs font-mono truncate" style="color:#64748b">${escapeHTML(sk.tool)} · ${escapeHTML(sk.level)} · ${sk.runs || 0} lượt</div>
              </div>
              <button data-runskill="${escapeHTML(sk.id)}" ${sk.enabled ? '' : 'disabled'}
                      class="btn-cyan text-xs font-semibold px-2 py-1 rounded-lg shrink-0 disabled:opacity-40">
                ▶ Chạy
              </button>
            </div>
          `).join('')}
        </div>

        <div class="flex items-center gap-1.5">
          <button id="btn-prof-ops" class="btn-cyan flex-1 text-xs font-semibold py-1.5 rounded-xl">📊 Mở Nghiệp vụ</button>
          <button id="btn-prof-track" class="btn-light text-xs font-semibold px-2.5 py-1.5 rounded-xl">🎯 Theo dõi</button>
        </div>

        <form id="prof-assign-form" class="flex items-center gap-1">
          <input id="prof-assign-input" type="text" placeholder="Giao việc cho ${escapeHTML(s.short)}..."
                 value="${escapeHTML(draftVal)}"
                 class="input-light flex-1 min-w-0 text-xs px-2 py-1.5 rounded-lg focus:outline-none" />
          <button type="submit" class="btn-cyan text-xs font-semibold px-2.5 py-1.5 rounded-lg shrink-0">Giao</button>
        </form>
      </div>
    `;

    const newInp = document.getElementById('prof-assign-input');
    newInp.addEventListener('input', () => { uiDrafts.profAssign[s.id] = newInp.value; });
    if (hadFocus) {
      newInp.focus();
      try { newInp.setSelectionRange(prevStart, prevEnd); } catch (_) {}
    }

    prof.querySelectorAll('[data-runskill]').forEach(btn => {
      btn.addEventListener('click', () => executeSkill(btn.dataset.runskill));
    });
    document.getElementById('btn-prof-skills').addEventListener('click', () => openOpsModal('skills', s.zone));
    document.getElementById('btn-prof-ops').addEventListener('click', () => {
      const tabMap = { kv1: 'overview', kv2: 'pos', kv3: 'inventory', kv4: 'finance', kv5: 'crm', kv6: 'hr', kv7: 'iot' };
      openOpsModal(tabMap[s.zone] || 'overview');
    });
    document.getElementById('btn-prof-track').addEventListener('click', () => selectAgent(s.id, true));
    document.getElementById('prof-assign-form').addEventListener('submit', e => {
      e.preventDefault();
      const val = newInp.value.trim();
      if (val) {
        uiDrafts.profAssign[s.id] = '';
        newInp.value = '';
        dispatchCustomTask(s.id, val);
      }
    });
  }
