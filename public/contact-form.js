// Sends the contact form to /api/contact, replacing Squarespace's form handling.
// If sending isn't set up yet, opens the visitor's email app instead.
(function () {
  var TO = 'gemma@gemmaspence.com';
  var sending = false;
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.closest('.sqs-block-form')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (sending) return;
    var names = [], email = '', message = '', trap = '', missing = null, fields = [];
    form.querySelectorAll('input, textarea').forEach(function (el) {
      var v = el.value.trim();
      // Hidden spam-trap field: people never see it, bots fill it in.
      if (el.id === 'message-field') { trap = v; return; }
      if (el.tagName !== 'TEXTAREA' && el.type !== 'email' && !/^[fl]name$/.test(el.name)) return;
      fields.push(el);
      if (!v && !missing) missing = el;
      if (el.tagName === 'TEXTAREA') message = v;
      else if (el.type === 'email') email = v;
      else names.push(v);
    });
    var note = form.querySelector('.contact-note');
    if (!note) {
      note = document.createElement('p');
      note.className = 'contact-note';
      note.setAttribute('role', 'status');
      form.appendChild(note);
    }
    if (missing) {
      note.textContent = 'Please fill in all the fields.';
      missing.focus();
      return;
    }
    var name = names.join(' ');
    var button = form.querySelector('button[type="submit"]');
    sending = true;
    if (button) button.disabled = true;
    note.textContent = 'Sending\u2026';
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name, email: email, message: message, trap: trap })
    }).then(function (r) {
      if (r.ok) {
        var done = document.createElement('p');
        done.setAttribute('role', 'status');
        done.tabIndex = -1;
        done.textContent = 'Thank you! Your message has been sent.';
        form.style.display = 'none';
        form.parentNode.insertBefore(done, form);
        done.focus();
      } else if (r.status === 503) {
        note.textContent = 'Your email app should now open with your message ready to send. If it doesn\u2019t, please email ' + TO + '.';
        location.href = 'mailto:' + TO +
          '?subject=' + encodeURIComponent('Website enquiry from ' + name) +
          '&body=' + encodeURIComponent(message + '\n\n' + name + '\n' + email);
      } else if (r.status === 400) {
        note.textContent = 'Please check your email address and try again, or email ' + TO + '.';
      } else {
        throw new Error('failed');
      }
    }).catch(function () {
      note.textContent = 'Sorry, your message wasn\u2019t sent. Please try again, or email ' + TO + '.';
    }).then(function () {
      sending = false;
      if (button) button.disabled = false;
    });
  }, true);
})();
