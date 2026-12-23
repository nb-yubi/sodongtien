# Quy tắc chung

- Trả lời bằng tiếng Việt.
- Hiển thị lệnh và hỏi trước khi cài gói, tạo môi trường hoặc ghi tệp cho vnstock.
- Không hỏi, đọc, in hay lưu API key. Người dùng tự nhập khóa trong terminal của họ.
- Không khuyến nghị mua, bán hay giữ một mã chứng khoán.

- Mỗi UI đều có 3 tầng, thống nhất tên gọi tầng trên cùng là thống kê, tầng giữa là tầng tra tìm, tầng cuối là tầng thao tác
- Tầng thống kê của mỗi UI đều khác nhau, nên khi có yêu cầu sửa ở UI nào thì chỉ tầng thống kê của UI đó thôi.
- Khi click chọn thao tác thêm mới, sửa ở giao diện nào nếu giao diện đó chưa save hoặc cancel bỏ qua thì user không được click sang menu khác để thao tác và có thông báo lỗi cho user biết. 
- Nếu dòng dữ liệu nào là được đồng bộ từ menu khác qua thì không được sửa, xóa, chỉ có icon mũi tên xổ xuống cho user xem chi tiết, mũi tên vấn đề ở vị trí giống vị trí của các dòng  
- Tất cả các menu, nếu user chọn tầng thao tác mà chỉ click icon mũi tên để xem dữ liệu chi tiết thì dữ liệu của tầng này không được chỉnh sửa.

# Ghi nhận lịch sử

- Mỗi yêu cầu của người dùng: tạo 1 tệp trong `docs/lich_su/` theo mẫu `YYYY-MM-DD_NN_slug.md`.
- Yêu cầu điều chỉnh UI phải ghi rõ thời gian, nội dung trước khi sửa và sau khi sửa (chép nguyên đoạn HTML/CSS cũ và mới).
- Làm xong: cập nhật mục lục trong `docs/lich_su/README.md`.
- Đọc `docs/lich_su/README.md` để biết quy ước và mẫu đầy đủ.

# Đọc thêm khi cần

- Làm giao diện: đọc `DESIGN.md` và làm theo.
- Cài đặt, cập nhật, gỡ lỗi hoặc viết mã dùng `vnstock`: đọc `docs/vnstock.md` trước.
- Việc khác: không cần đọc `docs/vnstock.md`.
