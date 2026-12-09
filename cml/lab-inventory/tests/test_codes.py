"""Independent matrix check. Requires Python reportlab and Node 18+ on PATH."""
import json
from pathlib import Path
import subprocess
import unittest
from reportlab.graphics.barcode import qrencoder

ROOT = Path(__file__).resolve().parents[1]


class Codes(unittest.TestCase):
    def test_reference_encoder(self):
        values = ["a", "a" * 18, "a" * 33, "a" * 54, "a" * 79,
                  "https://vkhade10.github.io/cml/lab-inventory/#a/FFF-MBM-R-20261209-132405"]
        script = (ROOT / "qr.js").read_text() + "\nconsole.log(JSON.stringify(" + json.dumps(values) + ".map(qrMatrix)));"
        result = subprocess.run(["node", "-"], input=script, text=True, capture_output=True, check=True)
        for value, matrix in zip(values, json.loads(result.stdout), strict=True):
            reference = qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.L)
            reference.addData(qrencoder.QR8bitByte(value))
            reference.version = reference.calculate_version()
            reference.makeImpl(False, 0)
            self.assertEqual(matrix, reference.modules, value)


if __name__ == "__main__":
    unittest.main()
