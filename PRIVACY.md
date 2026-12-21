# Chính sách quyền riêng tư của Zalo Bye Bye

Áp dụng cho phiên bản 0.1.7, ngày 21/12/2026.

Zalo Bye Bye là tiện ích độc lập hỗ trợ lọc và rời các nhóm, cộng đồng do bạn chọn trên Zalo Web. Tiện ích chỉ chạy trên trang khi bạn bấm biểu tượng trên thanh công cụ.

## Dữ liệu được xử lý trên máy

- Tiện ích kiểm tra địa chỉ tab, đọc nội dung giao diện đang hiển thị để nhận diện tên nhóm, số thành viên, menu và hộp thoại. Từ khóa, danh sách nhóm và lựa chọn của bạn được giữ trong bộ nhớ để xử lý lượt hiện tại.
- Khi không đọc được trạng thái im lặng từ giao diện, tiện ích có thể chụp toàn bộ phần đang hiển thị của tab Zalo trong bộ nhớ. Ảnh có thể chứa thông tin cá nhân đang hiển thị. Tiện ích chỉ phân tích vùng 112 × 60 pixel CSS gần công tắc để nhận biết màu và vị trí nút gạt.
- Tiện ích sử dụng quyền `activeTab` để truy cập tạm thời tab bạn chọn và quyền `scripting` để chạy mã đi kèm trên Zalo Web.

## Lưu trữ và chia sẻ

Tiện ích không ghi ảnh, từ khóa hay danh sách nhóm vào ổ đĩa và không gửi những dữ liệu này tới nhà phát triển, dịch vụ phân tích hoặc quảng cáo. Dữ liệu không được bán. Ảnh được xử lý tạm thời trong bộ nhớ. Tải lại hoặc đóng tab để xóa trạng thái phiên của tiện ích.

Khi bạn xác nhận rời, tiện ích thao tác trên giao diện Zalo. Zalo tiếp nhận và xử lý yêu cầu của tài khoản bạn theo chính sách của Zalo. Thao tác có thể khiến bạn mất quyền xem lại tin nhắn. Quản trị viên vẫn có thể biết bạn đã rời.

## Quyền kiểm soát và liên hệ

Bạn có thể dừng lượt đang chạy, đóng tab hoặc gỡ tiện ích trong `chrome://extensions/`. Dừng không thu hồi yêu cầu đã gửi. Nếu có câu hỏi, hãy [mở vấn đề trên GitHub](https://github.com/buiminhduc23011/zalo-bye-bye/issues). Đây là kênh công khai, vui lòng không đăng nội dung trò chuyện, thông tin tài khoản hoặc tên nhóm riêng tư.
