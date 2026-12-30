# Smart Coffee 3D

Mô phỏng và quản lý quán cà phê 3D chạy trên trình duyệt (WebGL thuần, không cần cài đặt).

## Cách chạy

Giải nén rồi nhấp đúp `index.html`. Không cần server. Khi chép hoặc nén, giữ nguyên cả thư mục `smart-coffee-3d`.

## Tính năng chính

- **Khách tại quán:** tự đi vào, ngồi bàn (6 bàn trong nhà, 6 bàn vỉa hè), được pha chế và phục vụ.
- **Thanh toán:** uống xong, khách chọn ngẫu nhiên một trong ba cách:
  1. Ra quầy bar trả tiền.
  2. Ngồi tại bàn gọi nhân viên ra thu.
  3. Để tiền trên bàn rồi về, phục vụ ra lấy sau.
- **Số tiền bay lên:** khi nhận tiền, số tiền của đơn hiện trên đầu nhân viên (cả khi shipper lấy hàng).
- **Shipper GrabFood / ShopeeFood:** tự đến hoặc đến theo đơn tạo tay, chờ pha xong rồi lấy hàng.
- **Nhập kho:** xe tải xếp hàng, nhân viên kho dỡ vào kho.
- **Thanh menu:** Mang đi, Pha chế, Thực đơn, Kho, Báo cáo, Ca làm, Tuyển NV.

## Điều khiển

| Thao tác | Tác dụng |
|---|---|
| `W A S D` hoặc phím mũi tên | Di chuyển nhân vật |
| `Shift` | Chạy nhanh |
| `E` | Tương tác khi đứng gần |
| `Esc` | Thoát chế độ đi bộ |
| Kéo chuột | Xoay góc nhìn |
| Nút góc dưới phải | Đổi góc nhìn: 3D, từ trên, chính diện, nhân vật, đi bộ |

## Cấu trúc thư mục

```
smart-coffee-3d/
├── index.html                 Khung giao diện, nạp CSS và JS
├── README.md
├── css/
│   └── styles.css             Toàn bộ giao diện (sáng/tối)
└── js/
    ├── core/                  Nền tảng
    │   ├── 01-data.js             Dữ liệu khu vực, nhân sự, kho
    │   ├── 02-workflow.js         Trạng thái và quy trình
    │   └── 03-webgl-engine.js     Bộ vẽ WebGL, va chạm
    ├── world/                 Thế giới 3D
    │   ├── 04-city.js             Khu phố, xe cộ, động vật
    │   ├── 05-cafe-scene.js       Quán, bàn ghế, cửa ra vào
    │   ├── 06-pathfinding.js      Tìm đường A*
    │   └── 07-dynamic-mesh.js     Nhân vật và vật thể chuyển động
    ├── view/                  Hiển thị và điều khiển
    │   ├── 08-camera-hud.js       Camera, di chuyển, chữ 2D
    │   └── 09-render-controls.js  Vòng lặp vẽ, chuột
    ├── ui/                    Giao diện nghiệp vụ
    │   ├── 10-sidebars.js
    │   ├── 11-hitl.js             Duyệt thao tác (human-in-the-loop)
    │   ├── 12-nlp-commands.js     Lệnh tiếng Việt, nhật ký
    │   └── 13-ops-modal.js        Bảng nghiệp vụ 8 tab
    ├── shop/                  Vận hành quán
    │   ├── 14-fulfillment.js      Pha chế, phục vụ, thanh toán, shipper, xe tải
    │   └── 15-shop-management.js  Đơn hàng, thực đơn, ca làm, tuyển dụng
    └── 16-boot.js             Gắn sự kiện, khởi động
```

## Lưu ý khi sửa code

- Số ở đầu tên file là **thứ tự nạp**. Các file dùng chung biến toàn cục, nên đừng đổi thứ tự trong `index.html`.
- Thêm file mới thì khai báo thêm thẻ `<script>` trong `index.html`, đặt trước `16-boot.js`.
- Không dùng `import` / `export`, để mở trực tiếp bằng `file://` vẫn chạy.

## Dữ liệu lưu

Thực đơn, tồn kho, nhân viên đã thuê và ca làm được lưu trong `localStorage` của trình duyệt trên máy đang dùng. Khi tải lại trang, đơn đã pha xong được tính là đã giao và thu tiền, đơn chưa pha xong bị bỏ.

Muốn đưa về ban đầu, xóa dữ liệu trang web trong cài đặt trình duyệt.
