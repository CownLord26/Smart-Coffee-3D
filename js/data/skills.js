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
