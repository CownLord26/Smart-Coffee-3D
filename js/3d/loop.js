  // =========================================================================
  // 7. RENDER LOOP & AUTONOMOUS SIMULATION
  // =========================================================================
  function bindAndDraw(buf, count) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(LOC.aPos);
    gl.vertexAttribPointer(LOC.aPos, 3, gl.FLOAT, false, 40, 0);
    gl.enableVertexAttribArray(LOC.aNorm);
    gl.vertexAttribPointer(LOC.aNorm, 3, gl.FLOAT, false, 40, 12);
    gl.enableVertexAttribArray(LOC.aCol);
    gl.vertexAttribPointer(LOC.aCol, 4, gl.FLOAT, false, 40, 24);
    gl.drawArrays(gl.TRIANGLES, 0, count);
  }

  const AUTO_EVENTS = [
    { from: 'pos_lead', to: 'inv_lead', zone: 'kv2', text: 'POS đồng bộ 16 đơn cà phê sáng → Kho BOM tự động trừ 288g hạt Arabica.', reason: ['Tự động khớp mã món với công thức định lượng BOM.', 'Trừ tồn kho tức thời trên hệ thống chuỗi.', 'Tồn kho CN Quận 1 & Quận 3 đạt mức an toàn.'], delta: { cups: 6, rev: 0.36 } },
    { from: 'iot_lead', to: 'orch', zone: 'kv7', text: 'IoT Máy Pha báo cáo: 12/12 máy Espresso giữ chuẩn 9.0 bar · 93.1°C · Tủ sữa 3.8°C.', reason: ['Quét cảm biến MQTT toàn chuỗi chu kỳ 10 giây.', 'Không phát hiện tụt áp hay dao động nhiệt tủ lạnh.', 'Điểm chất lượng vận hành: 99.4%.'] },
    { from: 'crm_lead', to: 'pos_lead', zone: 'kv5', text: 'Chatbot CSKH chuyển 5 đơn đặt trước trên App Smart Coffee vào hàng đợi ưu tiên.', reason: ['Khách VIP Gold đặt trước lấy tại quầy trong 10 phút.', 'Tự động áp mã tích điểm thành viên & gửi KDS.', 'Tối ưu trải nghiệm không cần chờ tại quầy.'], delta: { cups: 5, rev: 0.32 } },
    { from: 'bi_lead', to: 'orch', zone: 'kv4', text: 'Tài chính BI cập nhật: Doanh thu chuỗi vượt +14.8% kế hoạch, Bạc Xỉu & Latte dẫn đầu.', reason: ['So sánh doanh thu lũy kế theo giờ với trung bình 30 ngày.', 'Biên lợi nhuận gộp giữ ổn định 68.8%.', 'Không có giao dịch hủy đơn bất thường.'] },
    { from: 'hr_lead', to: 'orch', zone: 'kv6', text: 'Ca Barista AI xác nhận 54/54 nhân sự đang trực đầy đủ tại 12 cửa hàng.', reason: ['Kiểm tra dữ liệu chấm công nhận diện khuôn mặt.', 'Thời gian ra món trung bình toàn chuỗi: 2m12s.', 'Chi phí nhân sự/doanh thu giữ dưới 18.2%.'] }
  ];

  let lastTs = performance.now();
  function animate(ts) {
    // Guard against negative dt on first frame / mobile throttled tabs!
    const rawDt = (Number(ts) - Number(lastTs)) / 1000;
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 0.016;
    lastTs = Number(ts) || lastTs;
    state.time += dt;

    // Move walking corridor agent & visiting collaborating agents safely!
    for (const s of STAFF) {
      if (Array.isArray(s.path) && s.path.length >= 2) {
        const len = s.path.length;
        const curT = Number.isFinite(s.pathT) ? s.pathT : 0;
        s.pathT = (((curT + dt * 0.24) % len) + len) % len;
        const i0 = Math.floor(s.pathT) % len;
        const i1 = (i0 + 1) % len;
        const f = s.pathT - Math.floor(s.pathT);
        const p0 = s.path[i0], p1 = s.path[i1];
        if (p0 && p1) {
          const dx = p1.x - p0.x, dz = p1.z - p0.z;
          s.x = p0.x + dx * f;
          s.z = p0.z + dz * f;
          // Local +Z faces world (-sin(rot), 0, cos(rot)), so negate dx!
          s.facing = Math.atan2(-dx, dz);
        }
      } else if (s.visit) {
        const v = s.visit;
        const speed = 3.8 * dt;
        if (v.phase === 'to' || v.phase === 'back') {
          const gx = v.phase === 'to' ? v.tx : s.homeX;
          const gz = v.phase === 'to' ? v.tz : s.homeZ;
          const dx = gx - s.x, dz = gz - s.z;
          const dist = Math.hypot(dx, dz);
          if (dist <= speed + 0.08) {
            s.x = gx; s.z = gz;
            if (v.phase === 'to') {
              v.phase = 'wait';
            } else {
              s.facing = s.homeFacing;
              s.seated = s.homeSeated;
              s.visit = null;
            }
          } else {
            s.x += (dx / dist) * speed;
            s.z += (dz / dist) * speed;
            // Align chibi eyes/front (+Z) with actual walking direction
            s.facing = Math.atan2(-dx, dz);
          }
        } else if (v.phase === 'wait') {
          v.waitTimer -= dt;
          if (v.waitTimer <= 0) v.phase = 'back';
        }
      }
    }

    // Update 3D Data Orbs
    for (let i = state.packets.length - 1; i >= 0; i--) {
      state.packets[i].t += dt * state.packets[i].speed;
      if (state.packets[i].t >= 1) state.packets.splice(i, 1);
    }

    // Autonomous office simulation every ~6.5s
    if (state.autoMode && state.wfTimers.length === 0) {
      state.autoTimer -= dt;
      if (state.autoTimer <= 0) {
        const ev = AUTO_EVENTS[state.autoIdx % AUTO_EVENTS.length];
        state.autoIdx++;
        triggerStepVisual(ev.from, ev.to, ev.zone, ev.text, ev.reason, ev.delta);
        state.autoTimer = 6.5;
      }
    }

    updateCamera(dt);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(0.68, 0.85, 0.97, 1.0); // Fresh Sunny Daylight Blue Sky!
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.uniformMatrix4fv(LOC.uMVP, false, cam.mvp);
    gl.uniform3fv(LOC.uCamPos, cam.eye);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    bindAndDraw(staticOpaqueBuf.buf, staticOpaqueBuf.count);

    const dynData = buildDynamicMesh();
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
    bindAndDraw(dynBuf, dynData.length / 10);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    bindAndDraw(staticGlassBuf.buf, staticGlassBuf.count);
    gl.depthMask(true);

    renderHUD();
    requestAnimationFrame(animate);
  }
