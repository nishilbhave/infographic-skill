// Pure templating: {{key}} / {{a.b.c}} / <!--EACH:items-->...<!--/EACH--> / <!--IF:flag-->...<!--/IF-->
// Zero dependencies. Three constructs only. No expressions, no helpers.

const ESC_TABLE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ESC_TABLE[c]);
const escapeMinimal = (s) => String(s).replace(/[&<]/g, (c) => ESC_TABLE[c]);

function getPath(obj, path) {
  if (obj == null) return undefined;
  const parts = path.split('.');
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

// {{key}} or {{a.b.c}} or {{key_raw}}.
// Anything ending in `_raw` is minimally escaped (only & and <), used for code blocks.
function fillSlots(html, data) {
  return html.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (match, expr) => {
    const isRaw = expr.endsWith('_raw');
    const key = isRaw ? expr.slice(0, -4) : expr;
    const val = getPath(data, key);
    if (val === undefined || val === null) return '';
    return isRaw ? escapeMinimal(val) : escape(val);
  });
}

// Find the matching close tag for a nested-aware open tag.
// Used for both EACH and IF.
function findMatchingClose(html, openIdx, openLen, openTag, closeTag) {
  let depth = 1;
  let i = openIdx + openLen;
  while (i < html.length && depth > 0) {
    const nextOpen = html.indexOf(openTag, i);
    const nextClose = html.indexOf(closeTag, i);
    if (nextClose === -1) return -1;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      i = nextOpen + openTag.length;
    } else {
      depth--;
      if (depth === 0) return nextClose;
      i = nextClose + closeTag.length;
    }
  }
  return -1;
}

// <!--EACH:items-->...<!--/EACH-->
function expandEach(html, data) {
  const re = /<!--\s*EACH:([\w.$]+)\s*-->/;
  let out = html;
  while (true) {
    const m = re.exec(out);
    if (!m) break;
    const startTag = m[0];
    const key = m[1];
    const startIdx = m.index;
    const innerStart = startIdx + startTag.length;

    // For correct nesting, count opens and closes from innerStart.
    const closeIdx = findEachClose(out, innerStart);
    if (closeIdx === -1) {
      throw new Error(`Unclosed EACH block: ${key}`);
    }
    const inner = out.slice(innerStart, closeIdx);
    const afterClose = closeIdx + '<!--/EACH-->'.length;

    const arr = getPath(data, key);
    let rendered = '';
    if (Array.isArray(arr)) {
      for (let i = 0; i < arr.length; i++) {
        const itemScope = {
          ...(typeof arr[i] === 'object' && arr[i] !== null ? arr[i] : { value: arr[i] }),
          $index: i,
          $index1: i + 1,
          $first: i === 0,
          $last: i === arr.length - 1,
        };
        // Recurse: expand nested EACHs and IFs in the inner block first, then fill slots.
        let part = expandEach(inner, itemScope);
        part = expandIf(part, itemScope);
        part = fillSlots(part, itemScope);
        rendered += part;
      }
    }
    out = out.slice(0, startIdx) + rendered + out.slice(afterClose);
  }
  return out;
}

function findEachClose(html, fromIdx) {
  let depth = 1;
  let i = fromIdx;
  const openRe = /<!--\s*EACH:[\w.$]+\s*-->/g;
  const closeStr = '<!--/EACH-->';
  while (i < html.length && depth > 0) {
    openRe.lastIndex = i;
    const openMatch = openRe.exec(html);
    const nextOpen = openMatch ? openMatch.index : -1;
    const nextClose = html.indexOf(closeStr, i);
    if (nextClose === -1) return -1;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      i = nextOpen + openMatch[0].length;
    } else {
      depth--;
      if (depth === 0) return nextClose;
      i = nextClose + closeStr.length;
    }
  }
  return -1;
}

// <!--IF:flag-->...<!--/IF-->
function expandIf(html, data) {
  const re = /<!--\s*IF:([\w.$]+)\s*-->/;
  let out = html;
  while (true) {
    const m = re.exec(out);
    if (!m) break;
    const startTag = m[0];
    const key = m[1];
    const startIdx = m.index;
    const innerStart = startIdx + startTag.length;

    const closeIdx = findIfClose(out, innerStart);
    if (closeIdx === -1) {
      throw new Error(`Unclosed IF block: ${key}`);
    }
    const inner = out.slice(innerStart, closeIdx);
    const afterClose = closeIdx + '<!--/IF-->'.length;

    const val = getPath(data, key);
    const truthy = !!val && !(Array.isArray(val) && val.length === 0);
    const rendered = truthy ? inner : '';
    out = out.slice(0, startIdx) + rendered + out.slice(afterClose);
  }
  return out;
}

function findIfClose(html, fromIdx) {
  let depth = 1;
  let i = fromIdx;
  const openRe = /<!--\s*IF:[\w.$]+\s*-->/g;
  const closeStr = '<!--/IF-->';
  while (i < html.length && depth > 0) {
    openRe.lastIndex = i;
    const openMatch = openRe.exec(html);
    const nextOpen = openMatch ? openMatch.index : -1;
    const nextClose = html.indexOf(closeStr, i);
    if (nextClose === -1) return -1;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      i = nextOpen + openMatch[0].length;
    } else {
      depth--;
      if (depth === 0) return nextClose;
      i = nextClose + closeStr.length;
    }
  }
  return -1;
}

function compile(html, data) {
  let out = expandEach(html, data);
  out = expandIf(out, data);
  out = fillSlots(out, data);
  return out;
}

export { fillSlots, expandEach, expandIf, compile, escape, escapeMinimal, getPath };
