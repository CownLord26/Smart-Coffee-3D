// SMART COFFEE 3D - 16-boot.js
// Gan su kien va khoi dong (nap cuoi cung)
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 11. EVENT BINDINGS & INITIAL BOOT
  // =========================================================================
  document.querySelectorAll('.cam-btn').forEach(b => b.addEventListener('click', () => setCameraPreset(b.dataset.cam)));
  document.getElementById('btn-player').addEventListener('click', () => setPlayerMode(true));
  document.getElementById('btn-walk').addEventListener('click', () => toggleWalkMode());

  // Theme Toggle (BillCafe3D light/dark palette)
  function applyTheme(theme) {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('sc3d-theme', theme); } catch (_) {}
  }
  const savedTheme = (() => { try { return localStorage.getItem('sc3d-theme'); } catch (_) { return null; } })();
  if (savedTheme === 'dark') applyTheme('dark');
  const themeBtn = document.getElementById('btn-theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  // Quick green takeaway CTA inside 3D stage
  const quickTaBtn = document.getElementById('btn-quick-takeaway');
  if (quickTaBtn) {
    quickTaBtn.addEventListener('click', () => {
      if (typeof openShopSection === 'function') openShopSection('takeaway');
    });
  }

  // Panel Collapse / Expand Manager (Bottom Dock + Master Toggle)
  const panelOpen = {
    bottom: true
  };

  function syncPanelsUI() {
    const bottomEl = document.getElementById('bottom-dock');
    const pillBottom = document.getElementById('pill-bottom');

    bottomEl.classList.toggle('hidden', !panelOpen.bottom);
    pillBottom.classList.toggle('hidden', panelOpen.bottom);

    bottomEl.style.left = '';
    bottomEl.style.right = '';
    if (typeof resizeView === 'function') requestAnimationFrame(resizeView);
  }

  document.getElementById('btn-min-bottom').addEventListener('click', () => { panelOpen.bottom = false; syncPanelsUI(); });
  document.getElementById('pill-bottom').addEventListener('click', () => { panelOpen.bottom = true; syncPanelsUI(); });

  document.getElementById('btn-toggle-hud').addEventListener('click', () => {
    panelOpen.bottom = !panelOpen.bottom;
    syncPanelsUI();
  });

  window.addEventListener('resize', syncPanelsUI);

  document.getElementById('btn-daily-report').addEventListener('click', () => runWorkflow('report'));
  document.getElementById('btn-reset').addEventListener('click', () => {
    state.wfTimers.forEach(clearTimeout);
    state.wfTimers = [];
    setCameraPreset('iso');
    selectAgent('barista_1', false);
  });

  document.getElementById('btn-expand-log').addEventListener('click', () => {
    state.logExpanded = !state.logExpanded;
    const logEl = document.getElementById('workflow-log');
    logEl.style.maxHeight = state.logExpanded ? '220px' : '96px';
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
  setPlayerMode(true);
  addWorkflowLog('barista_1', 'server_1', 'SmartCoffee3D sẵn sàng — Khách & shipper tự đến, pha chế đếm ngược tự báo xong, xe tải xếp hàng dỡ vào kho!');
  requestAnimationFrame(animate);
