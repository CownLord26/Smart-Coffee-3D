  // =========================================================================
  // 0. SECURITY & STATE PRESERVATION HELPERS
  // =========================================================================
  function escapeHTML(val) {
    return String(val ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  // Persistent form drafts so background updates never wipe what the user is typing
  const uiDrafts = {
    profAssign: {},
    hitlNotes: {},
    campName: '',
    ordBranch: 'CN Quận 1',
    ordItem: 'Latte Arabica|65',
    ordQty: '4',
    newSkZone: 'kv1',
    newSkName: '',
    newSkLvl: 'L3 Tự động'
  };

  function isEditingInside(container) {
    const el = document.activeElement;
    if (!el || !container || !container.contains(el)) return false;
    return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
  }
