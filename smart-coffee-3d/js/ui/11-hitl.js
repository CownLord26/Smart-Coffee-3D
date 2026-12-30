// SMART COFFEE 3D - ui/11-hitl.js
// Human-in-the-loop: duyet va chay skill
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

  // =========================================================================
  // 9B. HUMAN-IN-THE-LOOP (HITL) APPROVAL ENGINE
  // =========================================================================
  function syncHITLBadges() {
    const pending = db.approvals.filter(a => a.status === 'pending').length;
    const badge = document.getElementById('hitl-badge-count');
    if (badge) badge.textContent = pending;
    const btn = document.getElementById('btn-open-hitl');
    if (btn) {
      btn.style.background = pending > 0 ? 'var(--amber-soft)' : 'var(--panel)';
      btn.style.borderColor = pending > 0 ? 'var(--amber)' : 'var(--line)';
      btn.style.color = pending > 0 ? 'var(--amber-fg)' : 'var(--muted)';
    }
    const tabBadge = document.getElementById('hitl-tab-badge');
    if (tabBadge) tabBadge.textContent = pending;
  }

  function showHITLToast(text) {
    const el = document.getElementById('hitl-toast');
    if (!el) return;
    const tEl = document.getElementById('hitl-toast-text');
    if (tEl) tEl.textContent = text;
    el.classList.remove('hidden');
  }

  function needsHITL(levelStr) {
    if (db.hitlPolicy === 'auto') return false;
    if (db.hitlPolicy === 'L1_L2') return levelStr.startsWith('L1') || levelStr.startsWith('L2');
    return levelStr.startsWith('L1');
  }

  function queueHITLApproval({ agent, target, zone, level, title, risk, recommendation, reason, payload }) {
    const id = `HITL-${101 + db.approvals.length + db.hitlAudit.length}`;
    const ts = new Date().toTimeString().slice(0, 8);
    db.approvals.unshift({ id, ts, agent, target, zone, level, title, risk, recommendation, reason, payload, status: 'pending', humanNote: '' });
    syncHITLBadges();
    showHITLToast(`Cần duyệt: ${title}`);
    addWorkflowLog(agent, 'orch', `🧑‍💼 [Chờ con người phê duyệt · ${id}] ${title}`, [
      `Mức tự chủ ${level} yêu cầu Human-in-the-loop xác nhận trước khi thực thi.`,
      `Rủi ro/Tác động: ${risk}.`,
      `Đề xuất AI: ${recommendation}`
    ]);
    renderRightSidebar(true);
    const opsModal = document.getElementById('ops-modal');
    if (opsModal && !opsModal.classList.contains('hidden')) renderOpsModalBody(true);
  }

  function resolveHITL(approvalId, decision, note = '') {
    const item = db.approvals.find(a => a.id === approvalId);
    if (!item || item.status !== 'pending') return;
    item.status = decision;
    item.humanNote = note || (decision === 'approved' ? 'Quản lý đã phê duyệt thực thi.' : 'Quản lý từ chối đề xuất AI.');
    delete uiDrafts.hitlNotes[approvalId];
    const ts = new Date().toTimeString().slice(0, 8);
    db.hitlAudit.unshift({ ts, id: item.id, title: item.title, decision, note: item.humanNote });

    if (decision === 'approved') {
      const p = item.payload || {};
      if (p.type === 'po' && db.inventory[p.itemIdx]) {
        db.inventory[p.itemIdx].stock = +(db.inventory[p.itemIdx].stock + (p.addQty || 30)).toFixed(1);
        db.inventory[p.itemIdx].status = 'An toàn';
      } else if (p.type === 'campaign') {
        db.campaigns.unshift({ id: `KM-0${db.campaigns.length + 1}`, name: p.name || 'Chiến dịch được duyệt', channel: 'App Push · HITL Approved', budgetTr: 3.0, orders: p.cups || 24, status: 'Đang chạy' });
        if (p.cups) db.totalCups += p.cups;
        if (p.rev) db.revenueTr = +(db.revenueTr + p.rev).toFixed(1);
      } else if (p.type === 'order') {
        db.totalCups += p.qty || 1;
        db.revenueTr = +(db.revenueTr + (p.totalK || 65) / 1000).toFixed(2);
        db.orders.unshift({ id: `SC-2026-${101 + db.orders.length}`, branch: p.branch || 'CN Quận 1', item: `${p.item || 'Latte Arabica'} (x${p.qty || 1})`, totalK: p.totalK || 65, channel: 'NLP · HITL Approved', status: 'Đang pha' });
      }
      triggerStepVisual(item.agent, item.target, item.zone, `✅ [HITL Đã duyệt · ${item.id}] AI đã thực thi: ${item.title}`, [
        `Con người xác nhận phê duyệt lúc ${ts}.`,
        `Ghi chú quản lý: "${item.humanNote}".`,
        `Hệ thống cập nhật dữ liệu thực tế & đồng bộ 3D.`
      ], null);
    } else {
      addWorkflowLog('orch', item.agent, `❌ [HITL Từ chối · ${item.id}] Đã hủy đề xuất: ${item.title}`, [
        `Con người từ chối thực thi lúc ${ts}.`,
        `Lý do / Ghi chú: "${item.humanNote}".`,
        `AI Agent giữ nguyên trạng thái an toàn, không thay đổi dữ liệu.`
      ]);
    }
    syncHITLBadges();
    if (db.approvals.filter(a => a.status === 'pending').length === 0) {
      const toastEl = document.getElementById('hitl-toast');
      if (toastEl) toastEl.classList.add('hidden');
    }
    renderRightSidebar(true);
    const opsModal = document.getElementById('ops-modal');
    if (opsModal && !opsModal.classList.contains('hidden')) renderOpsModalBody(false);
  }

  function executeSkill(skillId) {
    const sk = DEPT_SKILLS.find(x => x.id === skillId);
    if (!sk || !sk.enabled) return;
    sk.runs = (sk.runs || 0) + 1;
    sk.lastRun = new Date().toTimeString().slice(0, 8);

    // Respect Human-in-the-loop supervision policy!
    if (needsHITL(sk.level)) {
      queueHITLApproval({
        agent: sk.agent,
        target: sk.target,
        zone: sk.zone,
        level: sk.level,
        title: `Thực thi Skill "${sk.name}" (${sk.tool})`,
        risk: sk.level.startsWith('L1') ? 'Quyết định ảnh hưởng ngân sách / khách hàng' : 'Quyết định vận hành liên chi nhánh',
        recommendation: sk.desc,
        reason: sk.steps,
        payload: sk.id === 'sk_autopo'
          ? { type: 'po', itemIdx: 0, addQty: 30 }
          : (sk.id === 'sk_flash' ? { type: 'campaign', name: 'Flash Sale Cold Brew 14h–16h', cups: 28, rev: 1.55 } : { type: 'skill' })
      });
      return;
    }

    triggerStepVisual(
      sk.agent, sk.target, sk.zone,
      `[Skill: ${sk.name} · ${sk.tool} · Lần chạy #${sk.runs}] ${sk.desc}`,
      sk.steps,
      sk.delta || null
    );
  }

