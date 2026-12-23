  // =========================================================================
  // 11. EVENT BINDINGS & INITIAL BOOT
  // =========================================================================
  document.querySelectorAll('.cam-btn').forEach(b => b.addEventListener('click', () => setCameraPreset(b.dataset.cam)));
  document.getElementById('btn-walk').addEventListener('click', () => toggleWalkMode());
  document.getElementById('btn-open-criteria').addEventListener('click', () => openOpsModal('criteria'));
  document.getElementById('btn-open-ops').addEventListener('click', () => openOpsModal('overview'));
  document.getElementById('btn-open-skills').addEventListener('click', () => openOpsModal('skills', 'all'));
  document.getElementById('btn-open-hitl').addEventListener('click', () => openOpsModal('hitl'));
  document.getElementById('hitl-toast-btn').addEventListener('click', () => {
    document.getElementById('hitl-toast').classList.add('hidden');
    openOpsModal('hitl');
  });
  document.getElementById('hitl-toast-close').addEventListener('click', () => {
    document.getElementById('hitl-toast').classList.add('hidden');
  });
  document.getElementById('btn-open-dir').addEventListener('click', () => openOpsModal('directory'));
  document.getElementById('btn-close-ops').addEventListener('click', () => document.getElementById('ops-modal').classList.add('hidden'));
  document.getElementById('ops-modal').addEventListener('click', e => {
    if (e.target.id === 'ops-modal') document.getElementById('ops-modal').classList.add('hidden');
  });

  // Individual Panel Collapse / Expand Manager (Left, Right, Bottom + Master Toggle)
  const panelOpen = {
    left: window.innerWidth >= 768,
    right: window.innerWidth >= 1024,
    bottom: true
  };

  function syncPanelsUI() {
    const leftEl = document.getElementById('left-sidebar');
    const rightEl = document.getElementById('right-sidebar');
    const bottomEl = document.getElementById('bottom-dock');
    const pillLeft = document.getElementById('pill-left');
    const pillRight = document.getElementById('pill-right');
    const pillBottom = document.getElementById('pill-bottom');

    leftEl.classList.toggle('hidden', !panelOpen.left);
    pillLeft.classList.toggle('hidden', panelOpen.left);

    rightEl.classList.toggle('hidden', !panelOpen.right);
    pillRight.classList.toggle('hidden', panelOpen.right);

    bottomEl.classList.toggle('hidden', !panelOpen.bottom);
    pillBottom.classList.toggle('hidden', panelOpen.bottom);

    // Smartly reflow Bottom Dock left/right margins when sidebars collapse or expand!
    const wide = window.innerWidth >= 768;
    bottomEl.style.left = (wide && panelOpen.left) ? '264px' : '12px';
    bottomEl.style.right = (wide && panelOpen.right) ? '312px' : '12px';
  }

  document.getElementById('btn-min-left').addEventListener('click', () => { panelOpen.left = false; syncPanelsUI(); });
  document.getElementById('pill-left').addEventListener('click', () => {
    panelOpen.left = true;
    if (window.innerWidth < 768) panelOpen.right = false;
    syncPanelsUI();
  });

  document.getElementById('btn-min-right').addEventListener('click', () => { panelOpen.right = false; syncPanelsUI(); });
  document.getElementById('pill-right').addEventListener('click', () => {
    panelOpen.right = true;
    if (window.innerWidth < 768) panelOpen.left = false;
    syncPanelsUI();
  });

  document.getElementById('btn-min-bottom').addEventListener('click', () => { panelOpen.bottom = false; syncPanelsUI(); });
  document.getElementById('pill-bottom').addEventListener('click', () => { panelOpen.bottom = true; syncPanelsUI(); });

  document.getElementById('btn-toggle-hud').addEventListener('click', () => {
    const anyOpen = panelOpen.left || panelOpen.right || panelOpen.bottom;
    panelOpen.left = !anyOpen;
    panelOpen.right = !anyOpen;
    panelOpen.bottom = !anyOpen;
    syncPanelsUI();
  });

  window.addEventListener('resize', syncPanelsUI);

  document.getElementById('btn-auto').addEventListener('click', () => {
    state.autoMode = !state.autoMode;
    const btn = document.getElementById('btn-auto');
    btn.textContent = state.autoMode ? 'Tự động: BẬT' : 'Tự động: TẮT';
    btn.className = state.autoMode
      ? 'btn-cyan text-xs font-semibold px-2.5 py-1 rounded-xl'
      : 'btn-light text-xs font-semibold px-2.5 py-1 rounded-xl';
  });

  document.getElementById('btn-daily-report').addEventListener('click', () => runWorkflow('report'));
  document.getElementById('btn-reset').addEventListener('click', () => {
    state.wfTimers.forEach(clearTimeout);
    state.wfTimers = [];
    setCameraPreset('iso');
    selectAgent('orch', false);
  });

  document.getElementById('btn-expand-log').addEventListener('click', () => {
    state.logExpanded = !state.logExpanded;
    const logEl = document.getElementById('workflow-log');
    logEl.style.maxHeight = state.logExpanded ? '240px' : '92px';
    document.getElementById('btn-expand-log').textContent = state.logExpanded ? 'Thu gọn ▾' : 'Mở rộng ▴';
  });

  document.getElementById('btn-run-wf').addEventListener('click', () => {
    runWorkflow(document.getElementById('wf-select').value);
  });

  document.getElementById('dock-cmd-form').addEventListener('submit', e => {
    e.preventDefault();
    const inp = document.getElementById('dock-cmd-input');
    const agId = document.getElementById('cmd-agent-select').value;
    if (inp.value.trim()) {
      dispatchCustomTask(agId, inp.value.trim());
      inp.value = '';
    }
  });

  // Boot
  resizeView();
  syncPanelsUI();
  syncHITLBadges();
  updateCamButtons();
  renderLeftSidebar();
  renderRightSidebar();
  addWorkflowLog('orch', 'pos_lead', 'Khởi động SMART COFFEE 3D — Đủ 5 công nghệ cốt lõi: Digital Twin 3D, Multi-Agent (18), AI Skills (21), NLP tiếng Việt & Human-in-the-loop!', [
    'Digital Twin 3D: 7 khu nghiệp vụ cà phê + 12 nút chi nhánh hologram + cột đo tồn kho Arabica realtime.',
    'Multi-Agent & Skills: 18 Agent tự di chuyển phối hợp, 21 Skills phân quyền L1/L2/L3.',
    'NLP & HITL: Gõ lệnh tiếng Việt tự nhiên ở ô bên dưới & phê duyệt các đề xuất L1 tại nút "🧑‍💼 Duyệt (2)".'
  ]);
  requestAnimationFrame(animate);
