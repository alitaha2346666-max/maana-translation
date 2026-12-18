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
})();
