/* NW Tabs Reviews: tab switching (click, arrow keys, theme editor block select) */
if (!customElements.get('nw-reviews')) {
  customElements.define(
    'nw-reviews',
    class NwReviews extends HTMLElement {
      connectedCallback() {
        this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
        this.panels = Array.from(this.querySelectorAll('[role="tabpanel"]'));

        this.tabs.forEach((tab, index) => {
          tab.addEventListener('click', () => this.select(index));
          tab.addEventListener('keydown', (event) => this.onKeydown(event, index));
        });

        // Theme editor: selecting a tab block activates that tab
        this.addEventListener('shopify:block:select', (event) => {
          const index = this.tabs.indexOf(event.target);
          if (index > -1) this.select(index);
        });
      }

      onKeydown(event, index) {
        const last = this.tabs.length - 1;
        let next = null;

        if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
        else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = last;

        if (next === null) return;
        event.preventDefault();
        this.select(next, true);
      }

      select(activeIndex, moveFocus = false) {
        this.tabs.forEach((tab, index) => {
          const isActive = index === activeIndex;
          tab.classList.toggle('is-active', isActive);
          tab.setAttribute('aria-selected', String(isActive));
          tab.setAttribute('tabindex', isActive ? '0' : '-1');
        });

        this.panels.forEach((panel, index) => {
          panel.hidden = index !== activeIndex;
        });

        if (moveFocus) this.tabs[activeIndex].focus();
      }
    },
  );
}
