/* NW Featured Product: purchase option selection.
   Keeps the product form's hidden `id` and `selling_plan` inputs in sync with the selected card. */
class NwPurchaseOptions extends HTMLElement {
  connectedCallback() {
    this.form = document.getElementById(this.dataset.formId);
    if (!this.form) return;

    this.idInput = this.form.querySelector('input[name="id"]');
    this.planInput = this.form.querySelector('input[name="selling_plan"]');

    this.addEventListener('change', (event) => {
      if (event.target.matches('.nw-plan__input')) this.sync(event.target);
    });

    const checked = this.querySelector('.nw-plan__input:checked');
    if (checked) this.sync(checked);
  }

  sync(radio) {
    const { variantId, sellingPlan, price } = radio.dataset;

    this.idInput.value = variantId;
    this.idInput.disabled = false;

    this.planInput.value = sellingPlan || '';
    this.planInput.disabled = !sellingPlan;

    // Show the selected card's price on the buy button
    const priceEl = this.querySelector('.nw-product__buy-price');
    if (priceEl && price) priceEl.textContent = price;

    this.dispatchEvent(
      new CustomEvent('nw:purchase-option-change', {
        bubbles: true,
        detail: { variantId, sellingPlan },
      }),
    );
  }
}

if (!customElements.get('nw-purchase-options')) {
  customElements.define('nw-purchase-options', NwPurchaseOptions);
}
