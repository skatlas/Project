(function () {
  'use strict';

  function toFileHref(absPath) {
    const p = absPath.replace(/\\/g, '/');
    const parts = p.split('/');
    return (
      'file:///' +
      parts
        .map(function (seg, i) {
          return i === 0 && /^[A-Za-z]:$/.test(seg) ? seg : encodeURIComponent(seg);
        })
        .join('/')
    );
  }

  function fullPath(rel) {
    var root = window.VFIE_DOC_ROOT || '';
    return root + (root.endsWith('\\') ? '' : '\\') + rel.replace(/\//g, '\\');
  }

  function extOf(rel) {
    var i = rel.lastIndexOf('.');
    return i === -1 ? '' : rel.slice(i).toLowerCase();
  }

  function init() {
    var files = window.VFIE_FILES_REL;
    if (!Array.isArray(files) || !window.VFIE_DOC_ROOT) {
      document.getElementById('lib-status').textContent =
        'Catalog not loaded. Run scripts/Export-VfieCatalog.ps1 and open this page from the Project folder.';
      return;
    }

    var searchEl = document.getElementById('lib-search');
    var hideArchEl = document.getElementById('lib-hide-archive');
    var tbody = document.getElementById('lib-tbody');
    var countEl = document.getElementById('lib-count');
    var totalEl = document.getElementById('lib-total');
    var loadMoreBtn = document.getElementById('lib-load-more');
    var PAGE = 400;

    var filtered = files.slice();
    var shown = 0;

    function applyFilters() {
      var q = (searchEl.value || '').trim().toLowerCase();
      var hideA = hideArchEl.checked;
      filtered = files.filter(function (rel) {
        var r = rel.toLowerCase();
        if (hideA && r.indexOf('_archive/') === 0) return false;
        if (!q) return true;
        return r.indexOf(q) !== -1;
      });
      shown = 0;
      tbody.innerHTML = '';
      totalEl.textContent = String(files.length);
      countEl.textContent = String(filtered.length);
      appendRows();
    }

    function appendRows() {
      var end = Math.min(shown + PAGE, filtered.length);
      var frag = document.createDocumentFragment();
      for (var i = shown; i < end; i++) {
        var rel = filtered[i];
        var tr = document.createElement('tr');
        var tdPath = document.createElement('td');
        tdPath.className = 'vfie-lib-path';
        tdPath.textContent = rel;

        var tdExt = document.createElement('td');
        tdExt.textContent = extOf(rel);

        var tdOpen = document.createElement('td');
        var a = document.createElement('a');
        a.href = toFileHref(fullPath(rel));
        a.textContent = 'Open';
        a.rel = 'noopener';
        tdOpen.appendChild(a);

        tr.appendChild(tdPath);
        tr.appendChild(tdExt);
        tr.appendChild(tdOpen);
        frag.appendChild(tr);
      }
      tbody.appendChild(frag);
      shown = end;
      loadMoreBtn.hidden = shown >= filtered.length;
      loadMoreBtn.disabled = shown >= filtered.length;
    }

    var params = new URLSearchParams(window.location.search);
    var preset = params.get('q') || params.get('uc');
    if (preset) searchEl.value = preset;

    searchEl.addEventListener('input', debounce(applyFilters, 200));
    hideArchEl.addEventListener('change', applyFilters);
    loadMoreBtn.addEventListener('click', appendRows);

    applyFilters();
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      clearTimeout(t);
      var args = arguments;
      var self = this;
      t = setTimeout(function () {
        fn.apply(self, args);
      }, ms);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
