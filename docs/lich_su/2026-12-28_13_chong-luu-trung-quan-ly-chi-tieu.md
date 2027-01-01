# Quản Lý Chi Tiêu — chặn lưu trùng khi bấm Save lần nữa

- **Thời gian:** 2026-12-28 20:12
- **Loại:** Sửa lỗi / logic lưu dữ liệu
- **Tệp liên quan:** `static/expense.js`, `chitieu.py`, `templates/quanlychitieu.html`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> bạn kiểm tra xem tại sao lưu 2 dòng, nếu đã nhấn save rồi thì không cho save nữa

(Kèm ảnh chụp danh sách chi tiêu cho thấy một khoản bị lặp 2 dòng.)

## 1. Nguyên nhân

- `luuForm()` trong `static/expense.js` chỉ disable nút `#ef-save` trong lúc chờ nhưng không chặn sự kiện `submit` lặp lại (bấm Enter / gọi submit khi mạng chậm): form vẫn gửi thêm request tạo mới.
- Sau khi lưu thành công, chuỗi `.then(function () { $('#ef-save').disabled = false; })` mở khóa nút ngay, trong khi drawer còn đang đóng 200ms; người dùng bấm/Enter thêm lần nữa sẽ tạo request thứ hai.
- Client không gửi `id` cố định cho một lần thêm mới, nên mỗi request POST server tự sinh `uuid.uuid4()` mới → ghi thành 2 dòng riêng biệt.
- Backend `api_them()` không kiểm tra trùng theo `id` gửi lên.

Dữ liệu thực tế lúc kiểm tra (21 dòng `expense_transactions` của `pb.ngocbich`) có 2 nhóm trùng:
- `Nước xả vải` — 22/12, 189.550 ₫, Thẻ tín dụng: tạo lúc 20:01:25 và 20:01:30 (cách 5 giây).
- `Siêu thị Aeon` — 23/12, 1.331.900 ₫, Mua sắm, Thẻ tín dụng: bản gốc 23/12 và bản tạo lại 28/12 20:04.

## 2. Nội dung trước khi sửa

Trích đoạn `static/expense.js`:

```js
  function dongDrawer() {
    var drawer = $('#expense-drawer');
    drawer.classList.remove('is-open');
    setTimeout(function () { drawer.hidden = true; }, 200);
    state.editingId = null;
    state.editingLinkedCash = null;
  }

  function luuForm(e) {
    e.preventDefault();
    var du = {
      id: $('#ef-id').value || undefined,
      ...
    };
    ...
    var laSua = !!state.editingId;
    var url = laSua ? API.records + '/' + encodeURIComponent(state.editingId) : API.records;

    $('#ef-save').disabled = true;
    $('#ef-hint').textContent = 'Đang lưu…';
    $('#ef-hint').className = 'form-hint';

    goiAPI(url, { method: laSua ? 'PATCH' : 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) return hienLoi(kq.error || 'Không lưu được.');
      toast(laSua ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch <b>' + esc(du.title) + '</b>.', 'ok');
      dongDrawer();
      baoNguonTienNapLai();
      nap();
      baoThayDoiDuLieu();
    }).catch(function (err) {
      hienLoi(err.message);
    }).then(function () { $('#ef-save').disabled = false; });
  }
```

Trích đoạn `chitieu.py`:

```python
@bp.route("/api/records", methods=["POST"])
@phanquyen.yeu_cau_quyen("expense-manager", "create")
def api_them():
    try:
        row = chuan_bi_ghi(request.get_json(silent=True) or {}, doc_cau_hinh())
        row = phanquyen.gan_chu(row, BANG)
        res = supabase.table(BANG).insert(row).execute()
        dong_bo_hai_chieu()
        return jsonify({"ok": True, "record": _chuan_hoa(res.data[0])})
```

Trích đoạn `templates/quanlychitieu.html`:

```html
<script src="{{ url_for('static', filename='expense.js') }}?v=202612260030"></script>
```

## 3. Nội dung sau khi sửa

Trích đoạn `static/expense.js`:

```js
    editingId: null,
    editingLinkedCash: null,
    maThemMoi: null,
    dangLuu: false,
```

```js
  function dongDrawer(boQuaKhoa) {
    if (state.dangLuu && boQuaKhoa !== true) return;
    var drawer = $('#expense-drawer');
    drawer.classList.remove('is-open');
    setTimeout(function () { drawer.hidden = true; }, 200);
    state.editingId = null;
    state.editingLinkedCash = null;
    state.maThemMoi = null;
  }

  function moLaiNutLuu() {
    state.dangLuu = false;
    var nut = $('#ef-save');
    if (nut) nut.disabled = false;
  }

  function luuForm(e) {
    e.preventDefault();
    if (state.dangLuu) return; // chặn bấm/Enter lần nữa khi đang lưu gây ghi trùng
    ...
    var laSua = !!state.editingId;
    if (!laSua) {
      if (!state.maThemMoi) state.maThemMoi = taoMaYeuCau();
      du.id = state.maThemMoi;
    }
    var url = laSua ? API.records + '/' + encodeURIComponent(state.editingId) : API.records;

    state.dangLuu = true;
    $('#ef-save').disabled = true;
    $('#ef-hint').textContent = 'Đang lưu…';
    $('#ef-hint').className = 'form-hint';

    goiAPI(url, { method: laSua ? 'PATCH' : 'POST', body: JSON.stringify(du) }).then(function (kq) {
      if (!kq.ok) {
        moLaiNutLuu();
        hienLoi(kq.error || 'Không lưu được.');
        return;
      }
      // Giữ khóa cho tới khi drawer đóng hẳn / form mới được mở, tránh Enter hoặc bấm lần nữa sinh dòng trùng.
      toast(laSua ? 'Đã cập nhật giao dịch.' : 'Đã thêm giao dịch <b>' + esc(du.title) + '</b>.', 'ok');
      dongDrawer(true);
      baoNguonTienNapLai();
      nap();
      baoThayDoiDuLieu();
    }).catch(function (err) {
      moLaiNutLuu();
      hienLoi(err.message);
    });
  }
```

Trích đoạn `chitieu.py`:

```python
@bp.route("/api/records", methods=["POST"])
@phanquyen.yeu_cau_quyen("expense-manager", "create")
def api_them():
    try:
        du_lieu = request.get_json(silent=True) or {}
        # Chống ghi trùng khi client gửi lại cùng một yêu cầu tạo mới (bấm Save/Enter lần nữa, mạng chậm).
        ma_gui = str(du_lieu.get("id") or "").strip()
        if ma_gui:
            da_co = (
                phanquyen.loc_chu(supabase.table(BANG).select("*"), BANG)
                .eq("id", ma_gui)
                .limit(1)
                .execute()
                .data
            )
            if da_co:
                return jsonify({"ok": True, "record": _chuan_hoa(da_co[0]), "trung": True})
        row = chuan_bi_ghi(du_lieu, doc_cau_hinh())
        row = phanquyen.gan_chu(row, BANG)
        res = supabase.table(BANG).insert(row).execute()
        dong_bo_hai_chieu()
        return jsonify({"ok": True, "record": _chuan_hoa(res.data[0])})
```

Trích đoạn `templates/quanlychitieu.html`:

```html
<script src="{{ url_for('static', filename='expense.js') }}?v=202612282010"></script>
```

## 4. Thay đổi chi tiết

| Hạng mục | Trước | Sau |
|---|---|---|
| Chặn gửi lặp khi đang lưu | Chỉ disable nút Save | Khóa `state.dangLuu`, chặn mọi `submit`/Enter lặp |
| Mở khóa sau khi lưu | Mở nút Save ngay khi request xong, trước khi drawer đóng | Giữ khóa tới khi drawer đóng hẳn; chỉ mở khi lưu lỗi hoặc mở form mới |
| Mã bản ghi khi thêm mới | Server tự sinh UUID mỗi lần POST | Client sinh UUID cố định cho một lần thêm mới và gửi kèm `id` |
| Backend chống trùng | Insert mù quáng | Nếu `id` đã tồn tại thuộc user → trả bản ghi cũ (`trung: true`), không insert thêm |
| Cache JS | `expense.js?v=202612260030` | `expense.js?v=202612282010` |

## 5. Kiểm chứng

- `node --check static/expense.js` và `python -m py_compile chitieu.py` đạt; `git diff --check` sạch.
- Đã khởi động lại server Flask để nạp `chitieu.py` (PID mới 21476, `/login` trả 200).
- Trình duyệt headless (session `pb.ngocbich`, 1440×1000), chặn và làm chậm POST 1,2 giây:
  - Bấm Save lần đầu, sau đó gọi thêm `requestSubmit()` 2 lần khi request đang chạy và 1 lần sau khi drawer đóng: chỉ có 1 request POST từ giao diện, database chỉ tạo 1 dòng.
  - Gửi lại đúng payload/cùng `id` qua API: trả `200`, `ok: true`, `trung: true`; database vẫn chỉ 1 dòng.
  - Không có lỗi console/request. Bản ghi test đã được xóa sạch khỏi database.

## 6. Ghi chú / việc còn lại

- Hai cặp dòng trùng cũ trong dữ liệu (`Nước xả vải` 22/12 và `Siêu thị Aeon` 1.331.900 ₫ ngày 23/12) chưa xóa vì là dữ liệu thật của người dùng; cần xác nhận trước khi xóa bản dư.
