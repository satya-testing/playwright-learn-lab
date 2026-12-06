/* Practice apps rendered inside the IDE's practice browser.
   PA = practice app host. Everything lives under https://practice.qa */
(function () {
  const ORIGIN = 'https://practice.qa';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + n.toFixed(2);

  const PRODUCTS = [
    { id: 1, slug: 'trail-backpack', name: 'Trail Backpack', price: 29.99, desc: 'A 20 L backpack with a padded laptop sleeve and a rain cover.', icon: 'bag' },
    { id: 2, slug: 'bike-light', name: 'Bike Light', price: 9.99, desc: 'USB-rechargeable front light with three modes.', icon: 'light' },
    { id: 3, slug: 'classic-t-shirt', name: 'Classic T-Shirt', price: 15.99, desc: 'Soft cotton tee in charcoal grey.', icon: 'shirt' },
    { id: 4, slug: 'fleece-jacket', name: 'Fleece Jacket', price: 49.99, desc: 'Warm mid-layer fleece for cold mornings.', icon: 'jacket' },
    { id: 5, slug: 'baby-onesie', name: 'Baby Onesie', price: 7.99, desc: 'Organic cotton onesie for little testers.', icon: 'onesie' },
    { id: 6, slug: 'retro-t-shirt-red', name: 'Retro T-Shirt (Red)', price: 15.99, desc: 'Bright red tee with a retro print.', icon: 'shirt2' },
  ];
  const ICON = {
    bag: '<rect x="18" y="22" width="44" height="46" rx="10" fill="#3b82f6"/><path d="M30 22v-6a10 10 0 0 1 20 0v6" stroke="#1e3a8a" stroke-width="5" fill="none"/><rect x="28" y="40" width="24" height="12" rx="3" fill="#93c5fd"/>',
    light: '<rect x="14" y="32" width="40" height="18" rx="9" fill="#475569"/><path d="M54 30l16-8v38l-16-8z" fill="#facc15"/><circle cx="26" cy="41" r="4" fill="#22c55e"/>',
    shirt: '<path d="M26 14l-16 10 7 13 7-4v35h32V33l7 4 7-13-16-10c-2 6-8 9-14 9s-12-3-14-9z" fill="#475569"/>',
    jacket: '<path d="M26 14l-16 10 4 40h16l10-40 10 40h16l4-40-16-10c-2 6-8 9-14 9s-12-3-14-9z" fill="#0f766e"/><path d="M40 23v45" stroke="#99f6e4" stroke-width="2"/>',
    onesie: '<path d="M28 14l-12 9 6 10 6-3v20l-6 16h14l4-10 4 10h14l-6-16V30l6 3 6-10-12-9c-2 5-6 7-12 7s-10-2-12-7z" fill="#f9a8d4"/>',
    shirt2: '<path d="M26 14l-16 10 7 13 7-4v35h32V33l7 4 7-13-16-10c-2 6-8 9-14 9s-12-3-14-9z" fill="#dc2626"/><circle cx="40" cy="44" r="7" fill="#fde68a"/>',
  };
  const img = (p, alt) => `<svg viewBox="0 0 80 80" width="72" height="72" role="img" aria-label="${esc(alt)}"><rect width="80" height="80" rx="12" fill="#eef2f7"/>${ICON[p.icon]}</svg>`;

  const USERS = { standard_user: 'ok', locked_out_user: 'locked', problem_user: 'problem', performance_glitch_user: 'slow' };

  // ---------- state ----------
  const fresh = () => ({ user: null, cart: [], sort: 'az', checkout: {}, todos: [], todoFilter: 'all', table: null, added: 0, dyn: 0, cbs: [false, true], form: null, dd: ['A', 'B'], uploaded: null, result: '' });
  const PA = {
    ORIGIN, PRODUCTS, state: fresh(), url: ORIGIN + '/', title: 'Practice Apps', history: [], hIndex: -1,
    root: null, onChange: null, hooks: { dialog: null, fetch: null, nav: null },
    reset() { this.state = fresh(); this.history = []; this.hIndex = -1; },
  };
  window.PA = PA;

  // ---------- mock API (shared by the apps, page.request and page.route) ----------
  const API = {
    users: null, posts: null, bookings: null, tokens: new Set(),
    init() {
      const names = ['Leanne Graham', 'Ervin Howell', 'Clementine Bauch', 'Patricia Lebsack', 'Chelsey Dietrich', 'Dennis Schulist', 'Kurtis Weissnat', 'Nicholas Runolfsdottir', 'Glenna Reichert', 'Clementina DuBuque'];
      this.users = names.map((n, i) => ({ id: i + 1, name: n, username: n.split(' ')[0].toLowerCase(), email: n.split(' ')[0].toLowerCase() + '@example.test', role: i === 0 ? 'admin' : 'tester' }));
      this.posts = Array.from({ length: 20 }, (_, i) => ({ userId: (i % 10) + 1, id: i + 1, title: 'Test note ' + (i + 1), body: 'Practice post number ' + (i + 1) + '.' }));
      this.bookings = [1, 2, 3].map(i => ({ firstname: ['Sally', 'Jim', 'Mark'][i - 1], lastname: ['Brown', 'Ericsson', 'Wilson'][i - 1], totalprice: 100 * i + 11, depositpaid: i !== 2, bookingdates: { checkin: '2026-01-0' + i, checkout: '2026-01-1' + i }, additionalneeds: 'Breakfast' }));
      this.tokens = new Set();
    },
    handle(method, url, body, headers) {
      method = method.toUpperCase();
      const u = new URL(url, ORIGIN);
      let p = u.pathname.replace(/\/+$/, '') || '/';
      p = p.replace(/^\/api(?=\/|$)/, '');
      const seg = p.split('/').filter(Boolean);
      const res = (status, json, extra) => ({ status, json, ...extra });
      const bad = res(404, { error: 'Not found', path: u.pathname });
      const [col, id] = seg;
      if (col === 'users' || col === 'posts') {
        const list = this[col];
        if (!id) {
          if (method === 'GET') { let out = list; for (const [k, v] of u.searchParams) out = out.filter(x => String(x[k]) === v); return res(200, out); }
          if (method === 'POST') return res(201, { ...(body || {}), id: list.length + 1 });
          return res(405, { error: 'Method not allowed' });
        }
        const item = list.find(x => x.id === +id);
        if (seg[2] === 'posts' && col === 'users') return res(200, this.posts.filter(x => x.userId === +id));
        if (method === 'GET') return item ? res(200, item) : res(404, {});
        if (method === 'PUT') return res(200, { ...(body || {}), id: +id });
        if (method === 'PATCH') return item ? res(200, { ...item, ...(body || {}) }) : res(404, {});
        if (method === 'DELETE') return res(200, {});
      }
      if (col === 'auth' && method === 'POST') {
        if (body && body.username === 'admin' && body.password === 'password123') { const t = Math.random().toString(16).slice(2, 17); this.tokens.add(t); return res(200, { token: t }); }
        return res(200, { reason: 'Bad credentials' });
      }
      if (col === 'booking') {
        const authed = () => { const c = (headers.cookie || headers.Cookie || ''); const a = headers.authorization || headers.Authorization || ''; const m = /token=([\w]+)/.exec(c); return (m && this.tokens.has(m[1])) || a === 'Basic YWRtaW46cGFzc3dvcmQxMjM='; };
        if (!id) {
          if (method === 'GET') return res(200, this.bookings.map((b, i) => b && { bookingid: i + 1 }).filter(Boolean));
          if (method === 'POST') { if (!body || !body.firstname) return res(500, 'Internal Server Error'); this.bookings.push(body); return res(200, { bookingid: this.bookings.length, booking: body }); }
        }
        const b = this.bookings[+id - 1];
        if (method === 'GET') return b ? res(200, b) : res(404, 'Not Found');
        if (method === 'PUT' || method === 'PATCH') { if (!authed()) return res(403, 'Forbidden'); if (!b) return res(405, 'Method Not Allowed'); this.bookings[+id - 1] = method === 'PUT' ? body : { ...b, ...body }; return res(200, this.bookings[+id - 1]); }
        if (method === 'DELETE') { if (!authed()) return res(403, 'Forbidden'); this.bookings[+id - 1] = null; return res(201, 'Created'); }
      }
      if (col === 'products' && method === 'GET') return res(200, PRODUCTS.map(({ icon, ...p }) => p));
      if (col === 'ping') return res(201, 'Created');
      return bad;
    },
  };
  API.init();
  PA.API = API;
  PA.apiHosts = ['api.practice.qa', 'practice.qa', 'jsonplaceholder.typicode.com', 'restful-booker.herokuapp.com', 'reqres.in'];

  // app-side fetch: goes through page.route hooks when a test runs
  PA.fetch = async function (url, opts = {}) {
    const full = new URL(url, ORIGIN).href;
    if (PA.hooks.fetch) return PA.hooks.fetch(full, opts);
    await new Promise(r => setTimeout(r, 120));
    const r = API.handle(opts.method || 'GET', full, opts.body ? JSON.parse(opts.body) : null, opts.headers || {});
    return { status: r.status, ok: r.status < 400, json: async () => r.json, text: async () => typeof r.json === 'string' ? r.json : JSON.stringify(r.json) };
  };

  // dialogs: tests can handle them; otherwise an in-page modal
  PA.dialog = function (type, message, def = '') {
    if (PA.hooks.dialog) return PA.hooks.dialog(type, message, def);
    return new Promise(resolve => {
      const wrap = document.createElement('div');
      wrap.className = 'pa-modal';
      wrap.innerHTML = `<div class="pa-modal-box" role="dialog" aria-label="${esc(type)}"><p>${esc(message)}</p>${type === 'prompt' ? `<input value="${esc(def)}" aria-label="Prompt answer">` : ''}<div class="pa-modal-row">${type !== 'alert' ? '<button data-v="0">Cancel</button>' : ''}<button data-v="1" class="pa-pri">OK</button></div></div>`;
      PA.root.appendChild(wrap);
      wrap.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ok = b.dataset.v === '1'; const inp = wrap.querySelector('input'); wrap.remove(); resolve({ accepted: ok, value: ok ? (inp ? inp.value : '') : null }); });
    });
  };

  // ---------- router ----------
  PA.navigate = function (url, opts = {}) {
    const u = new URL(url, ORIGIN);
    PA.url = u.href;
    if (!opts.history) { PA.history = PA.history.slice(0, PA.hIndex + 1); PA.history.push(u.href); PA.hIndex = PA.history.length - 1; }
    const status = render(u);
    if (PA.hooks.nav) PA.hooks.nav(u.href);
    if (PA.onChange) PA.onChange();
    return status;
  };
  PA.back = () => { if (PA.hIndex > 0) { PA.hIndex--; PA.navigate(PA.history[PA.hIndex], { history: true }); } };
  PA.forward = () => { if (PA.hIndex < PA.history.length - 1) { PA.hIndex++; PA.navigate(PA.history[PA.hIndex], { history: true }); } };
  PA.reload = () => PA.navigate(PA.url, { history: true });
  const go = path => PA.navigate(path);

  // ---------- route registry (add new practice pages with PA.addRoute / PA.addApp) ----------
  const ROUTES = [];
  PA.apps = [];
  /** PA.addRoute({ path: '/x' | RegExp, title, render(url) => html, after?(url), auth?: 'shop' }) */
  PA.addRoute = def => { ROUTES.push(def); return PA; };
  /** PA.addApp({ path, name, desc }) — shows a card on the practice home page */
  PA.addApp = def => { PA.apps.push(def); return PA; };
  PA.routes = () => ROUTES.slice();

  function findRoute(p) {
    return ROUTES.find(r => typeof r.path === 'string' ? r.path === p : r.path instanceof RegExp ? r.path.test(p) : r.path(p));
  }
  function render(u) {
    let p = u.pathname.replace(/\/+$/, '') || '/';
    let r = findRoute(p), status = 200;
    if (r && r.auth === 'shop' && !PA.state.user) { PA.state.flash = `Epic sadface: You can only access '${p.replace('/shop', '')}' when you are logged in.`; p = '/shop'; r = findRoute(p); }
    let html, title;
    if (!r) { status = 404; title = 'Not found'; html = `<main class="pa-pad"><h1>404 — Page not found</h1><p>No page at <code>${esc(p)}</code>.</p><p><a href="/">Back to all practice apps</a></p></main>`; }
    else { title = typeof r.title === 'function' ? r.title(u) : r.title; html = r.render(u); }
    PA.title = title;
    PA.root.innerHTML = `<div class="pa-page" data-route="${esc(p)}">${html}</div>`;
    (PA.root.parentElement || PA.root).scrollTop = 0;
    if (r && r.after) r.after(u);
    return status;
  }

  // ---------- home ----------
  function home() {
    return `<main class="pa-pad"><h1>Practice apps</h1><p class="pa-muted">Everything here is safe sample data. Base URL: <code>${ORIGIN}</code></p><ul class="pa-cards">${PA.apps.map(c => `<li><a href="${c.path}"><b>${esc(c.name)}</b><span>${esc(c.desc)}</span><em>${c.path}</em></a></li>`).join('')}</ul></main>`;
  }

  // ---------- shop ----------
  function shopLogin() {
    const err = PA.state.flash; PA.state.flash = '';
    return `<main class="shop-login"><div class="shop-logo">Practice Shop</div>
<form class="shop-form" data-act="login" novalidate>
 <input id="user-name" name="user-name" data-test="username" placeholder="Username" aria-label="Username" autocomplete="off">
 <input id="password" name="password" type="password" data-test="password" placeholder="Password" aria-label="Password">
 ${err ? `<h3 class="shop-error" data-test="error" role="alert">${esc(err)}<button type="button" class="shop-x" data-test="error-button" aria-label="Close error" data-act="close-error">×</button></h3>` : ''}
 <input type="submit" id="login-button" data-test="login-button" value="Login" class="shop-btn">
</form>
<div class="shop-creds"><div><h4>Accepted usernames are:</h4><p data-test="login-credentials">standard_user<br>locked_out_user<br>problem_user<br>performance_glitch_user</p></div><div><h4>Password for all users:</h4><p data-test="login-password">secret_sauce</p></div></div></main>`;
  }
  function shopFrame(heading, body, sort) {
    const n = PA.state.cart.length;
    return `<div class="shop"><header class="shop-head">
<button id="react-burger-menu-btn" class="shop-burger" data-test="open-menu" aria-label="Open Menu" data-act="menu">☰</button>
<div class="shop-brand">Practice Shop</div>
<a href="/shop/cart" class="shop-cart" data-test="shopping-cart-link" aria-label="Shopping cart">🛒${n ? `<span class="shop-badge" data-test="shopping-cart-badge">${n}</span>` : ''}</a></header>
<nav class="shop-menu" hidden aria-label="Main menu"><a href="/shop/inventory" id="inventory_sidebar_link" data-test="inventory-sidebar-link">All Items</a><a href="#" id="about_sidebar_link" data-test="about-sidebar-link" data-act="about">About</a><a href="#" id="logout_sidebar_link" data-test="logout-sidebar-link" data-act="logout">Logout</a><a href="#" id="reset_sidebar_link" data-test="reset-sidebar-link" data-act="reset">Reset App State</a><button class="shop-x" id="react-burger-cross-btn" data-test="close-menu" aria-label="Close Menu" data-act="menu">×</button></nav>
<div class="shop-sub">${heading ? `<span class="title" data-test="title">${esc(heading)}</span>` : '<span></span>'}${sort ? `<select class="product_sort_container" data-test="product-sort-container" aria-label="Sort products" data-act="sort">
<option value="az"${PA.state.sort === 'az' ? ' selected' : ''}>Name (A to Z)</option><option value="za"${PA.state.sort === 'za' ? ' selected' : ''}>Name (Z to A)</option><option value="lohi"${PA.state.sort === 'lohi' ? ' selected' : ''}>Price (low to high)</option><option value="hilo"${PA.state.sort === 'hilo' ? ' selected' : ''}>Price (high to low)</option></select>` : ''}</div>
<main class="shop-main">${body}</main><footer class="shop-foot" data-test="footer">© 2026 Practice Shop · sample data for testing</footer></div>`;
  }
  function sorted() {
    const l = PRODUCTS.slice(), s = PA.state.sort;
    l.sort((a, b) => s === 'az' ? a.name.localeCompare(b.name) : s === 'za' ? b.name.localeCompare(a.name) : s === 'lohi' ? a.price - b.price : b.price - a.price);
    return l;
  }
  const inCart = id => PA.state.cart.includes(id);
  const cartBtn = p => inCart(p.id)
    ? `<button class="shop-btn2 rm" id="remove-${p.slug}" data-test="remove-${p.slug}" data-act="rm" data-id="${p.id}">Remove</button>`
    : `<button class="shop-btn2" id="add-to-cart-${p.slug}" data-test="add-to-cart-${p.slug}" data-act="add" data-id="${p.id}">Add to cart</button>`;
  function inventory() {
    const prob = PA.state.user === 'problem_user';
    return `<div class="inventory_list" data-test="inventory-list">${sorted().map(p => `<div class="inventory_item" data-test="inventory-item">
<a href="/shop/item?id=${p.id}" data-test="item-${p.id}-img-link">${img(prob ? PRODUCTS[0] : p, p.name)}</a>
<div class="inv-body"><a href="/shop/item?id=${p.id}" data-test="item-${p.id}-title-link"><div class="inventory_item_name" data-test="inventory-item-name">${esc(p.name)}</div></a>
<div class="inventory_item_desc" data-test="inventory-item-desc">${esc(p.desc)}</div>
<div class="inv-row"><div class="inventory_item_price" data-test="inventory-item-price">${money(p.price)}</div>${cartBtn(p)}</div></div></div>`).join('')}</div>`;
  }
  function item(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return '<p data-test="item-not-found">Item not found.</p>';
    return `<button class="shop-link" id="back-to-products" data-test="back-to-products" data-act="nav" data-to="/shop/inventory">← Back to products</button>
<div class="inventory_details" data-test="inventory-container">${img(p, p.name)}<div><div class="inventory_details_name" data-test="inventory-item-name">${esc(p.name)}</div><div data-test="inventory-item-desc">${esc(p.desc)}</div><div class="inventory_item_price" data-test="inventory-item-price">${money(p.price)}</div>${cartBtn(p).replace(/id="(add-to-cart|remove)-[^"]+"/, 'id="$1"')}</div></div>`;
  }
  function cart() {
    const rows = PA.state.cart.map(id => PRODUCTS.find(p => p.id === id));
    return `<div class="cart_list" data-test="cart-list"><div class="cart-hd"><span>QTY</span><span>Description</span></div>${rows.map(p => `<div class="cart_item" data-test="inventory-item"><div class="cart_quantity" data-test="item-quantity">1</div><div class="inv-body"><a href="/shop/item?id=${p.id}"><div class="inventory_item_name" data-test="inventory-item-name">${esc(p.name)}</div></a><div class="inv-row"><div class="inventory_item_price" data-test="inventory-item-price">${money(p.price)}</div>${cartBtn(p)}</div></div></div>`).join('')}</div>
<div class="shop-actions"><button class="shop-btn2" id="continue-shopping" data-test="continue-shopping" data-act="nav" data-to="/shop/inventory">Continue Shopping</button><button class="shop-btn" id="checkout" data-test="checkout" data-act="checkout">Checkout</button></div>`;
  }
  function step1() {
    const e = PA.state.checkout.err;
    return `<form class="shop-form wide" data-act="step1" novalidate>
<input id="first-name" data-test="firstName" placeholder="First Name" aria-label="First Name">
<input id="last-name" data-test="lastName" placeholder="Last Name" aria-label="Last Name">
<input id="postal-code" data-test="postalCode" placeholder="Zip/Postal Code" aria-label="Zip/Postal Code">
${e ? `<h3 class="shop-error" data-test="error" role="alert">${esc(e)}</h3>` : ''}
<div class="shop-actions"><button type="button" class="shop-btn2" id="cancel" data-test="cancel" data-act="nav" data-to="/shop/cart">Cancel</button><input type="submit" class="shop-btn" id="continue" data-test="continue" value="Continue"></div></form>`;
  }
  function step2() {
    const rows = PA.state.cart.map(id => PRODUCTS.find(p => p.id === id));
    const sub = rows.reduce((a, p) => a + p.price, 0), tax = Math.round(sub * 8) / 100;
    return `<div class="cart_list" data-test="cart-list">${rows.map(p => `<div class="cart_item" data-test="inventory-item"><div class="cart_quantity" data-test="item-quantity">1</div><div class="inv-body"><div class="inventory_item_name" data-test="inventory-item-name">${esc(p.name)}</div><div class="inventory_item_price" data-test="inventory-item-price">${money(p.price)}</div></div></div>`).join('')}</div>
<div class="summary_info" data-test="summary-info"><div data-test="payment-info-label">Payment Information:</div><div data-test="payment-info-value">TestCard #31337</div><div data-test="shipping-info-label">Shipping Information:</div><div data-test="shipping-info-value">Free Pony Express Delivery!</div>
<div class="summary_subtotal_label" data-test="subtotal-label">Item total: ${money(sub)}</div><div class="summary_tax_label" data-test="tax-label">Tax: ${money(tax)}</div><div class="summary_total_label" data-test="total-label">Total: ${money(sub + tax)}</div></div>
<div class="shop-actions"><button class="shop-btn2" id="cancel" data-test="cancel" data-act="nav" data-to="/shop/inventory">Cancel</button><button class="shop-btn" id="finish" data-test="finish" data-act="finish">Finish</button></div>`;
  }
  function complete() {
    return `<div class="checkout_complete_container" data-test="checkout-complete-container"><div class="pony">✔</div><h2 class="complete-header" data-test="complete-header">Thank you for your order!</h2><div class="complete-text" data-test="complete-text">Your order has been dispatched, and will arrive just as fast as the pony can get there!</div><button class="shop-btn" id="back-to-products" data-test="back-to-products" data-act="nav" data-to="/shop/inventory">Back Home</button></div>`;
  }

  // ---------- widgets ----------
  const WIDGETS = {
    checkboxes: { name: 'Checkboxes', body: () => `<form id="checkboxes" aria-label="Checkboxes"><label><input type="checkbox" data-act="cb" data-i="0"${PA.state.cbs[0] ? ' checked' : ''}> checkbox 1</label><br><label><input type="checkbox" data-act="cb" data-i="1"${PA.state.cbs[1] ? ' checked' : ''}> checkbox 2</label></form><div role="switch" tabindex="0" aria-checked="false" aria-label="Dark mode" class="w-switch" data-act="switch" data-test="dark-switch"><span></span></div> <span>Dark mode</span>` },
    dropdown: { name: 'Dropdown', body: () => `<label for="dropdown">Choose an option</label><select id="dropdown" data-test="dropdown"><option value="" disabled selected>Please select an option</option><option value="1">Option 1</option><option value="2">Option 2</option></select>
<label for="colors">Favourite colours (multi-select)</label><select id="colors" multiple size="4" data-test="colors"><option value="red">Red</option><option value="green">Green</option><option value="blue">Blue</option><option value="yellow">Yellow</option></select>` },
    alerts: { name: 'JavaScript Alerts', body: () => `<p>Here are some examples of different JavaScript alerts.</p><ul class="w-list"><li><button data-act="jsalert" data-k="alert">Click for JS Alert</button></li><li><button data-act="jsalert" data-k="confirm">Click for JS Confirm</button></li><li><button data-act="jsalert" data-k="prompt">Click for JS Prompt</button></li></ul><h4>Result:</h4><p id="result" data-test="result" style="color:green">${esc(PA.state.result)}</p>` },
    frames: { name: 'iFrame', body: () => `<p>The editor below lives inside an iframe — use <code>page.frameLocator('#frame1')</code>.</p><iframe id="frame1" title="Feedback frame" name="feedback" srcdoc="${esc(`<body style="font:15px system-ui;margin:12px;color:#111"><h3>Feedback form</h3><label for="msg">Your message</label><br><textarea id="msg" rows="3" style="width:90%"></textarea><br><button id="send" onclick="document.getElementById('out').textContent='Thanks: '+document.getElementById('msg').value">Send</button><p id="out" role="status"></p></body>`)}" style="width:100%;height:190px;border:1px solid #cbd5e1;border-radius:8px;background:#fff"></iframe>` },
    tables: { name: 'Data Tables', body: () => table() },
    dynamic: { name: 'Dynamic Loading', body: () => `<p>Click start. The text appears after about 2 seconds — no <code>waitForTimeout</code> needed.</p><div id="start"><button data-act="dyn" data-test="start">Start</button></div><div id="loading" hidden>Loading…</div><div id="finish" hidden><h4>Hello World!</h4></div>` },
    'add-remove': { name: 'Add/Remove Elements', body: () => `<button data-act="addel">Add Element</button><div id="elements">${Array.from({ length: PA.state.added }, () => '<button class="added-manually" data-act="delel">Delete</button>').join('')}</div>` },
    upload: { name: 'File Upload', body: () => PA.state.uploaded ? `<h3>File Uploaded!</h3><div id="uploaded-files" data-test="uploaded-files">${PA.state.uploaded.map(esc).join(', ')}</div>` : `<form data-act="upload"><label for="file-upload">Choose file(s)</label><input id="file-upload" type="file" multiple data-test="file-upload"><input id="file-submit" type="submit" value="Upload" class="shop-btn"></form>` },
    'drag-drop': { name: 'Drag and Drop', body: () => `<div id="columns">${PA.state.dd.map((t, i) => `<div class="column" id="column-${'ab'[i]}" draggable="true" data-i="${i}" data-test="column-${'ab'[i]}"><header>${t}</header></div>`).join('')}</div>`, after: dragSetup },
    form: { name: 'Registration Form', body: () => regForm() },
    hover: { name: 'Hovers', body: () => `<p>Hover over a user to see their profile link.</p><div class="w-hovers">${[1, 2, 3].map(i => `<figure class="figure" data-act="hover" data-test="user-${i}">${img(PRODUCTS[i], 'User avatar ' + i)}<figcaption hidden><h5>name: user${i}</h5><a href="/users">View profile</a></figcaption></figure>`).join('')}</div>` },
  };
  function widgets() {
    return `<main class="pa-pad"><h1>Widgets</h1><ul class="w-index">${Object.entries(WIDGETS).map(([k, w]) => `<li><a href="/widgets/${k}">${w.name}</a></li>`).join('')}</ul></main>`;
  }
  function widgetFrame(w) { return `<main class="pa-pad w-page"><p class="pa-crumb"><a href="/widgets">Widgets</a> / ${esc(w.name)}</p><h1>${esc(w.name)}</h1>${w.body()}</main>`; }
  function table() {
    if (!PA.state.table) PA.state.table = { rows: [['Smith', 'John', 'jsmith@example.test', '$50.00', 'http://www.jsmith.test'], ['Bach', 'Frank', 'fbach@example.test', '$51.00', 'http://www.frank.test'], ['Doe', 'Jason', 'jdoe@example.test', '$100.00', 'http://www.jdoe.test'], ['Conway', 'Tim', 'tconway@example.test', '$50.00', 'http://www.timconway.test']], col: -1, dir: 1 };
    const t = PA.state.table, H = ['Last Name', 'First Name', 'Email', 'Due', 'Web Site', 'Action'];
    return `<table id="table1" class="w-table"><thead><tr>${H.map((h, i) => `<th${i < 5 ? ` data-act="sort-col" data-c="${i}" aria-sort="${t.col === i ? (t.dir > 0 ? 'ascending' : 'descending') : 'none'}"` : ''}>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}<td><a href="#" data-act="noop">edit</a> <a href="#" data-act="delrow">delete</a></td></tr>`).join('')}</tbody></table>`;
  }
  function regForm() {
    const f = PA.state.form;
    if (f && f.ok) return `<div role="alert" class="w-ok" data-test="form-success">Welcome aboard, ${esc(f.name)}! Your account is ready.</div>`;
    const err = f && f.errors || {};
    const e = k => err[k] ? `<span class="w-err" data-test="${k}-error">${esc(err[k])}</span>` : '';
    return `<form class="w-form" data-act="register" novalidate aria-label="Registration">
<label for="fullname">Full name</label><input id="fullname" name="fullname" data-test="fullname">${e('fullname')}
<label for="email">Email</label><input id="email" type="email" name="email" placeholder="you@example.com" data-test="email">${e('email')}
<label for="pwd">Password</label><input id="pwd" type="password" name="password" data-test="password">${e('password')}
<label for="age">Age</label><input id="age" type="number" min="1" max="120" data-test="age">
<label for="country">Country</label><select id="country" data-test="country"><option value="">Select…</option><option value="in">India</option><option value="us">United States</option><option value="uk">United Kingdom</option><option value="de">Germany</option></select>${e('country')}
<fieldset><legend>Experience</legend><label><input type="radio" name="exp" value="junior"> Junior</label><label><input type="radio" name="exp" value="mid"> Mid-level</label><label><input type="radio" name="exp" value="senior"> Senior</label></fieldset>
<label for="bio">Short bio</label><textarea id="bio" rows="2" data-test="bio"></textarea>
<label class="w-inline"><input type="checkbox" id="terms" data-test="terms"> I accept the terms</label>${e('terms')}
<button type="submit" class="shop-btn">Create account</button></form>`;
  }
  function dragSetup() {
    let from = null;
    PA.root.querySelectorAll('.column').forEach(c => {
      c.addEventListener('dragstart', () => { from = +c.dataset.i; });
      c.addEventListener('dragover', e => e.preventDefault());
      c.addEventListener('drop', e => { e.preventDefault(); const to = +c.dataset.i; if (from !== null && from !== to) { PA.state.dd.reverse(); PA.reload(); } from = null; });
    });
  }

  // ---------- todo ----------
  function todo() {
    const s = PA.state, all = s.todos, left = all.filter(t => !t.done).length;
    const vis = all.filter(t => s.todoFilter === 'all' || (s.todoFilter === 'active' ? !t.done : t.done));
    return `<section class="todoapp"><header><h1>todos</h1><input class="new-todo" placeholder="What needs to be done?" aria-label="New todo" data-test="new-todo" data-act="newtodo" autofocus></header>
${all.length ? `<section class="main"><input id="toggle-all" class="toggle-all" type="checkbox" data-act="toggleall"${left === 0 ? ' checked' : ''}><label for="toggle-all">Mark all as complete</label>
<ul class="todo-list">${vis.map(t => `<li data-test="todo-item" class="${t.done ? 'completed' : ''}" data-id="${t.id}"><div class="view"><input class="toggle" type="checkbox" aria-label="Toggle ${esc(t.text)}" data-act="toggle"${t.done ? ' checked' : ''}><label data-test="todo-title">${esc(t.text)}</label><button class="destroy" aria-label="Delete" data-act="deltodo">×</button></div></li>`).join('')}</ul></section>
<footer class="footer"><span class="todo-count" data-test="todo-count"><strong>${left}</strong> ${left === 1 ? 'item' : 'items'} left</span><ul class="filters">${['all', 'active', 'completed'].map(f => `<li><a href="#" data-act="filter" data-f="${f}"${s.todoFilter === f ? ' class="selected" aria-current="page"' : ''}>${f[0].toUpperCase() + f.slice(1)}</a></li>`).join('')}</ul>${all.some(t => t.done) ? '<button class="clear-completed" data-act="clearc">Clear completed</button>' : ''}</footer>` : ''}</section>`;
  }

  // ---------- users (API) ----------
  function usersPage() { return `<main class="pa-pad"><h1>Users directory</h1><p class="pa-muted">Loaded from <code>GET /api/users</code></p><div id="users" data-test="users" aria-busy="true"><p role="status">Loading users…</p></div></main>`; }
  async function loadUsers() {
    const box = () => PA.root.querySelector('#users');
    try {
      const r = await PA.fetch('/api/users');
      if (!box()) return;
      if (!r.ok) { box().innerHTML = `<p role="alert" class="w-err" data-test="users-error">Failed to load users (HTTP ${r.status})</p>`; box().setAttribute('aria-busy', 'false'); return; }
      const list = await r.json();
      if (!box()) return;
      box().innerHTML = list.length ? `<ul class="u-list" aria-label="Users">${list.map(u => `<li data-test="user-row"><b>${esc(u.name)}</b> <span>${esc(u.email || '')}</span>${u.role ? ` <em>${esc(u.role)}</em>` : ''}</li>`).join('')}</ul><p data-test="users-count">${list.length} users</p>` : '<p data-test="users-empty">No users found.</p>';
      box().setAttribute('aria-busy', 'false');
    } catch (e) { if (box()) box().innerHTML = `<p role="alert" class="w-err" data-test="users-error">Network error: ${esc(e.message)}</p>`; }
  }

  // ---------- built-in routes & apps ----------
  PA.addRoute({ path: '/', title: 'Practice Apps', render: home })
    .addRoute({ path: '/shop', title: 'Practice Shop', render: shopLogin })
    .addRoute({ path: '/shop/inventory', auth: 'shop', title: 'Practice Shop', render: () => shopFrame('Products', inventory(), true) })
    .addRoute({ path: '/shop/item', auth: 'shop', title: 'Practice Shop', render: u => shopFrame('', item(+u.searchParams.get('id'))) })
    .addRoute({ path: '/shop/cart', auth: 'shop', title: 'Practice Shop', render: () => shopFrame('Your Cart', cart()) })
    .addRoute({ path: '/shop/checkout-step-one', auth: 'shop', title: 'Practice Shop', render: () => shopFrame('Checkout: Your Information', step1()) })
    .addRoute({ path: '/shop/checkout-step-two', auth: 'shop', title: 'Practice Shop', render: () => shopFrame('Checkout: Overview', step2()) })
    .addRoute({ path: '/shop/checkout-complete', auth: 'shop', title: 'Practice Shop', render: () => shopFrame('Checkout: Complete!', complete()) })
    .addRoute({ path: '/widgets', title: 'Widgets', render: widgets })
    .addRoute({ path: p => p.startsWith('/widgets/') && !!WIDGETS[p.slice(9)], title: u => 'Widgets — ' + WIDGETS[u.pathname.replace(/\/+$/, '').slice(9)].name, render: u => widgetFrame(WIDGETS[u.pathname.replace(/\/+$/, '').slice(9)]), after: u => { const w = WIDGETS[u.pathname.replace(/\/+$/, '').slice(9)]; if (w.after) w.after(); } })
    .addRoute({ path: '/todo', title: 'Todo App', render: todo })
    .addRoute({ path: '/users', title: 'Users Directory', render: usersPage, after: loadUsers });
  PA.addApp({ path: '/shop', name: 'Practice Shop', desc: 'Login, products, sorting, cart and a 3-step checkout. Users: standard_user, locked_out_user, problem_user, performance_glitch_user — password secret_sauce.' })
    .addApp({ path: '/widgets', name: 'Widgets', desc: 'Checkboxes, dropdowns, alerts, iframes, tables, dynamic loading, upload, drag and drop, hovers and a full form.' })
    .addApp({ path: '/todo', name: 'Todo App', desc: 'Add, complete, filter and clear todos — classic for locators, keyboard and counts.' })
    .addApp({ path: '/users', name: 'Users Directory', desc: 'Loads users from the mock API — practise waitForResponse and page.route mocking.' });
  /** Add a widget page: PA.addWidget('slug', { name, body: () => html, after?() }) */
  PA.addWidget = (slug, def) => { WIDGETS[slug] = def; return PA; };
  /** Extra click actions for new apps: PA.addAction('name', (el, event) => {...}) used via data-act="name" */
  const EXTRA_ACTIONS = {};
  PA.addAction = (name, fn) => { EXTRA_ACTIONS[name] = fn; return PA; };

  // ---------- events ----------
  async function act(e) {
    const t = e.target;
    const a = t.closest('a[href]');
    const el = t.closest('[data-act]');
    const s = PA.state;
    if (el && el.tagName !== 'FORM') {
      const k = el.dataset.act;
      if (e.type === 'click' && EXTRA_ACTIONS[k]) { EXTRA_ACTIONS[k](el, e); return; }
      if (e.type === 'click') {
        if (k === 'add' || k === 'rm') { const id = +el.dataset.id; s.cart = k === 'add' ? [...s.cart, id] : s.cart.filter(x => x !== id); if (s.user === 'problem_user' && k === 'rm') s.cart.push(id); PA.reload(); return; }
        if (k === 'nav') { go(el.dataset.to); return; }
        if (k === 'menu') { const m = PA.root.querySelector('.shop-menu'); if (m) m.hidden = !m.hidden; return; }
        if (k === 'logout') { e.preventDefault(); s.user = null; s.cart = []; go('/shop'); return; }
        if (k === 'reset') { e.preventDefault(); s.cart = []; PA.reload(); return; }
        if (k === 'about') { e.preventDefault(); return; }
        if (k === 'close-error') { const h = el.closest('.shop-error'); if (h) h.remove(); return; }
        if (k === 'checkout') { s.checkout = {}; go('/shop/checkout-step-one'); return; }
        if (k === 'finish') { s.cart = []; go('/shop/checkout-complete'); return; }
        if (k === 'jsalert') {
          const kind = el.dataset.k;
          const r = await PA.dialog(kind, kind === 'alert' ? 'I am a JS Alert' : kind === 'confirm' ? 'I am a JS Confirm' : 'I am a JS prompt', '');
          s.result = kind === 'alert' ? 'You successfully clicked an alert' : kind === 'confirm' ? 'You clicked: ' + (r.accepted ? 'Ok' : 'Cancel') : (r.accepted ? 'You entered: ' + (r.value || '') : 'You entered: null');
          const res = PA.root.querySelector('#result'); if (res) res.textContent = s.result; return;
        }
        if (k === 'dyn') {
          PA.root.querySelector('#start').hidden = true; PA.root.querySelector('#loading').hidden = false;
          const stamp = ++s.dyn;
          setTimeout(() => { if (s.dyn !== stamp) return; const l = PA.root.querySelector('#loading'), f = PA.root.querySelector('#finish'); if (l) l.hidden = true; if (f) f.hidden = false; }, 2000);
          return;
        }
        if (k === 'addel') { s.added++; PA.reload(); return; }
        if (k === 'delel') { s.added--; el.remove(); return; }
        if (k === 'cb') { s.cbs[+el.dataset.i] = el.checked; return; }
        if (k === 'switch') { el.setAttribute('aria-checked', el.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); return; }
        if (k === 'sort-col') { const c = +el.dataset.c, tb = s.table; tb.dir = tb.col === c ? -tb.dir : 1; tb.col = c; tb.rows.sort((x, y) => (c === 3 ? parseFloat(x[c].slice(1)) - parseFloat(y[c].slice(1)) : x[c].localeCompare(y[c])) * tb.dir); PA.reload(); return; }
        if (k === 'delrow') { e.preventDefault(); const tr = el.closest('tr'); const i = [...tr.parentNode.children].indexOf(tr); s.table.rows.splice(i, 1); PA.reload(); return; }
        if (k === 'noop') { e.preventDefault(); return; }
        if (k === 'toggle') { const id = +el.closest('li').dataset.id; const t2 = s.todos.find(x => x.id === id); t2.done = el.checked; PA.reload(); return; }
        if (k === 'toggleall') { const v = el.checked; s.todos.forEach(x => x.done = v); PA.reload(); return; }
        if (k === 'deltodo') { const id = +el.closest('li').dataset.id; s.todos = s.todos.filter(x => x.id !== id); PA.reload(); return; }
        if (k === 'filter') { e.preventDefault(); s.todoFilter = el.dataset.f; PA.reload(); return; }
        if (k === 'clearc') { s.todos = s.todos.filter(x => !x.done); PA.reload(); return; }
      }
    }
    if (a && e.type === 'click' && !e.defaultPrevented) {
      const href = a.getAttribute('href');
      e.preventDefault();
      if (href && href !== '#') go(href);
    }
  }
  function onSubmit(e) {
    const f = e.target.closest('form'); if (!f) return;
    e.preventDefault();
    const s = PA.state, v = sel => (f.querySelector(sel) || {}).value || '';
    const k = f.dataset.act;
    if (k === 'login') {
      const u = v('#user-name'), p = v('#password');
      let err = '';
      if (!u) err = 'Epic sadface: Username is required';
      else if (!p) err = 'Epic sadface: Password is required';
      else if (!(u in USERS) || p !== 'secret_sauce') err = 'Epic sadface: Username and password do not match any user in this service';
      else if (USERS[u] === 'locked') err = 'Epic sadface: Sorry, this user has been locked out.';
      if (err) { s.flash = err; PA.reload(); const i = PA.root.querySelector('#user-name'); if (i) i.value = u; const pw = PA.root.querySelector('#password'); if (pw) pw.value = p; return; }
      s.user = u;
      if (USERS[u] === 'slow') setTimeout(() => go('/shop/inventory'), 1500); else go('/shop/inventory');
    }
    if (k === 'step1') {
      const fn = v('#first-name'), ln = s.user === 'problem_user' ? '' : v('#last-name'), pc = v('#postal-code');
      const err = !fn ? 'Error: First Name is required' : !ln ? 'Error: Last Name is required' : !pc ? 'Error: Postal Code is required' : '';
      if (err) { s.checkout = { err }; PA.reload(); [['#first-name', fn], ['#last-name', v('#last-name')], ['#postal-code', pc]].forEach(([q, x]) => { const i = PA.root.querySelector(q); if (i) i.value = x; }); return; }
      s.checkout = { fn, ln, pc }; go('/shop/checkout-step-two');
    }
    if (k === 'upload') { const inp = f.querySelector('#file-upload'); if (!inp.files.length) return; s.uploaded = [...inp.files].map(x => x.name); PA.reload(); }
    if (k === 'register') {
      const vals = { fullname: v('#fullname').trim(), email: v('#email').trim(), password: v('#pwd'), country: v('#country'), terms: f.querySelector('#terms').checked };
      const errors = {};
      if (!vals.fullname) errors.fullname = 'Full name is required';
      if (!/^\S+@\S+\.\S+$/.test(vals.email)) errors.email = 'Enter a valid email address';
      if (vals.password.length < 8) errors.password = 'Password must be at least 8 characters';
      if (!vals.country) errors.country = 'Choose a country';
      if (!vals.terms) errors.terms = 'You must accept the terms';
      if (Object.keys(errors).length) { s.form = { errors }; PA.reload(); for (const [q, x] of [['#fullname', vals.fullname], ['#email', vals.email], ['#pwd', vals.password], ['#country', vals.country]]) { const i = PA.root.querySelector(q); if (i) i.value = x; } if (vals.terms) PA.root.querySelector('#terms').checked = true; return; }
      s.form = { ok: true, name: vals.fullname }; PA.reload();
    }
  }
  function onKey(e) {
    const t = e.target;
    if (t.dataset && t.dataset.act === 'newtodo' && e.key === 'Enter') {
      const text = t.value.trim(); if (!text) return;
      PA.state.todos.push({ id: Date.now() + Math.random(), text, done: false }); PA.reload();
      const i = PA.root.querySelector('.new-todo'); if (i) i.focus();
    }
    if (t.dataset && t.dataset.act === 'switch' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); t.click(); }
  }
  function onOver(e) {
    const f = e.target.closest && e.target.closest('[data-act="hover"]');
    PA.root.querySelectorAll('[data-act="hover"] figcaption').forEach(c => { c.hidden = !f || !f.contains(c); });
  }

  PA.mount = function (root) {
    PA.root = root;
    root.addEventListener('click', act);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('keydown', onKey);
    root.addEventListener('mouseover', onOver);
    root.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.act === 'sort') { PA.state.sort = t.value; PA.reload(); } if (t.dataset && t.dataset.act === 'cb') PA.state.cbs[+t.dataset.i] = t.checked; });
  };

  PA.css = `
.pa-page{font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#fff;min-height:100%}
.pa-page a{color:#2563eb}.pa-pad{padding:18px 20px}.pa-page h1{font-size:24px;margin:.2em 0 .4em}.pa-muted{color:#64748b}.pa-crumb{font-size:13px;margin:0}
.pa-page code{font:13px ui-monospace,Consolas,monospace;background:#f1f5f9;padding:1px 4px;border-radius:4px}
.pa-cards{list-style:none;padding:0;display:grid;gap:10px}.pa-cards a{display:grid;gap:2px;padding:12px 14px;border:1px solid #e2e8f0;border-radius:10px;text-decoration:none;color:#0f172a}.pa-cards a:hover{border-color:#2563eb}.pa-cards span{color:#475569;font-size:14px}.pa-cards em{font:12px ui-monospace,monospace;color:#2563eb;font-style:normal}
.shop-login{display:grid;justify-items:center;padding:28px 16px;background:#f1f5f9;min-height:100%}
.shop-logo{font:800 28px system-ui;letter-spacing:-.5px;color:#1e293b;margin-bottom:18px}
.shop-form{display:grid;gap:10px;width:min(320px,100%);background:#fff;padding:18px;border-radius:10px;box-shadow:0 1px 3px #0002}.shop-form.wide{width:min(420px,100%);margin:0 auto}
.shop-form input:not([type=submit]){font:15px system-ui;padding:10px;border:1px solid #cbd5e1;border-radius:6px}
.shop-btn{font:600 15px system-ui;padding:10px 14px;border:0;border-radius:6px;background:#16a34a;color:#fff;cursor:pointer}
.shop-btn2{font:500 14px system-ui;padding:7px 12px;border:1px solid #1e293b;border-radius:6px;background:#fff;color:#1e293b;cursor:pointer}.shop-btn2.rm{border-color:#dc2626;color:#dc2626}
.shop-error{margin:0;background:#e11d48;color:#fff;font:500 13px system-ui;padding:10px 32px 10px 12px;border-radius:6px;position:relative}.shop-x{position:absolute;right:6px;top:4px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer}
.shop-creds{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(420px,100%);margin-top:16px;font-size:13px;color:#334155}.shop-creds h4{margin:0 0 4px}.shop-creds p{margin:0}
.shop{position:relative;min-height:100%;background:#fff}.shop-head{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #e2e8f0}
.shop-burger{font-size:20px;background:none;border:0;cursor:pointer}.shop-brand{flex:1;text-align:center;font:800 20px system-ui}
.shop-cart{position:relative;font-size:22px;text-decoration:none}.shop-badge{position:absolute;top:-6px;right:-10px;background:#e11d48;color:#fff;font:700 11px system-ui;border-radius:9px;padding:1px 6px}
.shop-menu{position:absolute;z-index:3;left:0;top:0;bottom:0;width:220px;background:#1e293b;padding:44px 16px;display:grid;align-content:start;gap:12px}.shop-menu[hidden]{display:none}.shop-menu a{color:#fff;text-decoration:none}.shop-menu .shop-x{color:#fff;top:8px;right:10px}
.shop-sub{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;gap:8px}.shop-sub .title{font:700 17px system-ui}.shop-sub select{font:14px system-ui;padding:5px}
.shop-main{padding:0 14px 14px}.inventory_list{display:grid;gap:10px}.inventory_item,.cart_item{display:flex;gap:12px;padding:10px;border:1px solid #e2e8f0;border-radius:8px}
.inv-body{flex:1;display:grid;gap:4px}.inventory_item_name,.inventory_details_name{font-weight:600;color:#1d4ed8}.inventory_item_desc{font-size:13px;color:#475569}.inv-row{display:flex;justify-content:space-between;align-items:center;gap:8px}.inventory_item_price{font-weight:700}
.inventory_details{display:flex;gap:16px;margin-top:10px}.inventory_details>div{display:grid;gap:8px;align-content:start}.shop-link{background:none;border:0;color:#2563eb;cursor:pointer;padding:0;font:14px system-ui}
.cart-hd{display:flex;gap:20px;font-size:12px;color:#64748b;padding:0 10px}.cart_quantity{border:1px solid #cbd5e1;border-radius:4px;padding:2px 8px;height:max-content}
.shop-actions{display:flex;justify-content:space-between;gap:10px;margin-top:14px}.summary_info{display:grid;gap:4px;margin-top:12px;font-size:14px}.summary_total_label{font-weight:700}
.checkout_complete_container{text-align:center;padding:24px 10px;display:grid;justify-items:center;gap:8px}.pony{font-size:40px;color:#16a34a}
.shop-foot{font-size:12px;color:#64748b;padding:12px 14px;border-top:1px solid #e2e8f0}
.w-page label{display:block;margin-top:8px}.w-page select,.w-page input:not([type=checkbox]):not([type=radio]),.w-page textarea{font:15px system-ui;padding:7px;border:1px solid #cbd5e1;border-radius:6px;margin-top:4px}
.w-page button{font:14px system-ui;padding:7px 12px;border-radius:6px;border:1px solid #334155;background:#fff;cursor:pointer;margin:4px 4px 4px 0}.w-page button.shop-btn{background:#16a34a;color:#fff;border:0}
.w-list{padding-left:18px}.w-table{border-collapse:collapse;width:100%;font-size:13px}.w-table th,.w-table td{border:1px solid #e2e8f0;padding:6px;text-align:left}.w-table th{cursor:pointer;background:#f8fafc}
.w-switch{display:inline-block;width:40px;height:22px;border-radius:11px;background:#cbd5e1;position:relative;vertical-align:middle;margin-top:12px;cursor:pointer}.w-switch span{position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}.w-switch[aria-checked=true]{background:#16a34a}.w-switch[aria-checked=true] span{left:21px}
#columns{display:flex;gap:12px}.column{width:110px;height:110px;border:2px solid #334155;border-radius:8px;display:grid;place-items:center;font:700 26px system-ui;cursor:move;background:#f8fafc}
.w-form{display:grid;gap:2px;max-width:420px}.w-form fieldset{border:1px solid #e2e8f0;border-radius:6px;margin-top:8px}.w-form fieldset label{display:inline;margin-right:10px}.w-inline{display:flex!important;gap:6px;align-items:center}.w-form .shop-btn{margin-top:12px}
.w-err{color:#be123c;font-size:13px}.w-ok{background:#dcfce7;color:#14532d;padding:12px;border-radius:8px}.w-hovers{display:flex;gap:16px}.figure{margin:0;cursor:pointer}.figure figcaption{font-size:13px}
.todoapp{max-width:520px;margin:12px auto;background:#fff;box-shadow:0 2px 6px #0002;border-radius:6px;overflow:hidden}.todoapp h1{text-align:center;color:#b91c1c;font:200 48px system-ui;margin:8px 0}
.new-todo{width:100%;font:20px system-ui;padding:14px 16px;border:0;border-top:1px solid #eee;box-sizing:border-box}.main{border-top:1px solid #e6e6e6;position:relative}.toggle-all{margin:10px}.main>label{font-size:13px;color:#64748b}
.todo-list{list-style:none;margin:0;padding:0}.todo-list li{border-bottom:1px solid #ededed}.todo-list .view{display:flex;align-items:center;gap:10px;padding:10px 14px}.todo-list label{flex:1;font-size:18px}.todo-list li.completed label{text-decoration:line-through;color:#94a3b8}.destroy{border:0;background:none;color:#b91c1c;font-size:20px;cursor:pointer}
.footer{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;font-size:13px;color:#555;flex-wrap:wrap}.filters{display:flex;gap:6px;list-style:none;margin:0;padding:0}.filters a{color:inherit;text-decoration:none;padding:2px 6px;border:1px solid transparent;border-radius:3px}.filters a.selected{border-color:#e0b4b4}.clear-completed{border:0;background:none;cursor:pointer;color:#555}
.u-list{padding-left:18px}.u-list em{font-size:12px;color:#0f766e}
.pa-modal{position:absolute;inset:0;background:#0006;display:grid;place-items:center;z-index:9}.pa-modal-box{background:#fff;color:#0f172a;padding:16px;border-radius:10px;min-width:240px;font:15px system-ui}.pa-modal-box input{width:100%;font:15px system-ui;padding:6px;margin:6px 0}.pa-modal-row{display:flex;justify-content:flex-end;gap:8px}.pa-modal-row button{padding:6px 14px;border-radius:6px;border:1px solid #334155;background:#fff}.pa-modal-row .pa-pri{background:#2563eb;color:#fff;border-color:#2563eb}
`;
})();
