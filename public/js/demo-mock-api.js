// demo-mock-api.js — Safe client-side mock ONLY for the standalone Admin-Web UI Handoff repository.
// Lets reviewers click through every sidebar module without needing a live server or database.
(function () {
  const realFetch = window.fetch.bind(window);
  const store = {
    rbacRoles: [
      {
        code: 'super_admin', name: 'Admin Tổng (Super Admin)', portal: 'master', is_system: true,
        description: 'Toàn quyền truy cập và quản trị hệ thống.',
        permissions: {
          master_bi: { view: true, edit: true }, sale_overview: { view: true, edit: true }, sale_orders: { view: true, edit: true },
          sale_customers: { view: true, edit: true }, sale_catalog: { view: true, edit: false }, sale_playbook: { view: true, edit: true },
          kt_overview: { view: true, edit: true }, kt_vat: { view: true, edit: true }, kt_ncc: { view: true, edit: true }, kt_refunds: { view: true, edit: true },
          shop_orders: { view: true, edit: true }, shop_reconcile: { view: true, edit: true },
          web_cms: { view: true, edit: true }, web_rbac: { view: true, edit: true }
        },
        actions: { create_order: true, issue_vat: true, export_csv: true, manage_users: true }
      },
      {
        code: 'crm_admin', name: 'Admin Sale & Vận Hành', portal: 'sale', is_system: true,
        description: 'Chốt đơn, điều phối Shop Thế Giới Hoa Tươi và chăm sóc khách hàng.',
        permissions: {
          sale_overview: { view: true, edit: true }, sale_orders: { view: true, edit: true },
          sale_customers: { view: true, edit: true }, sale_catalog: { view: true, edit: false }, sale_playbook: { view: true, edit: false }
        },
        actions: { create_order: true, issue_vat: false, export_csv: true, manage_users: false }
      },
      {
        code: 'accountant', name: 'Admin Kế Toán & VAT', portal: 'ketoan', is_system: true,
        description: 'Theo dõi doanh thu, lập hóa đơn VAT nháp & chính thức, đối chiếu công nợ.',
        permissions: {
          kt_overview: { view: true, edit: false }, kt_vat: { view: true, edit: true },
          kt_ncc: { view: true, edit: true }, kt_refunds: { view: true, edit: true }, sale_playbook: { view: true, edit: false }
        },
        actions: { create_order: false, issue_vat: true, export_csv: true, manage_users: false }
      },
      {
        code: 'supplier', name: 'Admin Shop Thế Giới Hoa Tươi', portal: 'shop', is_system: true,
        description: 'Nhận/từ chối đơn, tải ảnh QC 2 đầu và đối chiếu chiết khấu.',
        permissions: {
          shop_orders: { view: true, edit: true }, shop_reconcile: { view: true, edit: false }, sale_playbook: { view: true, edit: false }
        },
        actions: { create_order: false, issue_vat: false, export_csv: true, manage_users: false }
      }
    ],
    playbooks: {
      master: { title: 'Hướng Dẫn & Playbook — Admin Tổng', guide: '1. Kiểm tra Báo cáo BI mỗi sáng.\n2. Giám sát thông báo đơn từ chối & đơn gấp.', playbook: '• SLA mục tiêu: xác nhận 5 phút, giao 60–120 phút.' },
      sale: { title: 'Hướng Dẫn & Playbook — Admin Sale', guide: '1. Chốt đủ 4 thông tin: Người nhận, Địa chỉ, Banner, SKU.\n2. Điều phối sang Shop Thế Giới Hoa Tươi.', playbook: '• Phật giáo: Trắng-Vàng / Vàng.\n• Công giáo: Trắng-Tím / Tím.' },
      ketoan: { title: 'Hướng Dẫn & Playbook — Admin Kế Toán', guide: '1. Xem hóa đơn nháp -> gửi khách duyệt -> phát hành chính thức.\n2. Đối chiếu công nợ Shop Hoa (15% / 85%).', playbook: '• Không tách 1 đơn thành nhiều hóa đơn VAT nhỏ.' },
      shop: { title: 'Hướng Dẫn & Playbook — Shop Thế Giới Hoa Tươi', guide: '1. Nhận đơn / Từ chối (bắt buộc nhập lý do).\n2. Upload ảnh QC 1 & QC 2 đồng bộ trang Tra cứu.', playbook: '• Đảm bảo độ giống mẫu 85–90%, giao nhà dân dừng cách 2–3 căn để chỉnh hoa.' }
    }
  };

  function ok(data) {
    return Promise.resolve(new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  }

  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const method = (init && init.method ? init.method : 'GET').toUpperCase();
    const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];

    if (path.startsWith('/api/')) {
      if (path === '/api/auth/session') {
        return ok({ authenticated: true, user: { id: 1, username: 'preview@hoavieng.vn', full_name: 'Admin Preview (Handoff UI)', role: 'super_admin' } });
      }
      if (path === '/api/crm/rbac-roles') {
        if (method === 'POST' && init && init.body) {
          try {
            const b = JSON.parse(init.body);
            const idx = store.rbacRoles.findIndex(r => r.code === b.code);
            if (idx >= 0) store.rbacRoles[idx] = { ...store.rbacRoles[idx], ...b };
            else store.rbacRoles.push({ ...b, is_system: false });
            return ok({ success: true, role: b, roles: store.rbacRoles });
          } catch (e) {}
        }
        return ok({ success: true, roles: store.rbacRoles });
      }
      if (path.startsWith('/api/crm/rbac-roles/') && method === 'DELETE') {
        const code = decodeURIComponent(path.split('/').pop() || '');
        store.rbacRoles = store.rbacRoles.filter(r => r.code !== code || r.is_system);
        return ok({ success: true, roles: store.rbacRoles });
      }
      if (path === '/api/crm/playbooks') {
        if (method === 'POST' && init && init.body) {
          try {
            const b = JSON.parse(init.body);
            store.playbooks[b.portal] = { title: b.title, guide: b.guide, playbook: b.playbook };
          } catch (e) {}
        }
        return ok({ success: true, playbooks: store.playbooks });
      }
      if (path === '/api/products') {
        return ok({
          products: [
            { id: 1, sku: '2TR08', name: 'Kệ Hoa Viếng 2 Tầng Thành Kính – 2TR08', price: 1848000, category_id: 'ke-hoa', image: '' },
            { id: 2, sku: '1TR01', name: 'Kệ Hoa Viếng 1 Tầng Thuần Khiết – 1TR01', price: 3080000, category_id: 'ke-hoa', image: '' },
            { id: 3, sku: '1TC01', name: 'Kệ Hoa Viếng 1 Tầng Thanh Tịnh – 1TC01', price: 1232000, category_id: 'ke-hoa', image: '' }
          ]
        });
      }
      if (path.includes('analytics') || path.includes('overview') || path.includes('stats') || path.includes('dashboard')) {
        return ok({ success: true, totalViews: 4619, visitors: 3305, organicSeo: 2227, desktopScore: 96, mobileScore: 92, posts: 12, pages: 8, products: 56, comments: 0, leads: 5, series: [24, 19, 91, 30, 1, 94, 132], backlinks: [], analytics: [] });
      }
      if (path.includes('users')) {
        return ok({ success: true, users: [{ id: 1, username: 'admin@hoavieng.vn', full_name: 'Admin Tổng Blackstones', role: 'super_admin', status: 'active', email: 'admin@hoavieng.vn' }] });
      }
      if (path.includes('audit')) return ok({ success: true, logs: [] });
      if (path.includes('posts') || path.includes('articles')) return ok({ success: true, posts: [], articles: [] });
      if (path.includes('pages')) return ok({ success: true, pages: [] });
      if (path.includes('media')) return ok({ success: true, files: [], media: [] });
      if (path.includes('comments') || path.includes('reviews')) return ok({ success: true, comments: [], reviews: [] });
      if (path.includes('leads') || path.includes('forms')) return ok({ success: true, leads: [] });
      if (path.includes('vouchers')) return ok({ success: true, vouchers: [{ code: 'WELCOME50', title: 'Giảm 50.000đ đơn từ 1.200.000đ', discount_type: 'fixed', discount_value: 50000, is_active: 1 }] });
      if (path.includes('redirections') || path.includes('redirects')) return ok({ success: true, redirections: [] });
      if (path.includes('snippets')) return ok({ success: true, snippets: [] });
      if (path.includes('menus')) return ok({ success: true, menus: [], items: [] });
      if (path.includes('blocks')) return ok({ success: true, blocks: [] });
      if (path.includes('banners')) return ok({ success: true, banners: [] });
      if (path.includes('gallery')) return ok({ success: true, items: [], gallery: [] });
      if (path.includes('chatbot') || path.includes('knowledge')) return ok({ success: true, scripts: [], knowledge: [], logs: [] });
      if (path.includes('revisions')) return ok({ success: true, revisions: [] });
      return ok({ success: true, data: {}, items: [], settings: {} });
    }
    return realFetch(input, init);
  };

  console.info('[Admin-Web Handoff] Running with demo-mock-api.js (no backend required).');
})();
