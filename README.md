# ระบบยืม-คืนอุปกรณ์ ห้องคอมพิวเตอร์

## โครงสร้างไฟล์
```
borrow-system/
├── index.html   — หน้าเว็บหลัก
├── style.css    — สไตล์โทนสีดำน้ำเงิน
├── app.js       — JavaScript (CRUD + animation)
├── app.py       — Python Flask Backend (API)
└── data.json    — ฐานข้อมูล JSON (สร้างอัตโนมัติ)
```

## วิธีรัน

### แบบไฟล์เดียว (ไม่ต้อง Python)
เปิดไฟล์ `index.html` ด้วย browser โดยตรง — ทำงานได้เลย (ข้อมูลอยู่ใน JavaScript)

### แบบเชื่อม Python Backend
```bash
pip install flask flask-cors
python app.py
# เปิด http://localhost:5000
```

## API Endpoints
| Method | URL | คำอธิบาย |
|--------|-----|-----------|
| GET | /api/stats | สถิติภาพรวม |
| GET | /api/students | รายชื่อนักศึกษา |
| POST | /api/students | เพิ่มนักศึกษา |
| PUT | /api/students/:id | แก้ไขนักศึกษา |
| GET | /api/equipment | รายการอุปกรณ์ |
| POST | /api/equipment | เพิ่มอุปกรณ์ |
| PUT | /api/equipment/:id | แก้ไขอุปกรณ์ |
| DELETE | /api/equipment/:id | ลบอุปกรณ์ |
| GET | /api/borrows | ประวัติการยืม |
| POST | /api/borrows | บันทึกการยืม |
| POST | /api/borrows/:id/return | บันทึกการคืน |
| GET | /api/report/csv | ส่งออก CSV |
| GET | /api/notifications | การแจ้งเตือน |

## ฟีเจอร์
- แดชบอร์ดแสดงสถิติแบบ real-time
- บันทึกยืม/คืนพร้อม validation
- ค้นหานักศึกษาและอุปกรณ์
- แจ้งเตือนรายการเกินกำหนด
- กราฟแสดงข้อมูลประจำเดือน
- ส่งออกรายงาน CSV
- Particle animation background
- โทนสีดำน้ำเงิน Dark Theme
