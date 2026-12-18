(function () {
  var cfg = window.MAANA_CONFIG;
  var s = window.MAANA_STRINGS || {};
  var client = window.supabase.createClient(cfg.url, cfg.key);
  var form = document.getElementById('auth-form');
  var status = document.getElementById('auth-status');
  var emailInput = document.getElementById('email');
  var passwordInput = document.getElementById('password');
  var signInBtn = document.getElementById('sign-in');
  var signUpBtn = document.getElementById('sign-up');

  function say(text, kind) {
    status.textContent = text || '';
    status.className = 'rf-status' + (kind ? ' rf-status--' + kind : '');
  }

  function busy(state) {
    signInBtn.disabled = state;
    signUpBtn.disabled = state;
  }

  function fail(error) {
    var message = (error && error.message) || '';
    if (/Invalid login credentials/i.test(message)) message = s.badLogin;
    else if (/already registered/i.test(message)) message = s.exists;
    else if (/at least 6 characters|Password should/i.test(message)) message = s.shortPassword;
    else if (/valid email|Unable to validate email/i.test(message)) message = s.badEmail;
    say((s.error || '') + ' ' + message, 'err');
  }

  function afterAuth() {
    location.replace(cfg.dashboardPage);
  }

  signInBtn.addEventListener('click', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    busy(true);
    say(s.signingIn);
    client.auth.signInWithPassword({
      email: emailInput.value.trim(),
      password: passwordInput.value
    }).then(function (res) {
      busy(false);
      if (res.error) { fail(res.error); return; }
      afterAuth();
    });
  });

  signUpBtn.addEventListener('click', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    busy(true);
    say(s.creating);
    client.auth.signUp({
      email: emailInput.value.trim(),
      password: passwordInput.value
    }).then(function (res) {
      busy(false);
      if (res.error) { fail(res.error); return; }
      if (res.data && res.data.session) { afterAuth(); return; }
      say(s.checkEmail, 'ok');
    });
  });

  client.auth.getSession().then(function (res) {
    if (res.data && res.data.session) location.replace(cfg.dashboardPage);
  });
})();
