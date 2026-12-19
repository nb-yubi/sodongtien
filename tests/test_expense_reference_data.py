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


if __name__ == "__main__":
    unittest.main()
