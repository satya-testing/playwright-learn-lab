/* Practice page "Locator lab": the sample page from the Locators lesson (nav, checkout form, products table, logo).
   Test id attribute on this site is data-test. */
(() => {
  const PA = window.PA; if (!PA || !PA.addWidget) return;
  const $ = s => PA.root.querySelector(s);
  const LOGO = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="36"><rect width="120" height="36" rx="6" fill="#256ae8"/><text x="60" y="23" font-size="14" fill="#fff" text-anchor="middle" font-family="sans-serif">ACME</text></svg>');
  PA.addWidget('locator-lab', {
    name: 'Locator lab',
    body: () => `<p>A small shop page for trying every locator: role, label, placeholder, text, alt text, title, test id, tables and scoping.</p>
<div class="ll" style="border:1px solid #cbd5e1;border-radius:10px;padding:12px;font:14px system-ui">
<header><img src="${LOGO}" alt="Company logo" width="120" height="36">
<nav aria-label="Main"><a href="#/" id="ll-home">Home</a> · <a href="#/products" id="ll-products">Products</a> ·
<button type="button" aria-label="Open cart" title="Cart">🛒 <span data-test="cart-count">2</span></button></nav></header>
<main><h1 style="font-size:20px">Checkout</h1>
<form id="ll-form" novalidate>
<p><label for="ll-email">Email</label> <input id="ll-email" type="email" placeholder="you@example.com"></p>
<p><input type="text" placeholder="Search products" id="ll-search"></p>
<fieldset><legend>Delivery</legend>
<label><input type="radio" name="d" value="std"> Standard</label>
<label><input type="radio" name="d" value="exp"> Express</label></fieldset>
<p><label><input type="checkbox" id="ll-terms"> I agree to terms</label></p>
<button type="submit">Place order</button></form>
<p role="status" id="ll-msg"></p>
<table id="ll-table"><thead><tr><th>Product</th><th>Price</th><th>Action</th></tr></thead><tbody>
<tr><td>Headphones X1</td><td>$99</td><td><button type="button" class="ll-del">Delete</button></td></tr>
<tr><td>USB-C Cable</td><td>$9</td><td><button type="button" class="ll-del">Delete</button></td></tr></tbody></table>
</main></div>`,
    after: () => {
      const msg = $('#ll-msg'), email = $('#ll-email');
      $('#ll-form').addEventListener('submit', e => {
        e.preventDefault();
        const ok = /^\S+@\S+\.\S+$/.test(email.value);
        email.setAttribute('aria-invalid', ok ? 'false' : 'true');
        msg.textContent = !ok ? 'Enter valid email' : !$('#ll-terms').checked ? 'Please accept the terms' : 'Order placed';
      });
      PA.root.querySelectorAll('.ll-del').forEach(b => b.addEventListener('click', () => b.closest('tr').remove()));
      PA.root.querySelectorAll('.ll a').forEach(a => a.addEventListener('click', e => e.preventDefault()));
    },
  });
})();
