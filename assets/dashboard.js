(function () {
  var cfg = window.MAANA_CONFIG;
  var s = window.MAANA_STRINGS || {};
  var client = window.supabase.createClient(cfg.url, cfg.key);
  var statusEl = document.getElementById('dash-status');
  var listEl = document.getElementById('orders-list');
  var form = document.getElementById('order-form');
  var whoEl = document.getElementById('who');
  var adminBar = document.getElementById('admin-bar');
  var currentUser = null;
  var isAdmin = false;

  function say(text, kind) {
    statusEl.textContent = text || '';
    statusEl.className = 'rf-status' + (kind ? ' rf-status--' + kind : '');
  }

  function statusLabel(value) {
    return (s.statuses && s.statuses[value]) || value;
  }

  function fmtDate(value) {
    try {
      return new Date(value).toLocaleString(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch (e) {
      return value;
    }
  }

  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderOrders(rows) {
    if (!rows.length) {
      listEl.innerHTML = '<p class="empty">' + esc(s.noOrders) + '</p>';
      return;
    }
    var html = rows.map(function (row) {
      var adminControls = '';
      if (isAdmin) {
        var options = ['new', 'quoted', 'in_progress', 'delivered', 'cancelled'].map(function (key) {
          return '<option value="' + key + '"' + (row.status === key ? ' selected' : '') + '>' +
            esc(statusLabel(key)) + '</option>';
        }).join('');
        adminControls = '<label class="order-admin"><span>' + esc(s.changeStatus) + '</span>' +
          '<select data-order="' + esc(row.id) + '">' + options + '</select></label>';
      }
      var fileLink = row.file_path
        ? '<a class="order-file" href="#" data-file="' + esc(row.file_path) + '">' + esc(row.file_name || s.file) + '</a>'
        : '';
      var customer = isAdmin && row.profiles ? '<p class="order-customer">' + esc(row.profiles.email || '') + '</p>' : '';
      return '<article class="order">' +
        '<div class="order-head"><span class="order-status order-status--' + esc(row.status) + '">' +
        esc(statusLabel(row.status)) + '</span>' +
        '<time>' + esc(fmtDate(row.created_at)) + '</time></div>' +
        customer +
        '<h3>' + esc(row.service) + '</h3>' +
        '<p class="order-meta">' + esc(row.direction) +
        (row.deadline ? ' · ' + esc(s.deadline) + ': ' + esc(row.deadline) : '') + '</p>' +
        '<p class="order-note">' + esc(row.note) + '</p>' +
        fileLink + adminControls +
        '</article>';
    }).join('');
    listEl.innerHTML = html;

    listEl.querySelectorAll('select[data-order]').forEach(function (select) {
      select.addEventListener('change', function () {
        var id = select.getAttribute('data-order');
        select.disabled = true;
        client.from('orders').update({ status: select.value }).eq('id', id).then(function (res) {
          select.disabled = false;
          if (res.error) {
            say(s.error + ' ' + res.error.message, 'err');
            return;
          }
          say(s.saved, 'ok');
          load();
        });
      });
    });

    listEl.querySelectorAll('[data-file]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        client.storage.from(cfg.bucket).createSignedUrl(link.getAttribute('data-file'), 120).then(function (res) {
          if (res.error) {
            say(s.error + ' ' + res.error.message, 'err');
            return;
          }
          window.open(res.data.signedUrl, '_blank', 'noopener');
        });
      });
    });
  }

  function load() {
    var query = client.from('orders').select('id,created_at,service,direction,deadline,note,file_path,file_name,status,user_id,profiles(email)').order('created_at', { ascending: false });
    if (!isAdmin) query = query.eq('user_id', currentUser.id);
    query.then(function (res) {
      if (res.error) {
        say(s.error + ' ' + res.error.message, 'err');
        return;
      }
      renderOrders(res.data || []);
    });
  }

  client.auth.getSession().then(function (res) {
    var session = res.data && res.data.session;
    if (!session) {
      location.replace(cfg.accountPage);
      return;
    }
    currentUser = session.user;
    whoEl.textContent = currentUser.email || '';
    client.from('profiles').select('is_admin').eq('id', currentUser.id).single().then(function (p) {
      isAdmin = !!(p.data && p.data.is_admin);
      adminBar.hidden = !isAdmin;
      load();
    });
  });

  document.getElementById('sign-out').addEventListener('click', function () {
    client.auth.signOut().then(function () {
      location.replace(cfg.accountPage);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var file = document.getElementById('file').files[0];
    if (file && file.size > cfg.maxFileMb * 1024 * 1024) {
      say(s.fileTooBig, 'err');
      return;
    }
    var button = form.querySelector('button[type=submit]');
    button.disabled = true;
    say(s.sending);

    var insert = function (filePath, fileName) {
      client.from('orders').insert({
        user_id: currentUser.id,
        service: document.getElementById('service').value,
        direction: document.getElementById('direction').value,
        deadline: document.getElementById('deadline').value,
        note: document.getElementById('note').value,
        file_path: filePath,
        file_name: fileName
      }).then(function (res) {
        button.disabled = false;
        if (res.error) {
          say(s.error + ' ' + res.error.message, 'err');
          return;
        }
        form.reset();
        say(s.orderSent, 'ok');
        load();
      });
    };

    if (!file) {
      insert(null, null);
      return;
    }
    var path = currentUser.id + '/' + Date.now() + '-' + file.name.replace(/[^\w.\-]+/g, '_');
    client.storage.from(cfg.bucket).upload(path, file, { upsert: false }).then(function (res) {
      if (res.error) {
        button.disabled = false;
        say(s.error + ' ' + res.error.message, 'err');
        return;
      }
      insert(path, file.name);
    });
  });
})();
