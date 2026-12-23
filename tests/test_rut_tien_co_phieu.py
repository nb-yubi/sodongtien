import importlib
import sys
import types
import unittest
from types import SimpleNamespace
from unittest.mock import patch


class FakeQuery:
    def __init__(self, data=None, log=None, name=None):
        self.data = data or []
        self.log = log if log is not None else []
        self.name = name

    def select(self, *args, **kwargs):
        return self

    def order(self, *args, **kwargs):
        return self

    def eq(self, *args, **kwargs):
        return self

    def in_(self, *args, **kwargs):
        self.log.append(("in", self.name, args))
        return self

    def upsert(self, payload, **kwargs):
        self.log.append(("upsert", self.name, payload))
        return self

    def limit(self, *args, **kwargs):
        return self

    def insert(self, payload):
        self.log.append(("insert", self.name, payload))
        return self

    def update(self, payload):
        self.log.append(("update", self.name, payload))
        return self

    def delete(self):
        self.log.append(("delete", self.name))
        return self

    def execute(self):
        return SimpleNamespace(data=self.data)


class FakeSupabase:
    def __init__(self, tables):
        self.tables = tables
        self.log = []

    def table(self, name):
        data = self.tables.get(name, [])
        return FakeQuery(data=data, log=self.log, name=name)


class FakeTableDb:
    def __init__(self, tables):
        self.tables = tables
        self.log = []

    def table(self, name):
        return FakeQuery(data=self.tables.get(name, []), log=self.log, name=name)


db_connection = types.ModuleType("db_connection")
db_connection.supabase = FakeTableDb({})
with patch.dict(sys.modules, {"db_connection": db_connection}):
    chitieu = importlib.import_module("chitieu")
    cash = importlib.import_module("cash")
    sodautu = importlib.import_module("sodautu")


class RutTienCoPhieuTests(unittest.TestCase):
    def test_stock_actions_include_withdraw(self):
        self.assertIn("Rút tiền", sodautu.HANH_DONG["Cổ phiếu"])

    def test_stock_withdraw_requires_amount_and_checks_channel_balance(self):
        with patch.object(sodautu, "co_use_cash", return_value=True), \
             patch.object(sodautu, "co_actual_interest", return_value=False), \
             patch.object(sodautu, "co_due_date", return_value=False), \
             patch.object(sodautu, "co_settlement_status", return_value=False), \
             patch.object(sodautu, "co_settlement_date", return_value=False), \
             patch.object(sodautu, "doc_so_du_tien_mat_theo_kenh",
                          return_value={"Cổ phiếu": 200000.0}):
            row = sodautu.chuan_bi_ghi({
                "category": "Cổ phiếu",
                "action": "Rút tiền",
                "total_amount": 50000,
                "tx_date": "2026-12-21",
                "note": "Rút về ví",
            })
            self.assertEqual(row["action"], "Rút tiền")
            self.assertEqual(row["asset"], "Tiền mặt")
            self.assertEqual(row["total_amount"], 50000)
            self.assertEqual(row["cash_source"], "Từ Cổ Phiếu")
            self.assertFalse(row["use_cash"])
            self.assertIn("Từ Cổ Phiếu", row["detail_summary"])

            with self.assertRaisesRegex(ValueError, "vượt số tiền mặt"):
                sodautu.chuan_bi_ghi({
                    "category": "Cổ phiếu",
                    "action": "Rút tiền",
                    "total_amount": 300000,
                })

            with self.assertRaisesRegex(ValueError, "lớn hơn 0"):
                sodautu.chuan_bi_ghi({
                    "category": "Cổ phiếu",
                    "action": "Rút tiền",
                    "total_amount": 0,
                })

    def test_cash_withdraw_checks_source_money_balance(self):
        db = FakeTableDb({
            "investment_transactions": [
                {
                    "id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền",
                    "total_amount": 300000,
                },
                {
                    "id": "rut-1", "category": "Tiền mặt", "action": "Rút tiền",
                    "total_amount": 100000,
                },
            ]
        })
        with patch.object(sodautu, "supabase", db), \
             patch.object(sodautu, "co_use_cash", return_value=False), \
             patch.object(sodautu, "co_actual_interest", return_value=False), \
             patch.object(sodautu, "co_due_date", return_value=False), \
             patch.object(sodautu, "co_settlement_status", return_value=False), \
             patch.object(sodautu, "co_settlement_date", return_value=False):
            self.assertEqual(sodautu.doc_so_du_nguon_tien(), 200000)
            self.assertEqual(sodautu.doc_so_du_nguon_tien("nap-1"), -100000)
            row = sodautu.chuan_bi_ghi({
                "category": "Tiền mặt",
                "action": "Rút tiền",
                "total_amount": 200000,
                "asset": "Đầu Tư Cổ Phiếu",
                "cash_purpose": "Đầu Tư Cổ Phiếu",
                "tx_date": "2026-12-23",
            })
            self.assertEqual(row["total_amount"], 200000)
            self.assertEqual(row["cash_purpose"], "Đầu Tư Cổ Phiếu")
            with self.assertRaisesRegex(ValueError, "Số tiền còn lại là 200.000"):
                sodautu.chuan_bi_ghi({
                    "category": "Tiền mặt",
                    "action": "Rút tiền",
                    "total_amount": 200001,
                    "asset": "Đầu Tư Cổ Phiếu",
                    "cash_purpose": "Đầu Tư Cổ Phiếu",
                    "tx_date": "2026-12-23",
                })
            with self.assertRaisesRegex(ValueError, "lớn hơn 0"):
                sodautu.chuan_bi_ghi({
                    "category": "Tiền mặt",
                    "action": "Rút tiền",
                    "total_amount": 0,
                    "asset": "Đầu Tư Cổ Phiếu",
                    "cash_purpose": "Đầu Tư Cổ Phiếu",
                })
            with self.assertRaisesRegex(ValueError, "sẽ bị âm"):
                sodautu.chuan_bi_ghi({
                    "id": "nap-1",
                    "category": "Tiền mặt",
                    "action": "Nạp tiền",
                    "total_amount": 50000,
                    "asset": "Từ Tiền lương",
                    "tx_date": "2026-12-19",
                }, ma_loai_tru="nap-1")

    def test_channel_balance_subtracts_stock_withdraw_and_excludes_edit_row(self):
        db = FakeTableDb({
            "investment_transactions": [
                {
                    "id": "nap-1", "category": "Tiền mặt", "action": "Rút tiền",
                    "cash_purpose": "Đầu Tư Cổ Phiếu", "total_amount": 500000,
                },
                {
                    "id": "mua-1", "category": "Cổ phiếu", "action": "Mua",
                    "total_amount": 100000, "use_cash": True,
                },
                {
                    "id": "rut-1", "category": "Cổ phiếu", "action": "Rút tiền",
                    "total_amount": 50000, "use_cash": False,
                },
            ],
        })
        with patch.object(sodautu, "supabase", db), \
             patch.object(sodautu, "co_use_cash", return_value=True):
            so_du = sodautu.doc_so_du_tien_mat_theo_kenh()
            self.assertEqual(so_du["Cổ phiếu"], 350000)
            so_du_khi_sua = sodautu.doc_so_du_tien_mat_theo_kenh(loai_tru_ma="rut-1")
            self.assertEqual(so_du_khi_sua["Cổ phiếu"], 400000)
            so_du_khi_sua_nap = sodautu.doc_so_du_tien_mat_theo_kenh(loai_tru_ma="nap-1")
            self.assertEqual(so_du_khi_sua_nap["Cổ phiếu"], 0)

    def test_channel_balance_ignores_orphan_cash_flow_metadata(self):
        db = FakeTableDb({
            "cash_flow_transactions": [
                {
                    "flow_type": "withdraw", "source_account": "Đầu Tư Cổ Phiếu",
                    "amount": 10000,
                },
            ],
            "investment_transactions": [
                {
                    "id": "nap-4m", "category": "Tiền mặt", "action": "Rút tiền",
                    "cash_purpose": "Đầu Tư Cổ Phiếu", "total_amount": 4000000,
                },
                {
                    "id": "rut-30k", "category": "Cổ phiếu", "action": "Rút tiền",
                    "total_amount": 30000,
                },
            ],
        })
        with patch.object(sodautu, "supabase", db), \
             patch.object(sodautu, "co_use_cash", return_value=False):
            so_du = sodautu.doc_so_du_tien_mat_theo_kenh()
        self.assertEqual(so_du["Cổ phiếu"], 3970000)

    def test_channel_balance_subtracts_stock_withdraw_without_use_cash_column(self):
        db = FakeTableDb({
            "cash_flow_transactions": [
                {"flow_type": "withdraw", "source_account": "Đầu Tư Cổ Phiếu", "amount": 30000},
            ],
            "investment_transactions": [
                {
                    "id": "nap-1", "category": "Tiền mặt", "action": "Rút tiền",
                    "cash_purpose": "Đầu Tư Cổ Phiếu", "total_amount": 30000,
                },
                {
                    "id": "rut-1", "category": "Cổ phiếu", "action": "Rút tiền",
                    "total_amount": 30000,
                },
            ],
        })
        with patch.object(sodautu, "supabase", db), \
             patch.object(sodautu, "co_use_cash", return_value=False):
            so_du = sodautu.doc_so_du_tien_mat_theo_kenh()
            self.assertEqual(so_du["Cổ phiếu"], 0)

    def test_sync_creates_cash_inflow_with_source_from_stock(self):
        db = FakeTableDb({})
        with patch.object(sodautu, "supabase", db), \
             patch.object(sodautu, "co_use_cash", return_value=True):
            ma = sodautu._tao_dong_nguon_tien_cho_rut_co_phieu({
                "tx_date": "2026-12-21",
                "total_amount": 50000,
                "note": "Rút về ví",
            })

        inserts = [x for x in db.log if x[0] == "insert"]
        theo_bang = {x[1]: x[2] for x in inserts}
        dong_tien_mat = theo_bang["investment_transactions"]
        metadata = theo_bang["cash_flow_transactions"]

        self.assertEqual(ma, dong_tien_mat["id"])
        self.assertEqual(dong_tien_mat["category"], "Tiền mặt")
        self.assertEqual(dong_tien_mat["action"], "Nạp tiền")
        self.assertEqual(dong_tien_mat["cash_source"], "Từ Cổ Phiếu")
        self.assertEqual(dong_tien_mat["total_amount"], 50000)
        self.assertFalse(dong_tien_mat["use_cash"])

        self.assertEqual(metadata["id"], ma)
        self.assertEqual(metadata["flow_type"], "inflow")
        self.assertEqual(metadata["source_account"], "Từ Cổ Phiếu")
        self.assertEqual(metadata["action_label"], "Nạp tiền")
        self.assertEqual(metadata["linked_investment_id"], ma)
        self.assertFalse(metadata["sync_to_expense"])

    def test_cleanup_keeps_legitimate_stock_withdraw_row(self):
        db = FakeTableDb({
            "investment_transactions": [
                {
                    "id": "rut-1", "category": "Cổ phiếu", "action": "Rút tiền",
                    "linked_cash_flow_id": "cash-1", "detail_summary": "Rút tiền 50.000 ₫ · Từ Cổ Phiếu",
                    "note": "",
                },
                {
                    "id": "legacy-1", "category": "Cổ phiếu", "action": "Mua",
                    "linked_cash_flow_id": "cash-old",
                    "detail_summary": "Mua · Đồng bộ từ Nguồn tiền", "note": "",
                },
            ],
        })
        with patch.object(sodautu, "supabase", db):
            deleted = sodautu.loai_bo_giao_dich_dau_tu_dong_bo_hien_co()

        self.assertEqual(deleted, 1)
        in_calls = [x for x in db.log if x[0] == "in"]
        self.assertEqual(in_calls[0][2], ("id", ["legacy-1"]))

    def test_cash_ignores_stock_withdraw_row_but_marks_synced_inflow_from_investment(self):
        row_rut = {
            "id": "a1", "category": "Cổ phiếu", "action": "Rút tiền",
            "total_amount": 50000, "use_cash": True,
        }
        self.assertIsNone(cash._phan_loai(row_rut, None))

        rows = [
            {
                "id": "a1", "tx_date": "2026-12-21", "category": "Cổ phiếu",
                "action": "Rút tiền", "asset": "Tiền mặt", "total_amount": 50000,
                "cash_source": "Từ Cổ Phiếu", "cash_purpose": "Nạp vào Nguồn tiền",
                "note": "rút", "linked_expense_id": None, "linked_cash_flow_id": "b1",
            },
            {
                "id": "b1", "tx_date": "2026-12-21", "category": "Tiền mặt",
                "action": "Nạp tiền", "asset": "Từ Cổ Phiếu", "total_amount": 50000,
                "cash_source": "Từ Cổ Phiếu", "cash_purpose": "Từ Cổ Phiếu",
                "note": "rút", "linked_expense_id": None, "linked_cash_flow_id": None,
            },
        ]
        db = FakeTableDb({
            "investment_transactions": rows,
            "cash_flow_transactions": [],
        })
        with patch.object(cash, "supabase", db), \
             patch.object(cash, "co_use_cash", return_value=False):
            su_kien = cash.doc_su_kien()

        self.assertEqual(len(su_kien), 1)
        sk = su_kien[0]
        self.assertEqual(sk["id"], "b1")
        self.assertEqual(sk["origin"], "investment")
        self.assertEqual(sk["flow_type"], "inflow")
        self.assertEqual(sk["source"], "Từ Cổ Phiếu")
        self.assertEqual(sk["action"], "Nạp tiền")
        self.assertEqual(sk["amount"], 50000)

    def _db_xoa(self, nap_amount=500000, rut_nguon=0, rut_co_phieu=500000):
        rows = [
            {
                "id": "nap-1", "category": "Tiền mặt", "action": "Nạp tiền",
                "asset": "Từ Cổ Phiếu", "cash_source": "Từ Cổ Phiếu",
                "cash_purpose": "Từ Cổ Phiếu", "total_amount": nap_amount,
                "tx_date": "2026-12-21", "note": None,
            },
            {
                "id": "cp-1", "category": "Cổ phiếu", "action": "Rút tiền",
                "asset": "Tiền mặt", "total_amount": rut_co_phieu,
                "linked_cash_flow_id": "nap-1", "tx_date": "2026-12-21",
                "note": None, "cash_source": "Từ Cổ Phiếu",
                "cash_purpose": "Nạp vào Nguồn tiền",
            },
            {
                "id": "nap-luong", "category": "Tiền mặt", "action": "Nạp tiền",
                "asset": "Từ Tiền lương", "cash_source": "Từ Tiền lương",
                "cash_purpose": "Từ Tiền lương", "total_amount": 4000000,
                "tx_date": "2026-12-19", "note": None,
            },
            {
                "id": "rut-dau-tu", "category": "Tiền mặt", "action": "Rút tiền",
                "asset": "Đầu Tư Cổ Phiếu", "cash_source": "Đầu Tư Cổ Phiếu",
                "cash_purpose": "Đầu Tư Cổ Phiếu", "total_amount": 1500000,
                "tx_date": "2026-12-21", "note": None,
            },
        ]
        if rut_nguon:
            rows.append({
                "id": "rut-nguon", "category": "Tiền mặt", "action": "Rút tiền",
                "asset": "Chi tiêu", "cash_source": "Chi tiêu",
                "cash_purpose": "Chi tiêu", "total_amount": rut_nguon,
                "tx_date": "2026-12-21", "note": None,
            })
        return FakeTableDb({
            "investment_transactions": rows,
            "cash_flow_transactions": [{"id": "nap-1"}],
            "expense_transactions": [],
        })

    def test_cash_edit_synced_inflow_is_blocked(self):
        db = self._db_xoa()
        cp_row = db.tables["investment_transactions"][1]
        with patch.object(cash, "supabase", db), \
             patch.object(cash, "co_use_cash", return_value=False), \
             patch.object(cash, "_dong_co_phieu_lien_ket", return_value=cp_row):
            with self.assertRaisesRegex(PermissionError, "chỉ sửa được tại menu Cổ phiếu"):
                cash.sua_giao_dich("nap-1", {
                    "id": "nap-1", "tx_date": "2026-12-21", "action": "Nạp tiền",
                    "source": "Từ Cổ Phiếu", "source_origin": "Từ Cổ Phiếu",
                    "withdraw_purpose": "", "purpose": "Từ Cổ Phiếu",
                    "amount": 1000000, "note": "rút về ví",
                    "sync_to_expense": False, "flow_type": "inflow",
                })

    def test_cash_delete_synced_inflow_removes_linked_stock_withdraw(self):
        db = self._db_xoa()
        cp_row = db.tables["investment_transactions"][1]
        with patch.object(cash, "supabase", db), \
             patch.object(cash, "co_use_cash", return_value=False), \
             patch.object(cash, "_dong_co_phieu_lien_ket", return_value=cp_row):
            cash.xoa_giao_dich("nap-1")
        deletes = [x for x in db.log if x[0] == "delete"]
        self.assertTrue(any(x[1] == "cash_flow_transactions" for x in deletes))
        self.assertTrue(any(x[1] == "investment_transactions" for x in deletes))

    def test_expense_budget_sums_cash_withdrawals_for_spending(self):
        db = FakeTableDb({
            "investment_transactions": [
                {
                    "id": "rut-chi-tieu", "tx_date": "2026-12-21", "asset": "Chi tiêu",
                    "cash_source": "Chi tiêu", "cash_purpose": "Chi tiêu",
                    "total_amount": 4000000, "note": None,
                },
                {
                    "id": "rut-dau-tu", "tx_date": "2026-12-21", "asset": "Đầu Tư Cổ Phiếu",
                    "cash_source": "Đầu Tư Cổ Phiếu", "cash_purpose": "Đầu Tư Cổ Phiếu",
                    "total_amount": 1500000, "note": None,
                },
            ],
        })
        with patch.object(chitieu, "supabase", db):
            rut = chitieu.doc_rut_dau_tu()

        self.assertEqual([w["id"] for w in rut], ["rut-chi-tieu"])
        self.assertEqual(chitieu.tong_ngan_sach_chi_tieu(rut), 4000000)

    def test_cash_delete_synced_inflow_blocks_when_cash_not_enough(self):
        db = self._db_xoa(rut_nguon=4200000)
        # Nguồn tiền: nạp 4.000.000 + 500.000 − rút 1.500.000 − rút thêm 4.200.000 < 0
        cp_row = db.tables["investment_transactions"][1]
        with patch.object(cash, "supabase", db), \
             patch.object(cash, "co_use_cash", return_value=False), \
             patch.object(cash, "_dong_co_phieu_lien_ket", return_value=cp_row):
            with self.assertRaisesRegex(ValueError, "Nguồn tiền không đủ"):
                cash.xoa_giao_dich("nap-1")

    def test_expense_delete_also_deletes_linked_source_money_row(self):
        db = FakeTableDb({
            "expense_transactions": [
                {
                    "id": "exp-1",
                    "record_type": "income",
                    "category": "Nạp tiền",
                    "linked_cash_flow_id": "cf-1",
                }
            ],
            "investment_transactions": [
                {"id": "cf-1", "category": "Tiền mặt", "action": "Rút tiền"},
            ],
            "cash_flow_transactions": [{"id": "cf-1"}],
            "cross_ledger_sync_dismissals": [],
        })
        with patch.object(chitieu, "supabase", db):
            chitieu.xoa_chi_tieu("exp-1")

        tables_deleted = [x[1] for x in db.log if x[0] == "delete"]
        self.assertIn("expense_transactions", tables_deleted)
        self.assertIn("cash_flow_transactions", tables_deleted)
        self.assertIn("investment_transactions", tables_deleted)
        self.assertTrue(any(x[0] == "upsert" for x in db.log))

    def test_cleanup_removes_source_money_rows_already_dismissed_from_expense(self):
        db = FakeTableDb({
            "cross_ledger_sync_dismissals": [
                {"source_ledger": "cash_flow", "source_record_id": "cf-1"},
            ],
            "investment_transactions": [
                {"id": "cf-1", "category": "Tiền mặt", "action": "Rút tiền"},
            ],
            "cash_flow_transactions": [{"id": "cf-1"}],
        })
        with patch.object(chitieu, "supabase", db):
            chitieu._don_dong_nguon_tien_da_xoa_o_chi_tieu()

        tables_deleted = [x[1] for x in db.log if x[0] == "delete"]
        self.assertIn("investment_transactions", tables_deleted)
        self.assertIn("cash_flow_transactions", tables_deleted)


if __name__ == "__main__":
    unittest.main()
