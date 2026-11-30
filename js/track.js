// Lead tracking: sends GoatCounter events for the actions that signal a lead.
// Events show in the GoatCounter dashboard as "lead-<action> / <page>".
// No cookies, no extra libraries: it reuses the GoatCounter script already on every page.
(function () {
  var page = location.pathname.replace(/^\/|\/$/g, '').replace(/\.html$/, '').replace(/(^|\/)index$/, '') || 'home';

  function send(action) {
    var tries = 0;
    (function attempt() {
      var gc = window.goatcounter;
      if (gc && gc.count) {
        gc.count({ path: 'lead-' + action + ' / ' + page, title: document.title, event: true });
      } else if (tries++ < 20) {
        setTimeout(attempt, 250); // count.js loads async; wait up to ~5s
      }
    })();
  }
  window.eaTrack = send;

  // Clicks: booking links, email, LinkedIn profile
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (/calendar\.app\.google|calendar\.google\.com\/calendar\/appointments/.test(href)) send('book-call');
    else if (/^mailto:/i.test(href)) send('email');
    else if (/linkedin\.com\/in\/elisha-amir/.test(href)) send('linkedin');
  }, true);

  // Form submits (contact form, framework request)
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !/web3forms/.test(f.getAttribute('action') || '')) return;
    send(f.id === 'contact-form' ? 'contact-form' : 'framework-request');
  }, true);

  // Confirmed sends: the form service redirects back with a flag
  var q = new URLSearchParams(location.search);
  if (q.get('sent') === 'true') send('contact-form-sent');
  if (q.get('unlocked') === 'true') send('framework-sent');
})();
