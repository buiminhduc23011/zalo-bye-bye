# <img src="extension/icons/dbi-48.png" alt="DBI" width="36"> Zalo Bye Bye

Tiện ích Chrome cho Zalo Web tiếng Việt. Lọc nhóm và cộng đồng theo tên, xem lại danh sách và xác nhận một lần để rời trong im lặng. Đây là dự án độc lập, không do Zalo phát hành.

**[Tải Zalo Bye Bye cho Chrome (.zip)](https://github.com/buiminhduc23011/zalo-bye-bye/releases/latest/download/zalo-bye-bye.zip)** · [Các phiên bản](https://github.com/buiminhduc23011/zalo-bye-bye/releases) · [ZIP mã nguồn kèm tiện ích](https://github.com/buiminhduc23011/zalo-bye-bye/archive/refs/heads/main.zip)

## Cài đặt trên máy tính

1. Tải ZIP, giải nén vào một thư mục cố định. Không cần cài Node.js.
2. Nhập `chrome://extensions/` vào thanh địa chỉ Chrome. Bật **Chế độ dành cho nhà phát triển** (Developer mode).
3. Bấm **Tải tiện ích đã giải nén** (Load unpacked). Chọn thư mục **extension** chứa `manifest.json`.
4. Bấm biểu tượng mảnh ghép trên thanh công cụ rồi ghim **Zalo Bye Bye**. Bạn sẽ thấy biểu tượng DBI màu xanh.

Để cập nhật, giải nén bản mới thay vào đúng thư mục cũ, bấm nút tải lại của Zalo Bye Bye trong `chrome://extensions/` rồi làm mới tab Zalo. Giữ thư mục đã giải nén trong suốt thời gian sử dụng.

## Sử dụng

> **Lưu ý** Khi rời nhóm, bạn mất quyền xem lại lịch sử trò chuyện. Trưởng và phó nhóm vẫn có thể biết bạn rời. Hãy thử trước với một nhóm bạn thực sự muốn rời.

1. Mở [Zalo Web](https://chat.zalo.me/) và đăng nhập.
2. Mở **Danh bạ → Danh sách nhóm và cộng đồng** rồi bấm biểu tượng DBI trên thanh công cụ.
3. Quét danh sách rồi nhập `STI, Dự án A`. Khớp chuỗi con, giữ dấu tiếng Việt, không phân biệt hoa thường. Có thể dùng dấu phẩy, chấm phẩy hoặc xuống dòng. Để trống sẽ hiển thị tất cả. Sửa từ khóa sẽ xóa lựa chọn.
4. Chọn từng nhóm hoặc chọn tất cả kết quả. Xem lại trước khi xác nhận một lần cho cả lượt. Zalo sẽ xóa trò chuyện và bạn không thể xem lại tin nhắn. Trưởng và phó nhóm vẫn biết bạn rời. Tránh chọn nhóm bạn làm trưởng nhóm vì Zalo có thể tự chuyển quyền.
5. Giữ tab ở phía trước và không thao tác trên Zalo khi chạy. Dừng chỉ ngăn thao tác tiếp theo. Yêu cầu đã gửi không thể hoàn tác. Nếu bị dừng, kiểm tra hộp thoại còn mở, đóng thủ công và quét lại.

## Giới hạn

Từ bản 0.1.7, tiện ích nhận cả menu **Rời cộng đồng**. Theo [Zalo Help](https://help.zalo.me/huong-dan/chuyen-muc/tro-chuyen-nhom/tro-chuyen-cong-dong-them-ket-noi-them-quyen-rieng-tu/), cộng đồng mặc định rời trong im lặng. Khi không có công tắc, tiện ích chỉ áp dụng mặc định này nếu tự mở được menu đúng dòng và nhận ra nội dung xác nhận dành cho cộng đồng. Số thành viên không quyết định loại nhóm.

Nếu không tìm được lệnh rời và menu đã đóng, tiện ích bỏ qua mục đó, giữ dấu chọn và chạy tiếp. Nếu còn hộp thoại chưa rõ hoặc không xác minh được trạng thái im lặng, tiện ích dừng. Bảng chuyển sang trái trong lúc chạy và về bên phải khi kết thúc. Kiểm tra dòng kết quả để biết những mục bị bỏ qua.

Chỉ kiểm thử với DOM mô phỏng. Bộ nhận diện trong `src/zalo.ts` phụ thuộc vào cách Zalo hiển thị tên, menu và hộp thoại. Danh sách tải từng phần có thể thiếu nhóm. Chỉ phát hiện tên trùng trong phần đã quét. Nếu hộp thoại không ghi tên nhóm, tiện ích chỉ xử lý mẫu “Rời nhóm và xóa trò chuyện” khi đã tự mở menu từ dòng nhóm đã chọn và kiểm tra lại dòng đó. Khi không xác minh được nhóm hay công tắc im lặng, kể cả với cộng đồng, tiện ích dừng cả lượt. Không tự chặn thêm lại.

Tiện ích chạy trong tab khi bấm biểu tượng, không lưu danh sách nhóm hay gửi dữ liệu tới máy chủ riêng. Từ bản 0.1.4, khi không tìm thấy điều khiển trong hộp thoại chuẩn, tiện ích dùng quyền activeTab để chụp phần hiển thị của tab trong bộ nhớ. Chỉ vùng 112 × 60 pixel CSS cạnh nhãn im lặng được phân tích để kiểm tra màu và vị trí nút gạt. Không ghi ảnh ra đĩa hay gửi ảnh ra mạng.

Để kiểm tra, mở hộp thoại rời nhóm trên Zalo rồi bấm **Đọc công tắc đang mở (không rời)** trong tiện ích. So sánh kết quả khi công tắc tắt và khi tự bật. Bấm **Hủy** trên Zalo sau khi thử.

## Phát triển

Chạy `npm ci` rồi `npm test` với Chrome đã cài đặt. Lệnh test build lại `extension/panel.js` và thử giao diện trong trang cục bộ mô phỏng. Sau khi sửa mã, chạy `npm run build`, tải lại tiện ích và làm mới tab Zalo.
