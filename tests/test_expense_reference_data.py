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
                "Chi tiêu",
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

    def test_expense_withdraw_is_synced_to_expense(self):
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
        self.assertEqual(row["source_origin"], "")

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


if __name__ == "__main__":
    unittest.main()
