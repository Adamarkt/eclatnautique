document.addEventListener('DOMContentLoaded', () => {
  // Année dynamique dans le footer
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Menu mobile
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Calculateur d'estimation en direct
  const packSelect = document.getElementById('packSelect');
  const boatLength = document.getElementById('boatLength');
  const lengthDisplay = document.getElementById('lengthDisplay');
  const conditionSelect = document.getElementById('conditionSelect');
  const offSeasonPromo = document.getElementById('offSeasonPromo');
  const estimateOutput = document.getElementById('estimateOutput');
  const estimateDetail = document.getElementById('estimateDetail');
  const hiddenEstimation = document.getElementById('hiddenEstimation');

  function updateEstimate() {
    if (!packSelect || !boatLength || !conditionSelect || !estimateOutput) return;

    const selectedOption = packSelect.options[packSelect.selectedIndex];
    const baseRate = Number(selectedOption.dataset.rate || 0);
    const meters = Number(boatLength.value || 8);
    const conditionMult = Number(conditionSelect.value || 1);
    const promoMult = offSeasonPromo && offSeasonPromo.checked ? 0.8 : 1;

    if (lengthDisplay) {
      lengthDisplay.textContent = meters.toString().replace('.', ',');
    }

    const packLabel = selectedOption.text.split(' (')[0];
    const conditionLabel = conditionSelect.options[conditionSelect.selectedIndex].text.split(' (')[0];
    const promoText = promoMult < 1 ? ' • Remise -20 % incluse' : '';

    if (baseRate === 0) {
      estimateOutput.textContent = 'Sur devis';
      estimateDetail.textContent = `${packLabel} • ${meters} m • ${conditionLabel}${promoText}`;
      if (hiddenEstimation) {
        hiddenEstimation.value = `Sur devis (${meters}m, ${conditionLabel}${promoText})`;
      }
      return;
    }

    const rawTotal = baseRate * meters * conditionMult * promoMult;
    const rounded = Math.round(rawTotal / 10) * 10;

    estimateOutput.textContent = `${rounded.toLocaleString('fr-FR')} €`;
    estimateDetail.textContent = `${packLabel} • ${meters} m • ${conditionLabel}${promoText}`;

    if (hiddenEstimation) {
      hiddenEstimation.value = `${rounded} € (${packLabel}, ${meters}m, ${conditionLabel}${promoText})`;
    }
  }

  [packSelect, boatLength, conditionSelect, offSeasonPromo].forEach((el) => {
    if (el) {
      el.addEventListener('input', updateEstimate);
      el.addEventListener('change', updateEstimate);
    }
  });

  // Pré-sélection du pack depuis les boutons des cartes
  document.querySelectorAll('[data-select-pack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const packKey = btn.getAttribute('data-select-pack');
      if (packSelect && packKey) {
        packSelect.value = packKey;
        updateEstimate();
      }
    });
  });

  // Soumission du formulaire (compatible Netlify Forms)
  const form = document.getElementById('estimatorForm');
  const formStatus = document.getElementById('formStatus');
  if (form && formStatus) {
    form.addEventListener('submit', (event) => {
      const isNetlifyHosted =
        window.location.hostname.endsWith('.netlify.app') ||
        window.location.hostname.includes('eclatnautique');

      if (!isNetlifyHosted) {
        event.preventDefault();
        formStatus.textContent =
          'Aperçu local : une fois déployé sur Netlify, ce formulaire enverra directement la demande et l’estimation.';
      }
    });
  }

  updateEstimate();
});
