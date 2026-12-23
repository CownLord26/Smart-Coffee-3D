# ☕ Smart Coffee 3D – Văn phòng AI Multi-Agent cho chuỗi cà phê

Bản mô phỏng việc điều hành chuỗi 12 cửa hàng cà phê trong một văn phòng 3D chạy trên trình duyệt. Người quản lý quan sát các AI Agent làm việc, ra lệnh bằng tiếng Việt và phê duyệt những quyết định quan trọng.

> **Lưu ý:** dữ liệu, AI Agent và IoT đều là **giả lập**. Lệnh tiếng Việt được hiểu bằng dò từ khóa, không dùng mô hình ngôn ngữ.

![Giao diện chính](images/giao-dien.png)

## Mục lục
1. [Bài toán](#bài-toán) · 2. [Tính năng](#tính-năng) · 3. [Cách chạy](#cách-chạy) · 4. [Hướng dẫn sử dụng](#hướng-dẫn-sử-dụng) · 5. [Cấu trúc](#cấu-trúc) · 6. [Hạn chế](#hạn-chế-và-hướng-phát-triển)

## Bài toán
Chuỗi nhiều cửa hàng phải theo dõi đơn hàng, tồn kho, doanh thu, khuyến mãi, ca làm và máy pha cùng lúc. Sản phẩm minh họa cách gom các việc này về một màn hình, có AI hỗ trợ và con người giám sát.

## Tính năng

### 1. Digital Twin 3D – 7 khu vực
| Khu | Tên | AI Agent chính |
|---|---|---|
| KV 1 | Trung tâm Điều hành | Điều Phối |
| KV 2 | Quầy Bar & POS | POS & Barista |
| KV 3 | Kho Hạt & Cung Ứng | Kho BOM |
| KV 4 | Doanh Thu & Giá Vốn | Tài Chính BI |
| KV 5 | CSKH & Khuyến Mãi | CSKH CRM |
| KV 6 | Ca Barista & Nhân Sự | Ca Barista |
| KV 7 | IoT Máy Pha & QC | IoT & QC |

### 2. Multi-Agent
Có 18 Agent/nhân sự số, gồm 7 Agent chính và 11 Agent hỗ trợ. Các Agent đi sang khu khác khi phối hợp công việc.

### 3. AI Skills – 21 kỹ năng
| Khu | Kỹ năng |
|---|---|
| KV 1 | Điều phối tác vụ, Giờ cao điểm, Báo cáo 12 chi nhánh |
| KV 2 | Đồng bộ đơn đa kênh, Gom mẻ Espresso, Gợi ý combo |
| KV 3 | Trừ kho định mức (BOM), Tạo đơn nhập (Auto-PO), Điều chuyển kho |
| KV 4 | Phân tích doanh thu, Kiểm soát giá vốn, Phát hiện thất thoát |
| KV 5 | Chatbot đặt món, Loyalty & voucher, Flash Sale |
| KV 6 | Xếp ca, Điều động dự phòng, Chấm công & thưởng |
| KV 7 | Giám sát máy pha, Bảo trì dự đoán, Kiểm định chuẩn vị |

Mỗi skill có mức quyền: **L1** (chủ duyệt), **L2** (giới hạn), **L3** (tự động).

### 4. Luồng phối hợp
| Luồng | Số bước |
|---|---|
| Xử lý đơn cao điểm | 5 |
| Bổ sung hạt Arabica & Auto-PO | 5 |
| Flash Sale 14h–16h | 5 |
| Lỗi áp suất máy pha | 5 |
| Báo cáo cuối ngày | 4 |

### 5. Human-in-the-loop
Đề xuất quan trọng (nhập hàng, chạy khuyến mãi) được đưa vào hàng chờ để **duyệt** hoặc **từ chối**, kèm ghi chú. Có 3 chính sách: duyệt mức L1, duyệt mức L1 và L2, hoặc tự động.

## Cách chạy
1. Tải về (*Code › Download ZIP*) và giải nén.
2. Mở `index.html` bằng Chrome hoặc Edge.

Không cần cài đặt hay máy chủ. Trình duyệt cần hỗ trợ WebGL.

## Hướng dẫn sử dụng

### Ra lệnh ở ô dưới cùng
| Câu lệnh | Kết quả |
|---|---|
| `Đặt 2 ly bạc xỉu không đường` | Tạo đơn và trừ kho |
| `Nhập 50kg Arabica` | Tạo đề xuất nhập hàng, chờ duyệt |
| `Huỷ flash sale` | Dừng chiến dịch |
| `Kiểm tra tồn kho` | Báo số lượng tồn |
| `Đừng tạo đơn nào cả` | Nhận ra phủ định, không thực thi |

### Điều khiển góc nhìn
- Chọn **Toàn cảnh**, **Trên xuống** hoặc **Chính diện**.
- Chọn **Đi bộ** để tham quan bằng phím `W A S D` hoặc mũi tên, giữ `Shift` để đi nhanh.

### Kịch bản demo gợi ý
1. Giới thiệu toàn cảnh và 7 khu.
2. Đặt một đơn bằng tiếng Việt.
3. Nhập hàng, mở **Duyệt** và phê duyệt.
4. Chạy một luồng phối hợp.
5. Mở **Nghiệp vụ** xem kho và doanh thu.

## Cấu trúc
| File | Nội dung |
|---|---|
| `index.html` | Khung giao diện |
| `css/style.css` | Kiểu dáng |
| `js/utils.js` | Hàm dùng chung |
| `js/data.js` | Khu vực, nhân sự, skills, số liệu |
| `js/workflow.js` | Luồng phối hợp Agent |
| `js/engine.js` | Lõi vẽ WebGL |
| `js/scene.js` | Mô hình 3D |
| `js/camera-hud.js` | Camera và nhãn nổi |
| `js/render-loop.js` | Vòng lặp hoạt họa |
| `js/controls.js` | Điều khiển và góc nhìn |
| `js/sidebars.js` | Hai bảng bên |
| `js/hitl-skills.js` | Duyệt đề xuất, chạy skill |
| `js/nlp.js` | Hiểu lệnh tiếng Việt |
| `js/ops-modal.js` | Cửa sổ nghiệp vụ |
| `js/main.js` | Gắn sự kiện, khởi động |


Các file JavaScript được nạp theo thứ tự trong `index.html`, không nên đổi chỗ.

**Công nghệ:** HTML, CSS, JavaScript thuần và WebGL.

## Hạn chế và hướng phát triển
| Hạn chế hiện tại | Hướng phát triển |
|---|---|
| Dữ liệu mất khi tải lại trang | Thêm cơ sở dữ liệu |
| Hiểu lệnh bằng từ khóa | Tích hợp mô hình ngôn ngữ |
| Cảm biến IoT giả lập | Kết nối thiết bị thật |
| Chưa có đăng nhập | Phân quyền theo vai trò |

## Thực hiện
| Họ tên | Lớp | Phần việc |
|---|---|---|
| [Họ tên] | [Lớp] | [Phần việc] |

## Video demo
[Dán link video]
