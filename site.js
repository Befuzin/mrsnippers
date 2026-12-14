function el(tag, attrs, children) {
  var node = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === 'text') node.textContent = attrs[k];
    else node.setAttribute(k, attrs[k]);
  });
  (children || []).forEach(function (c) { node.appendChild(c); });
  return node;
}

function showError(root) {
  root.replaceChildren(el('p', { class: 'notice', text:
    'Could not load characters.json. If you opened this file straight from your computer, ' +
    'publish it with GitHub Pages or run a local server (python -m http.server) instead.' }));
}

function renderRoster(root, list) {
  var ul = el('ul', { class: 'roster' });
  list.forEach(function (c) {
    var frame = el('span', { class: 'frame' }, [el('img', { src: c.portrait, alt: c.alt || '', loading: 'lazy' })]);
    var a = el('a', { class: 'tile', href: 'character.html?c=' + encodeURIComponent(c.slug) }, [
      frame,
      el('span', { class: 'name', text: c.name }),
      el('span', { class: 'role', text: c.role || '' })
    ]);
    if (c.accent) a.style.setProperty('--accent', c.accent);
    ul.appendChild(el('li', {}, [a]));
  });
  root.replaceChildren(ul);
}

function renderCharacter(root, list) {
  var slug = new URLSearchParams(location.search).get('c');
  var c = list.filter(function (x) { return x.slug === slug; })[0];
  if (!c) {
    root.replaceChildren(el('p', { class: 'notice', text: 'No character found for that link. Go back to the roster and pick one.' }));
    return;
  }
  document.title = c.name + ' - Character files';
  if (c.accent) document.documentElement.style.setProperty('--accent', c.accent);

  var portraitKids = [el('img', { src: c.portrait, alt: c.alt || '' })];
  var video = null;
  if (c.video) {
    video = el('video', { muted: '', loop: '', playsinline: '', preload: 'none', src: c.video });
    video.muted = true;
    portraitKids.push(video);
  }
  var portrait = el('button', { class: 'portrait', type: 'button', 'aria-label': 'Play or pause the footage of ' + c.name }, portraitKids);
  var left = el('div', {}, [portrait]);
  if (video) {
    left.appendChild(el('p', { class: 'hint', text: 'Select the image to play the footage.' }));
    portrait.addEventListener('click', function () {
      if (video.paused) video.play().then(function () { portrait.classList.add('playing'); }).catch(function () {});
      else { video.pause(); portrait.classList.remove('playing'); }
    });
  }

  var files = el('ul', { class: 'files' });
  (c.files || []).forEach(function (f) {
    var a = el('a', { href: f.path, download: '' }, [
      el('span', { class: 'fname', text: f.path.split('/').pop() }),
      el('span', { class: 'what', text: f.label })
    ]);
    files.appendChild(el('li', {}, [a]));
  });

  var info = el('div', { class: 'info' }, [
    el('h2', { text: c.name }),
    el('p', { class: 'role', text: c.role || '' }),
    el('p', { class: 'bio', text: c.bio || '' }),
    files
  ]);
  if (c.credit) info.appendChild(el('p', { class: 'credit', text: c.credit }));

  root.replaceChildren(el('div', { class: 'dossier' }, [left, info]));
}

(function () {
  var root = document.getElementById('app');
  var page = document.body.getAttribute('data-page');
  fetch('characters.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) { (page === 'roster' ? renderRoster : renderCharacter)(root, list); })
    .catch(function () { showError(root); });
})();
