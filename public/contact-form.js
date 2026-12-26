// The original form posted to Squarespace, which isn't available on this host.
// Instead, open the visitor's email app with the message filled in.
(function () {
  var TO = 'gemma@gemmaspence.com';
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.closest('.sqs-block-form')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var names = [], email = '', message = '', missing = null;
    form.querySelectorAll('input, textarea').forEach(function (el) {
      // Skip everything else, including the hidden spam-trap field.
      if (el.tagName !== 'TEXTAREA' && el.type !== 'email' && !/^[fl]name$/.test(el.name)) return;
      var v = el.value.trim();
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
    note.textContent = 'Your email app should now open with your message ready to send. If it doesn\u2019t, please email ' + TO + '.';
    location.href = 'mailto:' + TO +
      '?subject=' + encodeURIComponent('Website enquiry from ' + name) +
      '&body=' + encodeURIComponent(message + '\n\n' + name + '\n' + email);
  }, true);
})();
