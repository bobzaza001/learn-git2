#!/usr/bin/env python3
"""
ระบบยืม-คืนอุปกรณ์ ห้องคอมพิวเตอร์
Python Backend (Flask) — รันด้วย: python app.py
"""

import json
import os
from datetime import datetime, timedelta, date
from pathlib import Path

# ── Try importing Flask (show install hint if missing) ──────────────────────
try:
    from flask import Flask, jsonify, request, send_from_directory
    from flask_cors import CORS
except ImportError:
    print("=" * 60)
    print("📦 ติดตั้ง dependencies ก่อนใช้งาน:")
    print("   pip install flask flask-cors")
    print("=" * 60)
    raise

# ── Setup ────────────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent
DATA_FILE = BASE_DIR / "data.json"

app = Flask(__name__, static_folder=str(BASE_DIR), static_url_path="")
CORS(app)

# ── Default Data ─────────────────────────────────────────────────────────────
DEFAULT_DATA = {
    "students": [
        {"id": "65-1001", "name": "นายสมชาย ใจดี",        "class": "ปวส.1/1", "phone": "081-234-5678"},
        {"id": "65-1042", "name": "น.ส.วิไล มั่นใจ",       "class": "ปวส.1/2", "phone": "082-345-6789"},
        {"id": "66-2015", "name": "นายธนกร สุขใส",         "class": "ปวส.2/1", "phone": "083-456-7890"},
        {"id": "66-2088", "name": "น.ส.พิมพ์ใจ รักเรียน",  "class": "ปวส.2/2", "phone": "084-567-8901"},
        {"id": "67-3011", "name": "นายปิยะ เก่งมาก",       "class": "ปวช.1/1", "phone": "085-678-9012"},
        {"id": "67-3055", "name": "น.ส.มาลี สดใส",         "class": "ปวช.1/2", "phone": "086-789-0123"},
    ],
    "equipment": [
        {"id": "EQ001", "name": "เมาส์ Logitech #01",  "type": "เมาส์",    "serial": "LOG-2024-001", "status": "ว่าง"},
        {"id": "EQ002", "name": "เมาส์ Logitech #02",  "type": "เมาส์",    "serial": "LOG-2024-002", "status": "ว่าง"},
        {"id": "EQ003", "name": "เมาส์ Logitech #03",  "type": "เมาส์",    "serial": "LOG-2024-003", "status": "ว่าง"},
        {"id": "EQ004", "name": "คีย์บอร์ด #07",        "type": "คีย์บอร์ด", "serial": "KB-2023-007",  "status": "ถูกยืม"},
        {"id": "EQ005", "name": "คีย์บอร์ด #08",        "type": "คีย์บอร์ด", "serial": "KB-2023-008",  "status": "ว่าง"},
        {"id": "EQ006", "name": "หูฟัง Sony #05",       "type": "หูฟัง",    "serial": "SNY-2024-005", "status": "ถูกยืม"},
        {"id": "EQ007", "name": "หูฟัง Sony #06",       "type": "หูฟัง",    "serial": "SNY-2024-006", "status": "ว่าง"},
        {"id": "EQ008", "name": "สายชาร์จ USB-C #03",   "type": "สายชาร์จ", "serial": "CHG-2024-003", "status": "ถูกยืม"},
        {"id": "EQ009", "name": "สายชาร์จ USB-C #04",   "type": "สายชาร์จ", "serial": "CHG-2024-004", "status": "ชำรุด"},
        {"id": "EQ010", "name": "เมาส์ Logitech #14",   "type": "เมาส์",    "serial": "LOG-2024-014", "status": "ถูกยืม"},
    ],
    "borrows": [
        {"id": "BR001", "studentId": "65-1001", "equipId": "EQ010",
         "borrowDate": "2025-05-27", "dueDate": "2025-05-29",
         "returnDate": None, "status": "กำลังยืม", "note": ""},
        {"id": "BR002", "studentId": "65-1042", "equipId": "EQ004",
         "borrowDate": "2025-05-26", "dueDate": "2025-05-27",
         "returnDate": None, "status": "เกินกำหนด", "note": ""},
        {"id": "BR003", "studentId": "66-2015", "equipId": "EQ008",
         "borrowDate": "2025-05-25", "dueDate": "2025-05-26",
         "returnDate": None, "status": "เกินกำหนด", "note": ""},
        {"id": "BR004", "studentId": "66-2088", "equipId": "EQ006",
         "borrowDate": "2025-05-28", "dueDate": "2025-05-30",
         "returnDate": None, "status": "กำลังยืม", "note": ""},
        {"id": "BR005", "studentId": "67-3011", "equipId": "EQ002",
         "borrowDate": "2025-05-24", "dueDate": "2025-05-25",
         "returnDate": "2025-05-25", "status": "คืนแล้ว", "note": "คืนสภาพดี"},
    ],
    "next_borrow_num": 6,
}

# ── Data Helpers ─────────────────────────────────────────────────────────────
def load_data() -> dict:
    if DATA_FILE.exists():
        with open(DATA_FILE, encoding="utf-8") as f:
            return json.load(f)
    save_data(DEFAULT_DATA)
    return DEFAULT_DATA.copy()

def save_data(data: dict):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def refresh_statuses(data: dict):
    today_str = date.today().isoformat()
    for b in data["borrows"]:
        if b["status"] != "คืนแล้ว" and not b["returnDate"]:
            if b["dueDate"] < today_str:
                b["status"] = "เกินกำหนด"

def next_borrow_id(data: dict) -> str:
    num = data.get("next_borrow_num", 1)
    data["next_borrow_num"] = num + 1
    return f"BR{num:03d}"

def next_equip_id(data: dict) -> str:
    return f"EQ{len(data['equipment'])+1:03d}"

# ── Serve Frontend ────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return send_from_directory(str(BASE_DIR), "index.html")

# ── Stats ─────────────────────────────────────────────────────────────────────
@app.route("/api/stats")
def get_stats():
    data = load_data()
    refresh_statuses(data)
    save_data(data)
    total     = len(data["equipment"])
    borrowed  = sum(1 for b in data["borrows"] if b["status"] != "คืนแล้ว")
    overdue   = sum(1 for b in data["borrows"] if b["status"] == "เกินกำหนด")
    available = sum(1 for e in data["equipment"] if e["status"] == "ว่าง")
    return jsonify({
        "total": total, "borrowed": borrowed,
        "overdue": overdue, "available": available,
    })

# ── Students ──────────────────────────────────────────────────────────────────
@app.route("/api/students", methods=["GET"])
def get_students():
    data = load_data()
    q = request.args.get("q", "").lower()
    students = data["students"]
    if q:
        students = [s for s in students if q in s["name"].lower() or q in s["id"]]
    return jsonify(students)

@app.route("/api/students/<sid>", methods=["GET"])
def get_student(sid):
    data = load_data()
    s = next((x for x in data["students"] if x["id"] == sid), None)
    if not s:
        return jsonify({"error": "ไม่พบนักศึกษา"}), 404
    return jsonify(s)

@app.route("/api/students", methods=["POST"])
def add_student():
    data = load_data()
    body = request.json or {}
    sid  = body.get("id", "").strip()
    name = body.get("name", "").strip()
    if not sid or not name:
        return jsonify({"error": "กรุณากรอก id และ name"}), 400
    if any(s["id"] == sid for s in data["students"]):
        return jsonify({"error": "รหัสนักศึกษานี้มีอยู่แล้ว"}), 400
    student = {"id": sid, "name": name, "class": body.get("class", "-"), "phone": body.get("phone", "-")}
    data["students"].append(student)
    save_data(data)
    return jsonify(student), 201

@app.route("/api/students/<sid>", methods=["PUT"])
def update_student(sid):
    data = load_data()
    s = next((x for x in data["students"] if x["id"] == sid), None)
    if not s:
        return jsonify({"error": "ไม่พบนักศึกษา"}), 404
    body = request.json or {}
    s.update({k: body[k] for k in ("name", "class", "phone") if k in body})
    save_data(data)
    return jsonify(s)

# ── Equipment ─────────────────────────────────────────────────────────────────
@app.route("/api/equipment", methods=["GET"])
def get_equipment():
    data = load_data()
    q      = request.args.get("q", "").lower()
    status = request.args.get("status", "")
    equip  = data["equipment"]
    if q:      equip = [e for e in equip if q in e["name"].lower() or q in e["type"]]
    if status: equip = [e for e in equip if e["status"] == status]
    return jsonify(equip)

@app.route("/api/equipment", methods=["POST"])
def add_equipment():
    data = load_data()
    body = request.json or {}
    name = body.get("name", "").strip()
    if not name:
        return jsonify({"error": "กรุณากรอกชื่ออุปกรณ์"}), 400
    eq = {
        "id":     next_equip_id(data),
        "name":   name,
        "type":   body.get("type", "อื่นๆ"),
        "serial": body.get("serial", "-"),
        "status": "ว่าง",
    }
    data["equipment"].append(eq)
    save_data(data)
    return jsonify(eq), 201

@app.route("/api/equipment/<eid>", methods=["PUT"])
def update_equipment(eid):
    data = load_data()
    eq = next((x for x in data["equipment"] if x["id"] == eid), None)
    if not eq:
        return jsonify({"error": "ไม่พบอุปกรณ์"}), 404
    body = request.json or {}
    eq.update({k: body[k] for k in ("name", "status") if k in body})
    save_data(data)
    return jsonify(eq)

@app.route("/api/equipment/<eid>", methods=["DELETE"])
def delete_equipment(eid):
    data = load_data()
    idx = next((i for i, e in enumerate(data["equipment"]) if e["id"] == eid), None)
    if idx is None:
        return jsonify({"error": "ไม่พบอุปกรณ์"}), 404
    removed = data["equipment"].pop(idx)
    save_data(data)
    return jsonify({"deleted": removed["id"]})

# ── Borrows ───────────────────────────────────────────────────────────────────
@app.route("/api/borrows", methods=["GET"])
def get_borrows():
    data = load_data()
    refresh_statuses(data)
    save_data(data)
    q      = request.args.get("q", "").lower()
    status = request.args.get("status", "")
    borrows = data["borrows"]
    if status: borrows = [b for b in borrows if b["status"] == status]
    if q:
        student_ids = {s["id"] for s in data["students"] if q in s["name"].lower() or q in s["id"]}
        borrows = [b for b in borrows if b["studentId"] in student_ids or
                   any(q in e["name"].lower() for e in data["equipment"] if e["id"] == b["equipId"])]
    return jsonify(list(reversed(borrows)))

@app.route("/api/borrows", methods=["POST"])
def create_borrow():
    data = load_data()
    body = request.json or {}
    student_id = body.get("studentId", "").strip()
    equip_id   = body.get("equipId",   "").strip()
    due_date   = body.get("dueDate",   "")

    if not student_id or not equip_id or not due_date:
        return jsonify({"error": "กรุณากรอกข้อมูลให้ครบ"}), 400
    if not any(s["id"] == student_id for s in data["students"]):
        return jsonify({"error": "ไม่พบนักศึกษา"}), 404
    eq = next((e for e in data["equipment"] if e["id"] == equip_id), None)
    if not eq:
        return jsonify({"error": "ไม่พบอุปกรณ์"}), 404
    if eq["status"] != "ว่าง":
        return jsonify({"error": f"อุปกรณ์นี้ไม่พร้อมให้ยืม (สถานะ: {eq['status']})"}), 400

    borrow = {
        "id":         next_borrow_id(data),
        "studentId":  student_id,
        "equipId":    equip_id,
        "borrowDate": body.get("borrowDate", date.today().isoformat()),
        "dueDate":    due_date,
        "returnDate": None,
        "status":     "กำลังยืม",
        "note":       body.get("note", ""),
    }
    eq["status"] = "ถูกยืม"
    data["borrows"].append(borrow)
    save_data(data)
    return jsonify(borrow), 201

@app.route("/api/borrows/<bid>/return", methods=["POST"])
def return_borrow(bid):
    data = load_data()
    b = next((x for x in data["borrows"] if x["id"] == bid), None)
    if not b:
        return jsonify({"error": "ไม่พบรายการยืม"}), 404
    if b["status"] == "คืนแล้ว":
        return jsonify({"error": "คืนอุปกรณ์นี้แล้ว"}), 400
    body = request.json or {}
    b["returnDate"] = date.today().isoformat()
    b["status"]     = "คืนแล้ว"
    b["note"]       = body.get("note", b["note"])
    eq = next((e for e in data["equipment"] if e["id"] == b["equipId"]), None)
    if eq:
        eq["status"] = "ว่าง"
    save_data(data)
    return jsonify(b)

# ── Report / Export ───────────────────────────────────────────────────────────
@app.route("/api/report/summary")
def report_summary():
    data = load_data()
    refresh_statuses(data)
    today_str = date.today().isoformat()
    this_month = today_str[:7]
    borrows_this_month = [b for b in data["borrows"] if b["borrowDate"].startswith(this_month)]
    returned_on_time = [
        b for b in borrows_this_month
        if b["returnDate"] and b["returnDate"] <= b["dueDate"]
    ]
    # Most borrowed equipment type
    type_count = {}
    for b in data["borrows"]:
        eq = next((e for e in data["equipment"] if e["id"] == b["equipId"]), None)
        if eq:
            type_count[eq["type"]] = type_count.get(eq["type"], 0) + 1
    top_type = max(type_count, key=type_count.get) if type_count else "-"
    overdue_students = len({b["studentId"] for b in data["borrows"] if b["status"] == "เกินกำหนด"})
    return jsonify({
        "borrowsThisMonth":   len(borrows_this_month),
        "onTimeRate":         round(len(returned_on_time) / max(len(borrows_this_month), 1) * 100),
        "topBorrowedType":    top_type,
        "overdueStudents":    overdue_students,
    })

@app.route("/api/report/csv")
def report_csv():
    import csv, io
    data = load_data()
    refresh_statuses(data)
    si = io.StringIO()
    si.write('\ufeff')  # UTF-8 BOM for Excel
    w = csv.writer(si)
    w.writerow(["รหัสยืม","รหัสนักศึกษา","ชื่อ","อุปกรณ์","วันยืม","กำหนดคืน","วันคืนจริง","สถานะ","หมายเหตุ"])
    for b in data["borrows"]:
        s = next((x for x in data["students"] if x["id"] == b["studentId"]), {})
        e = next((x for x in data["equipment"] if x["id"] == b["equipId"]), {})
        w.writerow([b["id"], b["studentId"], s.get("name",""), e.get("name",""),
                    b["borrowDate"], b["dueDate"], b["returnDate"] or "", b["status"], b["note"]])
    output = si.getvalue()
    from flask import Response
    return Response(output, mimetype="text/csv",
                    headers={"Content-Disposition": f"attachment; filename=borrow_{date.today()}.csv"})

# ── Notifications ─────────────────────────────────────────────────────────────
@app.route("/api/notifications")
def get_notifications():
    data = load_data()
    refresh_statuses(data)
    notifs = []
    for b in data["borrows"]:
        if b["status"] == "เกินกำหนด":
            s = next((x for x in data["students"] if x["id"] == b["studentId"]), {})
            e = next((x for x in data["equipment"] if x["id"] == b["equipId"]), {})
            overdue_days = (date.today() - date.fromisoformat(b["dueDate"])).days
            notifs.append({
                "type": "danger",
                "message": f'{s.get("name","?")} ค้างคืน {e.get("name","?")} เกิน {overdue_days} วัน',
            })
    no_stock = [e for e in data["equipment"] if e["status"] == "ว่าง"]
    for t in ["เมาส์","คีย์บอร์ด","หูฟัง","สายชาร์จ"]:
        avail = sum(1 for e in no_stock if e["type"] == t)
        if avail == 0:
            notifs.append({"type": "warning", "message": f"อุปกรณ์ประเภท {t} คงเหลือ 0 ชิ้น"})
    return jsonify(notifs[:10])

# ── Main ──────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("🖥️  ระบบยืม-คืนอุปกรณ์ ห้องคอมพิวเตอร์")
    print("=" * 60)
    print(f"📂 ไฟล์ข้อมูล : {DATA_FILE}")
    print(f"🌐 เปิดเบราว์เซอร์: http://localhost:5000")
    print("   กด Ctrl+C เพื่อหยุดเซิร์ฟเวอร์")
    print("=" * 60)
    app.run(debug=True, port=5000)
