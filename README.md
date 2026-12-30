# Báo cáo kênh FB - Lazychef

Trang tĩnh chạy trên GitHub Pages, không cần build.

## Cấu trúc

- `index.html`: khung trang (menu, thanh lọc, chân trang)
- `assets/css/`, `assets/img/`: giao diện và logo
- `js/config.js`: Cấu hình: ngưỡng, sản phẩm, tài khoản
- `js/core/utils.js`: Hàm tiện ích và định dạng
- `js/core/theme.js`: Giao diện sáng / tối
- `js/core/state.js`: Trạng thái dùng chung
- `js/core/accounts.js`: Bộ lọc tài khoản quảng cáo
- `js/core/data.js`: Nạp dữ liệu, khoảng thời gian, cộng gộp
- `js/components/metric-cards.js`: Thẻ chỉ số
- `js/pages/overview.js`: Báo cáo tổng kênh
- `js/pages/campaigns.js`: Báo cáo chiến dịch
- `js/pages/revenue/revenue.js`: Báo cáo doanh thu (trang)
- `js/pages/revenue/cost-tables.js`: Chi phí / doanh thu theo sản phẩm, danh mục
- `js/pages/revenue/revenue-charts.js`: Biểu đồ và bảng doanh thu
- `js/pages/kpi.js`: Tiến độ KPI
- `js/pages/refunds.js`: Báo cáo hoàn hủy
- `js/pages/content.js`: Báo cáo content
- `js/pages/channel-cost/channel-cost.js`: Báo cáo chi phí kênh
- `js/pages/channel-cost/report-pdf.js`: Xuất báo cáo PDF
- `js/core/render.js`: Vẽ lại toàn bộ khi đổi bộ lọc
- `js/core/router.js`: Menu trái, chuyển trang
- `js/app.js`: Khởi động ứng dụng
- `data.json`: dữ liệu do workflow tạo (không sửa tay)
- `fetch_data.py`, `.github/workflows/update.yml`: lấy dữ liệu

## Lưu ý khi sửa

- Các file JS dùng chung phạm vi toàn cục, thứ tự `<script>` trong `index.html` là bắt buộc.
- Sau khi sửa file JS/CSS, tăng số `?v=` trong `index.html` để trình duyệt tải bản mới.
