// SMART COFFEE 3D - core/01-data.js
// Ham tien ich, du lieu 7 khu vuc / 18 nhan su / 21 skills, kho du lieu db
// Dung chung pham vi toan cuc: giu dung thu tu nap trong index.html.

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

  // Tầng hầm nằm ngay dưới quán; khu kho KV3 chuyển xuống đó, mặt đất phía đông chừa lối cầu thang xuống.
  const BASEMENT_Y = -4.4;
  const ZONE_LAYOUT = {
    kv1: { name: 'Khu Bàn Khách', cx: -2.5, cz: 1.0, cam: { yaw: 0.48, pitch: 0.56, dist: 30, tx: -2.5, ty: 1.0, tz: 1.0 } },
    kv2: { name: 'Quầy Bar & POS', cx: -14.5, cz: -4.0, cam: { yaw: 0.75, pitch: 0.52, dist: 17, tx: -14.5, ty: 1.2, tz: -4.0 } },
    kv3: { name: 'Kho Hạt & Cung Ứng · Tầng hầm', cx: 14.5, cz: -8.5, cam: { yaw: 0.62, pitch: 0.08, dist: 24, tx: 13.0, ty: BASEMENT_Y + 1.3, tz: -1.0 } },
    kv4: { name: 'Doanh Thu & Giá Vốn', cx: 13.0, cz: -3.5, cam: { yaw: -0.42, pitch: 0.52, dist: 16, tx: 13.0, ty: 1.2, tz: -3.5 } },
    kv5: { name: 'CSKH & Khuyến Mãi', cx: 13.0, cz: 2.5, cam: { yaw: -0.42, pitch: 0.52, dist: 16, tx: 13.0, ty: 1.2, tz: 2.5 } },
    kv6: { name: 'Ca Barista & Nhân Sự', cx: 13.0, cz: 7.0, cam: { yaw: -0.42, pitch: 0.52, dist: 16, tx: 13.0, ty: 1.2, tz: 7.0 } },
    kv7: { name: 'IoT Máy Pha & QC', cx: 14.0, cz: 10.0, cam: { yaw: -0.45, pitch: 0.52, dist: 16, tx: 14.0, ty: 1.2, tz: 10.0 } }
  };
  ZONES.forEach(z => Object.assign(z, ZONE_LAYOUT[z.id]));

  // Real cafe staff team (core roles: 2 Baristas, 1 Server, 1 Warehouse worker).
  // Additional staff hired via "Tuyển nhân viên" are pushed here dynamically.
  const STAFF = [
    { id: 'barista_1', code: 'NV-01', name: 'Nguyễn Minh Quân', short: 'Minh Quân', isLead: false, icon: '☕', zone: 'kv2', role: 'barista', roleLabel: 'Pha chế', salary: 250000, color: '#8b4a1f', outfit: '#6b4423', hair: '#1e293b', x: -16.0, z: -5.8, facing: -Math.PI / 2, seated: false, status: 'Rảnh', task: 'Sẵn sàng pha chế', presets: [], history: [] },
    { id: 'barista_2', code: 'NV-02', name: 'Trần Thảo Vy', short: 'Thảo Vy', isLead: false, icon: '☕', zone: 'kv2', role: 'barista', roleLabel: 'Pha chế', salary: 250000, color: '#9a5a2c', outfit: '#7a4a35', hair: '#292524', x: -16.0, z: -1.8, facing: -Math.PI / 2, seated: false, status: 'Rảnh', task: 'Sẵn sàng pha chế', presets: [], history: [] },
    { id: 'server_1', code: 'NV-03', name: 'Lê Hoàng Phúc', short: 'Hoàng Phúc', isLead: false, icon: '🍽️', zone: 'kv1', role: 'server', roleLabel: 'Phục vụ', salary: 200000, color: '#1f9d55', outfit: '#1f4d3a', hair: '#334155', x: -16.0, z: 0.6, facing: -Math.PI / 2, seated: false, status: 'Rảnh', task: 'Sẵn sàng phục vụ bàn', presets: [], history: [] },
    { id: 'warehouse_1', code: 'NV-04', name: 'Phạm Ngọc Hân', short: 'Ngọc Hân', isLead: false, icon: '📦', zone: 'kv3', role: 'warehouse', roleLabel: 'Nhân viên kho', salary: 220000, color: '#3b6fd1', outfit: '#334155', hair: '#1c1917', x: 12.6, z: 2.0, facing: Math.PI / 2, seated: false, status: 'Rảnh', task: 'Trực kho & nhận hàng', presets: [], history: [] }
  ];

  const STAFF_MAP = Object.fromEntries(STAFF.map(s => [s.id, s]));
  const ZONE_MAP = Object.fromEntries(ZONES.map(z => [z.id, z]));
  const LEAD_AGENTS = [];
  STAFF.forEach(s => {
    s.homeX = s.x; s.homeZ = s.z; s.homeFacing = s.facing; s.homeSeated = s.seated;
    s.carryPose = null;
    s.walkPhase = 0;
    s.walking = false;
    s.busy = false;
  });

  // =========================================================================
  // 1B. 21 DEDICATED AI SKILLS ASSIGNED TO ALL 7 SMART COFFEE DEPARTMENTS
  // =========================================================================
  const DEPT_SKILLS = [
    // KV 1: Trung tâm Điều hành Chuỗi
    { id: 'sk_router', zone: 'kv1', agent: 'orch', target: 'pos_lead', name: 'Điều phối Tác vụ A2A', tool: 'A2A_TaskRouter', level: 'L3 Tự động', enabled: true,
      desc: 'Phân rã lệnh quản trị chuỗi thành tác vụ con và định tuyến tới đúng phòng ban AI.',
      steps: ['Phân tích ý định & mức ưu tiên lệnh vận hành.', 'Chọn Agent chuyên trách có năng lực phù hợp nhất.', 'Theo dõi phản hồi & tổng hợp kết quả về Trung tâm.'] },
    { id: 'sk_peak', zone: 'kv1', agent: 'orch', target: 'hr_lead', name: 'Kích hoạt Giờ Cao Điểm', tool: 'PeakModeSwitch', level: 'L2 Giới hạn', enabled: true,
      desc: 'Tự động kích hoạt kịch bản cao điểm đồng bộ POS + Barista + IoT khi đơn > 3 ly/phút.',
      steps: ['Phát hiện ngưỡng tải đơn vượt 3 ly/phút tại chi nhánh.', 'Gửi lệnh gom mẻ Espresso & bổ sung 2 Barista dự phòng.', 'Theo dõi thời gian chờ cho đến khi giảm dưới 2.5 phút.'] },
    { id: 'sk_digest', zone: 'kv1', agent: 'orch', target: 'bi_lead', name: 'Tổng hợp Báo cáo 12 CN', tool: 'ExecDigestAPI', level: 'L3 Tự động', enabled: true,
      desc: 'Tổng hợp tự động Doanh thu, Kho BOM, QC máy pha & Nhân sự của 12 cửa hàng.',
      steps: ['Thu thập KPI realtime từ 6 khu nghiệp vụ cà phê.', 'Đánh dấu các chỉ số vượt mục tiêu & cảnh báo cần chú ý.', 'Xuất bản tóm tắt điều hành gửi Quản lý chuỗi.'] },

    // KV 2: Quầy Bar & POS Đa Kênh
    { id: 'sk_omnipos', zone: 'kv2', agent: 'pos_lead', target: 'inv_lead', name: 'Đồng bộ Đơn Đa Kênh', tool: 'OmniPOS_Bridge', level: 'L3 Tự động', enabled: true,
      desc: 'Gộp đơn tại quầy, App Smart Coffee, GrabFood/ShopeeFood về 1 màn hình KDS duy nhất.',
      steps: ['Nhận webhook đơn mới từ Quầy POS, App & đối tác giao hàng.', 'Chuẩn hóa tùy chọn đường/đá/topping theo mã công thức.', 'Đẩy xuống hàng đợi pha chế & gửi dữ liệu BOM sang Kho.'], delta: { cups: 5, rev: 0.3 } },
    { id: 'sk_batch', zone: 'kv2', agent: 'pos_lead', target: 'orch', name: 'Gom Mẻ Pha Espresso', tool: 'BatchQueueOpt', level: 'L3 Tự động', enabled: true,
      desc: 'Gom các ly chung nền Espresso/Cold Brew để Barista ra món nhanh hơn 35%.',
      steps: ['Quét danh sách đơn chờ trong khung 90 giây tới.', 'Gom các ly Latte, Cappuccino & Americano dùng cùng shot Espresso.', 'Sắp xếp thứ tự ưu tiên giữ thời gian chờ TB < 2m15s.'] },
    { id: 'sk_upsell', zone: 'kv2', agent: 'pos_lead', target: 'bi_lead', name: 'Gợi ý Combo & Thời tiết', tool: 'SmartUpsellAI', level: 'L2 Giới hạn', enabled: true,
      desc: 'Tự đề xuất tăng size L hoặc kèm bánh Croissant theo giỏ hàng & thời tiết hiện tại.',
      steps: ['Đọc món trong giỏ hàng & dữ liệu thời tiết quanh cửa hàng.', 'Tính xác suất chấp nhận combo (Latte + Croissant đạt 34%).', 'Hiển thị gợi ý 1 chạm cho thu ngân POS & App khách hàng.'], delta: { cups: 3, rev: 0.24 } },

    // KV 3: Kho Hạt & Chuỗi Cung Ứng
    { id: 'sk_bom', zone: 'kv3', agent: 'inv_lead', target: 'bi_lead', name: 'Trừ Kho Định Mức BOM', tool: 'BOM_Engine', level: 'L3 Tự động', enabled: true,
      desc: 'Khấu hao tự động 18g hạt, 180ml sữa, 1 ly giấy ngay khi POS xuất hóa đơn.',
      steps: ['Ánh xạ từng món cà phê sang định lượng gram hạt & ml sữa.', 'Trừ tồn kho chi nhánh theo thời gian thực không cần nhập tay.', 'Kiểm tra chênh lệch định mức & gửi dữ liệu giá vốn sang BI.'] },
    { id: 'sk_autopo', zone: 'kv3', agent: 'inv_lead', target: 'orch', name: 'Tự động Tạo Đơn Auto-PO', tool: 'SupplierAutoPO', level: 'L1 Chủ duyệt', enabled: true,
      desc: 'Dự báo thiếu nguyên liệu 7 ngày tới, so sánh giá NCC và khởi tạo PO trình duyệt.',
      steps: ['Dự báo nhu cầu Arabica & sữa theo tốc độ bán 14 ngày gần nhất.', 'So sánh báo giá & thời gian giao của 3 nhà cung cấp đạt chuẩn.', 'Tạo phiếu đặt hàng Auto-PO gửi Quản lý chuỗi duyệt 1 chạm.'] },
    { id: 'sk_transfer', zone: 'kv3', agent: 'inv_lead', target: 'pos_lead', name: 'Điều Chuyển Nội Bộ 12 CN', tool: 'StockBalancer', level: 'L2 Giới hạn', enabled: true,
      desc: 'Luân chuyển hạt rang & sữa tươi cận hạn giữa các cửa hàng tránh hủy hàng.',
      steps: ['Quét danh sách chi nhánh dư thừa & chi nhánh sắp dưới ngưỡng.', 'Tính tuyến giao nội bộ ngắn nhất giữ chuỗi lạnh sữa tươi 4°C.', 'Xác nhận nhập quầy để giữ mở 100% thực đơn Signature.'] },

    // KV 4: Doanh Thu & Giá Vốn BI
    { id: 'sk_pl', zone: 'kv4', agent: 'bi_lead', target: 'orch', name: 'Phân tích Doanh Thu 12 CN', tool: 'RealtimePL_BI', level: 'L3 Tự động', enabled: true,
      desc: 'Tổng hợp doanh thu theo giờ, món bán chạy nhất và xếp hạng hiệu suất 12 cửa hàng.',
      steps: ['Hợp nhất dữ liệu thanh toán tiền mặt, QR & ví điện tử 12 CN.', 'Xếp hạng Top đồ uống đóng góp lợi nhuận cao nhất trong ngày.', 'Cập nhật biểu đồ trực quan lên màn hình phòng BI.'] },
    { id: 'sk_cogs', zone: 'kv4', agent: 'bi_lead', target: 'inv_lead', name: 'Kiểm soát Giá Vốn (COGS)', tool: 'COGS_Guard', level: 'L2 Giới hạn', enabled: true,
      desc: 'Tính giá vốn từng ly cà phê & cảnh báo ngay khi biên lợi nhuận giảm dưới 65%.',
      steps: ['Cập nhật giá nhập hạt Arabica, sữa tươi & bao bì theo lô mới.', 'Tính lại giá vốn cho 32 món trong thực đơn Smart Coffee.', 'Đề xuất điều chỉnh định lượng hoặc combo bảo vệ biên lợi nhuận.'] },
    { id: 'sk_audit', zone: 'kv4', agent: 'bi_lead', target: 'orch', name: 'Phát hiện Thất Thoát Quầy', tool: 'AnomalyAuditML', level: 'L2 Giới hạn', enabled: true,
      desc: 'Đối chiếu BOM xuất kho và hóa đơn POS để phát hiện hủy đơn/thất thoát bất thường.',
      steps: ['So sánh lượng nguyên liệu thực tiêu hao với số ly đã thu tiền.', 'Quét các hóa đơn hủy món, giảm giá tay vượt ngưỡng 2%/ca.', 'Gửi cảnh báo chi tiết kèm khung giờ cho quản lý cửa hàng.'] },

    // KV 5: CSKH & Khuyến Mãi CRM
    { id: 'sk_bot', zone: 'kv5', agent: 'crm_lead', target: 'pos_lead', name: 'Chatbot Đặt Món 24/7', tool: 'CoffeeChatAI', level: 'L3 Tự động', enabled: true,
      desc: 'Tư vấn thực đơn qua App/Zalo, nhớ độ ngọt/đá quen thuộc & nhận đơn lấy ngay.',
      steps: ['Nhận tin nhắn đặt món của khách trên Zalo OA & App Smart Coffee.', 'Gợi ý món theo lịch sử uống (VD: Bạc Xỉu ít ngọt, ít đá).', 'Chốt đơn thanh toán QR & đẩy thẳng về quầy POS chi nhánh gần nhất.'], delta: { cups: 4, rev: 0.25 } },
    { id: 'sk_loyalty', zone: 'kv5', agent: 'crm_lead', target: 'orch', name: 'Cá nhân hóa Loyalty & Voucher', tool: 'LoyaltyGraph', level: 'L2 Giới hạn', enabled: true,
      desc: 'Phân tích gu uống của 28.4K thành viên để tự tặng voucher đúng món yêu thích.',
      steps: ['Phân cụm thành viên theo tần suất ghé & nhóm đồ uống yêu thích.', 'Sinh mã ưu đãi cá nhân hóa cho khách sắp giảm tần suất mua.', 'Đo tỷ lệ sử dụng mã & tự điều chỉnh mức ưu đãi tối ưu ROI.'] },
    { id: 'sk_flash', zone: 'kv5', agent: 'crm_lead', target: 'pos_lead', name: 'Flash Sale Khung Giờ Vắng', tool: 'GeoFlashEngine', level: 'L1 Chủ duyệt', enabled: true,
      desc: 'Tự đề xuất & đẩy Flash Sale khung 14h–16h cho khách trong bán kính 2km quanh CN vắng.',
      steps: ['Nhận tín hiệu công suất quầy < 35% từ Tài chính BI.', 'Lọc khách hàng bán kính 2km từng mua Cold Brew / Trà trái cây.', 'Kích hoạt push notification kéo đơn tăng công suất quầy lên > 75%.'], delta: { cups: 12, rev: 0.65 } },

    // KV 6: Ca Barista & Nhân Sự
    { id: 'sk_shift', zone: 'kv6', agent: 'hr_lead', target: 'orch', name: 'Xếp Ca Barista Thông Minh', tool: 'ShiftOptimizer', level: 'L2 Giới hạn', enabled: true,
      desc: 'Tự xếp lịch ca Barista/Thu ngân theo dự báo lưu lượng khách từng khung giờ.',
      steps: ['Đọc dự báo lượng đơn theo từng giờ của 12 cửa hàng tuần tới.', 'Phân bổ Barista lành nghề vào khung cao điểm sáng 07:30–10:00.', 'Đảm bảo tỷ lệ chi phí nhân sự giữ ổn định dưới 18.5%.'] },
    { id: 'sk_swap', zone: 'kv6', agent: 'hr_lead', target: 'pos_lead', name: 'Điều động Barista Dự phòng', tool: 'AutoShiftSwap', level: 'L2 Giới hạn', enabled: true,
      desc: 'Tự tìm nhân sự thay ca khi có người nghỉ đột xuất hoặc chi nhánh quá tải đơn.',
      steps: ['Quét danh sách Barista sẵn sàng tăng ca trong cùng khu vực quận.', 'Gửi lời mời nhận ca tự động kèm phụ cấp cao điểm.', 'Cập nhật bảng phân công ca và thông báo cho Cửa hàng trưởng.'] },
    { id: 'sk_kpi', zone: 'kv6', agent: 'hr_lead', target: 'bi_lead', name: 'Chấm công AI & Tính Thưởng', tool: 'BaristaKPI_Pay', level: 'L1 Chủ duyệt', enabled: true,
      desc: 'Tổng hợp chấm công khuôn mặt, tốc độ ra món và điểm hài lòng khách để tính thưởng.',
      steps: ['Đồng bộ dữ liệu chấm công AI & thời gian hoàn tất đơn trên KDS.', 'Tính điểm thưởng ca cho Barista đạt chuẩn < 2m15s/ly & 4.8★.', 'Chốt bảng thưởng gửi Tài chính BI đưa vào kỳ lương.'] },

    // KV 7: IoT Máy Pha & QC Hương Vị
    { id: 'sk_iot', zone: 'kv7', agent: 'iot_lead', target: 'orch', name: 'Giám sát Máy Pha & Tủ Sữa', tool: 'EspressoMQTT', level: 'L3 Tự động', enabled: true,
      desc: 'Theo dõi liên tục áp suất 9 bar, nhiệt độ nồi hơi 93°C và tủ mát bảo quản sữa 4°C.',
      steps: ['Thu thập gói tin cảm biến MQTT từ 48 thiết bị trên 12 chi nhánh.', 'Kiểm tra nhiệt độ tủ sữa (< 4.5°C) và áp suất bơm (8.8–9.2 bar).', 'Xác nhận trạng thái thiết bị xanh hoặc phát cảnh báo tức thời.'] },
    { id: 'sk_maint', zone: 'kv7', agent: 'iot_lead', target: 'hr_lead', name: 'Bảo trì Dự đoán Thiết Bị', tool: 'PredictiveMaintML', level: 'L2 Giới hạn', enabled: true,
      desc: 'Phát hiện sớm hao mòn van bơm, gioăng cao su & lưỡi xay trước khi hỏng đột xuất.',
      steps: ['Phân tích độ trễ tăng áp & số shot chiết xuất tích lũy của máy.', 'Dự đoán linh kiện cần thay trong 5 ngày tới với độ tin cậy 91%.', 'Tự tạo phiếu kỹ thuật đặt lịch bảo trì ngoài giờ bán hàng.'] },
    { id: 'sk_qc', zone: 'kv7', agent: 'iot_lead', target: 'pos_lead', name: 'Kiểm định Chuẩn Vị & SOP', tool: 'ExtractionQC_AI', level: 'L2 Giới hạn', enabled: true,
      desc: 'Kiểm soát thời gian chiết xuất 25–30s & độ mịn xay giúp 12 cửa hàng đồng nhất vị.',
      steps: ['Đo thời gian chiết xuất trung bình từng mẻ hạt Arabica mới mở.', 'Cảnh báo nếu dòng chảy quá nhanh (< 22s) hoặc quá chậm (> 33s).', 'Gửi hướng dẫn tinh chỉnh cỡ xay tức thời xuống màn hình Barista.'] }
  ];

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

