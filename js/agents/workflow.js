  // =========================================================================
  // 3. APP STATE & WORKFLOW ENGINE WITH 3-STEP AI REASONING TRACES
  // =========================================================================
  const state = {
    selectedAgentId: 'orch',
    selectedZoneId: 'kv1',
    autoMode: true,
    walkMode: false,
    hudVisible: true,
    logExpanded: false,
    activeCam: 'iso',
    activeOpsTab: 'overview',
    time: 0,
    autoTimer: 3.5,
    autoIdx: 0,
    packets: [],
    logs: [],
    openLogIds: new Set(),
    wfTimers: []
  };

  const WORKFLOWS = {
    order: {
      name: 'Xử lý Đơn Cà Phê Cao Điểm (5 bước)',
      steps: [
        { from: 'pos_lead', to: 'orch', zone: 'kv2', text: 'Bước 1/5: POS & Bar nhận đột biến 45 đơn cà phê (CN Quận 1) trong 10 phút.', reason: ['Phân tích tốc độ đơn: 4.5 ly/phút > ngưỡng 3 ly/phút.', 'Nhóm các món chung nền Espresso (24 ly) & Cold Brew (12 ly).', 'Báo Trung tâm Điều hành kích hoạt chế độ giờ cao điểm.'], delta: { cups: 18, rev: 1.05 } },
        { from: 'orch', to: 'hr_lead', zone: 'kv6', text: 'Bước 2/5: Điều phối ca Barista — bổ sung ngay 2 Barista dự phòng vào quầy chính.', reason: ['Kiểm tra nhân sự đang rảnh ở khu hỗ trợ CN Quận 1.', 'Phân công Barista phụ trách riêng đánh sữa & lấy đá.', 'Giảm tải thời gian chờ dự kiến từ 5m xuống 2m10s.'] },
        { from: 'pos_lead', to: 'inv_lead', zone: 'kv3', text: 'Bước 3/5: Kho BOM tự động khấu hao 3.2kg hạt Arabica & 12L sữa tươi.', reason: ['Áp dụng công thức BOM: 18g hạt/ly × 45 ly + dự phòng.', 'Trừ tồn kho thời gian thực trên ERP Smart Coffee.', 'Xác nhận tồn kho CN Quận 1 vẫn đạt mức an toàn.'] },
        { from: 'orch', to: 'iot_lead', zone: 'kv7', text: 'Bước 4/5: IoT & QC xác nhận áp suất 9.0 bar · nhiệt 93.1°C ổn định dưới tải cao.', reason: ['Đọc telemetry MQTT từ 2 máy Espresso 2-Group CN Quận 1.', 'Áp suất dao động ±0.1 bar — đảm bảo lớp crema chuẩn vị.', 'Ghi nhận điểm chất lượng chiết xuất 99.2%.'] },
        { from: 'pos_lead', to: 'bi_lead', zone: 'kv4', text: 'Bước 5/5: Tài chính BI chốt doanh thu đợt cao điểm +2.65 tr VNĐ · Hoàn tất!', reason: ['Cộng dồn doanh thu 45 đơn vào bảng P&L realtime.', 'Tính biên lợi nhuận gộp đạt 69.1% nhờ tỷ lệ upsell bánh ngọt.', 'Cập nhật bảng xếp hạng chi nhánh trên màn hình điều hành.'], delta: { cups: 27, rev: 1.60 } }
      ]
    },
    stock: {
      name: 'Bổ sung Hạt Arabica & Auto-PO (5 bước)',
      steps: [
        { from: 'inv_lead', to: 'orch', zone: 'kv3', text: 'Bước 1/5: Kho BOM phát hiện hạt Arabica Cầu Đất tại CN Quận 1 tụt xuống 14%!', reason: ['So sánh tồn thực tế (6.2kg) với tốc độ tiêu thụ 2.1kg/giờ.', 'Dự báo sẽ hết hạt sau 2.9 giờ nếu không bổ sung.', 'Phát cảnh báo mức ưu tiên cao lên AI Điều Phối.'] },
        { from: 'orch', to: 'inv_move', zone: 'kv3', text: 'Bước 2/5: Lập lệnh điều chuyển nóng 20kg hạt rang từ kho tổng sang CN Quận 1.', reason: ['Kiểm tra kho trung tâm còn 180kg hạt rang mới 3 ngày.', 'Tối ưu tuyến giao nội bộ dự kiến 25 phút tới quầy.', 'Đảm bảo CN Quận 1 không phải tạm ẩn món Signature.'] },
        { from: 'inv_lead', to: 'bi_lead', zone: 'kv4', text: 'Bước 3/5: Gửi đề xuất Auto-PO nhập 150kg Arabica — kiểm tra chính sách duyệt HITL.', reason: ['So sánh báo giá 3 nông trại đạt chuẩn Specialty Cầu Đất.', 'Chọn lô hàng giá tốt hơn 3.8% giúp giữ COGS dưới 31%.', 'Đưa đề xuất vào Hàng đợi Phê duyệt (Human-in-the-loop) nếu bật giám sát.'], hitlCheck: { level: 'L1 Chủ duyệt', title: 'Auto-PO từ Workflow: Nhập 150kg Arabica Cầu Đất', risk: 'Chi ngân sách > 20 tr ₫', recommendation: 'Chọn NCC Cầu Đất (giao sáng mai 06:00).', payload: { type: 'po', itemIdx: 0, addQty: 30 } } },
        { from: 'bi_lead', to: 'inv_lead', zone: 'kv3', text: 'Bước 4/5: Hoàn tất kiểm tra ngân sách — chờ/nhận xác nhận Human-in-the-loop cho PO #SC-918.', reason: ['Kiểm tra dòng tiền quỹ nguyên liệu tuần này đủ hạn mức.', 'Khi bật giám sát L1, lệnh PO chỉ thực thi sau khi bạn bấm Phê duyệt.', 'Nếu bật Tự động hoàn toàn, hệ thống tự phát hành PO tới nhà cung cấp.'] },
        { from: 'inv_lead', to: 'pos_lead', zone: 'kv2', text: 'Bước 5/5: Xác nhận nguồn hạt ổn định — POS giữ mở 100% thực đơn Arabica!', reason: ['Xác nhận 20kg hạt điều chuyển đã nhập quầy CN Quận 1.', 'Đồng bộ lại định mức BOM trên toàn bộ 12 chi nhánh.', 'Hoàn tất chu trình bổ sung nguyên liệu tự động.'] }
      ]
    },
    flash: {
      name: 'Flash Sale Khung Chiều 14h–16h (5 bước)',
      steps: [
        { from: 'bi_lead', to: 'orch', zone: 'kv4', text: 'Bước 1/5: Tài chính BI phát hiện 6 chi nhánh giảm 40% lượng khách khung 14h–16h.', reason: ['So sánh số đơn/giờ lúc 14:00 thấp hơn 38% mức trung bình.', 'Nhân sự ca chiều & máy pha đang dư công suất.', 'Đề xuất kích hoạt chiến dịch kích cầu khung giờ vắng.'] },
        { from: 'orch', to: 'crm_lead', zone: 'kv5', text: 'Bước 2/5: CSKH CRM tạo ưu đãi "Mua 1 Tặng 1 Cold Brew" cho khách bán kính 2km.', reason: ['Lọc 2,400 thành viên Loyalty hay uống cà phê buổi chiều.', 'Cá nhân hóa thông báo kèm tên món yêu thích của từng khách.', 'Đẩy thông báo đồng loạt qua App Smart Coffee & Zalo OA.'] },
        { from: 'crm_lead', to: 'pos_lead', zone: 'kv2', text: 'Bước 3/5: Ghi nhận 64 đơn Flash Sale mới đổ vào POS & App đặt trước!', reason: ['Tỷ lệ mở thông báo đạt 39%, tỷ lệ đặt đơn đạt 2.7%.', 'Định tuyến đơn đặt trước lấy ngay giảm ùn ứ tại quầy.', 'Tăng công suất sử dụng quầy chiều lên 81%.'], delta: { cups: 64, rev: 3.15 } },
        { from: 'pos_lead', to: 'inv_lead', zone: 'kv3', text: 'Bước 4/5: Kho BOM cập nhật trừ định mức Cold Brew & cam vàng tươi cho 64 đơn.', reason: ['Khấu hao 16L nền Cold Brew ủ lạnh và 4.5kg cam tươi.', 'Báo bếp trung tâm tăng mẻ ủ Cold Brew cho ngày mai.', 'Không phát sinh thiếu hụt nguyên liệu.'] },
        { from: 'crm_lead', to: 'bi_lead', zone: 'kv4', text: 'Bước 5/5: Chốt báo cáo chiến dịch: ROI đạt 340%, doanh thu chiều +3.15 tr VNĐ!', reason: ['Chi phí ưu đãi thấp hơn nhiều so với doanh thu bán kèm bánh.', 'Thu hút thêm 19 khách hàng đăng ký hạng thành viên mới.', 'Lưu cấu hình chiến dịch làm mẫu cho các ngày trong tuần.'] }
      ]
    },
    iot: {
      name: 'Xử lý Lỗi Áp suất Máy Pha Espresso (5 bước)',
      steps: [
        { from: 'iot_lead', to: 'orch', zone: 'kv7', text: 'Bước 1/5: IoT phát hiện áp suất bơm máy Espresso #1 (CN Thủ Đức) tụt còn 7.5 bar!', reason: ['Cảm biến áp suất đọc 7.5 bar < chuẩn chiết xuất 8.8–9.2 bar.', 'Mô hình Bảo trì dự đoán ML đánh giá 87% nguy cơ kẹt van bơm.', 'Gửi cảnh báo khẩn về Trung tâm Điều hành Smart Coffee.'] },
        { from: 'orch', to: 'pos_lead', zone: 'kv2', text: 'Bước 2/5: Tự động định tuyến 100% đơn Espresso CN Thủ Đức sang máy #2.', reason: ['Ngắt nhận lệnh KDS trên máy #1 để tránh chiết xuất nhạt vị.', 'Phân bổ lại hàng đợi sang máy #2 với thời gian chờ chỉ +45s.', 'Thông báo tự động lên màn hình Barista tại quầy.'] },
        { from: 'iot_lead', to: 'qc_taste', zone: 'kv7', text: 'Bước 3/5: QC Hương Vị kiểm tra mẫu chiết xuất máy #2 -> Đạt chuẩn 27s / 93°C!', reason: ['Đo TDS và thời gian dòng chảy máy #2 ổn định 27 giây.', 'Xác nhận hương vị đồng nhất không ảnh hưởng trải nghiệm khách.', 'Cập nhật trạng thái chất lượng CN Thủ Đức: Xanh.'] },
        { from: 'orch', to: 'hr_lead', zone: 'kv6', text: 'Bước 4/5: Báo Cửa hàng trưởng & mở ticket kỹ thuật viên tới thay van trong 25p.', reason: ['Tự động gửi phiếu bảo trì kèm mã linh kiện van bơm áp suất.', 'Điều phối kỹ thuật viên khu vực Thủ Đức xác nhận tiếp nhận.', 'Không cần đóng cửa quầy hay hủy đơn khách.'] },
        { from: 'iot_lead', to: 'bi_lead', zone: 'kv4', text: 'Bước 5/5: Ghi nhận tiết kiệm 85% chi phí sự cố nhờ Bảo trì dự đoán IoT!', reason: ['Chi phí thay van dự phòng thấp hơn nhiều so với cháy bơm.', 'Bảo toàn 100% doanh thu ca sáng của CN Thủ Đức.', 'Cập nhật hồ sơ tuổi thọ thiết bị trên hệ thống.'] }
      ]
    },
    report: {
      name: 'Báo cáo Vận hành Cuối ngày 12 CN (4 bước)',
      steps: [
        { from: 'bi_lead', to: 'orch', zone: 'kv4', text: 'Bước 1/4: Tài chính BI chốt doanh thu toàn chuỗi 12 chi nhánh & biên lợi nhuận 68.8%.', reason: ['Tổng hợp 100% hóa đơn POS, App và giao đồ ăn từ 12 cửa hàng.', 'CN Quận 1 dẫn đầu doanh thu; Bạc Xỉu & Latte đứng Top 1–2.', 'Không phát hiện hóa đơn hủy hay thất thoát bất thường.'] },
        { from: 'inv_lead', to: 'orch', zone: 'kv3', text: 'Bước 2/4: Kho BOM chốt kiểm kê cuối ngày & tự động chốt đơn giao nguyên liệu 05:30 mai.', reason: ['Độ lệch giữa xuất kho và định mức BOM chỉ 0.28% (< ngưỡng 1%).', 'Lập phiếu xuất 45kg hạt Arabica & 120L sữa cho sáng mai.', 'Xác nhận đủ ly cốc và bao bì cho cả tuần.'] },
        { from: 'hr_lead', to: 'orch', zone: 'kv6', text: 'Bước 3/4: Nhân sự chốt công 54 Barista & công bố lịch ca sáng ngày mai.', reason: ['100% nhân sự chấm công đủ giờ, tốc độ ra món TB 2m14s.', 'Ghi nhận thưởng vượt KPI cho 4 chi nhánh đạt > 250 ly/ngày.', 'Gửi lịch ca tự động tới điện thoại nhân viên.'] },
        { from: 'orch', to: 'bi_lead', zone: 'kv1', text: 'Bước 4/4: AI Điều Phối hoàn tất Báo cáo Tổng hợp gửi Quản lý chuỗi Smart Coffee!', reason: ['Đóng gói báo cáo KPI 12 chi nhánh gồm Doanh thu, Kho, QC, Nhân sự.', 'Đề xuất 2 hành động tối ưu cho ngày mai (tăng mẻ Cold Brew).', 'Chuyển hệ thống sang chế độ giám sát tủ lạnh qua đêm.'] }
      ]
    }
  };

  function addWorkflowLog(fromId, toId, text, reason = null, nlpMeta = null) {
    const f = STAFF_MAP[fromId], t = STAFF_MAP[toId];
    const ts = new Date().toTimeString().slice(0, 8);
    const id = 'log_' + Math.random().toString(36).slice(2, 8);
    state.logs.unshift({ id, ts, fromName: f ? f.short : 'HQ', toName: t ? t.short : 'HQ', color: f ? f.color : '#0ea5e9', text, reason, nlpMeta });
    if (state.logs.length > 30) state.logs.pop();
    renderWorkflowLog();
  }

  // Send an agent physically walking across the 3D office corridor to interact with another agent!
  function sendAgentVisit(fromId, toId) {
    const f = STAFF_MAP[fromId], t = STAFF_MAP[toId];
    if (!f || !t || f.id === t.id || f.path) return;
    if (f.visit) return; // already walking
    const ang = Math.atan2(f.homeX - t.homeX, f.homeZ - t.homeZ);
    const stopX = Math.max(-16.5, Math.min(16.5, t.homeX + Math.sin(ang) * 1.45));
    const stopZ = Math.max(-10.5, Math.min(10.5, t.homeZ + Math.cos(ang) * 1.45));
    f.visit = { phase: 'to', tx: stopX, tz: stopZ, waitTimer: 2.1 };
    f.seated = false;
  }

  function triggerStepVisual(fromId, toId, zoneId, text, reason, delta, nlpMeta = null) {
    const f = STAFF_MAP[fromId], t = STAFF_MAP[toId];
    if (f && t) {
      f.status = '⚡ Xử lý';
      f.task = text.slice(0, 68) + (text.length > 68 ? '…' : '');
      f.history.unshift(text);
      if (f.history.length > 5) f.history.pop();

      state.packets.push({ fx: f.x, fz: f.z, tx: t.x, tz: t.z, t: 0, speed: 0.72, color: f.color });
      // Physically walk lead/sub-agent to collaborate for richer Multi-Agent 3D realism!
      if (f.id !== 'runner1' && Math.hypot(f.homeX - t.homeX, f.homeZ - t.homeZ) > 3.5) {
        sendAgentVisit(f.id, t.id);
      }
      setTimeout(() => { f.status = '✅ Xong'; renderRightSidebar(true); }, 2200);
      setTimeout(() => { f.status = '✨ Sẵn sàng'; renderRightSidebar(true); }, 5000);
    }
    if (zoneId && ZONE_MAP[zoneId]) {
      ZONE_MAP[zoneId].status = 'Đang xử lý';
      renderLeftSidebar();
      setTimeout(() => { ZONE_MAP[zoneId].status = 'Hoàn thành'; renderLeftSidebar(); }, 2200);
      setTimeout(() => { ZONE_MAP[zoneId].status = 'Hoạt động'; renderLeftSidebar(); }, 5200);
    }
    if (delta) {
      if (delta.cups) db.totalCups += delta.cups;
      if (delta.rev) db.revenueTr = +(db.revenueTr + delta.rev).toFixed(1);
    }
    addWorkflowLog(fromId, toId, text, reason, nlpMeta);
    renderRightSidebar(true);
    syncHITLBadges();
    const opsModal = document.getElementById('ops-modal');
    if (opsModal && !opsModal.classList.contains('hidden')) {
      renderOpsModalBody(true);
    }
  }

  function runWorkflow(wfKey) {
    // Clear any pending workflow timers
    state.wfTimers.forEach(clearTimeout);
    state.wfTimers = [];
    const wf = WORKFLOWS[wfKey];
    if (!wf) return;
    document.getElementById('dock-live-pill').textContent = `⚡ ${wf.name}`;
    wf.steps.forEach((st, idx) => {
      const tm = setTimeout(() => {
        triggerStepVisual(st.from, st.to, st.zone, st.text, st.reason, st.delta);
        if (st.hitlCheck && needsHITL(st.hitlCheck.level)) {
          queueHITLApproval({
            agent: st.from, target: st.to, zone: st.zone,
            level: st.hitlCheck.level, title: st.hitlCheck.title,
            risk: st.hitlCheck.risk, recommendation: st.hitlCheck.recommendation,
            reason: st.reason, payload: st.hitlCheck.payload
          });
        }
        if (idx === wf.steps.length - 1) {
          setTimeout(() => {
            document.getElementById('dock-live-pill').textContent = '✨ Smart Coffee HQ';
            state.wfTimers = [];
            state.autoTimer = 5.0;
          }, 2600);
        }
      }, idx * 1750);
      state.wfTimers.push(tm);
    });
  }
