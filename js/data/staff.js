  // =========================================================================
  // 1. SMART COFFEE DOMAIN DATA (7 COFFEE ZONES · 7 LEAD AGENTS · 18 STAFF)
  // =========================================================================
  const ZONES = [
    { id: 'kv1', code: 'KV 1', name: 'Trung tâm Điều hành', icon: '☕', color: '#0ea5e9', staffCount: 2, status: 'Đang trực', cx: 0, cz: 0.4, cam: { yaw: 0.14, pitch: 0.44, dist: 14, tx: 0, ty: 1.2, tz: 0.4 } },
    { id: 'kv2', code: 'KV 2', name: 'Quầy Bar & POS', icon: '🧋', color: '#f97316', staffCount: 3, status: 'Hoạt động', cx: -11.5, cz: -7.2, cam: { yaw: 0.45, pitch: 0.52, dist: 17, tx: -11.5, ty: 1.2, tz: -7.2 } },
    { id: 'kv3', code: 'KV 3', name: 'Kho Hạt & Cung Ứng', icon: '🫘', color: '#10b981', staffCount: 3, status: 'Hoạt động', cx: 1.5, cz: -7.2, cam: { yaw: 0.12, pitch: 0.52, dist: 17, tx: 1.5, ty: 1.2, tz: -7.2 } },
    { id: 'kv4', code: 'KV 4', name: 'Doanh Thu & Giá Vốn', icon: '📊', color: '#8b5cf6', staffCount: 2, status: 'Hoạt động', cx: 13.0, cz: -7.2, cam: { yaw: -0.42, pitch: 0.52, dist: 16, tx: 13.0, ty: 1.2, tz: -7.2 } },
    { id: 'kv5', code: 'KV 5', name: 'CSKH & Khuyến Mãi', icon: '🎁', color: '#ec4899', staffCount: 3, status: 'Hoạt động', cx: -11.5, cz: 7.8, cam: { yaw: 0.45, pitch: 0.52, dist: 17, tx: -11.5, ty: 1.2, tz: 7.8 } },
    { id: 'kv6', code: 'KV 6', name: 'Ca Barista & Nhân Sự', icon: '👥', color: '#0284c7', staffCount: 2, status: 'Hoạt động', cx: 0.5, cz: 7.8, cam: { yaw: 0.08, pitch: 0.52, dist: 16, tx: 0.5, ty: 1.2, tz: 7.8 } },
    { id: 'kv7', code: 'KV 7', name: 'IoT Máy Pha & QC', icon: '🔧', color: '#06b6d4', staffCount: 3, status: 'Hoạt động', cx: 12.0, cz: 7.8, cam: { yaw: -0.45, pitch: 0.52, dist: 17, tx: 12.0, ty: 1.2, tz: 7.8 } }
  ];

  // 18 Staff / AI Agents (7 Lead AI Agents + 11 Specialist Sub-Agents/Staff)
  const STAFF = [
    // KV1: Central Chain Operations (2)
    { id: 'orch', code: 'AI-01', name: 'Smart Coffee Điều Phối', short: 'Điều Phối', isLead: true, icon: '☕', zone: 'kv1', role: 'Master Orchestrator 12 Chi nhánh', color: '#0ea5e9', outfit: '#0284c7', hair: '#1e293b', x: 0.0, z: -0.4, facing: 0, seated: false, status: '✨ Sẵn sàng', task: 'Giám sát 12 chi nhánh & điều phối liên khu',
      presets: ['Tổng hợp doanh thu 12 chi nhánh', 'Kích hoạt chế độ Giờ Cao Điểm', 'Kiểm tra cảnh báo tồn kho toàn chuỗi'], history: [] },
    { id: 'runner1', code: 'NV-02', name: 'Trợ Lý Hỗ Trợ Chi Nhánh', short: 'Hỗ Trợ CN', isLead: false, icon: '🏃', zone: 'kv1', role: 'Tuần tra SLA & phản hồi Cửa hàng trưởng', color: '#38bdf8', outfit: '#0369a1', hair: '#334155', x: -6.0, z: 1.2, facing: 0, seated: false, status: '⚡ Tuần tra', task: 'Đồng bộ báo cáo từ CN Quận 1 & Thủ Đức',
      path: [{x:-12,z:0.8},{x:-12,z:2.4},{x:12,z:2.4},{x:12,z:-0.6},{x:-12,z:-0.6}], pathT: 0.3, presets: ['Kiểm tra tiến độ quầy POS'], history: [] },

    // KV2: POS & Espresso Bar (3)
    { id: 'pos_lead', code: 'AI-03', name: 'POS & Barista AI', short: 'POS & Bar', isLead: true, icon: '🧋', zone: 'kv2', role: 'Đơn đa kênh & Hàng đợi pha chế', color: '#f97316', outfit: '#ea580c', hair: '#292524', x: -14.5, z: -8.0, facing: 0, seated: false, status: '✨ Sẵn sàng', task: 'Đồng bộ đơn Quầy, App & GrabFood',
      presets: ['Tối ưu hàng đợi 18 ly Espresso', 'Bật gợi ý combo Croissant + Latte', 'Kiểm tra thời gian ra món TB'], history: [] },
    { id: 'pos_barista', code: 'NV-04', name: 'Agent Gom Mẻ Pha Chế', short: 'Gom Mẻ Pha', isLead: false, icon: '☕', zone: 'kv2', role: 'Sắp xếp mẻ Espresso/Cold Brew tối ưu', color: '#fb923c', outfit: '#9a3412', hair: '#451a03', x: -10.8, z: -8.0, facing: 0, seated: false, status: '✨ Sẵn sàng', task: 'Gom 6 ly Latte & 4 Americano vào máy #1', presets: ['Tối ưu mẻ pha sáng'], history: [] },
    { id: 'pos_upsell', code: 'NV-05', name: 'Agent Gợi Ý Upsell', short: 'Upsell AI', isLead: false, icon: '🥐', zone: 'kv2', role: 'Đề xuất tăng size & bánh kèm theo thời tiết', color: '#f59e0b', outfit: '#b45309', hair: '#1c1917', x: -7.8, z: -5.4, facing: Math.PI, seated: true, status: '✨ Sẵn sàng', task: 'Đề xuất tăng size L cho đơn nhóm văn phòng', presets: ['Bật gợi ý đồ nóng trời mưa'], history: [] },

    // KV3: Bean Storage & Supply Chain (3)
    { id: 'inv_lead', code: 'AI-06', name: 'Kho BOM & Cung Ứng AI', short: 'Kho BOM', isLead: true, icon: '🫘', zone: 'kv3', role: 'Định mức nguyên liệu & Đặt hàng Auto-PO', color: '#10b981', outfit: '#059669', hair: '#1e293b', x: -1.8, z: -7.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Trừ định mức hạt/sữa theo từng ly bán ra',
      presets: ['Kiểm kê tồn kho Arabica 12 CN', 'Tạo Auto-PO nhập 150kg Arabica', 'Điều chuyển 20kg hạt sang CN Quận 1'], history: [] },
    { id: 'inv_po', code: 'NV-07', name: 'Agent Đặt Hàng NCC', short: 'Auto-PO', isLead: false, icon: '📦', zone: 'kv3', role: 'So sánh giá & phát hành đơn nhập hạt/sữa', color: '#34d399', outfit: '#047857', hair: '#0f172a', x: 2.6, z: -7.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Dự báo tiêu thụ sữa tươi 7 ngày tới', presets: ['Lập báo giá NCC Cầu Đất'], history: [] },
    { id: 'inv_move', code: 'NV-08', name: 'Agent Điều Chuyển Kho', short: 'Điều Chuyển', isLead: false, icon: '🚚', zone: 'kv3', role: 'Cân bằng tồn kho giữa 12 chi nhánh', color: '#14b8a6', outfit: '#0f766e', hair: '#27272a', x: 4.8, z: -4.8, facing: Math.PI, seated: true, status: '✨ Sẵn sàng', task: 'Kiểm tra hạn dùng sữa thanh trùng các CN', presets: ['Cân bằng kho sữa tươi'], history: [] },

    // KV4: Finance & Revenue BI (2)
    { id: 'bi_lead', code: 'AI-09', name: 'Tài Chính & Giá Vốn BI', short: 'Tài Chính BI', isLead: true, icon: '📊', zone: 'kv4', role: 'Doanh thu realtime, COGS & Chống thất thoát', color: '#8b5cf6', outfit: '#7c3aed', hair: '#1e1b4b', x: 10.8, z: -7.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Tổng hợp P&L 12 cửa hàng & biên LN gộp',
      presets: ['Xuất bảng xếp hạng 12 chi nhánh', 'Phân tích giá vốn (COGS) từng món', 'Quét hóa đơn hủy bất thường'], history: [] },
    { id: 'bi_audit', code: 'NV-10', name: 'Agent Kiểm Soát Thất Thoát', short: 'Chống Thất Thoát', isLead: false, icon: '🔍', zone: 'kv4', role: 'Đối chiếu BOM xuất kho và hóa đơn POS', color: '#a855f7', outfit: '#6d28d9', hair: '#312e81', x: 15.0, z: -7.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Độ lệch kho toàn chuỗi đang giữ ở 0.3%', presets: ['Kiểm toán chênh lệch ca sáng'], history: [] },

    // KV5: CRM, Loyalty & Promotions (3)
    { id: 'crm_lead', code: 'AI-11', name: 'CSKH & Khuyến Mãi AI', short: 'CSKH CRM', isLead: true, icon: '🎁', zone: 'kv5', role: 'Chatbot đặt món 24/7, Loyalty & Flash Sale', color: '#ec4899', outfit: '#db2777', hair: '#27272a', x: -14.8, z: 6.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Chăm sóc 28.400 thành viên & đơn đặt App',
      presets: ['Tung Flash Sale Cold Brew 14h–16h', 'Gửi voucher sinh nhật 35 thành viên', 'Tổng hợp đánh giá 5 sao hôm nay'], history: [] },
    { id: 'crm_loyalty', code: 'NV-12', name: 'Agent Tích Điểm Loyalty', short: 'Loyalty AI', isLead: false, icon: '💎', zone: 'kv5', role: 'Phân tích gu uống cà phê cá nhân hóa', color: '#f43f5e', outfit: '#be123c', hair: '#450a0a', x: -10.6, z: 6.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Phân nhóm khách yêu thích Bạc Xỉu & Latte', presets: ['Đề xuất ưu đãi giữ chân khách VIP'], history: [] },
    { id: 'crm_promo', code: 'NV-13', name: 'Agent Chiến Dịch Giờ Vắng', short: 'Flash Sale', isLead: false, icon: '📣', zone: 'kv5', role: 'Kéo đơn khung 14h–16h bán kính 2km', color: '#f472b6', outfit: '#9d174d', hair: '#18181b', x: -8.6, z: 9.8, facing: Math.PI, seated: true, status: '✨ Sẵn sàng', task: 'Theo dõi lưu lượng buổi chiều tại 6 CN', presets: ['Khởi chạy Happy Hour 14h'], history: [] },

    // KV6: Barista Shifts & HR (2)
    { id: 'hr_lead', code: 'AI-14', name: 'Ca Barista & Nhân Sự AI', short: 'Ca Barista', isLead: true, icon: '👥', zone: 'kv6', role: 'Xếp ca thông minh, Chấm công & KPI Barista', color: '#0284c7', outfit: '#0369a1', hair: '#1e293b', x: -1.8, z: 7.0, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Quản lý lịch trực 54 Barista & Thu ngân',
      presets: ['Điều động 2 Barista dự phòng CN Q1', 'Tối ưu lịch ca cuối tuần 12 CN', 'Tổng hợp KPI tốc độ pha chế'], history: [] },
    { id: 'hr_kpi', code: 'NV-15', name: 'Agent Chấm Công & Thưởng', short: 'KPI & Lương', isLead: false, icon: '⏱️', zone: 'kv6', role: 'Chấm công AI & tính thưởng doanh số ca', color: '#38bdf8', outfit: '#075985', hair: '#0f172a', x: 2.6, z: 7.0, facing: 0, seated: true, status: '✨ Sẵn sàng', task: '54/54 nhân sự chấm công đúng giờ (100%)', presets: ['Tính thưởng vượt mốc 1.500 ly'], history: [] },

    // KV7: Espresso IoT & Quality Control (3)
    { id: 'iot_lead', code: 'AI-16', name: 'IoT Máy Pha & QC AI', short: 'IoT & QC', isLead: true, icon: '🔧', zone: 'kv7', role: 'Cảm biến Espresso 9 bar, Tủ sữa & Chuẩn vị', color: '#06b6d4', outfit: '#0e7490', hair: '#0f172a', x: 9.2, z: 6.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Giám sát 48 cảm biến máy pha & tủ sữa 12 CN',
      presets: ['Quét áp suất & nhiệt độ 12 máy pha', 'Chạy chẩn đoán bảo trì dự đoán', 'Kiểm tra chuẩn chiết xuất 27s'], history: [] },
    { id: 'iot_maint', code: 'NV-17', name: 'Agent Bảo Trì Dự Đoán', short: 'Bảo Trì ML', isLead: false, icon: '🛠️', zone: 'kv7', role: 'Phát hiện sớm lỗi bơm, gioăng & lưỡi xay', color: '#22d3ee', outfit: '#155e75', hair: '#18181b', x: 13.8, z: 6.8, facing: 0, seated: true, status: '✨ Sẵn sàng', task: 'Lên lịch vệ sinh máy định kỳ ngoài giờ bán', presets: ['Kiểm tra độ mòn lưỡi xay'], history: [] },
    { id: 'qc_taste', code: 'NV-18', name: 'Agent Chuẩn Vị Cà Phê', short: 'QC Hương Vị', isLead: false, icon: '🍵', zone: 'kv7', role: 'Kiểm định độ mịn xay & SOP đồng nhất 12 CN', color: '#67e8f9', outfit: '#164e63', hair: '#1c1917', x: 11.8, z: 9.8, facing: Math.PI, seated: false, status: '✨ Sẵn sàng', task: 'Thử nếm & chuẩn hóa mẻ rang Arabica mới', presets: ['Đánh giá mẻ rang Cầu Đất #42'], history: [] }
  ];

  const STAFF_MAP = Object.fromEntries(STAFF.map(s => [s.id, s]));
  const ZONE_MAP = Object.fromEntries(ZONES.map(z => [z.id, z]));
  const LEAD_AGENTS = STAFF.filter(s => s.isLead);
  // Save home positions so agents can walk between zones to collaborate and return cleanly!
  STAFF.forEach(s => {
    s.homeX = s.x; s.homeZ = s.z; s.homeFacing = s.facing; s.homeSeated = s.seated;
    s.visit = null; // { phase: 'to'|'wait'|'back', tx, tz, waitTimer, origSeated }
  });
