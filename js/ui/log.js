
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
          <div class="leading-snug" style="color:#0f172a">
            <span class="font-bold" style="color:${l.color}">${escapeHTML(l.fromName)} → ${escapeHTML(l.toName)}:</span>
            <span>${escapeHTML(l.text)}</span>
          </div>
          <span class="font-mono shrink-0" style="color:#64748b">${escapeHTML(l.ts)}</span>
        </div>
        ${l.nlpMeta ? `
          <div class="flex flex-wrap items-center gap-1 pt-0.5">
            <span class="text-xs font-mono px-1.5 py-0.5 rounded" style="background:#ede9fe; color:#6d28d9">NLP (mô phỏng): ${escapeHTML(l.nlpMeta.intent)}</span>
            ${(l.nlpMeta.entities || []).map(e => `<span class="text-xs px-1.5 py-0.5 rounded" style="background:#e0f2fe; color:#0369a1">${escapeHTML(e)}</span>`).join('')}
          </div>
        ` : ''}
        ${l.reason ? `
          <details class="group" data-logid="${escapeHTML(l.id)}" ${isOpen ? 'open' : ''}>
            <summary class="cursor-pointer font-semibold select-none" style="color:#0284c7">
              Xem chuỗi suy luận logic (${l.reason.length} bước)
            </summary>
            <ol class="mt-1 pl-4 list-decimal space-y-0.5" style="color:#475569">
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
