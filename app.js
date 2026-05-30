// ─── Data Store ───────────────────────────────────────────────────────────────
const DB = {
  students: [
    { id: '65-1001', name: 'นายสมชาย ใจดี',      class: 'ปวส.1/1', phone: '081-234-5678' },
    { id: '65-1042', name: 'น.ส.วิไล มั่นใจ',     class: 'ปวส.1/2', phone: '082-345-6789' },
    { id: '66-2015', name: 'นายธนกร สุขใส',       class: 'ปวส.2/1', phone: '083-456-7890' },
    { id: '66-2088', name: 'น.ส.พิมพ์ใจ รักเรียน', class: 'ปวส.2/2', phone: '084-567-8901' },
    { id: '67-3011', name: 'นายปิยะ เก่งมาก',     class: 'ปวช.1/1', phone: '085-678-9012' },
    { id: '67-3055', name: 'น.ส.มาลี สดใส',       class: 'ปวช.1/2', phone: '086-789-0123' },
  ],
  equipment: [
    { id: 'EQ001', name: 'เมาส์ Logitech #01', type: 'เมาส์',   serial: 'LOG-2024-001', status: 'ว่าง' },
    { id: 'EQ002', name: 'เมาส์ Logitech #02', type: 'เมาส์',   serial: 'LOG-2024-002', status: 'คืนแล้ว' },
    { id: 'EQ003', name: 'เมาส์ Logitech #03', type: 'เมาส์',   serial: 'LOG-2024-003', status: 'ว่าง' },
    { id: 'EQ004', name: 'คีย์บอร์ด #07',       type: 'คีย์บอร์ด', serial: 'KB-2023-007',  status: 'ถูกยืม' },
    { id: 'EQ005', name: 'คีย์บอร์ด #08',       type: 'คีย์บอร์ด', serial: 'KB-2023-008',  status: 'ว่าง' },
    { id: 'EQ006', name: 'หูฟัง Sony #05',      type: 'หูฟัง',   serial: 'SNY-2024-005', status: 'ถูกยืม' },
    { id: 'EQ007', name: 'หูฟัง Sony #06',      type: 'หูฟัง',   serial: 'SNY-2024-006', status: 'ว่าง' },
    { id: 'EQ008', name: 'สายชาร์จ USB-C #03',  type: 'สายชาร์จ', serial: 'CHG-2024-003', status: 'ถูกยืม' },
    { id: 'EQ009', name: 'สายชาร์จ USB-C #04',  type: 'สายชาร์จ', serial: 'CHG-2024-004', status: 'ชำรุด' },
    { id: 'EQ010', name: 'เมาส์ Logitech #14',  type: 'เมาส์',   serial: 'LOG-2024-014', status: 'ถูกยืม' },
  ],
  borrows: [
    { id: 'BR001', studentId: '65-1001', equipId: 'EQ010', borrowDate: '2025-05-27', dueDate: '2025-05-29', returnDate: null, status: 'กำลังยืม', note: '' },
    { id: 'BR002', studentId: '65-1042', equipId: 'EQ004', borrowDate: '2025-05-26', dueDate: '2025-05-27', returnDate: null, status: 'เกินกำหนด', note: '' },
    { id: 'BR003', studentId: '66-2015', equipId: 'EQ008', borrowDate: '2025-05-25', dueDate: '2025-05-26', returnDate: null, status: 'เกินกำหนด', note: '' },
    { id: 'BR004', studentId: '66-2088', equipId: 'EQ006', borrowDate: '2025-05-28', dueDate: '2025-05-30', returnDate: null, status: 'กำลังยืม', note: '' },
    { id: 'BR005', studentId: '67-3011', equipId: 'EQ002', borrowDate: '2025-05-24', dueDate: '2025-05-25', returnDate: '2025-05-25', status: 'คืนแล้ว', note: 'คืนสภาพดี' },
  ],
};

let nextBorrowNum = 6;

// ─── Utilities ────────────────────────────────────────────────────────────────
function getStudent(id) { return DB.students.find(s => s.id === id); }
function getEquip(id)   { return DB.equipment.find(e => e.id === id); }
function today()        { return new Date().toISOString().split('T')[0]; }

function statusBadge(status) {
  const map = {
    'กำลังยืม': 'badge-warning',
    'เกินกำหนด': 'badge-danger',
    'คืนแล้ว':   'badge-success',
    'ว่าง':      'badge-success',
    'ถูกยืม':    'badge-warning',
    'ชำรุด':     'badge-danger',
  };
  const iconMap = {
    'กำลังยืม': 'fa-clock',
    'เกินกำหนด': 'fa-triangle-exclamation',
    'คืนแล้ว':  'fa-check',
    'ว่าง':     'fa-circle-check',
    'ถูกยืม':   'fa-paper-plane',
    'ชำรุด':    'fa-wrench',
  };
  return `<span class="badge ${map[status]||'badge-gray'}">
    <i class="fa-solid ${iconMap[status]||'fa-circle'}"></i> ${status}
  </span>`;
}

function fmtDate(d) {
  if (!d) return '-';
  const [y, m, day] = d.split('-');
  const months = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  return `${parseInt(day)} ${months[parseInt(m)-1]} ${parseInt(y)+543}`;
}

function isOverdue(dueDate, returnDate) {
  if (returnDate) return false;
  return new Date(dueDate) < new Date(today());
}

function refreshStatuses() {
  DB.borrows.forEach(b => {
    if (b.status !== 'คืนแล้ว' && isOverdue(b.dueDate, b.returnDate)) {
      b.status = 'เกินกำหนด';
    }
  });
}

// ─── Toast Notifications ──────────────────────────────────────────────────────
function toast(msg, type = 'info') {
  const icons = { success:'fa-circle-check', error:'fa-circle-xmark', info:'fa-circle-info' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<i class="fa-solid ${icons[type]}"></i> ${msg}`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => { el.style.animation = 'slide-in-right .3s reverse'; setTimeout(() => el.remove(), 300); }, 3000);
}

// ─── Stats Counter Animation ──────────────────────────────────────────────────
function animateCounter(el, target, duration = 800) {
  let start = 0;
  const step = Math.ceil(target / (duration / 16));
  const timer = setInterval(() => {
    start += step;
    if (start >= target) { el.textContent = target; clearInterval(timer); }
    else el.textContent = start;
  }, 16);
}

function updateStats() {
  refreshStatuses();
  const borrowed  = DB.borrows.filter(b => b.status !== 'คืนแล้ว').length;
  const overdue   = DB.borrows.filter(b => b.status === 'เกินกำหนด').length;
  const total     = DB.equipment.length;
  const available = DB.equipment.filter(e => e.status === 'ว่าง').length;

  [['s-total', total], ['s-borrowed', borrowed], ['s-overdue', overdue], ['s-available', available]]
    .forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) animateCounter(el, val);
    });
}

// ─── Navigation ───────────────────────────────────────────────────────────────
const titles = {
  dashboard: 'แดชบอร์ด', borrow: 'บันทึกการยืม',
  return: 'บันทึกการคืน', equipment: 'จัดการอุปกรณ์',
  students: 'จัดการนักศึกษา', history: 'ประวัติการยืม', report: 'รายงาน',
};

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const page = document.getElementById('page-' + name);
  if (page) page.classList.add('active');
  document.getElementById('breadcrumb').textContent = titles[name] || name;

  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick')?.includes(`'${name}'`)) n.classList.add('active');
  });

  if (name === 'dashboard') { updateStats(); renderRecentTable(); renderEquipBars(); populateEquipSelect(); }
  if (name === 'history')   { renderHistoryTable(''); }
  if (name === 'equipment') { renderEquipTable(''); }
  if (name === 'students')  { renderStudentTable(''); }
  if (name === 'return')    { renderReturnTable(''); }
  if (name === 'report')    { setTimeout(drawCharts, 100); }
  if (name === 'borrow')    { initBorrowForm(); }
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('collapsed');
  document.querySelector('.main-wrapper').classList.toggle('expanded');
}

// ─── Recent Table ─────────────────────────────────────────────────────────────
function renderRecentTable() {
  refreshStatuses();
  const recent = [...DB.borrows].reverse().slice(0, 5);
  const tbody = document.getElementById('recentTbody');
  tbody.innerHTML = recent.map(b => {
    const s = getStudent(b.studentId);
    const e = getEquip(b.equipId);
    return `<tr>
      <td><div class="cell-name">${s?.name||b.studentId}</div><div class="cell-sub">${b.studentId}</div></td>
      <td>${e?.name||b.equipId}</td>
      <td>${fmtDate(b.dueDate)}</td>
      <td>${statusBadge(b.status)}</td>
      <td>${b.status !== 'คืนแล้ว'
        ? `<button class="btn-outline btn-sm" onclick="doReturn('${b.id}')"><i class="fa-solid fa-rotate-left"></i> คืน</button>`
        : ''}</td>
    </tr>`;
  }).join('');
}

// ─── Equipment Chart Bars ─────────────────────────────────────────────────────
function renderEquipBars() {
  const types = ['เมาส์','คีย์บอร์ด','หูฟัง','สายชาร์จ'];
  const container = document.getElementById('equipChart');
  container.innerHTML = types.map(type => {
    const items     = DB.equipment.filter(e => e.type === type);
    const total     = items.length;
    const borrowed  = items.filter(e => e.status === 'ถูกยืม').length;
    const broken    = items.filter(e => e.status === 'ชำรุด').length;
    const available = total - borrowed - broken;
    const pct = total ? Math.round(borrowed / total * 100) : 0;
    const cls = pct > 80 ? 'red' : pct > 50 ? 'amber' : '';
    return `<div class="equip-bar-row">
      <div class="equip-bar-label"><span>${type}</span><span>${borrowed}/${total} ชิ้น</span></div>
      <div class="equip-bar-track"><div class="equip-bar-fill ${cls}" style="width:0%" data-pct="${pct}"></div></div>
    </div>`;
  }).join('');
  setTimeout(() => {
    document.querySelectorAll('.equip-bar-fill').forEach(el => {
      el.style.width = el.dataset.pct + '%';
    });
  }, 100);
}

// ─── Equip Select Population ──────────────────────────────────────────────────
function populateEquipSelect() {
  const available = DB.equipment.filter(e => e.status === 'ว่าง');
  ['qEquipment', 'f-equip'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">-- เลือกอุปกรณ์ --</option>' +
      available.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    sel.value = cur;
  });
}

// ─── Quick Borrow ─────────────────────────────────────────────────────────────
function quickBorrow() {
  const sid  = document.getElementById('qStudentId').value.trim();
  const eqId = document.getElementById('qEquipment').value;
  const due  = document.getElementById('qDueDate').value;
  if (!sid || !eqId || !due) { toast('กรุณากรอกข้อมูลให้ครบ', 'error'); return; }
  if (!getStudent(sid)) { toast('ไม่พบรหัสนักศึกษา', 'error'); return; }
  createBorrow(sid, eqId, today(), due, '');
  document.getElementById('qStudentId').value = '';
  document.getElementById('qEquipment').value = '';
  document.getElementById('qDueDate').value = '';
}

function createBorrow(studentId, equipId, borrowDate, dueDate, note) {
  const id = 'BR' + String(nextBorrowNum++).padStart(3, '0');
  DB.borrows.push({ id, studentId, equipId, borrowDate, dueDate, returnDate: null, status: 'กำลังยืม', note });
  const eq = getEquip(equipId);
  if (eq) eq.status = 'ถูกยืม';
  toast(`บันทึกการยืม ${getEquip(equipId)?.name} สำเร็จ`, 'success');
  updateStats();
  renderRecentTable();
  renderEquipBars();
  populateEquipSelect();
}

// ─── Return ───────────────────────────────────────────────────────────────────
function doReturn(borrowId) {
  const b = DB.borrows.find(x => x.id === borrowId);
  if (!b) return;
  const s = getStudent(b.studentId);
  const e = getEquip(b.equipId);

  document.getElementById('modalTitle').textContent = 'ยืนยันการคืนอุปกรณ์';
  document.getElementById('modalBody').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:10px;font-size:14px">
      <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">นักศึกษา</span><span>${s?.name}</span></div>
      <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">อุปกรณ์</span><span>${e?.name}</span></div>
      <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">กำหนดคืน</span><span>${fmtDate(b.dueDate)}</span></div>
      <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">สถานะ</span>${statusBadge(b.status)}</div>
      <div style="margin-top:4px"><label style="font-size:12px;color:var(--text-secondary)">หมายเหตุการคืน</label>
        <input class="inp" type="text" id="returnNote" placeholder="เช่น สภาพดี, มีรอยขีดข่วน" style="margin-top:5px"></div>
    </div>`;
  document.getElementById('modalFooter').innerHTML = `
    <button class="btn-outline" onclick="closeModal()">ยกเลิก</button>
    <button class="btn-primary" onclick="confirmReturn('${borrowId}')"><i class="fa-solid fa-check"></i> ยืนยันการคืน</button>`;
  openModal();
}

function confirmReturn(borrowId) {
  const b = DB.borrows.find(x => x.id === borrowId);
  if (!b) return;
  const note = document.getElementById('returnNote')?.value || '';
  b.returnDate = today();
  b.status = 'คืนแล้ว';
  b.note = note;
  const eq = getEquip(b.equipId);
  if (eq) eq.status = 'ว่าง';
  closeModal();
  toast(`คืน ${eq?.name} เรียบร้อย`, 'success');
  updateStats();
  renderRecentTable();
  renderEquipBars();
  renderReturnTable(document.getElementById('returnSearch')?.value || '');
  populateEquipSelect();
}

// ─── Return Table ─────────────────────────────────────────────────────────────
function renderReturnTable(query) {
  refreshStatuses();
  const q = query.toLowerCase();
  const active = DB.borrows.filter(b => b.status !== 'คืนแล้ว');
  const filtered = q ? active.filter(b => {
    const s = getStudent(b.studentId);
    return s?.name.includes(q) || b.studentId.includes(q) || getEquip(b.equipId)?.name.includes(q);
  }) : active;
  const tbody = document.getElementById('returnTbody');
  if (!tbody) return;
  tbody.innerHTML = filtered.length ? filtered.map(b => {
    const s = getStudent(b.studentId);
    const e = getEquip(b.equipId);
    return `<tr>
      <td><div class="cell-name">${s?.name}</div><div class="cell-sub">${b.studentId}</div></td>
      <td>${e?.name}</td>
      <td>${fmtDate(b.dueDate)}</td>
      <td>${statusBadge(b.status)}</td>
      <td><button class="btn-outline btn-sm" onclick="doReturn('${b.id}')"><i class="fa-solid fa-rotate-left"></i> คืน</button></td>
    </tr>`;
  }).join('') : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px">ไม่พบรายการ</td></tr>`;
}

function searchReturn(v) { renderReturnTable(v); }

// ─── Equipment Table ──────────────────────────────────────────────────────────
function renderEquipTable(query) {
  const q = query.toLowerCase();
  const filter = document.getElementById('equipFilter')?.value || '';
  let list = DB.equipment;
  if (q)      list = list.filter(e => e.name.toLowerCase().includes(q) || e.type.includes(q) || e.serial.includes(q));
  if (filter) list = list.filter(e => e.status === filter);
  const tbody = document.getElementById('equipTbody');
  if (!tbody) return;
  tbody.innerHTML = list.length ? list.map(e => `<tr>
    <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-muted)">${e.id}</span></td>
    <td><div class="cell-name">${e.name}</div></td>
    <td><span class="badge badge-info">${e.type}</span></td>
    <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-secondary)">${e.serial}</span></td>
    <td>${statusBadge(e.status)}</td>
    <td style="display:flex;gap:6px">
      <button class="btn-outline btn-sm" onclick="editEquip('${e.id}')"><i class="fa-solid fa-pen"></i></button>
      <button class="btn-outline btn-sm btn-danger" onclick="deleteEquip('${e.id}')"><i class="fa-solid fa-trash"></i></button>
    </td>
  </tr>`).join('') : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px">ไม่พบอุปกรณ์</td></tr>`;
}

function openAddEquip() {
  document.getElementById('modalTitle').textContent = 'เพิ่มอุปกรณ์ใหม่';
  document.getElementById('modalBody').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px">
      <div><label style="font-size:12px;color:var(--text-secondary)">ชื่ออุปกรณ์ *</label><input class="inp" id="ne-name" style="margin-top:5px" placeholder="เช่น เมาส์ Logitech #15"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">ประเภท *</label>
        <select class="inp" id="ne-type" style="margin-top:5px">
          <option>เมาส์</option><option>คีย์บอร์ด</option><option>หูฟัง</option><option>สายชาร์จ</option><option>อื่นๆ</option>
        </select></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">หมายเลขครุภัณฑ์</label><input class="inp" id="ne-serial" style="margin-top:5px" placeholder="เช่น LOG-2024-015"></div>
    </div>`;
  document.getElementById('modalFooter').innerHTML = `
    <button class="btn-outline" onclick="closeModal()">ยกเลิก</button>
    <button class="btn-primary" onclick="confirmAddEquip()"><i class="fa-solid fa-plus"></i> เพิ่ม</button>`;
  openModal();
}

function confirmAddEquip() {
  const name   = document.getElementById('ne-name').value.trim();
  const type   = document.getElementById('ne-type').value;
  const serial = document.getElementById('ne-serial').value.trim();
  if (!name) { toast('กรุณากรอกชื่ออุปกรณ์', 'error'); return; }
  const id = 'EQ' + String(DB.equipment.length + 1).padStart(3, '0');
  DB.equipment.push({ id, name, type, serial: serial || '-', status: 'ว่าง' });
  closeModal();
  toast(`เพิ่ม "${name}" สำเร็จ`, 'success');
  renderEquipTable('');
  updateStats();
}

function editEquip(id) {
  const e = getEquip(id);
  document.getElementById('modalTitle').textContent = 'แก้ไขอุปกรณ์';
  document.getElementById('modalBody').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px">
      <div><label style="font-size:12px;color:var(--text-secondary)">ชื่ออุปกรณ์</label><input class="inp" id="ee-name" value="${e.name}" style="margin-top:5px"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">สถานะ</label>
        <select class="inp" id="ee-status" style="margin-top:5px">
          <option ${e.status==='ว่าง'?'selected':''}>ว่าง</option>
          <option ${e.status==='ชำรุด'?'selected':''}>ชำรุด</option>
        </select></div>
    </div>`;
  document.getElementById('modalFooter').innerHTML = `
    <button class="btn-outline" onclick="closeModal()">ยกเลิก</button>
    <button class="btn-primary" onclick="confirmEditEquip('${id}')"><i class="fa-solid fa-floppy-disk"></i> บันทึก</button>`;
  openModal();
}

function confirmEditEquip(id) {
  const e = getEquip(id);
  e.name   = document.getElementById('ee-name').value.trim() || e.name;
  e.status = document.getElementById('ee-status').value;
  closeModal();
  toast('อัปเดตอุปกรณ์สำเร็จ', 'success');
  renderEquipTable('');
}

function deleteEquip(id) {
  if (!confirm('ต้องการลบอุปกรณ์นี้?')) return;
  const idx = DB.equipment.findIndex(e => e.id === id);
  if (idx > -1) DB.equipment.splice(idx, 1);
  toast('ลบอุปกรณ์แล้ว', 'info');
  renderEquipTable('');
  updateStats();
}

// ─── Student Table ────────────────────────────────────────────────────────────
function renderStudentTable(query) {
  const q = query.toLowerCase();
  let list = DB.students;
  if (q) list = list.filter(s => s.name.toLowerCase().includes(q) || s.id.includes(q));
  const tbody = document.getElementById('studentTbody');
  if (!tbody) return;
  tbody.innerHTML = list.map(s => {
    const activeBorrows = DB.borrows.filter(b => b.studentId === s.id && b.status !== 'คืนแล้ว').length;
    return `<tr>
      <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-muted)">${s.id}</span></td>
      <td><div class="cell-name">${s.name}</div></td>
      <td>${s.class}</td>
      <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px">${s.phone}</span></td>
      <td>${activeBorrows > 0 ? `<span class="badge badge-warning">${activeBorrows} รายการ</span>` : '<span class="badge badge-success">ไม่มี</span>'}</td>
      <td style="display:flex;gap:6px">
        <button class="btn-outline btn-sm" onclick="editStudent('${s.id}')"><i class="fa-solid fa-pen"></i></button>
      </td>
    </tr>`;
  }).join('');
}

function openAddStudent() {
  document.getElementById('modalTitle').textContent = 'เพิ่มนักศึกษาใหม่';
  document.getElementById('modalBody').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px">
      <div><label style="font-size:12px;color:var(--text-secondary)">รหัสนักศึกษา *</label><input class="inp" id="ns-id" style="margin-top:5px" placeholder="เช่น 67-4001"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">ชื่อ-นามสกุล *</label><input class="inp" id="ns-name" style="margin-top:5px" placeholder="นาย/น.ส."></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">ชั้น/ห้อง</label><input class="inp" id="ns-class" style="margin-top:5px" placeholder="เช่น ปวส.1/1"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">เบอร์โทร</label><input class="inp" id="ns-phone" style="margin-top:5px" placeholder="08x-xxx-xxxx"></div>
    </div>`;
  document.getElementById('modalFooter').innerHTML = `
    <button class="btn-outline" onclick="closeModal()">ยกเลิก</button>
    <button class="btn-primary" onclick="confirmAddStudent()"><i class="fa-solid fa-plus"></i> เพิ่ม</button>`;
  openModal();
}

function confirmAddStudent() {
  const id    = document.getElementById('ns-id').value.trim();
  const name  = document.getElementById('ns-name').value.trim();
  const cls   = document.getElementById('ns-class').value.trim();
  const phone = document.getElementById('ns-phone').value.trim();
  if (!id || !name) { toast('กรุณากรอกรหัสและชื่อ', 'error'); return; }
  if (getStudent(id)) { toast('รหัสนักศึกษานี้มีอยู่แล้ว', 'error'); return; }
  DB.students.push({ id, name, class: cls || '-', phone: phone || '-' });
  closeModal();
  toast(`เพิ่ม "${name}" สำเร็จ`, 'success');
  renderStudentTable('');
}

function editStudent(id) {
  const s = getStudent(id);
  document.getElementById('modalTitle').textContent = 'แก้ไขข้อมูลนักศึกษา';
  document.getElementById('modalBody').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px">
      <div><label style="font-size:12px;color:var(--text-secondary)">รหัสนักศึกษา</label>
        <input class="inp" value="${s.id}" readonly style="margin-top:5px;opacity:.6"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">ชื่อ-นามสกุล</label>
        <input class="inp" id="es-name" value="${s.name}" style="margin-top:5px"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">ชั้น/ห้อง</label>
        <input class="inp" id="es-class" value="${s.class}" style="margin-top:5px"></div>
      <div><label style="font-size:12px;color:var(--text-secondary)">เบอร์โทร</label>
        <input class="inp" id="es-phone" value="${s.phone}" style="margin-top:5px"></div>
    </div>`;
  document.getElementById('modalFooter').innerHTML = `
    <button class="btn-outline" onclick="closeModal()">ยกเลิก</button>
    <button class="btn-primary" onclick="confirmEditStudent('${id}')"><i class="fa-solid fa-floppy-disk"></i> บันทึก</button>`;
  openModal();
}

function confirmEditStudent(id) {
  const s = getStudent(id);
  s.name  = document.getElementById('es-name').value.trim() || s.name;
  s.class = document.getElementById('es-class').value.trim();
  s.phone = document.getElementById('es-phone').value.trim();
  closeModal();
  toast('อัปเดตข้อมูลนักศึกษาสำเร็จ', 'success');
  renderStudentTable('');
}

// ─── History Table ────────────────────────────────────────────────────────────
function renderHistoryTable(query) {
  refreshStatuses();
  const q      = query.toLowerCase();
  const filter = document.getElementById('histFilter')?.value || '';
  let list = [...DB.borrows].reverse();
  if (q)      list = list.filter(b => {
    const s = getStudent(b.studentId);
    return s?.name.toLowerCase().includes(q) || b.studentId.includes(q) || getEquip(b.equipId)?.name.includes(q);
  });
  if (filter) list = list.filter(b => b.status === filter);
  const tbody = document.getElementById('histTbody');
  if (!tbody) return;
  tbody.innerHTML = list.length ? list.map(b => {
    const s = getStudent(b.studentId);
    const e = getEquip(b.equipId);
    return `<tr>
      <td><span style="font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--text-muted)">${b.id}</span></td>
      <td><div class="cell-name">${s?.name||b.studentId}</div><div class="cell-sub">${b.studentId}</div></td>
      <td>${e?.name||b.equipId}</td>
      <td>${fmtDate(b.borrowDate)}</td>
      <td>${fmtDate(b.dueDate)}</td>
      <td>${fmtDate(b.returnDate)}</td>
      <td>${statusBadge(b.status)}</td>
    </tr>`;
  }).join('') : `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px">ไม่พบรายการ</td></tr>`;
}

// ─── Borrow Form ──────────────────────────────────────────────────────────────
function initBorrowForm() {
  populateEquipSelect();
  document.getElementById('f-bdate').value = today();
  const due = new Date(); due.setDate(due.getDate() + 3);
  document.getElementById('f-ddate').value = due.toISOString().split('T')[0];
}

function lookupStudent(val) {
  const s = getStudent(val.trim());
  const nameEl = document.getElementById('f-sname');
  const hint   = document.getElementById('sid-hint');
  if (s) {
    nameEl.value = s.name;
    hint.textContent = `✓ พบข้อมูล: ${s.class} | ${s.phone}`;
  } else {
    nameEl.value = '';
    hint.textContent = val.length >= 6 ? '✗ ไม่พบรหัสนักศึกษา' : '';
  }
}

function filterEquipByType(type) {
  const sel = document.getElementById('f-equip');
  const available = DB.equipment.filter(e => e.status === 'ว่าง' && (!type || e.type === type));
  sel.innerHTML = '<option value="">-- เลือกอุปกรณ์ --</option>' +
    available.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
}

function submitBorrow() {
  const sid  = document.getElementById('f-sid').value.trim();
  const eqId = document.getElementById('f-equip').value;
  const bdate= document.getElementById('f-bdate').value;
  const ddate= document.getElementById('f-ddate').value;
  const note = document.getElementById('f-note').value;
  if (!sid || !eqId || !ddate) { toast('กรุณากรอกข้อมูลให้ครบ', 'error'); return; }
  if (!getStudent(sid)) { toast('ไม่พบรหัสนักศึกษา กรุณาตรวจสอบ', 'error'); return; }
  if (new Date(ddate) < new Date(bdate)) { toast('กำหนดคืนต้องหลังวันที่ยืม', 'error'); return; }
  createBorrow(sid, eqId, bdate, ddate, note);
  clearBorrowForm();
}

function clearBorrowForm() {
  ['f-sid','f-sname','f-note'].forEach(id => document.getElementById(id) && (document.getElementById(id).value = ''));
  document.getElementById('sid-hint').textContent = '';
  document.getElementById('f-etype').value = '';
  document.getElementById('f-equip').innerHTML = '<option value="">-- เลือกอุปกรณ์ --</option>';
  initBorrowForm();
}

// ─── Charts ───────────────────────────────────────────────────────────────────
function drawCharts() {
  drawLineChart();
  drawBarChart();
}

function drawLineChart() {
  const canvas = document.getElementById('lineChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth; const H = 180;
  canvas.width = W; canvas.height = H;
  const data = [12, 18, 9, 24, 30, 22, 15, 28, 35, 19, 41, 47];
  const labels = ['มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.','ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.'];
  const pad = { l:32, r:16, t:16, b:32 };
  const max = Math.max(...data);
  const xStep = (W - pad.l - pad.r) / (data.length - 1);
  const yScale = (H - pad.t - pad.b) / max;
  const pts = data.map((v, i) => [pad.l + i * xStep, H - pad.b - v * yScale]);

  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(56,189,248,0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + i * (H - pad.t - pad.b) / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
  }

  // Area fill
  const grad = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
  grad.addColorStop(0, 'rgba(56,189,248,0.18)');
  grad.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.beginPath();
  ctx.moveTo(pts[0][0], H - pad.b);
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(pts[pts.length-1][0], H - pad.b);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();

  // Line
  ctx.beginPath();
  pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.stroke();

  // Dots
  pts.forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI*2);
    ctx.fillStyle = '#0ea5e9'; ctx.fill();
    ctx.strokeStyle = '#04080f'; ctx.lineWidth = 1.5; ctx.stroke();
  });

  // Labels
  ctx.fillStyle = 'rgba(125,164,216,0.7)'; ctx.font = '11px Sarabun'; ctx.textAlign = 'center';
  labels.forEach((l, i) => ctx.fillText(l, pts[i][0], H - 8));
}

function drawBarChart() {
  const canvas = document.getElementById('barChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth; const H = 180;
  canvas.width = W; canvas.height = H;
  const data   = [DB.equipment.filter(e=>e.type==='เมาส์').length, DB.equipment.filter(e=>e.type==='คีย์บอร์ด').length, DB.equipment.filter(e=>e.type==='หูฟัง').length, DB.equipment.filter(e=>e.type==='สายชาร์จ').length];
  const labels = ['เมาส์','คีย์บอร์ด','หูฟัง','สายชาร์จ'];
  const colors = ['#38bdf8','#a78bfa','#22c55e','#f59e0b'];
  const pad = { l:16, r:16, t:16, b:32 };
  const max = Math.max(...data);
  const bw = (W - pad.l - pad.r) / data.length * 0.6;
  const gap = (W - pad.l - pad.r) / data.length;
  const yScale = (H - pad.t - pad.b) / max;

  ctx.clearRect(0, 0, W, H);
  data.forEach((v, i) => {
    const x = pad.l + i * gap + gap * 0.2;
    const bh = v * yScale;
    const y = H - pad.b - bh;
    ctx.fillStyle = colors[i];
    ctx.globalAlpha = 0.8;
    const r = 4;
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + bw - r, y);
    ctx.arcTo(x + bw, y, x + bw, y + r, r);
    ctx.lineTo(x + bw, H - pad.b);
    ctx.lineTo(x, H - pad.b);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors[i];
    ctx.font = '11px IBM Plex Mono'; ctx.textAlign = 'center';
    ctx.fillText(v, x + bw/2, y - 5);
    ctx.fillStyle = 'rgba(125,164,216,0.7)'; ctx.font = '11px Sarabun';
    ctx.fillText(labels[i], x + bw/2, H - 8);
  });
}

// ─── Global Search ────────────────────────────────────────────────────────────
function globalSearchFn(val) {
  if (!val.trim()) return;
  const q = val.toLowerCase();
  const student = DB.students.find(s => s.id.includes(q) || s.name.toLowerCase().includes(q));
  const equip   = DB.equipment.find(e => e.name.toLowerCase().includes(q));
  if (student) toast(`พบนักศึกษา: ${student.name}`, 'info');
  else if (equip) toast(`พบอุปกรณ์: ${equip.name} [${equip.status}]`, 'info');
}

// ─── Export ───────────────────────────────────────────────────────────────────
function exportCSV() {
  refreshStatuses();
  const headers = ['รหัสยืม','รหัสนักศึกษา','ชื่อ','อุปกรณ์','วันยืม','กำหนดคืน','วันคืนจริง','สถานะ'];
  const rows = DB.borrows.map(b => {
    const s = getStudent(b.studentId);
    const e = getEquip(b.equipId);
    return [b.id, b.studentId, s?.name||'', e?.name||'', b.borrowDate, b.dueDate, b.returnDate||'', b.status];
  });
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `borrow_report_${today()}.csv`;
  a.click();
  toast('ส่งออก CSV สำเร็จ', 'success');
}

function printReport() { window.print(); }

// ─── Modal ────────────────────────────────────────────────────────────────────
function openModal() { document.getElementById('modal').classList.add('open'); }
function closeModal(e) {
  if (e && e.target !== document.getElementById('modal')) return;
  document.getElementById('modal').classList.remove('open');
}

// ─── Notification Panel ───────────────────────────────────────────────────────
function toggleNotif() {
  document.getElementById('notifPanel').classList.toggle('open');
}
document.addEventListener('click', e => {
  if (!e.target.closest('.notif-btn') && !e.target.closest('.notif-panel')) {
    document.getElementById('notifPanel')?.classList.remove('open');
  }
});

// ─── Particles Background ─────────────────────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      a: Math.random() * 0.5 + 0.1,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(56,189,248,${p.a})`;
      ctx.fill();
    });
    particles.forEach((p, i) => {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = p.x - particles[j].x, dy = p.y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(56,189,248,${0.07 * (1 - dist/120)})`;
          ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  showPage('dashboard');
  document.getElementById('f-bdate') && (document.getElementById('f-bdate').value = today());
});
