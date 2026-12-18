import unittest
from unittest.mock import Mock, patch

import price_source


class PriceSourceTests(unittest.TestCase):
    @patch("price_source.requests.get")
    def test_ssi_returns_prior_close(self, get):
        response = Mock()
        response.json.return_value = {
            "data": {
                "matchedPrice": 20500,
                "priorClosePrice": 20400,
                "refPrice": 20400,
            }
        }
        get.return_value = response

        self.assertEqual(price_source._tu_ssi_chi_tiet("TCB"), (20500, 20400))

    @patch("price_source.requests.get")
    def test_vndirect_converts_two_closes_to_vnd(self, get):
        response = Mock()
        response.json.return_value = {
            "data": [{"close": 20.5}, {"close": 20.4}]
        }
        get.return_value = response

        self.assertEqual(price_source._tu_vndirect_chi_tiet("TCB"), (20500, 20400))
        self.assertEqual(get.call_args.kwargs["params"]["sort"], "date:desc")
        self.assertEqual(get.call_args.kwargs["params"]["size"], 2)

    @patch("price_source._tu_vndirect_chi_tiet")
    @patch("price_source._tu_ssi_chi_tiet", return_value=(20500, 20400))
    def test_detailed_price_result_includes_previous_close(self, ssi, vndirect):
        self.assertEqual(
            price_source.lay_gia_chi_tiet(["TCB"]),
            (
                {"TCB": 20500},
                {"TCB": 20400},
                {},
                {"TCB": "SSI iBoard"},
            ),
        )
        vndirect.assert_not_called()


if __name__ == "__main__":
    unittest.main()
