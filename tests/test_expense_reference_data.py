import importlib
import sys
import types
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch


db_connection = types.ModuleType("db_connection")
db_connection.supabase = Mock()
with patch.dict(sys.modules, {"db_connection": db_connection}):
    chitieu = importlib.import_module("chitieu")
    cash = importlib.import_module("cash")
    sodautu = importlib.import_module("sodautu")


class ExpenseReferenceDataTests(unittest.TestCase):
    def setUp(self):
        self.config = {
            "danh_muc": [
                {
                    "name": "Thú cưng",
                    "default_group": "Linh hoạt",
                    "record_type": "expense",
                }
            ],
            "nhom": ["Thiết yếu", "Linh hoạt"],
            "nguon_tien": ["Ví điện tử"],
        }
        self.payload = {
            "category": "Thú cưng",
            "tx_group": "",
            "payment_source": "Ví điện tử",
            "title": "Thức ăn cho thú cưng",
            "amount": 100000,
            "tx_date": "2026-12-19",
        }

    def test_builds_record_from_dynamic_category_and_source(self):
        row = chitieu.chuan_bi_ghi(self.payload, self.config)

        self.assertEqual(row["category"], "Thú cưng")
        self.assertEqual(row["record_type"], "expense")
        self.assertEqual(row["tx_group"], "Linh hoạt")
        self.assertEqual(row["payment_source"], "Ví điện tử")

    def test_rejects_category_missing_from_reference_data(self):
        payload = dict(self.payload, category="Không tồn tại")

        with self.assertRaisesRegex(ValueError, "Danh mục không hợp lệ"):
            chitieu.chuan_bi_ghi(payload, self.config)

    def test_reads_dynamic_options_from_reference_table(self):
        query = Mock()
        query.select.return_value = query
        query.order.return_value = query
        query.execute.return_value = SimpleNamespace(
            data=[
                {
                    "option_type": "group",
                    "option_value": "Linh hoạt",
                    "default_group": None,
                    "record_type": None,
                },
                {
                    "option_type": "category",
                    "option_value": "Thú cưng",
                    "default_group": "Linh hoạt",
                    "record_type": "expense",
                },
                {
                    "option_type": "payment_source",
                    "option_value": "Ví điện tử",
                    "default_group": None,
                    "record_type": None,
                },
            ]
        )
        with patch.object(chitieu.supabase, "table", return_value=query) as table:
            config = chitieu.doc_cau_hinh()

        table.assert_called_once_with("expense_reference_data")
        self.assertEqual(config["danh_muc"][0]["name"], "Thú cưng")
        self.assertEqual(config["nhom"], ["Linh hoạt"])
        self.assertEqual(config["nguon_tien"], ["Ví điện tử"])
        self.assertEqual(config["nhom_mac_dinh"]["Thú cưng"], "Linh hoạt")


class FundSourceTests(unittest.TestCase):
    def setUp(self):
        self.config = {
            "nguon_goc": ["Từ Tiền lương", "Từ Cổ Phiếu", "Từ Tiết Kiệm", "Từ Nguồn khác"],
            "muc_dich_rut": [
                "Đầu Tư Cổ Phiếu",
                "Gửi Tiết Kiệm",
                "Chứng Chỉ Quỹ",
                "Tự Động Sinh Lời",
                "Chi tiêu - Tiền Mặt",
                "Chi Tiêu - Tài Khoản NH",
            ],
        }

    def test_deposit_requires_fund_source(self):
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config):
            with self.assertRaisesRegex(ValueError, "Nguồn gốc tiền"):
                cash.chuan_bi_ghi({
                    "action": "Nạp tiền",
                    "source_origin": "",
                    "withdraw_purpose": "",
                    "amount": 100000,
                })

    def test_withdraw_requires_purpose(self):
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config):
            with self.assertRaisesRegex(ValueError, "Mục đích rút"):
                cash.chuan_bi_ghi({
                    "action": "Rút tiền",
                    "source_origin": "",
                    "withdraw_purpose": "",
                    "amount": 100000,
                })

    def test_expense_withdraw_purposes_are_synced_to_expense(self):
        for purpose in ("Chi tiêu - Tiền Mặt", "Chi Tiêu - Tài Khoản NH"):
            with self.subTest(purpose=purpose):
                query = Mock()
                query.select.return_value = query
                query.eq.return_value = query
                query.execute.return_value = SimpleNamespace(data=[
                    {"id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 500000}
                ])
                with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config), \
                     patch.object(cash.supabase, "table", return_value=query):
                    row = cash.chuan_bi_ghi({
                        "action": "Rút tiền",
                        "source_origin": "",
                        "withdraw_purpose": purpose,
                        "amount": 100000,
                    })
                self.assertTrue(row["sync_to_expense"])
                self.assertEqual(row["source_origin"], "")

    def test_legacy_spending_purpose_still_supported(self):
        query = Mock()
        query.select.return_value = query
        query.eq.return_value = query
        query.execute.return_value = SimpleNamespace(data=[
            {"id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 500000}
        ])
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config), \
             patch.object(cash.supabase, "table", return_value=query):
            row = cash.chuan_bi_ghi({
                "action": "Rút tiền",
                "source_origin": "",
                "withdraw_purpose": "Chi tiêu",
                "amount": 100000,
            })
        self.assertTrue(row["sync_to_expense"])

    def test_expense_sync_maps_payment_source_by_purpose(self):
        for purpose, nguon in (
            ("Chi tiêu - Tiền Mặt", "Ví tiền mặt"),
            ("Chi Tiêu - Tài Khoản NH", "Tài khoản ngân hàng"),
            ("Chi tiêu", "Ví tiền mặt"),
        ):
            with self.subTest(purpose=purpose):
                query = Mock()
                query.insert.return_value = query
                query.execute.return_value = SimpleNamespace(data=[])
                with patch.object(cash.supabase, "table", return_value=query):
                    cash.dong_bo_chi_tieu({
                        "id": "cf-1",
                        "tx_date": "2026-12-21",
                        "action": "Rút tiền",
                        "withdraw_purpose": purpose,
                        "amount": 100000,
                        "note": "rút tiền",
                    })
                dong = query.insert.call_args.args[0]
                self.assertEqual(dong["payment_source"], nguon)
                self.assertEqual(dong["record_type"], "income")
                self.assertEqual(dong["linked_cash_flow_id"], "cf-1")

    def test_investment_withdraw_does_not_create_target_transaction(self):
        for purpose in (
            "Đầu Tư Cổ Phiếu",
            "Gửi Tiết Kiệm",
            "Chứng Chỉ Quỹ",
            "Tự Động Sinh Lời",
        ):
            with self.subTest(purpose=purpose):
                query = Mock()
                query.select.return_value = query
                query.eq.return_value = query
                query.execute.return_value = SimpleNamespace(data=[
                    {"id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 500000}
                ])
                with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config), \
                     patch.object(cash.supabase, "table", return_value=query):
                    du = cash.chuan_bi_ghi({
                        "action": "Rút tiền",
                        "source_origin": "",
                        "withdraw_purpose": purpose,
                        "amount": 100000,
                        "tx_date": "2026-12-19",
                    })
                self.assertFalse(du["sync_to_expense"])
                self.assertFalse(hasattr(cash, "dong_bo_giao_dich_dau_tu"))

    def test_edit_deposit_cannot_make_source_money_negative(self):
        query = Mock()
        query.select.return_value = query
        query.eq.return_value = query
        query.execute.return_value = SimpleNamespace(data=[
            {"id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 1000000},
            {"id": "rut-1", "category": "Tiền mặt", "action": "Rút tiền", "total_amount": 1000000},
        ])
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config), \
             patch.object(cash.supabase, "table", return_value=query):
            row = cash.chuan_bi_ghi({
                "id": "nap-1",
                "action": "Nạp tiền",
                "source_origin": "Từ Tiền lương",
                "nap_vao": "Tài khoản ngân hàng",
                "amount": 1000000,
                "tx_date": "2026-12-19",
            })
            self.assertEqual(row["amount"], 1000000)
            with self.assertRaisesRegex(ValueError, "sẽ bị âm"):
                cash.chuan_bi_ghi({
                    "id": "nap-1",
                    "action": "Nạp tiền",
                    "source_origin": "Từ Tiền lương",
                    "nap_vao": "Tài khoản ngân hàng",
                    "amount": 500000,
                    "tx_date": "2026-12-19",
                })

    def test_deposit_requires_and_validates_nap_vao(self):
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config):
            with self.assertRaisesRegex(ValueError, "Chưa chọn Nạp vào"):
                cash.chuan_bi_ghi({
                    "action": "Nạp tiền",
                    "source_origin": "Từ Tiền lương",
                    "nap_vao": "",
                    "amount": 100000,
                })
            with self.assertRaisesRegex(ValueError, "Nạp vào không hợp lệ"):
                cash.chuan_bi_ghi({
                    "action": "Nạp tiền",
                    "source_origin": "Từ Tiền lương",
                    "nap_vao": "Ví điện tử",
                    "amount": 100000,
                })

            row = cash.chuan_bi_ghi({
                "action": "Nạp tiền",
                "source_origin": "Từ Tiền lương",
                "nap_vao": "Thẻ tín dụng",
                "amount": 100000,
            })
            self.assertEqual(row["nap_vao"], "Thẻ tín dụng")
            self.assertEqual(row["purpose"], "Thẻ tín dụng")
            self.assertEqual(row["source"], "Từ Tiền lương")

    def test_withdraw_clears_nap_vao(self):
        query = Mock()
        query.select.return_value = query
        query.eq.return_value = query
        query.execute.return_value = SimpleNamespace(data=[
            {"id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 500000}
        ])
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=self.config), \
             patch.object(cash.supabase, "table", return_value=query):
            row = cash.chuan_bi_ghi({
                "action": "Rút tiền",
                "withdraw_purpose": "Chi tiêu - Tiền Mặt",
                "nap_vao": "Thẻ tín dụng",
                "amount": 100000,
            })
        self.assertEqual(row["nap_vao"], "")
        self.assertEqual(row["purpose"], "Chi tiêu - Tiền Mặt")

    def test_withdraw_allows_source_origin(self):
        config = dict(
            self.config,
            nguon_goc=list(self.config["nguon_goc"]) + ["Từ Tài Khoản NH"],
        )
        query = Mock()
        query.select.return_value = query
        query.eq.return_value = query
        query.execute.return_value = SimpleNamespace(data=[
            {"id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 5000000}
        ])
        with patch.object(cash, "doc_cau_hinh_nguon_tien", return_value=config), \
             patch.object(cash.supabase, "table", return_value=query):
            row = cash.chuan_bi_ghi({
                "action": "Rút tiền",
                "source_origin": "Từ Tài Khoản NH",
                "withdraw_purpose": "Chi Tiêu - Tài Khoản NH",
                "amount": 100000,
            })
            self.assertEqual(row["source_origin"], "Từ Tài Khoản NH")
            self.assertEqual(row["withdraw_purpose"], "Chi Tiêu - Tài Khoản NH")
            self.assertEqual(row["source"], "Từ Tài Khoản NH")
            self.assertEqual(row["purpose"], "Chi Tiêu - Tài Khoản NH")
            self.assertEqual(row["nap_vao"], "")

            with self.assertRaisesRegex(ValueError, "Nguồn gốc tiền không hợp lệ"):
                cash.chuan_bi_ghi({
                    "action": "Rút tiền",
                    "source_origin": "Không có trong danh mục",
                    "withdraw_purpose": "Chi Tiêu - Tài Khoản NH",
                    "amount": 100000,
                })

    def test_withdraw_balance_calculation(self):
        rows = [
            {"id": "1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 5000000},
            {"id": "2", "category": "Tiền mặt", "action": "Rút tiền", "total_amount": 1500000},
            {"id": "3", "category": "Tiền mặt", "action": "Rút tiền", "total_amount": 1000000},
        ]
        self.assertEqual(cash.tinh_so_du_nguon_tien(rows), 2500000)

    def test_edit_excludes_current_withdraw_from_balance(self):
        rows = [
            {"id": "1", "category": "Tiền mặt", "action": "Nạp tiền", "total_amount": 5000000},
            {"id": "2", "category": "Tiền mặt", "action": "Rút tiền", "total_amount": 1500000},
        ]
        self.assertEqual(cash.tinh_so_du_nguon_tien(rows, "2"), 5000000)

    def test_channel_cash_balances_use_purpose_allocations(self):
        query = Mock()
        query.select.return_value = query
        query.execute.return_value = SimpleNamespace(data=[
            {"id": "r1", "category": "Tiền mặt", "action": "Rút tiền", "cash_purpose": "Đầu Tư Cổ Phiếu", "total_amount": 5000000},
            {"id": "r2", "category": "Tiền mặt", "action": "Rút tiền", "cash_purpose": "Gửi Tiết Kiệm", "total_amount": 3000000},
            {"id": "cp-1", "category": "Cổ phiếu", "action": "Mua", "total_amount": 2000000, "use_cash": True},
        ])

        with patch.object(sodautu.supabase, "table", return_value=query), \
             patch.object(sodautu, "co_use_cash", return_value=True):
            balances = sodautu.doc_so_du_tien_mat_theo_kenh()

        self.assertEqual(balances["Cổ phiếu"], 3000000)
        self.assertEqual(balances["Tiết kiệm"], 3000000)

    def test_cleanup_removes_legacy_target_transaction_row(self):
        query = Mock()
        query.select.return_value = query
        query.delete.return_value = query
        query.in_.return_value = query
        query.execute.side_effect = [
            SimpleNamespace(data=[
                {
                    "id": "legacy-1",
                    "linked_cash_flow_id": "cash-1",
                    "detail_summary": "Mua · Đồng bộ từ Nguồn tiền",
                    "note": "",
                }
            ]),
            SimpleNamespace(data=[]),
        ]
        with patch.object(sodautu.supabase, "table", return_value=query):
            deleted = sodautu.loai_bo_giao_dich_dau_tu_dong_bo_hien_co()

        self.assertEqual(deleted, 1)


class RutTienVeNguonTienTests(unittest.TestCase):
    def setUp(self):
        self.config = {
            "danh_muc": [
                {
                    "name": "Rút tiền về Nguồn tiền",
                    "default_group": "Linh hoạt",
                    "record_type": "expense",
                }
            ],
            "nhom": ["Linh hoạt"],
            "nguon_tien": ["Tài khoản ngân hàng", "Ví tiền mặt"],
        }
        self.rows = [
            {"id": "income-1", "tx_date": "2026-12-05", "record_type": "income",
             "category": "Nạp tiền", "payment_source": "Ví tiền mặt", "amount": 1000000},
            {"id": "income-bank", "tx_date": "2026-12-05", "record_type": "income",
             "category": "Nạp tiền", "payment_source": "Tài khoản ngân hàng", "amount": 2000000},
            {"id": "cash-exp", "tx_date": "2026-12-10", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Ví tiền mặt", "amount": 150000},
            {"id": "bank-exp", "tx_date": "2026-12-11", "record_type": "expense",
             "category": "Mua sắm", "payment_source": "Tài khoản ngân hàng", "amount": 500000},
            {"id": "w-old", "tx_date": "2026-12-12", "record_type": "expense",
             "category": "Rút tiền về Nguồn tiền", "payment_source": "Tài khoản ngân hàng",
             "amount": 200000},
        ]

    def _query(self, data):
        q = Mock()
        for method in ("select", "order", "eq", "in_", "insert", "update", "delete", "upsert"):
            getattr(q, method).return_value = q
        q.execute.return_value = SimpleNamespace(data=data)
        return q

    def test_available_cash_subtracts_cash_expenses_and_withdrawals(self):
        q = self._query(self.rows)
        with patch.object(chitieu.supabase, "table", return_value=q):
            self.assertEqual(chitieu.tinh_tien_mat_con_lai(), 650000)
            self.assertEqual(chitieu.tinh_tien_mat_con_lai("w-old"), 850000)

    def test_create_withdrawal_blocked_when_exceeding_available_cash(self):
        q = self._query(self.rows)
        payload = {
            "category": "Rút tiền về Nguồn tiền",
            "payment_source": "Tài khoản ngân hàng",
            "title": "Rút tiền",
            "amount": 700000,
            "tx_date": "2026-12-23",
        }
        with patch.object(chitieu.supabase, "table", return_value=q):
            with self.assertRaisesRegex(ValueError, "vượt quá số tiền mặt hiện có"):
                chitieu.chuan_bi_ghi(payload, self.config)
            row = chitieu.chuan_bi_ghi(dict(payload, amount=600000), self.config)
        self.assertEqual(row["record_type"], "expense")
        self.assertEqual(row["amount"], 600000)

    def test_edit_excludes_own_withdrawal_from_available_cash(self):
        q = self._query(self.rows)
        payload = {
            "id": "w-old",
            "category": "Rút tiền về Nguồn tiền",
            "payment_source": "Tài khoản ngân hàng",
            "title": "Rút tiền",
            "amount": 800000,
            "tx_date": "2026-12-23",
        }
        with patch.object(chitieu.supabase, "table", return_value=q):
            row = chitieu.chuan_bi_ghi(payload, self.config)
        self.assertEqual(row["amount"], 800000)

    def test_expense_reduction_blocked_when_source_money_would_go_negative(self):
        cu = {
            "id": "e-1",
            "category": "Rút tiền về Nguồn tiền",
            "amount": 100000,
        }
        with patch.object(chitieu, "_so_du_nguon_tien", return_value=-100000):
            chitieu.kiem_tra_nguon_tien_khi_sua(
                cu, {"id": "e-1", "category": "Rút tiền về Nguồn tiền", "amount": 100000}
            )
            with self.assertRaisesRegex(ValueError, "-50.000"):
                chitieu.kiem_tra_nguon_tien_khi_sua(
                    cu, {"id": "e-1", "category": "Rút tiền về Nguồn tiền", "amount": 50000}
                )
            with self.assertRaisesRegex(ValueError, "Không thể giảm/xóa"):
                chitieu.kiem_tra_nguon_tien_khi_sua(cu, None)
            with self.assertRaisesRegex(ValueError, "Không thể giảm/xóa"):
                chitieu.kiem_tra_nguon_tien_khi_sua(
                    cu, {"id": "e-1", "category": "Ăn uống", "amount": 100000}
                )
        with patch.object(chitieu, "_so_du_nguon_tien", return_value=500000):
            chitieu.kiem_tra_nguon_tien_khi_sua(
                cu, {"id": "e-1", "category": "Rút tiền về Nguồn tiền", "amount": 50000}
            )

    def test_source_money_balance_excludes_synced_expense_row(self):
        q = self._query([
            {"id": "nap-1", "linked_expense_id": None, "category": "Tiền mặt",
             "action": "Nạp tiền", "total_amount": 1000000},
            {"id": "e-1", "linked_expense_id": "e-1", "category": "Tiền mặt",
             "action": "Nạp tiền", "total_amount": 100000},
            {"id": "rut-1", "linked_expense_id": None, "category": "Tiền mặt",
             "action": "Rút tiền", "total_amount": 1050000},
        ])
        with patch.object(chitieu.supabase, "table", return_value=q):
            self.assertEqual(chitieu._so_du_nguon_tien(), 50000)
            self.assertEqual(chitieu._so_du_nguon_tien("e-1"), -50000)
        q2 = self._query([
            {"id": "nap-1", "linked_expense_id": None, "category": "Tiền mặt",
             "action": "Nạp tiền", "total_amount": 1000000},
            {"id": "e-1", "linked_expense_id": "e-1", "category": "Tiền mặt",
             "action": "Nạp tiền", "total_amount": 100000},
            {"id": "rut-1", "linked_expense_id": None, "category": "Tiền mặt",
             "action": "Rút tiền", "total_amount": 1000000},
        ])
        with patch.object(chitieu.supabase, "table", return_value=q2):
            self.assertEqual(chitieu._so_du_nguon_tien("e-1"), 0)
            self.assertEqual(chitieu._so_du_nguon_tien(), 100000)

    def test_withdrawal_syncs_to_cash_ledger(self):
        q_exp = self._query([
            {
                "id": "w-1",
                "tx_date": "2026-12-23",
                "record_type": "expense",
                "category": "Rút tiền về Nguồn tiền",
                "payment_source": "Tài khoản ngân hàng",
                "amount": 600000,
                "note": "hoàn quỹ",
            }
        ])
        q_inv = self._query([])
        q_bo = self._query([])

        def chon_bang(name):
            if name == chitieu.BANG:
                return q_exp
            if name == chitieu.BANG_DAU_TU:
                return q_inv
            if name == chitieu.BANG_BO_QUA:
                return q_bo
            return self._query([])

        with patch.object(chitieu.supabase, "table", side_effect=chon_bang):
            chitieu._dong_bo_chuyen_dau_tu()

        q_inv.upsert.assert_called_once()
        dong = q_inv.upsert.call_args.args[0][0]
        self.assertEqual(dong["id"], "w-1")
        self.assertEqual(dong["category"], "Tiền mặt")
        self.assertEqual(dong["action"], "Nạp tiền")
        self.assertEqual(dong["asset"], "Tài khoản ngân hàng")
        self.assertEqual(dong["cash_source"], "Tài khoản ngân hàng")
        self.assertEqual(dong["total_amount"], 600000)
        self.assertEqual(dong["linked_expense_id"], "w-1")
        self.assertEqual(dong["detail_summary"], "Rút tiền từ Quản lý chi tiêu")


class KhongCheChiVuotSoDuTests(unittest.TestCase):
    def setUp(self):
        self.config = {
            "danh_muc": [
                {
                    "name": "Ăn uống",
                    "default_group": "Thiết yếu",
                    "record_type": "expense",
                }
            ],
            "nhom": ["Thiết yếu"],
            "nguon_tien": ["Ví tiền mặt", "Tài khoản ngân hàng", "Thẻ tín dụng"],
        }
        self.rows = [
            {"id": "income-cash", "tx_date": "2026-12-05", "record_type": "income",
             "category": "Nạp tiền", "payment_source": "Ví tiền mặt", "amount": 1000000},
            {"id": "income-bank", "tx_date": "2026-12-05", "record_type": "income",
             "category": "Nạp tiền", "payment_source": "Tài khoản ngân hàng", "amount": 2000000},
            {"id": "cash-exp", "tx_date": "2026-12-10", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Ví tiền mặt", "amount": 150000},
            {"id": "bank-exp", "tx_date": "2026-12-11", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Tài khoản ngân hàng", "amount": 500000},
            {"id": "w-old", "tx_date": "2026-12-12", "record_type": "expense",
             "category": "Rút tiền về Nguồn tiền", "payment_source": "Tài khoản ngân hàng",
             "amount": 200000},
        ]

    def _query(self):
        q = Mock()
        for method in ("select", "order", "eq", "in_", "insert", "update", "delete", "upsert"):
            getattr(q, method).return_value = q
        q.execute.return_value = SimpleNamespace(data=self.rows)
        return q

    def _payload(self, **kwargs):
        du = {
            "category": "Ăn uống",
            "payment_source": "Ví tiền mặt",
            "title": "Chi tiêu",
            "amount": 100000,
            "tx_date": "2026-12-23",
        }
        du.update(kwargs)
        return du

    def test_cash_expense_blocked_when_exceeding_available_cash(self):
        q = self._query()
        with patch.object(chitieu.supabase, "table", return_value=q):
            self.assertEqual(chitieu.tinh_tien_mat_con_lai(), 650000)
            with self.assertRaisesRegex(ValueError, "vượt quá số tiền mặt hiện có"):
                chitieu.chuan_bi_ghi(self._payload(amount=650001), self.config)
            row = chitieu.chuan_bi_ghi(self._payload(amount=650000), self.config)
        self.assertEqual(row["amount"], 650000)

    def test_bank_expense_blocked_when_exceeding_available_tknh(self):
        q = self._query()
        with patch.object(chitieu.supabase, "table", return_value=q):
            self.assertEqual(chitieu.tinh_tknh_con_lai(), 1300000)
            with self.assertRaisesRegex(ValueError, "vượt quá số dư tài khoản ngân hàng"):
                chitieu.chuan_bi_ghi(
                    self._payload(payment_source="Tài khoản ngân hàng", amount=1300001),
                    self.config,
                )
            row = chitieu.chuan_bi_ghi(
                self._payload(payment_source="Tài khoản ngân hàng", amount=1300000),
                self.config,
            )
        self.assertEqual(row["amount"], 1300000)

    def test_edit_expense_excludes_own_amount_from_balance(self):
        q = self._query()
        with patch.object(chitieu.supabase, "table", return_value=q):
            self.assertEqual(chitieu.tinh_tien_mat_con_lai("cash-exp"), 800000)
            self.assertEqual(chitieu.tinh_tknh_con_lai("bank-exp"), 1800000)
            row = chitieu.chuan_bi_ghi(
                self._payload(id="cash-exp", amount=800000), self.config
            )
            self.assertEqual(row["amount"], 800000)
            with self.assertRaisesRegex(ValueError, "vượt quá số tiền mặt hiện có"):
                chitieu.chuan_bi_ghi(
                    self._payload(id="cash-exp", amount=800001), self.config
                )
            row_bank = chitieu.chuan_bi_ghi(
                self._payload(
                    id="bank-exp", payment_source="Tài khoản ngân hàng", amount=1800000
                ),
                self.config,
            )
            self.assertEqual(row_bank["amount"], 1800000)
            with self.assertRaisesRegex(ValueError, "vượt quá số dư tài khoản ngân hàng"):
                chitieu.chuan_bi_ghi(
                    self._payload(
                        id="bank-exp",
                        payment_source="Tài khoản ngân hàng",
                        amount=1800001,
                    ),
                    self.config,
                )

    def test_credit_card_expense_has_no_balance_limit(self):
        q = self._query()
        with patch.object(chitieu.supabase, "table", return_value=q):
            row = chitieu.chuan_bi_ghi(
                self._payload(payment_source="Thẻ tín dụng", amount=999999999),
                self.config,
            )
        self.assertEqual(row["payment_source"], "Thẻ tín dụng")

    def test_reduce_or_delete_income_blocked_when_balance_goes_negative(self):
        q = self._query()
        cu = self.rows[1]
        with patch.object(chitieu.supabase, "table", return_value=q):
            # Giảm khoản nạp TKNH xuống 600.000 làm số dư TKNH âm (−100.000).
            with self.assertRaisesRegex(ValueError, "số dư tài khoản ngân hàng sẽ bị âm"):
                chitieu.kiem_tra_giam_so_du_khi_sua(
                    cu,
                    {"id": "income-bank", "record_type": "income",
                     "payment_source": "Tài khoản ngân hàng", "amount": 600000},
                )
            with self.assertRaisesRegex(ValueError, "số dư tài khoản ngân hàng sẽ bị âm"):
                chitieu.kiem_tra_giam_so_du_khi_sua(cu, None)
            # Giảm còn 700.000 vừa đủ số dư 0 → cho phép.
            chitieu.kiem_tra_giam_so_du_khi_sua(
                cu,
                {"id": "income-bank", "record_type": "income",
                 "payment_source": "Tài khoản ngân hàng", "amount": 700000},
            )
            # Tăng khoản nạp hoặc chỉ đổi nội dung → cho phép.
            chitieu.kiem_tra_giam_so_du_khi_sua(
                cu,
                {"id": "income-bank", "record_type": "income",
                 "payment_source": "Tài khoản ngân hàng", "amount": 2000000},
            )

    def test_balance_checked_per_transaction_month_like_monthly_kpi(self):
        # Tháng 7 đã chi TKNH 300.000.000 (toàn bộ số dư âm), tháng 12 nạp 6.000.000 và đã chi 4.000.000.
        rows = [
            {"id": "old-bank-exp", "tx_date": "2026-07-15", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Tài khoản ngân hàng",
             "amount": 300000000},
            {"id": "dec-bank-income", "tx_date": "2026-12-10", "record_type": "income",
             "category": "Nạp tiền", "payment_source": "Tài khoản ngân hàng",
             "amount": 6000000},
            {"id": "dec-bank-exp", "tx_date": "2026-12-15", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Tài khoản ngân hàng",
             "amount": 4000000},
        ]
        q = self._query()
        q.execute.return_value = SimpleNamespace(data=rows)
        with patch.object(chitieu.supabase, "table", return_value=q):
            # Toàn bộ lịch sử vẫn âm nhưng riêng tháng 12 còn 2.000.000 như thẻ TKNH CÒN LẠI.
            self.assertEqual(chitieu.tinh_tknh_con_lai(), 0)
            self.assertEqual(chitieu.tinh_tknh_con_lai(thang="2026-12"), 2000000)
            self.assertEqual(chitieu.tinh_tknh_con_lai(thang="2026/12"), 2000000)
            row = chitieu.chuan_bi_ghi(
                self._payload(
                    payment_source="Tài khoản ngân hàng",
                    amount=2000000,
                    tx_date="2026-12-23",
                ),
                self.config,
            )
            self.assertEqual(row["amount"], 2000000)
            with self.assertRaisesRegex(
                ValueError, r"trong tháng 2026/12.*2\.000\.000"
            ):
                chitieu.chuan_bi_ghi(
                    self._payload(
                        payment_source="Tài khoản ngân hàng",
                        amount=2000001,
                        tx_date="2026-12-23",
                    ),
                    self.config,
                )
            # Tháng 11 không có khoản nạp TKNH nào → bị chặn, kèm tên tháng.
            with self.assertRaisesRegex(ValueError, "trong tháng 2026/11"):
                chitieu.chuan_bi_ghi(
                    self._payload(
                        payment_source="Tài khoản ngân hàng",
                        amount=100000,
                        tx_date="2026-11-05",
                    ),
                    self.config,
                )

    def test_reduce_income_checked_per_month_like_monthly_kpi(self):
        rows = [
            {"id": "old-bank-exp", "tx_date": "2026-07-15", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Tài khoản ngân hàng",
             "amount": 300000000},
            {"id": "dec-bank-income", "tx_date": "2026-12-10", "record_type": "income",
             "category": "Nạp tiền", "payment_source": "Tài khoản ngân hàng",
             "amount": 6000000},
            {"id": "dec-bank-exp", "tx_date": "2026-12-15", "record_type": "expense",
             "category": "Ăn uống", "payment_source": "Tài khoản ngân hàng",
             "amount": 5500000},
        ]
        q = self._query()
        q.execute.return_value = SimpleNamespace(data=rows)
        cu = rows[1]
        with patch.object(chitieu.supabase, "table", return_value=q):
            # Giảm khoản nạp tháng 12 xuống 5.400.000 làm tháng 12 âm 100.000 → chặn.
            with self.assertRaisesRegex(
                ValueError, r"trong tháng 2026/12.*-100\.000"
            ):
                chitieu.kiem_tra_giam_so_du_khi_sua(
                    cu,
                    {"id": "dec-bank-income", "tx_date": "2026-12-10",
                     "record_type": "income", "payment_source": "Tài khoản ngân hàng",
                     "amount": 5400000},
                )
            # Giảm còn 5.500.000 vừa đủ số dư 0 của tháng 12 → cho phép dù tháng 7 đang âm.
            chitieu.kiem_tra_giam_so_du_khi_sua(
                cu,
                {"id": "dec-bank-income", "tx_date": "2026-12-10",
                 "record_type": "income", "payment_source": "Tài khoản ngân hàng",
                 "amount": 5500000},
            )


if __name__ == "__main__":
    unittest.main()
