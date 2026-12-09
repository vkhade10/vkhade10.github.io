"""Build the public demonstration from its editable, synthetic Excel catalog."""
import json
import re
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "demo-inventory.xlsx"
HEADERS = ("key", "item", "type", "process", "process_code", "machine", "machine_code",
           "replenishable", "tracking", "quantity", "unit", "location")
EXAMPLES = [
    ("a", "Brass nozzle · 0.4 mm", "Extruder spare", "FFF", "FFF", "Modix BIG Meter", "MBM",
     "Yes", "Stock quantity", 10, "pieces", "Demo cabinet A · Drawer 2"),
    ("b", "Digital caliper", "Inspection tool", "General lab", "GEN", "Shared equipment", "SHR",
     "No", "Individual item", 1, "instrument", "Demo metrology bench"),
    ("c", "Resin filter", "Consumable", "SLA", "SLA", "Resin station", "RS1",
     "Yes", "Stock quantity", 12, "filters", "Demo cabinet B · Shelf 1"),
    ("d", "Mold locating ring", "Mold component", "Injection molding", "IM", "Injection press", "IP1",
     "No", "Individual item", 1, "component", "Demo tooling rack"),
    ("e", "Mixing tip", "Mixing accessory", "HPRTM", "HP", "Metering unit", "MU1",
     "Yes", "Stock quantity", 8, "tips", "Demo consumables drawer"),
    ("f", "Treatment fixture", "Workholding", "Plasmatreat", "PT", "Treatment station", "TS1",
     "No", "Individual item", 1, "fixture", "Demo fixture rack"),
]


def seed():
    book = Workbook()
    sheet = book.active
    sheet.title = "Public demo"
    sheet.append(HEADERS)
    for row in EXAMPLES:
        sheet.append(row)
    sheet.freeze_panes = "C2"
    sheet.auto_filter.ref = sheet.dimensions
    for cell in sheet[1]:
        cell.fill = PatternFill("solid", fgColor="143B35")
        cell.font = Font(color="FFFFFF", bold=True)
    for i, column in enumerate(sheet.columns, 1):
        sheet.column_dimensions[get_column_letter(i)].width = max(len(str(c.value)) for c in column) + 4
    book.save(BOOK)


def build():
    book = load_workbook(BOOK, read_only=True, data_only=True)
    try:
        rows = iter(book["Public demo"].values)
        if tuple(next(rows)) != HEADERS:
            raise ValueError("Keep the demo column names and order.")
        records = [dict(zip(HEADERS, row, strict=True)) for row in rows if any(row)]
    finally:
        book.close()
    keys = set()
    for r in records:
        key = r["key"]
        if not isinstance(key, str) or not re.fullmatch("[a-z0-9]{1,4}", key) or key in keys:
            raise ValueError("Each record needs a distinct short lowercase key.")
        keys.add(key)
        if not all(re.fullmatch("[A-Z0-9]{1,6}", str(r[c])) for c in ("process_code", "machine_code")):
            raise ValueError("Use 1–6 capital letters or digits per short code.")
        if any(r[c] in ("", None) for c in HEADERS) or r["replenishable"] not in ("Yes", "No"):
            raise ValueError("Complete every public demo field.")
        if r["tracking"] not in ("Individual item", "Stock quantity"):
            raise ValueError("Unknown tracking method")
    if not records:
        raise ValueError("Add at least one sample record.")
    (ROOT / "catalog.js").write_text(
        "const catalog = " + json.dumps(records, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    if not BOOK.exists():
        seed()
    build()
