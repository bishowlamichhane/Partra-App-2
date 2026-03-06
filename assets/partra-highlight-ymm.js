(function () {

  var existing = document.getElementById('partra-ymm-highlight-style');
  if (existing) existing.remove();
  var style = document.createElement('style');
  style.id = 'partra-ymm-highlight-style';
  style.textContent = [
    '.partra-ymm-highlight {',
    '  outline: 3px solid #dc0000 !important;',
    '  outline-offset: -3px !important;',
    '}',
    '.partra-ymm-highlight #fw-plate::placeholder {',
    '  color: #dc0000 !important;',
    '}',
    '.partra-ymm-highlight #fw-plate {',
    '  color: #dc0000 !important;',
    '}'
  ].join('\n');
  document.head.appendChild(style);

  window.partraHighlightYMM = function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(function () {
      var el = document.querySelector('.fw-container')
        || document.querySelector('.ymm-selector')
        || document.querySelector('#fw-inner');

      if (!el) {
        console.warn('partraHighlightYMM: no element found');
        return;
      }

      console.log('partraHighlightYMM: highlighting', el.className);
      el.classList.add('partra-ymm-highlight');

    }, 600);
  };

  document.addEventListener('click', function (e) {
    var label = e.target.closest('.fitment-label-wrapper');
    if (!label) return;
    var v = null;
    try { v = localStorage.getItem('vehicle_fitment_active'); } catch (err) {}
    if (!v) {
      e.preventDefault();
      e.stopPropagation();
      window.partraHighlightYMM();
      if (typeof window.partraShowPlateError === 'function') {
        window.partraShowPlateError();
      }
    }
  }, true);

})();