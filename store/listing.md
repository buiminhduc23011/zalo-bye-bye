# Zalo Bye Bye

## Mô tả trên Chrome Web Store

Lọc danh sách nhóm và cộng đồng trên Zalo Web theo từ khóa, chọn các nhóm muốn rời rồi xem lại trước khi xác nhận một lần cho cả lượt.

1. Mở Zalo Web bằng tiếng Việt và vào Danh bạ → Danh sách nhóm và cộng đồng.
2. Bấm biểu tượng DBI của Zalo Bye Bye rồi chọn Quét danh sách nhóm.
3. Nhập các cụm từ cách nhau bằng dấu phẩy hoặc xuống dòng. Ví dụ, “Khóa học, Dự án” sẽ tìm các nhóm chứa một trong hai cụm từ.
4. Kiểm tra các nhóm đã chọn, xác nhận và giữ tab ở phía trước cho đến khi hoàn tất.

Tiện ích kiểm tra chế độ im lặng trước khi xác nhận rời nhóm. Cộng đồng mặc định rời trong im lặng. Quản trị viên vẫn có thể biết bạn rời. Bạn có thể mất quyền xem lại tin nhắn. Nút Dừng chỉ ngăn các thao tác tiếp theo.

Nếu cần để nhận diện công tắc, tiện ích chụp phần đang hiển thị của tab Zalo trong bộ nhớ và phân tích vùng nhỏ quanh nút gạt. Ảnh và danh sách nhóm được xử lý trên máy, không được lưu vào tệp hay gửi cho nhà phát triển.

Tiện ích độc lập, không do Zalo phát hành. Giao diện Zalo thay đổi có thể làm gián đoạn thao tác.

## Thông tin dành cho nhà phát hành

- Chọn **Free** và **Public** trong Distribution.
- Tải lên `zalo-bye-bye-store.zip`. Tải ảnh `screenshot.png` và `small-promo.png` riêng trong Store listing.
- Chính sách quyền riêng tư tại https://github.com/buiminhduc23011/zalo-bye-bye/blob/main/PRIVACY.md
- Hỗ trợ tại https://github.com/buiminhduc23011/zalo-bye-bye/issues
- Mục đích duy nhất là giúp người dùng chọn và rời nhóm, cộng đồng trên Zalo Web trong im lặng.
- Quyền activeTab cho phép truy cập tạm thời tab người dùng chọn, kiểm tra địa chỉ và chụp phần hiển thị để nhận biết công tắc im lặng khi cần.
- Quyền scripting dùng để đưa bảng điều khiển và mã xử lý cục bộ vào tab chat.zalo.me sau khi người dùng bấm biểu tượng.
- Mã thực thi được đóng gói trong tiện ích. Không tải mã từ xa.
- Dữ liệu xử lý cục bộ gồm nội dung trang, tên nhóm, lựa chọn, địa chỉ tab và ảnh chụp tạm thời có thể chứa nội dung riêng tư. Đối chiếu các mục khai báo thực tế trên trang Privacy trước khi gửi.

## Reviewer instructions

Use a test Zalo account with disposable groups. Set Zalo Web to Vietnamese. Open Contacts → Groups and communities, click the extension, then select “Quét danh sách nhóm”. Enter a group name, select a result and click “Rời trong im lặng” to preview. Use “Quay lại” to cancel. The final red confirmation initiates real departures and can remove access to chat history. Use only test groups for this step.
