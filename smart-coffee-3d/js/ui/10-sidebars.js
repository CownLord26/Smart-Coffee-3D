// SMART COFFEE 3D - ui/10-sidebars.js
// Danh sach khu vuc / nhan su
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 9. LEFT SIDEBAR, RIGHT SIDEBAR & BOTTOM WORKFLOW LOG RENDERERS
  // =========================================================================
  function focusZone(zoneId) {
    if (state.walkMode) toggleWalkMode(false);
    if (state.playerMode) setPlayerMode(false);
    state.selectedZoneId = zoneId;
    const z = ZONE_MAP[zoneId];
    if (z) {
      cam.tYaw = z.cam.yaw; cam.tPitch = z.cam.pitch; cam.tDist = z.cam.dist;
      cam.tTx = z.cam.tx; cam.tTy = z.cam.ty; cam.tTz = z.cam.tz;
    }
    const lead = STAFF.find(s => s.zone === zoneId && s.isLead);
    if (lead) state.selectedAgentId = lead.id;
    renderRightSidebar();
  }

  function selectAgent(id, flyTo = false) {
    const s = STAFF_MAP[id];
    if (!s) return;
    state.selectedAgentId = id;
    state.selectedZoneId = s.zone;
    if (flyTo) {
      if (state.walkMode) toggleWalkMode(false);
      if (state.playerMode) setPlayerMode(false);
      cam.tTx = s.x; cam.tTy = (s.y || 0) + 1.1; cam.tTz = s.z; cam.tDist = s.y ? 20 : 14; cam.tPitch = s.y ? 0.08 : 0.48;
    }
    renderRightSidebar();
  }

  function renderRightSidebar(isBackground = false) {
    const listEl = document.getElementById('agent-cards');
    const prof = document.getElementById('agent-profile');
    if (!listEl || !prof) return;
    listEl.innerHTML = LEAD_AGENTS.map(a => {
      const active = a.id === state.selectedAgentId;
      const z = ZONE_MAP[a.zone];
      const badgeBg = a.status.includes('Xử lý') ? 'var(--amber-soft)' : (a.status.includes('Xong') ? 'rgba(31,157,85,0.14)' : 'var(--accent-soft)');
      const badgeCol = a.status.includes('Xử lý') ? 'var(--amber-fg)' : (a.status.includes('Xong') ? 'var(--green)' : 'var(--accent)');
      return `
        <button data-ag="${escapeHTML(a.id)}"
                class="w-full px-2.5 py-1.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all shadow-sm"
                style="border-color:${active ? 'var(--accent)' : 'var(--line)'}; background:${active ? 'var(--accent-soft)' : 'var(--panel)'}; color:var(--fg);">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-sm shrink-0">${a.icon}</span>
            <div class="min-w-0">
              <span class="text-xs font-bold" style="color:var(--fg)">${escapeHTML(a.short)}</span>
              <span class="text-xs ml-1" style="color:var(--muted)">${escapeHTML(z.code)}</span>
            </div>
          </div>
          <span class="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0" style="background:${badgeBg}; color:${badgeCol};">${escapeHTML(a.status)}</span>
        </button>
      `;
    }).join('');
    listEl.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => selectAgent(b.dataset.ag, true));
    });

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
          <div class="text-xs font-extrabold flex items-center gap-1.5" style="color:var(--fg)">
            <span>${s.icon}</span>
            <span class="truncate">${escapeHTML(s.name)}</span>
          </div>
          <div class="text-xs text-muted">${escapeHTML(z.code)} · ${escapeHTML(z.name)}</div>
        </div>

        <div class="surface-subtle rounded-lg border p-2 text-xs space-y-1">
          <div><span class="text-muted">Trạng thái:</span> <strong id="prof-live-status" style="color:var(--fg)">${escapeHTML(s.status)}</strong></div>
          <div><span class="text-muted">Số liệu:</span> <strong id="prof-live-metrics" style="color:var(--accent)">${db.totalCups.toLocaleString()} ly · ${db.revenueTr} tr · 12 CN</strong></div>
          <div class="leading-snug"><span class="text-muted">Nhiệm vụ:</span> <span id="prof-live-task" style="color:var(--fg)">${escapeHTML(s.task)}</span></div>
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold" style="color:var(--fg)">⚡ Skills đã gán (${zoneSkills.filter(x=>x.enabled).length}/${zoneSkills.length})</span>
            <button id="btn-prof-skills" class="font-semibold hover:underline" style="color:var(--accent)">Quản lý →</button>
          </div>
          ${zoneSkills.map(sk => `
            <div class="rounded-lg border p-1.5 flex items-center justify-between gap-1.5"
                 style="border-color:${sk.enabled ? 'var(--accent)' : 'var(--line)'}; background:${sk.enabled ? 'var(--accent-soft)' : 'var(--panel-soft)'}; opacity:${sk.enabled ? '1' : '0.6'};">
              <div class="min-w-0">
                <div class="text-xs font-bold truncate" style="color:var(--fg)">${escapeHTML(sk.name)}</div>
                <div class="text-xs font-mono truncate" style="color:var(--muted)">${escapeHTML(sk.tool)} · ${escapeHTML(sk.level)} · ${sk.runs || 0} lượt</div>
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

