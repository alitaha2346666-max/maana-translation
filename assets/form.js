(function () {
  var form = document.querySelector('.request-form');
  if (!form) return;
  var status = form.querySelector('.rf-status');
  var button = form.querySelector('.rf-submit');
  var d = form.dataset;

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = 'rf-status' + (kind ? ' rf-status--' + kind : '');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    button.disabled = true;
    setStatus(d.msgSending || '', '');

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          var detail = (result.body && result.body.errors)
            ? result.body.errors.map(function (e) { return e.message; }).join(', ')
            : 'submit failed';
          throw new Error(detail);
        }
        form.reset();
        setStatus(d.msgOk || '', 'ok');
      })
      .catch(function () {
        setStatus(d.msgErr || '', 'err');
      })
      .then(function () {
        button.disabled = false;
      });
  });

  // ---- price estimate from the chosen file's size ----
  var fileInput = form.querySelector('#estimate-file');
  var priceOut = form.querySelector('#estimate-price');
  var nameField = form.querySelector('#file-name-field');
  var sizeField = form.querySelector('#file-size-field');
  var priceField = form.querySelector('#price-field');
  var bands = [
    { max: 1 * 1024 * 1024, price: 10 },
    { max: 5 * 1024 * 1024, price: 15 },
    { max: 20 * 1024 * 1024, price: 25 },
    { max: Infinity, price: null }
  ];

  function fmtMoney(value) {
    return '$' + (value % 1 === 0 ? value : value.toFixed(2).replace(/0$/, ''));
  }

  function fmtSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  if (fileInput) {
    fileInput.addEventListener('change', function () {
      var file = fileInput.files[0];
      if (!file) {
        priceOut.textContent = d.msgNoFile || '';
        priceOut.className = 'estimate-price';
        nameField.value = '';
        sizeField.value = '';
        priceField.value = '';
        return;
      }
      var band = bands.filter(function (b) { return file.size <= b.max; })[0];
      var first = band.price === null ? null : band.price * 0.3;
      nameField.value = file.name;
      sizeField.value = fmtSize(file.size) + ' (' + file.size + ' bytes)';
      priceField.value = band.price === null
        ? 'manual quote (' + fmtSize(file.size) + ')'
        : fmtMoney(band.price) + ' standard / ' + fmtMoney(first) + ' first service';
      priceOut.className = 'estimate-price estimate-price--set';
      priceOut.textContent = band.price === null
        ? (d.msgManual || '').replace('{size}', fmtSize(file.size))
        : (d.msgPrice || '').replace('{size}', fmtSize(file.size))
            .replace('{price}', fmtMoney(band.price))
            .replace('{first}', fmtMoney(first));
    });
  }
})();
