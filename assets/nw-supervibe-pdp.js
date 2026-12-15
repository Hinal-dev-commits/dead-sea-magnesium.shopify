/* SuperVibe PDP: Subscribe & save box and Add to Cart total */
(function () {
  if (window.svPdpReady) return;
  window.svPdpReady = true;

  function formatMoney(element, cents) {
    return new Intl.NumberFormat(element.dataset.locale, {
      style: 'currency',
      currency: element.dataset.currency,
    }).format(cents / 100);
  }

  // Price of ONE pack and the "Save %" badge in the Subscribe box
  function updatePlan(box) {
    var data = JSON.parse(box.querySelector('[data-sv-plan-data]').textContent);
    var variant = data[box.dataset.variantId];
    var planInput = box.querySelector('[data-sv-selling-plan]');

    if (!variant || variant.plans[planInput.value] === undefined) return;

    var planPrice = variant.plans[planInput.value];
    var percent = Math.round(((variant.price - planPrice) / variant.price) * 100);

    box.querySelector('[data-sv-price]').textContent = formatMoney(box, planPrice / variant.packs);

    var compare = box.querySelector('[data-sv-compare]');
    compare.textContent = formatMoney(box, variant.price / variant.packs);
    compare.hidden = percent <= 0;

    var badge = box.querySelector('[data-sv-badge]');
    badge.textContent = box.dataset.saveLabel + ' ' + percent + '%';
    badge.hidden = percent <= 0;
  }

  // Total inside the Add to Cart button
  function updateTotal(root) {
    var total = root.querySelector('[data-nw-total]');
    if (!total) return;

    var price = Number(total.dataset.price);
    var compare = Math.max(Number(total.dataset.compare), price);

    // Subscribe selected: use the price of the chosen plan
    var box = root.querySelector('[data-sv-plan]');
    if (box) {
      var planInput = box.querySelector('[data-sv-selling-plan]');
      var data = JSON.parse(box.querySelector('[data-sv-plan-data]').textContent);
      var variant = data[box.dataset.variantId];

      if (!planInput.disabled && variant && variant.plans[planInput.value] !== undefined) {
        price = variant.plans[planInput.value];
      }
    }

    var compareElement = total.querySelector('[data-nw-total-compare]');
    total.querySelector('[data-nw-total-price]').textContent = formatMoney(total, price);
    compareElement.textContent = formatMoney(total, compare);
    compareElement.hidden = compare <= price;
  }

  function updateAll() {
    document.querySelectorAll('product-info').forEach(function (root) {
      root.querySelectorAll('[data-sv-plan]').forEach(updatePlan);
      updateTotal(root);
    });
  }

  document.addEventListener('change', function (event) {
    var box = event.target.closest('[data-sv-plan]');
    if (!box) return;

    var planInput = box.querySelector('[data-sv-selling-plan]');
    var heading = box.querySelector('[data-sv-current]');

    // Subscribe & save or One time purchase
    if (event.target.matches('.sv-plan__type')) {
      var isSubscribe = event.target.value === 'subscribe';
      var chosenFrequency = box.querySelector('.sv-plan__freq-input:checked');

      planInput.disabled = !isSubscribe; // a disabled input is not sent to the cart
      heading.textContent = isSubscribe && chosenFrequency ? chosenFrequency.dataset.label : box.dataset.onceText;
    }

    // Every 2 weeks, Every 1 month, Every 2 months
    if (event.target.matches('.sv-plan__freq-input')) {
      planInput.value = event.target.value;
      heading.textContent = event.target.dataset.label;
      updatePlan(box);
    }

    updateTotal(box.closest('product-info'));
  });

  // When the customer picks another variant, refresh the prices and the total
  if (typeof subscribe === 'function') {
    subscribe(PUB_SUB_EVENTS.variantChange, function (event) {
      var root = document.querySelector('product-info[data-section="' + event.data.sectionId + '"]');
      if (!root || !event.data.variant) return;

      var total = root.querySelector('[data-nw-total]');
      if (total) {
        total.dataset.price = event.data.variant.price;
        total.dataset.compare = event.data.variant.compare_at_price || 0;
      }

      root.querySelectorAll('[data-sv-plan]').forEach(function (box) {
        box.dataset.variantId = event.data.variant.id;
        updatePlan(box);
      });

      updateTotal(root);
    });
  }

  document.addEventListener('shopify:section:load', updateAll);
  updateAll();
})();

/* SuperVibe PDP: accordion */
(function () {
  document.addEventListener('click', function (event) {
    var button = event.target.closest('.sv-accordion__button');
    if (!button) return;

    var item = button.closest('.sv-accordion__item');
    var accordion = item.closest('[data-sv-accordion]');
    var willOpen = !item.classList.contains('is-open');

    // Keep only one item open
    if (willOpen && accordion.dataset.single === 'true') {
      accordion.querySelectorAll('.sv-accordion__item.is-open').forEach(function (other) {
        other.classList.remove('is-open');
        other.querySelector('.sv-accordion__button').setAttribute('aria-expanded', 'false');
      });
    }

    item.classList.toggle('is-open', willOpen);
    button.setAttribute('aria-expanded', willOpen);
  });
})();
