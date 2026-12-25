// web-admin-rbac-playbook.js — Interactive Checkbox RBAC Creator + Per-Portal Playbook Studio for Admin-Web
(function () {
  const GROUPS = [
    {
      title: 'ĐIỀU HÀNH TỔNG & SALE',
      items: [
        { key: 'master_bi', label: 'Báo cáo Tổng hợp BI & Bộ lọc' },
        { key: 'sale_overview', label: 'Tổng quan Sale & KPI Ngày/Tháng' },
        { key: 'sale_orders', label: 'Quản trị Đơn hàng & Điều phối NCC' },
        { key: 'sale_customers', label: 'Khách hàng CRM & Return Customers' },
        { key: 'sale_catalog', label: 'Bảng giá & Sản phẩm (Chỉ xem / Copy)' },
        { key: 'sale_playbook', label: 'Hướng dẫn & Playbook vận hành' }
      ]
    },
    {
      title: 'KẾ TOÁN VAT, SHOP HOA & CMS',
      items: [
        { key: 'kt_overview', label: 'Doanh thu & Công nợ (Kế toán)' },
        { key: 'kt_vat', label: 'Xuất Hóa Đơn VAT (Nháp & Chính thức)' },
        { key: 'kt_ncc', label: 'Đối chiếu & Chi trả Shop Thế Giới Hoa' },
        { key: 'kt_refunds', label: 'Hoàn tiền & Xử lý Khiếu nại' },
        { key: 'shop_orders', label: 'Tiếp nhận đơn & Upload QC (Shop Hoa)' },
        { key: 'shop_reconcile', label: 'Đối chiếu Doanh thu & Chiết khấu Shop' },
        { key: 'web_cms', label: 'Quản trị Giao diện, Bài viết & SEO (Web)' },
        { key: 'web_rbac', label: 'Quản lý Người dùng & Phân quyền (Nhạy cảm)' }
      ]
    }
  ];

  const RB = { roles: [], selectedCode: 'crm_admin', playbooks: {}, selectedPortal: 'sale' };
  window.RB = RB;

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function notify(msg) {
    if (typeof window.toast === 'function') window.toast(msg);
    else alert(msg);
  }

  async function loadAll() {
    const [r1, r2] = await Promise.all([
      fetch('/api/crm/rbac-roles').then(r => r.json()).catch(() => ({ roles: [] })),
      fetch('/api/crm/playbooks').then(r => r.json()).catch(() => ({ playbooks: {} }))
    ]);
    RB.roles = r1.roles || [];
    RB.playbooks = r2.playbooks || {};
    if (!RB.roles.find(r => r.code === RB.selectedCode) && RB.roles.length) RB.selectedCode = RB.roles[0].code;
    renderRoleStudio();
    renderPlaybookStudio();
  }

  function renderRoleStudio() {
    const host = document.getElementById('rbacCheckboxStudio');
    if (!host) return;
    const cur = RB.roles.find(r => r.code === RB.selectedCode) || RB.roles[0];
    if (!cur) return;

    host.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          ${RB.roles.map(r => `
            <button type="button" class="wp-btn ${r.code === cur.code ? 'wp-btn-primary' : ''}" style="font-size:12.5px;padding:7px 12px;" onclick="RB.selectRole('${esc(r.code)}')">
              ${esc(r.name)} ${r.is_system ? '' : '<span style="font-size:10px;opacity:0.8;">(Tùy tạo)</span>'}
            </button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="wp-btn wp-btn-primary" onclick="RB.openNewRoleModal()"><i class="fa-solid fa-plus"></i> Tạo Phân Quyền Mới</button>
          ${!cur.is_system ? `<button type="button" class="wp-btn wp-btn-danger" onclick="RB.deleteRole('${esc(cur.code)}')"><i class="fa-solid fa-trash"></i> Xóa Quyền Này</button>` : ''}
        </div>
      </div>

      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:12px 14px;margin-bottom:14px;display:grid;grid-template-columns:1fr 220px 1fr;gap:10px;align-items:end;">
        <div>
          <label style="display:block;font-size:11.5px;font-weight:700;color:#475569;margin-bottom:4px;">Tên phân quyền hiển thị</label>
          <input id="rbRoleName" class="wp-input" style="max-width:100%;" value="${esc(cur.name)}">
        </div>
        <div>
          <label style="display:block;font-size:11.5px;font-weight:700;color:#475569;margin-bottom:4px;">Cửa sổ đăng nhập mặc định</label>
          <select id="rbRolePortal" class="wp-select" style="max-width:100%;">
            <option value="master" ${cur.portal === 'master' ? 'selected' : ''}>Admin Tổng (/admin.html)</option>
            <option value="sale" ${cur.portal === 'sale' ? 'selected' : ''}>Admin Sale (/admin-sale.html)</option>
            <option value="ketoan" ${cur.portal === 'ketoan' ? 'selected' : ''}>Admin Kế Toán (/admin-ketoan.html)</option>
            <option value="shop" ${cur.portal === 'shop' ? 'selected' : ''}>Admin Shop Hoa (/admin-shop.html)</option>
          </select>
        </div>
        <div>
          <label style="display:block;font-size:11.5px;font-weight:700;color:#475569;margin-bottom:4px;">Mô tả vai trò</label>
          <input id="rbRoleDesc" class="wp-input" style="max-width:100%;" value="${esc(cur.description || '')}" placeholder="Mô tả phạm vi phụ trách...">
        </div>
      </div>

      <div style="font-size:13px;font-weight:800;color:#0F172A;margin-bottom:10px;">Phân vùng &amp; Phạm vi tính năng được phép truy xuất (Tick chọn Hiển thị &amp; Quyền Sửa)</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
        ${GROUPS.map(g => `
          <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:14px;">
            <div style="font-size:11.5px;font-weight:800;color:#475569;letter-spacing:0.5px;padding-bottom:8px;margin-bottom:10px;border-bottom:1px solid #F1F5F9;display:flex;justify-content:space-between;">
              <span>${g.title}</span>
              <span style="color:#2563EB;">Hiển thị &nbsp;|&nbsp; Quyền sửa</span>
            </div>
            <div style="display:grid;gap:9px;">
              ${g.items.map(it => {
                const perm = (cur.permissions && cur.permissions[it.key]) || { view: false, edit: false };
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 8px;border-radius:8px;background:${perm.view ? '#F8FAFC' : '#FFFFFF'};">
                    <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:${perm.view ? '600' : '500'};color:${perm.view ? '#0F172A' : '#64748B'};cursor:pointer;flex:1;">
                      <input type="checkbox" class="rb-view-ck" data-k="${it.key}" ${perm.view ? 'checked' : ''} style="width:16px;height:16px;accent-color:#2563EB;">
                      <span>${it.label}</span>
                    </label>
                    <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#15803D;cursor:pointer;white-space:nowrap;">
                      <input type="checkbox" class="rb-edit-ck" data-k="${it.key}" ${perm.edit ? 'checked' : ''} style="width:16px;height:16px;accent-color:#15803D;">
                      <span>Sửa</span>
                    </label>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;padding:12px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:14px;">
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;cursor:pointer;"><input type="checkbox" id="rbActOrder" ${cur.actions?.create_order ? 'checked' : ''} style="width:16px;height:16px;accent-color:#2563EB;"> Được tạo đơn thủ công</label>
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;cursor:pointer;"><input type="checkbox" id="rbActVat" ${cur.actions?.issue_vat ? 'checked' : ''} style="width:16px;height:16px;accent-color:#2563EB;"> Được lập &amp; xuất Hóa đơn VAT</label>
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;cursor:pointer;"><input type="checkbox" id="rbActCsv" ${cur.actions?.export_csv ? 'checked' : ''} style="width:16px;height:16px;accent-color:#2563EB;"> Được xuất file báo cáo CSV</label>
        <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:700;cursor:pointer;"><input type="checkbox" id="rbActUsers" ${cur.actions?.manage_users ? 'checked' : ''} style="width:16px;height:16px;accent-color:#2563EB;"> Được thêm/xóa Người dùng &amp; Phân quyền</label>
        <button type="button" class="wp-btn wp-btn-primary" style="margin-left:auto;" onclick="RB.saveCurrentRole()"><i class="fa-solid fa-floppy-disk"></i> Lưu Phân Quyền Này</button>
      </div>
    `;
  }

  RB.selectRole = (code) => { RB.selectedCode = code; renderRoleStudio(); };

  RB.saveCurrentRole = async () => {
    const permissions = {};
    document.querySelectorAll('.rb-view-ck').forEach(el => {
      const k = el.dataset.k;
      const editEl = document.querySelector(`.rb-edit-ck[data-k="${k}"]`);
      permissions[k] = { view: el.checked, edit: Boolean(editEl && editEl.checked) };
    });
    const payload = {
      code: RB.selectedCode,
      name: document.getElementById('rbRoleName')?.value || RB.selectedCode,
      portal: document.getElementById('rbRolePortal')?.value || 'sale',
      description: document.getElementById('rbRoleDesc')?.value || '',
      permissions,
      actions: {
        create_order: Boolean(document.getElementById('rbActOrder')?.checked),
        issue_vat: Boolean(document.getElementById('rbActVat')?.checked),
        export_csv: Boolean(document.getElementById('rbActCsv')?.checked),
        manage_users: Boolean(document.getElementById('rbActUsers')?.checked)
      }
    };
    const r = await fetch('/api/crm/rbac-roles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(x => x.json());
    if (r.success) { RB.roles = r.roles; renderRoleStudio(); notify(`Đã lưu ma trận phân quyền "${payload.name}" và áp dụng ngay lên các cửa sổ Admin!`); }
  };

  RB.openNewRoleModal = () => {
    const name = prompt('Nhập tên Phân quyền mới (VD: Trưởng ca Sale, Nhân viên CSKH, Thực tập sinh Kế toán):');
    if (!name || !name.trim()) return;
    const code = 'role_' + name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20);
    fetch('/api/crm/rbac-roles', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, name: name.trim(), portal: 'sale', description: 'Phân quyền tùy chỉnh bởi Admin-Web', permissions: { sale_overview: { view: true, edit: false }, sale_orders: { view: true, edit: true }, sale_playbook: { view: true, edit: false } }, actions: { create_order: true, issue_vat: false, export_csv: false, manage_users: false } })
    }).then(r => r.json()).then(r => {
      if (r.success) { RB.roles = r.roles; RB.selectedCode = r.role.code; renderRoleStudio(); notify(`Đã tạo phân quyền mới "${r.role.name}"! Hãy tick chọn các ô quyền bên dưới và bấm Lưu.`); }
    });
  };

  RB.deleteRole = async (code) => {
    if (!confirm(`Xóa phân quyền "${code}"?`)) return;
    const r = await fetch(`/api/crm/rbac-roles/${encodeURIComponent(code)}`, { method: 'DELETE' }).then(x => x.json());
    if (r.success) { RB.roles = r.roles; RB.selectedCode = RB.roles[0]?.code || 'super_admin'; renderRoleStudio(); notify('Đã xóa phân quyền tùy chỉnh!'); }
    else notify(r.error || 'Không thể xóa phân quyền này');
  };

  // =========================================================================
  // PLAYBOOK & HƯỚNG DẪN TÙY CHỈNH RIÊNG CHO 4 TRANG ADMIN CÒN LẠI
  // =========================================================================
  function renderPlaybookStudio() {
    const host = document.getElementById('rbacPlaybookStudio');
    if (!host) return;
    const portals = [
      { id: 'master', label: '1. Admin Tổng (/admin.html)' },
      { id: 'sale', label: '2. Admin Sale (/admin-sale.html)' },
      { id: 'ketoan', label: '3. Admin Kế Toán (/admin-ketoan.html)' },
      { id: 'shop', label: '4. Admin Shop Hoa (/admin-shop.html)' }
    ];
    const cur = RB.playbooks[RB.selectedPortal] || { title: '', guide: '', playbook: '' };
    host.innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
        ${portals.map(p => `
          <button type="button" class="wp-btn ${RB.selectedPortal === p.id ? 'wp-btn-primary' : ''}" style="font-size:12.5px;" onclick="RB.selectPortal('${p.id}')">${p.label}</button>
        `).join('')}
      </div>
      <div style="display:grid;gap:12px;">
        <div>
          <label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:4px;">Tiêu đề trang Hướng dẫn &amp; Playbook</label>
          <input id="pbTitle" class="wp-input" style="max-width:100%;" value="${esc(cur.title)}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
          <div>
            <label style="display:block;font-size:12px;font-weight:700;color:#2563EB;margin-bottom:4px;">📘 Tab 1: Hướng dẫn thao tác chức năng (Hiển thị trên trang Admin này)</label>
            <textarea id="pbGuide" class="wp-textarea" rows="7" style="width:100%;font-size:13px;line-height:1.65;">${esc(cur.guide)}</textarea>
          </div>
          <div>
            <label style="display:block;font-size:12px;font-weight:700;color:#84384B;margin-bottom:4px;">📕 Tab 2: Playbook &amp; Quy chuẩn vận hành / Kịch bản tư vấn</label>
            <textarea id="pbPlaybook" class="wp-textarea" rows="7" style="width:100%;font-size:13px;line-height:1.65;">${esc(cur.playbook)}</textarea>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="wp-btn wp-btn-primary" onclick="RB.savePlaybook()"><i class="fa-solid fa-floppy-disk"></i> Lưu &amp; Đồng Bộ Hướng Dẫn Sang Trang Admin Này</button>
        </div>
      </div>
    `;
  }
  RB.selectPortal = (id) => { RB.selectedPortal = id; renderPlaybookStudio(); };
  RB.savePlaybook = async () => {
    const payload = {
      portal: RB.selectedPortal,
      title: document.getElementById('pbTitle')?.value || '',
      guide: document.getElementById('pbGuide')?.value || '',
      playbook: document.getElementById('pbPlaybook')?.value || ''
    };
    const r = await fetch('/api/crm/playbooks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(x => x.json());
    if (r.success) { RB.playbooks = r.playbooks; notify(`Đã lưu Hướng dẫn & Playbook và đồng bộ ngay sang trang ${RB.selectedPortal}!`); }
  };

  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(loadAll, 250);
  });
})();
