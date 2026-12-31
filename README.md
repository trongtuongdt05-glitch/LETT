# LETT • GitHub + Vercel + Supabase

1. Tạo một project Supabase riêng. Vào SQL Editor, mở setup.sql, dán toàn bộ rồi Run. Kiểm tra Data API được bật và schema public được phục vụ. Bảng nep chỉ cho phép backend dùng khóa đặc quyền. Không tắt RLS.
2. Đưa nội dung ZIP mã nguồn vào gốc repo GitHub. Phải thấy api/, public/, package.json, vercel.json cùng cấp. Giữ riêng file dữ liệu khách và mọi khóa. Không tải ZIP bản chạy Windows lên GitHub.
3. Vercel → Add New Project → Import repo. Chọn Other, Root Directory là thư mục có package.json. Không cần lệnh build. Output là public theo vercel.json.
4. Thêm Environment Variables cho Production trước khi Deploy.
   - SUPABASE_URL là Project URL dạng https://xxxxx.supabase.co
   - SUPABASE_SERVICE_ROLE_KEY là Secret key sb_secret_... hoặc khóa legacy service_role trong Project Settings → API Keys. Không dùng anon hoặc publishable.
   - ADMIN_PASSWORD là mật khẩu riêng từ 12 ký tự, không có khoảng trắng đầu/cuối. Đổi biến và redeploy để thay mật khẩu.
5. Mở URL HTTPS của Vercel, đăng nhập admin. Chọn Nhập dữ liệu → trungson.json trên máy. Xác nhận 22 phòng và kiểm tra tháng 12/2026. Nếu đã sử dụng bản Windows và có thay đổi trong SQLite thì file JSON ban đầu chưa có các thay đổi ấy.
6. Cấu hình thông tin chuyển khoản trước khi lập phiếu mới. Chọn tháng 01/2027, nhập điện nước, lưu và tải PNG. Thử A2 với 17,167 và 768 sẽ ra 5,942,900 đ. Nút Thu tiền nhập tổng đã nhận lũy kế trong kỳ.
7. Thêm nhà và tài khoản hoặc tạo tại Tài khoản. Dùng cửa sổ ẩn danh để kiểm tra quyền. Quản lý có quyền sửa toàn bộ nhà được cấp.
8. Sao lưu cơ sở dữ liệu định kỳ. Bản này lưu danh sách nhà chung trong một bản ghi cho quy mô nhỏ. Không dùng cùng cơ sở dữ liệu thật cho bản Preview. Nếu gặp lỗi cấu hình, kiểm tra biến và chạy lại Deploy. Không chia sẻ khóa qua ảnh chụp.

## Nâng cấp V2 lên LETT V3
Nếu đã triển khai V2, chỉ thay public/index.html. Giữ nguyên api/nep.js và bảng nep để kết nối dữ liệu cũ. Không cần chạy SQL hay nhập lại nhà.
Điện nước → chọn tháng và năm → nhập số điện, số nước mới của các phòng muốn chốt. Lưu và lập phiếu trước khi tải PNG. Ngày hiển thị dd/mm/yyyy, giờ Việt Nam HH:mm. Kỳ chỉ có tháng hiển thị MM/yyyy.
