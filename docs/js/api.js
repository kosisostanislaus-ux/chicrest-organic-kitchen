// Talks to Supabase: orders, receipts and the dashboard login.
const API = (() => {
  const cfg = window.CHICREST_CONFIG || {};
  const ready = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const sb = ready ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const NOT_READY = `Online ordering is being set up. Please call us on ${MENU.settings.phone}.`;

  function need() { if (!sb) throw new Error(NOT_READY); }
  function fail(error) {
    const msg = (error && error.message) || '';
    if (/fetch|network/i.test(msg)) throw new Error('Could not connect. Please check your internet and try again.');
    throw new Error(msg || 'Something went wrong. Please try again.');
  }
  async function rpc(fn, args) {
    need();
    const { data, error } = await sb.rpc(fn, args);
    if (error) fail(error);
    return data;
  }

  // Database row -> the shape the dashboard uses
  const fromRow = r => ({
    orderNo: r.order_no, type: r.type, status: r.status, createdAt: r.created_at,
    customer: r.customer, event: r.event, items: r.items, subtotal: +r.subtotal, deliveryFee: +r.delivery_fee, total: +r.total,
    receipt: r.receipt_path ? { file: r.receipt_path, uploadedAt: r.receipt_at } : null,
    quoteNote: r.quote_note, adminNote: r.admin_note, history: r.history || [],
  });

  function dataUrlToBlob(dataUrl) {
    const [head, b64] = dataUrl.split(',');
    const type = head.match(/data:([^;]+)/)[1];
    const bin = atob(b64); const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type });
  }

  return {
    ready,
    createOrder: (items, customer) => rpc('create_order', { p_items: items, p_customer: customer }),
    createEventOrder: (event, customer, dishes) => rpc('create_event_order', { p_event: event, p_customer: customer, p_dishes: dishes }),
    getOrder: orderNo => rpc('get_order', { p_order_no: orderNo }),
    async uploadReceipt(orderNo, dataUrl) {
      need();
      const blob = dataUrlToBlob(dataUrl);
      const ext = blob.type === 'application/pdf' ? 'pdf' : (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
      const path = `${orderNo}/${Date.now()}.${ext}`;
      const { error } = await sb.storage.from('receipts').upload(path, blob, { contentType: blob.type });
      if (error) fail(error);
      return rpc('attach_receipt', { p_order_no: orderNo, p_path: path });
    },

    // Open / closed switch from the dashboard
    async getShop() {
      if (!sb) return null;
      const { data, error } = await sb.from('shop_settings').select('shop_mode, closed_note').eq('id', 1).maybeSingle();
      if (error || !data) return null;
      return { mode: data.shop_mode || 'auto', note: data.closed_note || '' };
    },
    async setShop(mode, note) {
      need();
      const { error } = await sb.from('shop_settings').update({ shop_mode: mode, closed_note: note || null }).eq('id', 1);
      if (error) fail(error);
    },

    // ---- Dashboard ----
    async signIn(email, password) {
      need();
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(/invalid/i.test(error.message) ? 'Wrong email or password.' : error.message);
    },
    async signOut() { if (sb) await sb.auth.signOut(); },
    async session() { if (!sb) return null; const { data } = await sb.auth.getSession(); return data.session; },
    async listOrders() {
      need();
      const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false }).limit(1000);
      if (error) fail(error);
      return data.map(fromRow);
    },
    async updateOrder(orderNo, b) {
      need();
      const patch = {};
      if (b.status) patch.status = b.status;
      if (b.adminNote != null) patch.admin_note = b.adminNote;
      if (b.quote != null) {
        const q = Math.round(parseFloat(b.quote) * 100) / 100;
        if (!(q > 0)) throw new Error('Enter a valid amount.');
        patch.subtotal = q; patch.total = q;
        if (b.currentStatus === 'awaiting_quote') patch.status = 'awaiting_payment';
      }
      const { data, error } = await sb.from('orders').update(patch).eq('order_no', orderNo).select().single();
      if (error) fail(error);
      return fromRow(data);
    },
    async receiptUrl(path) {
      need();
      const { data, error } = await sb.storage.from('receipts').createSignedUrl(path, 600);
      if (error) fail(error);
      return data.signedUrl;
    },
  };
})();
