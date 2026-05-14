// Icon reference resolver. Pure, no FS by default.
// Replaces `icon:foo-bar` tokens with <img> tags pointing at the catalog.

const ICON_RE = /icon:([a-z0-9][a-z0-9-]*)/g;

function buildIndex(filesByCategory) {
  // filesByCategory: { devices: ['web-globe.png', ...], services: [...] }
  // Returns a map: { 'web-globe': { category: 'devices', filename: 'web-globe.png' }, ... }
  const idx = {};
  for (const cat of Object.keys(filesByCategory)) {
    for (const file of filesByCategory[cat]) {
      const name = file.replace(/\.(png|svg|jpg|jpeg)$/i, '');
      // Last write wins, but warn at index build time elsewhere.
      idx[name] = { category: cat, filename: file };
    }
  }
  return idx;
}

function resolveIconRef(name, index) {
  return index[name] || null;
}

function rewriteIcons(html, index, { iconBaseHref = 'icons', className = 'bbg-icon' } = {}) {
  return html.replace(ICON_RE, (match, name) => {
    const entry = index[name];
    if (!entry) {
      // Leave a visible placeholder so missing icons stand out in QA.
      return `<span class="${className} ${className}--missing" data-icon="${name}" title="missing icon: ${name}">?</span>`;
    }
    const src = `${iconBaseHref}/${entry.category}/${entry.filename}`;
    return `<img src="${src}" alt="${name}" class="${className}" />`;
  });
}

export { ICON_RE, buildIndex, resolveIconRef, rewriteIcons };
