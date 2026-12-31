NẾP | Quản lý nhà trọ • Node.js 24, SQLite
Giải nén vào thư mục riêng có quyền ghi. Cài Node.js 24. Windows chạy Start.bat hoặc mở terminal trong thư mục và chạy node server.mjs --import
Lần đầu ghi lại mật khẩu admin in trong cửa sổ. Giữ cửa sổ chạy, mở http://localhost:3000. Để tự đặt mật khẩu trước lần chạy đầu, đặt biến môi trường ADMIN_PASSWORD (ít nhất 10 ký tự).
--import chỉ nạp Trung Sơn khi chưa có nhà. Muốn bắt đầu trống, chạy node server.mjs không có --import.
Dữ liệu riêng tư trong trungson.json và nha.sqlite. Không đưa lên GitHub công khai. Sao lưu nha.sqlite khi đã tắt ứng dụng.
Chạy trên máy cá nhân theo mặc định. Để truy cập nhiều thiết bị cần máy chủ Node có ổ lưu bền vững, proxy HTTPS tới cổng 3000 và đặt SECURE=1. Chỉ phục vụ qua server.mjs, không phục vụ tĩnh thư mục dự án.
Admin thêm nhà kèm tài khoản hoặc vào Tài khoản để cấp / thu hồi quyền từng nhà. Muốn thay mật khẩu quản lý, thu hồi và tạo lại tài khoản.
Chọn tháng 12/2026 để xem số đã nhập. Chỉ nạp kỳ này, tên khách, ghi chú người ở cùng và cọc từ danh sách khách. Kiểm tra lại người ở cùng. Bổ sung thông tin liên hệ, hợp đồng, tạm trú và số tài khoản tại Phòng & khách và Cấu hình. KD1+A1 dùng đồng hồ nước thứ nhất, đồng hồ thứ hai tháng 12 bằng 0.
Chọn 01/2027, Điện nước, nhập đủ hai chỉ số nguyên từng phòng rồi Lưu & lập phiếu. Kiểm tra giá phòng, rác, xe, phí khác trước khi lập. Thu đủ tháng, không tự tính theo ngày. Khi thay khách hãy chốt kỳ cũ trước khi sửa khách.
Tổng quan → PNG để gửi thủ công. Thu tiền nhập tổng đã nhận lũy kế trong kỳ, không nhập riêng từng lần. Chọn 0 để hủy ghi nhận. Một hình thức thanh toán cho mỗi phiếu. Thu chi tính theo kỳ phiếu. Tiền cọc chỉ lưu thông tin. Không ghi lại tiền phòng trong Thu khác.
