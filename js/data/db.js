  // =========================================================================
  // 2. LIVE BUSINESS DATA STORE (DRIVES BOTH 3D & 8-TAB NGHIỆP VỤ MODAL!)
  // =========================================================================
  const db = {
    totalCups: 1620,
    revenueTr: 94.8,
    cogsPct: 31.2,
    orders: [
      { id: 'SC-2026-101', branch: 'CN Quận 1', item: 'Latte Arabica Nóng (x6)', totalK: 390, channel: 'App Smart Coffee', status: 'Hoàn tất' },
      { id: 'SC-2026-102', branch: 'CN Bình Thạnh', item: 'Bạc Xỉu Đá + Croissant (x4)', totalK: 340, channel: 'Tại quầy POS', status: 'Đang pha' },
      { id: 'SC-2026-103', branch: 'CN Quận 3', item: 'Cold Brew Cam Vàng (x5)', totalK: 325, channel: 'GrabFood', status: 'Hoàn tất' }
    ],
    inventory: [
      { code: 'NL-01', name: 'Hạt Arabica Cầu Đất (Rang vừa)', stock: 42, unit: 'kg', min: 25, status: 'An toàn' },
      { code: 'NL-02', name: 'Hạt Robusta Honey Buôn Ma Thuột', stock: 58, unit: 'kg', min: 25, status: 'An toàn' },
      { code: 'NL-03', name: 'Sữa tươi thanh trùng DalatMilk', stock: 84, unit: 'lít', min: 40, status: 'An toàn' },
      { code: 'NL-04', name: 'Syrup Caramel & Vanilla', stock: 19, unit: 'chai', min: 15, status: 'Sắp chạm ngưỡng' },
      { code: 'NL-05', name: 'Ly giấy 2 lớp Smart Coffee 16oz', stock: 2450, unit: 'ly', min: 1000, status: 'An toàn' }
    ],
    branches: [
      { name: 'CN Quận 1 — Nguyễn Huệ', cups: 312, revTr: 18.4, margin: '69.2%', staff: 6, status: 'Cao điểm' },
      { name: 'CN Bình Thạnh — Landmark', cups: 268, revTr: 15.8, margin: '68.5%', staff: 5, status: 'Đông khách' },
      { name: 'CN Quận 3 — Võ Văn Tần', cups: 214, revTr: 12.6, margin: '68.9%', staff: 5, status: 'Ổn định' },
      { name: 'CN Thủ Đức — Gigamall', cups: 196, revTr: 11.4, margin: '67.8%', staff: 4, status: 'Ổn định' }
    ],
    campaigns: [
      { id: 'KM-01', name: 'Happy Hour Cold Brew 14h–16h', channel: 'App Push · 2km', budgetTr: 4.5, orders: 142, status: 'Đang chạy' },
      { id: 'KM-02', name: 'Combo Sáng: Cà phê + Croissant -20%', channel: 'Tại quầy POS', budgetTr: 3.0, orders: 218, status: 'Đang chạy' }
    ],
    tickets: [
      { id: 'TK-101', customer: 'Minh Anh (VIP Gold)', issue: 'Đặt trước 8 ly văn phòng giao lúc 09:00', status: 'Hoàn tất' },
      { id: 'TK-102', customer: 'Hoàng Nam', issue: 'Hỏi tích điểm đổi ly Cold Brew miễn phí', status: 'Đang xử lý' }
    ],
    shifts: [
      { id: 'CA-01', name: 'Nguyễn Minh Quân', role: 'Head Barista', branch: 'CN Quận 1', shift: 'Ca Sáng (06:30–14:30)', kpi: '2m08s/ly · 4.9★' },
      { id: 'CA-02', name: 'Trần Thảo Vy', role: 'Thu ngân POS', branch: 'CN Quận 1', shift: 'Ca Sáng (06:30–14:30)', kpi: 'Upsell +26%' },
      { id: 'CA-03', name: 'Lê Hoàng Phúc', role: 'Barista', branch: 'CN Bình Thạnh', shift: 'Ca Chiều (14:00–22:00)', kpi: '2m15s/ly · 4.8★' },
      { id: 'CA-04', name: 'Phạm Ngọc Hân', role: 'Quản lý ca', branch: 'CN Thủ Đức', shift: 'Ca Sáng (06:30–14:30)', kpi: '100% SLA' }
    ],
    iotDevices: [
      { id: 'IOT-01', name: 'Máy Espresso 2-Group #1 (CN Quận 1)', pressure: '9.0 bar', temp: '93.1°C', health: '98%', status: 'Chuẩn' },
      { id: 'IOT-02', name: 'Máy Espresso 2-Group #1 (CN Thủ Đức)', pressure: '8.9 bar', temp: '92.9°C', health: '92%', status: 'Chuẩn' },
      { id: 'IOT-03', name: 'Tủ lạnh bảo quản Sữa tươi (CN Quận 1)', pressure: '—', temp: '3.8°C', health: '99%', status: 'Chuẩn' },
      { id: 'IOT-04', name: 'Máy xay hạt Espresso #2 (CN Quận 3)', pressure: 'Độ mịn 2.4', temp: '38°C', health: '95%', status: 'Chuẩn' }
    ],
    // Human-in-the-loop (HITL) Governance Store
    hitlPolicy: 'L1', // 'L1' | 'L1_L2' | 'auto'
    approvals: [
      {
        id: 'HITL-101',
        ts: '08:15:10',
        agent: 'inv_lead',
        target: 'bi_lead',
        zone: 'kv3',
        level: 'L1 Chủ duyệt',
        title: 'Phê duyệt Auto-PO #SC-918: Nhập 150kg Arabica Cầu Đất (38.5 tr ₫)',
        risk: 'Ngân sách > 20 tr ₫',
        recommendation: 'AI đề xuất chọn Nông trại Cầu Đất (giá tốt hơn 3.8%, giao sáng mai 06:00).',
        reason: ['Tốc độ tiêu thụ Arabica tăng +18% trong 3 ngày gần đây.', 'Kho CN Quận 1 & Bình Thạnh sẽ dưới ngưỡng sau 48 giờ.', 'Đã so sánh 3 báo giá nhà cung cấp đạt chuẩn rang Specialty.'],
        payload: { type: 'po', itemIdx: 0, addQty: 30 },
        status: 'pending',
        humanNote: ''
      },
      {
        id: 'HITL-102',
        ts: '08:22:40',
        agent: 'crm_lead',
        target: 'pos_lead',
        zone: 'kv5',
        level: 'L1 Chủ duyệt',
        title: 'Kích hoạt Flash Sale Cold Brew 14h–16h tại 6 chi nhánh vắng',
        risk: 'Tác động biên lợi nhuận',
        recommendation: 'Gửi voucher "Mua 1 Tặng 1 Cold Brew" cho 2,400 thành viên bán kính 2km.',
        reason: ['Tài chính BI ghi nhận công suất quầy 14h–16h chỉ đạt 34%.', 'Dự báo ROI chiến dịch 340% nhờ bán kèm bánh Croissant.', 'Không gây thiếu hụt hạt/nguyên liệu theo kiểm tra Kho BOM.'],
        payload: { type: 'campaign', name: 'Flash Sale Cold Brew 14h–16h (6 CN)', cups: 36, rev: 1.95 },
        status: 'pending',
        humanNote: ''
      }
    ],
    hitlAudit: [
      { ts: '07:50:12', id: 'HITL-100', title: 'Xác nhận mở ca sáng 12/12 chi nhánh Smart Coffee', decision: 'approved', note: 'Đủ 54/54 Barista & máy pha đạt 9 bar.' }
    ]
  };
  // Initialize execution stats on all 21 AI Skills
  DEPT_SKILLS.forEach((sk, i) => {
    sk.runs = (i % 3 === 0) ? 2 : 1;
    sk.lastRun = '08:0' + (i % 9) + ':15';
  });
