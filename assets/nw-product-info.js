// Opens and closes the NW accordions on the product page.
// One click listener on the whole page, so it also works after the theme editor reloads the section.
if (!window.nwAccordionReady) {
  window.nwAccordionReady = true;

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.nw-accordion__button');
    if (!button) return;

    var accordion = button.closest('.nw-accordion');
    var isOpen = accordion.classList.toggle('is-open');
    button.setAttribute('aria-expanded', isOpen);
  });
}
