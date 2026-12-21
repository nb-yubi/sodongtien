# Bỏ hạn mức ngân sách tháng ở Chi tiêu; Ngân sách còn lại lấy từ Nguồn tiền (mục đích Chi tiêu)

- **Thời gian:** 2026-12-21 10:51
- **Loại:** Điều chỉnh UI / Dữ liệu
- **Tệp liên quan:** `chitieu.py`, `static/expense.js`, `static/expense.css`, `templates/quanlychitieu.html`, `templates/sodautu.html`, `docs/3.quanlychitieu.md`, `tests/test_rut_tien_co_phieu.py`
- **Trạng thái:** Hoàn tất

## Yêu cầu (nguyên văn)

> menu quản lý chi tiêu điều chỉnh
> Bỏ thông tin hạn mức ngân sách tháng
> ngân sách còn lại lấy từ menu nguồn tiền , mục dành cho chi tiêu

## 1. Nội dung trước khi sửa

- Menu Chi tiêu có khối **Hạn mức ngân sách tháng** (ô nhập hạn mức, nút Cập nhật, Đã chi/Còn lại), thanh trái **Đã dùng ngân sách** và KPI **Ngân sách còn lại** đều tính theo hạn mức lưu ở bảng `expense_monthly_budgets` (mặc định 25.000.000 ₫).
- `templates/quanlychitieu.html` — khối hạn mức tháng:

```html
        <article class="panel">
          <div class="panel__head">
            <h2 class="panel__title">Hạn mức ngân sách tháng</h2>
            <span class="panel__hint" id="budget-month-label">—</span>
          </div>
          <div class="panel__body">
            <form id="budget-form" class="budget-form" autocomplete="off">
              <div class="field">
                <label for="budget-input">Hạn mức (VNĐ)</label>
                <input id="budget-input" type="text" inputmode="numeric" data-so="1" data-thap-phan="0" placeholder="25.000.000">
              </div>
              <div class="budget-form__row">
                <button class="btn btn--primary btn--sm" type="submit">Cập nhật</button>
                <span class="form-hint" id="budget-hint"></span>
              </div>
            </form>
            <dl class="budget-summary">
              <div><dt>Đã chi</dt><dd id="budget-spent">0 ₫</dd></div>
              <div><dt>Còn lại</dt><dd id="budget-left">0 ₫</dd></div>
            </dl>
          </div>
        </article>
```

```html
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong hạn mức</span></div>
```

```html
      <div class="budget-meter__bar" role="img" aria-label="Tỷ lệ chi tiêu so với hạn mức tháng">
        <span id="rail-budget-bar"></span>
      </div>
```

- `static/expense.js` — lấy hạn mức từ `state.budgets`/`ngan_sach_mac_dinh`, KPI và rail dùng `nganSachCua(thangNganSach())`, có form lưu hạn mức gọi `/api/budget`:

```javascript
  function nganSachCua(thang) {
    var b = state.budgets[thang];
    return b && so(b) > 0 ? so(b) : so(state.meta.ngan_sach_mac_dinh || 25000000);
  }
```

```javascript
    var budget = nganSachCua(thangNganSach());
    var remaining = budget - spent;
    ...
    badge.textContent = remaining < 0 ? 'Vượt hạn mức' : 'Trong hạn mức';
```

- `chitieu.py` — `/api/data` chưa trả tổng ngân sách chi tiêu từ Nguồn tiền:

```python
                "records": doc_chi_tieu(),
                "budgets": doc_ngan_sach(),
                "withdrawn_invest": doc_rut_dau_tu(),
                "meta": dict(cau_hinh, ngan_sach_mac_dinh=NGAN_SACH_MAC_DINH),
```

## 2. Nội dung sau khi sửa

- Bỏ hoàn toàn khối **Hạn mức ngân sách tháng**, ô nhập hạn mức, nút Cập nhật và phần JS lưu hạn mức.
- **Ngân sách còn lại** = tổng các khoản `Rút tiền` ở menu Nguồn tiền có mục đích rút `Chi tiêu` − tổng chi tiêu; KPI hiển thị thêm dòng `Nguồn tiền · Chi tiêu: … ₫`.
- Nhãn trạng thái đổi `Trong hạn mức` / `Vượt hạn mức` thành `Trong ngân sách` / `Vượt ngân sách`.
- Thanh trái **Đã dùng ngân sách** cũng tính theo ngân sách chi tiêu lấy từ Nguồn tiền.

`chitieu.py`:

```python
def tong_ngan_sach_chi_tieu(rut_dau_tu: list[dict]) -> float:
    """Ngân sách chi tiêu = tổng các khoản Rút tiền có mục đích 'Chi tiêu' ở Nguồn tiền."""
    return sum(_so(w.get("amount")) for w in rut_dau_tu)
```

```python
        dong_bo_hai_chieu()
        cau_hinh = doc_cau_hinh()
        rut_dau_tu = doc_rut_dau_tu()
        return jsonify(
            {
                "ok": True,
                "records": doc_chi_tieu(),
                "budgets": doc_ngan_sach(),
                "ngan_sach_chi_tieu": tong_ngan_sach_chi_tieu(rut_dau_tu),
                "withdrawn_invest": rut_dau_tu,
                "meta": dict(cau_hinh, ngan_sach_mac_dinh=NGAN_SACH_MAC_DINH),
            }
        )
```

`templates/quanlychitieu.html` — bỏ khối hạn mức tháng, giữ 2 bảng phân tích; KPI:

```html
          <div class="kpi__value" id="kpi-budget-remaining">0 ₫</div>
          <div class="kpi__meta"><span class="pill" id="kpi-budget-badge">Trong ngân sách</span> <span id="kpi-budget-source">Nguồn tiền · Chi tiêu: 0 ₫</span></div>
```

```html
      <div class="budget-meter__bar" role="img" aria-label="Tỷ lệ chi tiêu so với ngân sách từ Nguồn tiền">
        <span id="rail-budget-bar"></span>
      </div>
```

```html
<script src="{{ url_for('static', filename='expense.js') }}?v=202612211040"></script>
```

`templates/sodautu.html`:

```html
              data-src="{{ url_for('chitieu.trang_chu') }}?embed=1&v=202612211040"></iframe>
```

`static/expense.js`:

```javascript
  function tongChiTieu() {
    return state.records.reduce(function (s, r) {
      return r.record_type === 'expense' ? s + so(r.amount) : s;
    }, 0);
  }
```

```javascript
    var spent = tongChiTieu();
    var budget = so(state.nganSachChiTieu);
    var ratio = budget > 0 ? (spent / budget) * 100 : (spent > 0 ? 100 : 0);
    var pct = Math.min(100, ratio);
    ...
    $('#rail-budget-cap').innerHTML = soGon(spent) + ' / ' + soGon(budget) + ' ₫';
```

```javascript
    var budget = so(state.nganSachChiTieu);
    var remaining = budget - tongChiTieu();
    ...
    badge.textContent = remaining < 0 ? 'Vượt ngân sách' : 'Trong ngân sách';
    badge.className = 'pill ' + (remaining < 0 ? 'pill--danger' : 'pill--ok');
    var nguonNganSach = $('#kpi-budget-source');
    if (nguonNganSach) nguonNganSach.textContent = 'Nguồn tiền · Chi tiêu: ' + tien(budget);
```

```javascript
      state.records = kq.records || [];
      state.nganSachChiTieu = kq.ngan_sach_chi_tieu || 0;
      state.withdrawals = kq.withdrawn_invest || [];
```

`static/expense.css`:

```css
.expense-analysis {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}
```

## 3. Kiểm chứng

- `node --check static/expense.js`, `py_compile chitieu.py` — không lỗi.
- `.\\WPy64-3.13.12.0\\python\\python.exe -m unittest discover -s tests` — 26/26 test đạt (thêm test `test_expense_budget_sums_cash_withdrawals_for_spending`).
- Cập nhật `docs/3.quanlychitieu.md`; khởi động lại `app.py`.
