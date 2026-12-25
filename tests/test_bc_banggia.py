import datetime as dt
import importlib
import sys
import types
import unittest
from unittest.mock import patch

db_connection = types.ModuleType("db_connection")
db_connection.supabase = object()
with patch.dict(sys.modules, {"db_connection": db_connection}):
    bc_banggia = importlib.import_module("bc_banggia")


class BcBangGiaTests(unittest.TestCase):
    def test_lui_thang_clamps_cuoi_thang(self):
        self.assertEqual(
            bc_banggia._lui_thang(dt.date(2026, 8, 31), 1),
            dt.date(2026, 7, 31),
        )
        self.assertEqual(
            bc_banggia._lui_thang(dt.date(2026, 3, 31), 1),
            dt.date(2026, 2, 28),
        )
        self.assertEqual(
            bc_banggia._lui_thang(dt.date(2026, 12, 25), 6),
            dt.date(2026, 6, 25),
        )

    def test_tinh_tu_lich_su_high_avg6_va_gia_hien_tai(self):
        rows = [
            {"date": dt.date(2026, 6, 25), "high": 30000.0, "close": 20000.0},
            {"date": dt.date(2026, 8, 1), "high": 25000.0, "close": 24000.0},
            {"date": dt.date(2026, 10, 1), "high": 20000.0, "close": 19000.0},
            {"date": dt.date(2026, 12, 1), "high": 18000.0, "close": 17000.0},
        ]
        kq = bc_banggia._tinh_tu_lich_su(
            "TCB", rows, 18500.0, dt.date(2026, 12, 25)
        )
        self.assertTrue(kq["ok"])
        self.assertEqual(
            kq["highs"],
            {"1": 18000, "2": 18000, "3": 20000, "4": 20000, "5": 25000, "6": 30000},
        )
        self.assertEqual(kq["avg6"], 20000)
        self.assertEqual(kq["high_dates"], {
            "1": "2026-12-01", "2": "2026-12-01", "3": "2026-10-01",
            "4": "2026-10-01", "5": "2026-08-01", "6": "2026-06-25",
        })
        self.assertEqual(kq["avg_from"], "2026-06-25")
        self.assertEqual(kq["avg_to"], "2026-12-01")
        self.assertEqual(kq["last_date"], "2026-12-01")
        self.assertEqual(kq["current"], 18500)
        self.assertEqual(kq["current_source"], "SSI iBoard")

        kq_fallback = bc_banggia._tinh_tu_lich_su(
            "TCB", rows, None, dt.date(2026, 12, 25)
        )
        self.assertEqual(kq_fallback["current"], 17000)
        self.assertEqual(kq_fallback["current_source"], "VNDirect")

    def test_tinh_tu_lich_su_rong_bao_loi(self):
        with self.assertRaises(ValueError):
            bc_banggia._tinh_tu_lich_su(
                "XXX", [], None, dt.date(2026, 12, 25)
            )

    def test_hop_le_ma(self):
        self.assertTrue(bc_banggia._hop_le_ma("TCB"))
        self.assertTrue(bc_banggia._hop_le_ma("E1VFVN30"))
        self.assertFalse(bc_banggia._hop_le_ma("BAD TICKER"))
        self.assertFalse(bc_banggia._hop_le_ma("A"))

    def test_gia_mua_tb_chi_tinh_phan_con_nam_giu(self):
        rows = [
            {"asset": "TCB", "action": "Mua", "quantity": 300, "unit_price": 14560, "total_amount": 4374552, "tx_date": "2026-12-14"},
            {"asset": "TCB", "action": "Bán", "quantity": 300, "unit_price": 30000, "total_amount": 8977500, "tx_date": "2026-12-24"},
            {"asset": "TCB", "action": "Mua", "quantity": 100, "unit_price": 18000, "total_amount": 1802700, "tx_date": "2026-12-25"},
            {"asset": "HCM", "action": "Mua", "quantity": 100, "unit_price": 10000, "total_amount": 1000000, "tx_date": "2026-12-01"},
            {"asset": "HCM", "action": "Mua", "quantity": 100, "unit_price": 20000, "total_amount": 2000000, "tx_date": "2026-12-02"},
            {"asset": "HCM", "action": "Bán", "quantity": 100, "unit_price": 25000, "total_amount": 2500000, "tx_date": "2026-12-03"},
            {"asset": "VAB", "action": "Mua", "quantity": 200, "unit_price": 10400, "total_amount": 2080000, "tx_date": "2026-12-01"},
            {"asset": "VAB", "action": "Bán", "quantity": 200, "unit_price": 9000, "total_amount": 1800000, "tx_date": "2026-12-02"},
            {"asset": "BSR", "action": "Cổ tức", "quantity": 100, "unit_price": None, "total_amount": 0, "tx_date": "2026-12-03"},
            {"asset": "FPT", "action": "Mua", "quantity": 100, "unit_price": 50000, "total_amount": 5000000, "tx_date": "2026-12-01"},
            {"asset": "FPT", "action": "Cổ tức", "quantity": 100, "unit_price": None, "total_amount": 0, "tx_date": "2026-12-02"},
        ]
        kq = bc_banggia._tinh_gia_mua_tb(rows)
        self.assertEqual(kq.get("TCB"), 18000)
        self.assertEqual(kq.get("HCM"), 15000)
        self.assertEqual(kq.get("FPT"), 25000)
        self.assertNotIn("VAB", kq)
        self.assertNotIn("BSR", kq)


if __name__ == "__main__":
    unittest.main()
