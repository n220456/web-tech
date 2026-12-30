/* BITEBLISS — Interactive JavaScript Lab + 3 external libraries */
(function () {
  'use strict';

  // MODULE 1: Variables and scope
  var legacyMessage = 'Welcome to BiteBliss'; // var demonstration
  const canteenName = 'BiteBliss RGUKT Canteen'; // global constant
  const GST_RATE = 0.05;
  const DISCOUNT_RATE = 0.10;
  let cart = {}; // let: cart changes while shopping
  let activeCategory = 'All';
  let demoListenerActive = true;

  const foods = [
    { id: 'rice', name: 'Veg Fried Rice', price: 80, category: 'Meals', emoji: '🍚' },
    { id: 'biryani', name: 'Chicken Biryani', price: 150, category: 'Meals', emoji: '🍛' },
    { id: 'dosa', name: 'Masala Dosa', price: 60, category: 'Meals', emoji: '🥞' },
    { id: 'sandwich', name: 'Sandwich', price: 50, category: 'Snacks', emoji: '🥪' },
    { id: 'juice', name: 'Fresh Juice', price: 40, category: 'Drinks', emoji: '🍹' },
    { id: 'noodles', name: 'Veg Noodles', price: 70, category: 'Snacks', emoji: '🍜' }
  ];

  const $ = (id) => document.getElementById(id);
  const money = (value) => `₹${value.toFixed(2)}`;
  const log = (message) => {
    $('labOutput').textContent = message;
    console.log(`[BiteBliss] ${message}`);
  };

  // MODULE 2: Functions — declaration, expression, arrow, callback and IIFE
  function calculateItemSubtotal(price, quantity) { return price * quantity; }
  const calculateGST = function (amount) { return amount * GST_RATE; };
  const calculateDiscount = (amount) => amount > 200 ? amount * DISCOUNT_RATE : 0;
  function welcomeMessage() { return `Welcome to ${canteenName}!`; }
  function showOrderMessage() { alert('Your order has been placed successfully!'); } // no return value

  // MODULE 3: Cart functions
  function addToCart(id) {
    const item = foods.find(food => food.id === id);
    if (!item) return;
    if (cart[id]) cart[id].quantity += 1;
    else cart[id] = { ...item, quantity: 1 };
    renderCart();
    document.dispatchEvent(new CustomEvent('cartUpdated', { detail: { item: item.name, quantity: cart[id].quantity } }));
    showToast(`${item.name} added to your cart`);
  }

  function changeQuantity(id, amount) {
    if (!cart[id]) return;
    cart[id].quantity += amount;
    if (cart[id].quantity <= 0) delete cart[id];
    renderCart();
  }

  function removeItem(id) {
    if (!cart[id]) return;
    delete cart[id];
    renderCart();
    showToast('Item removed from cart');
  }

  function getBill() {
    const subtotal = Object.values(cart).reduce((sum, item) => sum + calculateItemSubtotal(item.price, item.quantity), 0);
    const gst = calculateGST(subtotal);
    const discount = calculateDiscount(subtotal);
    return { subtotal, gst, discount, total: subtotal + gst - discount };
  }

  function renderCart() {
    const items = Object.values(cart);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    $('cartCount').textContent = count;
    $('cartCountLarge').textContent = count;
    if (!items.length) {
      $('cartItems').innerHTML = '<div class="empty-cart"><span>🛍️</span><h3>Your cart is waiting.</h3><p>Add something delicious from the menu.</p><a class="under-link" href="#menu">Explore menu ↗</a></div>';
    } else {
      $('cartItems').innerHTML = items.map(item => `
        <div class="cart-row">
          <div class="cart-thumb">${item.emoji}</div>
          <div><h4>${item.name}</h4><small>${money(item.price)} each</small></div>
          <div class="quantity-control"><button data-qty="${item.id}" data-change="-1" aria-label="Decrease ${item.name}">−</button><span>${item.quantity}</span><button data-qty="${item.id}" data-change="1" aria-label="Increase ${item.name}">+</button><button class="remove-btn" data-remove="${item.id}" aria-label="Remove ${item.name}">×</button></div>
          <strong class="row-price">${money(item.price * item.quantity)}</strong>
        </div>`).join('');
    }
    const bill = getBill();
    $('subtotal').textContent = money(bill.subtotal);
    $('gst').textContent = money(bill.gst);
    $('discount').textContent = `− ${money(bill.discount)}`;
    $('grandTotal').textContent = money(bill.total);
  }

  function showToast(message) {
    const oldToast = document.querySelector('.toast');
    if (oldToast) oldToast.remove();
    const toast = document.createElement('div');
    toast.className = 'toast'; toast.textContent = message;
    document.body.appendChild(toast);
    window.setTimeout(() => toast.remove(), 2300);
  }

  function renderMenu() {
    const search = $('searchInput').value.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll('.food-card').forEach(card => {
      const name = card.querySelector('h3').textContent.toLowerCase();
      const category = card.querySelector('.food-meta span').textContent;
      const matches = name.includes(search) && (activeCategory === 'All' || category === activeCategory.toUpperCase());
      card.hidden = !matches;
      if (matches) visible++;
    });
    $('emptyMessage').hidden = visible !== 0;
  }

  // Anonymous callback event handler and click event
  document.querySelectorAll('[data-add]').forEach(button => {
    button.addEventListener('click', function () { addToCart(this.dataset.add); });
  });

  // Event delegation for cart quantity and remove controls
  $('cartItems').addEventListener('click', function (event) {
    const qtyButton = event.target.closest('[data-qty]');
    const removeButton = event.target.closest('[data-remove]');
    if (qtyButton) changeQuantity(qtyButton.dataset.qty, Number(qtyButton.dataset.change));
    if (removeButton) removeItem(removeButton.dataset.remove);
  });

  // Input, keyup, keyboard, mouse, focus, blur and change events
  $('searchInput').addEventListener('input', renderMenu);
  $('searchInput').addEventListener('keyup', event => { if (event.key === 'Escape') { event.target.value = ''; renderMenu(); } });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault(); $('searchInput').focus();
    }
  });
  $('categoryFilters').addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category;
    document.querySelectorAll('.filter').forEach(filter => filter.classList.toggle('active', filter === button));
    renderMenu();
  });
  $('eventInput').addEventListener('focus', () => { $('eventOutput').textContent = 'Input focused — focus event detected.'; });
  $('eventInput').addEventListener('blur', () => { $('eventOutput').textContent = 'Input blurred — blur event detected.'; });
  $('eventInput').addEventListener('input', event => { $('eventOutput').textContent = `Input event: ${event.target.value || '(empty)'}`; });
  $('eventInput').addEventListener('change', event => log(`Change event detected. Final input: ${event.target.value}`));
  $('eventInput').addEventListener('dblclick', () => log('Double-click event detected on the test input.'));
  $('eventInput').addEventListener('mouseover', () => { $('eventOutput').textContent = 'Mouseover event detected.'; });
  $('eventInput').addEventListener('mouseout', () => { $('eventOutput').textContent = 'Mouseout event detected.'; });
  $('eventTestBtn').addEventListener('click', () => {
    $('eventOutput').textContent = `Form-style input test: ${$('eventInput').value || 'No text entered'}`;
    log('Click and input events tested. Type in the field and inspect the output.');
  });

  // Inline event, DOM event property and add/removeEventListener demonstrations
  window.inlineWelcome = function () { log('Inline event handler executed: ' + welcomeMessage()); };
  $('eventBtn').onclick = function () { log('DOM onclick property executed. Try the input field for keyboard and form events.'); };
  function demoListener() { log('addEventListener demo: button listener is active.'); }
  $('functionBtn').addEventListener('click', function () {
    const declarationResult = calculateItemSubtotal(100, 2);
    const expressionResult = calculateGST(500);
    const arrowResult = calculateDiscount(500);
    (function initialiseDemo() { console.log('IIFE executed: demo initialized.'); })();
    log(`Function declaration: ₹${declarationResult} | Function expression GST: ₹${expressionResult.toFixed(2)} | Arrow discount: ₹${arrowResult.toFixed(2)} | IIFE: initialized. Anonymous callback: button click handled.`);
  });
  $('removeListenerBtn').addEventListener('click', function () {
    if (demoListenerActive) {
      $('scopeBtn').removeEventListener('click', demoListener);
      demoListenerActive = false;
      log('removeEventListener() executed. Scope demo listener removed.');
    } else log('The demo listener has already been removed.');
  });
  $('scopeBtn').addEventListener('click', demoListener);
  $('scopeBtn').addEventListener('click', function () {
    let functionScopedExample = 'inside this click callback';
    if (true) { let blockScopedExample = 'inside this if block'; const fixedValue = 5; console.log(blockScopedExample, fixedValue); }
    log(`Global scope: ${canteenName} | Function scope: ${functionScopedExample} | Block scope: demonstrated in console | Lexical scope: nested functions can access outer variables. var example: ${legacyMessage}`);
  });

  // Programmatically trigger click(), dispatchEvent() and CustomEvent()
  $('autoAddBtn').addEventListener('click', () => {
    $('realDosaBtn').click(); // click() triggers the real Add to Cart button
    log('click() executed: the Masala Dosa Add to Cart button was triggered programmatically.');
  });
  $('cartItems').addEventListener('cartUpdated', event => log(`Custom cart event received: ${event.detail.item}, quantity ${event.detail.quantity}.`));
  $('eventBtn').addEventListener('dblclick', () => {
    const custom = new CustomEvent('labCustomEvent', { detail: { message: 'Custom event dispatched successfully!' } });
    document.dispatchEvent(custom);
  });
  document.addEventListener('labCustomEvent', event => log(`dispatchEvent() + CustomEvent(): ${event.detail.message}`));

  // Popup box demonstrations
  $('alertBtn').addEventListener('click', () => alert('Hello from BiteBliss! This is an alert() popup.'));
  $('confirmBtn').addEventListener('click', () => {
    const answer = confirm('This is a confirm() popup. Do you want to continue?');
    log(answer ? 'confirm() returned true — user selected OK.' : 'confirm() returned false — user selected Cancel.');
  });
  $('promptBtn').addEventListener('click', () => {
    const customer = prompt('Welcome to BiteBliss! Please enter your name:');
    if (customer && customer.trim()) log(`prompt() received customer name: ${customer.trim()}`);
    else log('Name entry cancelled or left empty.');
  });

  // Order flow: confirm(), prompt() and alert()
  $('placeOrderBtn').addEventListener('click', () => {
    const bill = getBill();
    if (bill.subtotal === 0) { alert('Your cart is empty. Please add food items first.'); return; }
    const confirmed = confirm(`Confirm your BiteBliss order?\n\nSubtotal: ${money(bill.subtotal)}\nGST: ${money(bill.gst)}\nDiscount: ${money(bill.discount)}\nTotal: ${money(bill.total)}`);
    if (!confirmed) { log('Order cancelled by customer.'); return; }
    const customer = prompt('Great choice! Please enter your name for the order:');
    if (!customer || !customer.trim()) { alert('Name is required. Your order was not placed.'); return; }
    const orderId = 'BB' + Date.now().toString().slice(-6);
    document.dispatchEvent(new CustomEvent('orderPlaced', { detail: { orderId, customer: customer.trim(), total: bill.total } }));
    alert(`Thank you, ${customer.trim()}!\nYour order ${orderId} has been placed successfully.\nTotal: ${money(bill.total)}\nEnjoy your meal!`);
    cart = {}; renderCart(); log(`CustomEvent orderPlaced received. Order ${orderId} confirmed for ${customer.trim()}.`);
  });
  document.addEventListener('orderPlaced', event => console.log('Order event:', event.detail));

  // Library 1: Typewriter.js
  if (typeof Typewriter !== 'undefined') {
    new Typewriter('#typewriter', { loop: true, delay: 55, deleteSpeed: 25 })
      .typeString('Order your favourite food!').pauseFor(1400).deleteAll()
      .typeString('Fresh food, happy campus.').pauseFor(1400).deleteAll()
      .typeString('A little joy in every bite.').pauseFor(1400).start();
  } else $('typewriter').textContent = 'Order your favourite food!';

  // Library 2: Particles.js
  if (window.particlesJS) {
    particlesJS('particles-js', {
      particles: { number: { value: 48, density: { enable: true, value_area: 850 } }, color: { value: ['#d5ed8d', '#ffffff', '#b6c6a8'] }, shape: { type: 'circle' }, opacity: { value: 0.42, random: true }, size: { value: 3, random: true }, line_linked: { enable: true, distance: 145, color: '#a6bd9b', opacity: 0.18, width: 1 }, move: { enable: true, speed: 1.5, direction: 'none', random: false, straight: false, out_mode: 'out' } },
      interactivity: { detect_on: 'canvas', events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' }, resize: true }, modes: { grab: { distance: 150, line_linked: { opacity: 0.45 } }, push: { particles_nb: 3 } } }, retina_detect: true
    });
  }

  // Library 3: Vanilla Tilt.js
  if (window.VanillaTilt) {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), { max: 7, speed: 450, glare: true, 'max-glare': 0.12, scale: 1.02 });
  }

  // Mobile navigation and window events
  $('menuToggle').addEventListener('click', () => $('mainNav').classList.toggle('open'));
  $('mainNav').querySelectorAll('a').forEach(link => link.addEventListener('click', () => $('mainNav').classList.remove('open')));
  window.addEventListener('resize', () => { if (window.innerWidth > 800) $('mainNav').classList.remove('open'); });
  document.addEventListener('DOMContentLoaded', () => console.log('DOM fully loaded: BiteBliss ready.'));
  window.addEventListener('load', () => console.log('BiteBliss page and resources loaded.'));
  window.addEventListener('scroll', () => { if (window.scrollY > 450) document.body.dataset.scrolled = 'true'; else delete document.body.dataset.scrolled; });

  // IIFE application initialization
  (function initializeBiteBliss() {
    renderCart();
    console.log(`${canteenName} initialized.`, { legacyMessage, GST_RATE, DISCOUNT_RATE });
    console.log('Lexical scope demo:');
    function outerCartScope() { const cartMessage = 'Inner function can access this outer variable.'; function innerDisplay() { console.log(cartMessage); } innerDisplay(); }
    outerCartScope();
  })();
})();
