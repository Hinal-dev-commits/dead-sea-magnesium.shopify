(function () {
  if (window.nwProductInfoReady) return;
  window.nwProductInfoReady = true;

  function updateTotal(root) {
    var total = root.querySelector('[data-nw-total]');
    if (!total) return;

    // prices are in cents
    var price = Number(total.dataset.price);
    var compare = Math.max(Number(total.dataset.compare), price);

    root.querySelectorAll('[data-nw-gift].is-selected').forEach(function (gift) {
      compare += Number(gift.dataset.compare);
    });

    root.querySelectorAll('[data-nw-addon].is-added').forEach(function (addon) {
      var addonPrice = Number(addon.dataset.price);
      price += addonPrice;
      compare += Math.max(Number(addon.dataset.compare), addonPrice);
    });

    var money = new Intl.NumberFormat(total.dataset.locale, {
      style: 'currency',
      currency: total.dataset.currency,
    });
    var compareElement = total.querySelector('[data-nw-total-compare]');

    total.querySelector('[data-nw-total-price]').textContent = money.format(price / 100);
    compareElement.textContent = money.format(compare / 100);
    compareElement.hidden = compare <= price;
    total.hidden = false;
  }

  function updateAll() {
    document.querySelectorAll('product-info').forEach(updateTotal);
  }

  // add / remove an add-on
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-nw-addon]');
    if (!button) return;

    var isAdded = button.classList.toggle('is-added');
    button.setAttribute('aria-pressed', isAdded);
    updateTotal(button.closest('product-info'));
  });
  const toggleGift = (gift) => {
    const selected = gift.classList.toggle('is-selected');
    gift.setAttribute('aria-checked', selected);
    updateTotal(gift.closest('product-info'));
  };

  document.addEventListener('click', (event) => {
    const gift = event.target.closest('[data-nw-gift]');
    if (gift) toggleGift(gift);
  });

  document.addEventListener('keydown', (event) => {
    if (!event.target.matches('[data-nw-gift]') || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    toggleGift(event.target);
  });

  // kit changed
  subscribe(PUB_SUB_EVENTS.variantChange, function (event) {
    var root = document.querySelector('product-info[data-section="' + event.data.sectionId + '"]');
    var total = root && root.querySelector('[data-nw-total]');
    if (!total) return;

    total.dataset.price = event.data.variant.price;
    total.dataset.compare = event.data.variant.compare_at_price || 0;
    updateTotal(root);
  });

  document.addEventListener('shopify:section:load', updateAll);
  updateAll();
})();

(function () {
  if (window.nwTimerReady) return;
  window.nwTimerReady = true;

  function pad(number) {
    return String(number).padStart(2, '0');
  }

  function updateCountdowns() {
    document.querySelectorAll('[data-nw-countdown]').forEach(function (box) {
      var left = Math.floor(Number(box.dataset.end) - Date.now() / 1000);

      // hide when there is no date or the sale is over
      box.hidden = !(left > 0);
      if (box.hidden) return;

      box.querySelector('[data-hours]').textContent = pad(Math.floor(left / 3600));
      box.querySelector('[data-minutes]').textContent = pad(Math.floor((left % 3600) / 60));
      box.querySelector('[data-seconds]').textContent = pad(left % 60);
    });
  }

  function dateAfter(days, workingDaysOnly) {
    var date = new Date();
    var added = 0;

    while (added < days) {
      date.setDate(date.getDate() + 1);
      var isWeekend = date.getDay() === 0 || date.getDay() === 6;
      if (!workingDaysOnly || !isWeekend) added++;
    }

    return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  }

  function updateDeliveryDates() {
    document.querySelectorAll('[data-nw-delivery]').forEach(function (element) {
      var data = element.dataset;
      var text = data.template;

      if (data.days) {
        text = text.replace('[date]', dateAfter(Number(data.days), false));
      } else {
        text = text
          .replace('[from]', dateAfter(Number(data.min), true))
          .replace('[to]', dateAfter(Number(data.max), true));
      }

      element.textContent = text;
    });
  }

  function init() {
    updateCountdowns();
    updateDeliveryDates();
  }

  setInterval(updateCountdowns, 1000);
  document.addEventListener('shopify:section:load', init);
  init();
})();
