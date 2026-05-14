// Pure data validation. No FS, no fetches. Fails fast with field paths.
// Visual budgets come from references/style-guide.md §6.

const TEMPLATES = new Set([
  'comparison-3col',
  'request-response',
  'pubsub-flow',
  'layered-arch',
  'before-after',
]);

const ALLOWED_COLORS = new Set(['green', 'blue', 'purple', 'red', 'peach']);

function validate(templateName, data) {
  const errors = [];
  if (!TEMPLATES.has(templateName)) {
    errors.push(`unknown template: ${templateName}`);
    return { ok: false, errors };
  }
  if (data == null || typeof data !== 'object') {
    errors.push('data must be an object');
    return { ok: false, errors };
  }
  if (!data.title || typeof data.title !== 'string') {
    errors.push('data.title (string) is required');
  }

  switch (templateName) {
    case 'comparison-3col':  validateComparison(data, errors); break;
    case 'request-response': validateReqResp(data, errors); break;
    case 'pubsub-flow':      validatePubsub(data, errors); break;
    case 'layered-arch':     validateLayered(data, errors); break;
    case 'before-after':     validateBeforeAfter(data, errors); break;
  }

  if (data.caption != null) checkCaption('data.caption', data.caption, errors);
  return { ok: errors.length === 0, errors };
}

function validateComparison(data, errors) {
  if (!Array.isArray(data.lanes)) { errors.push('data.lanes must be an array'); return; }
  if (data.lanes.length < 2 || data.lanes.length > 3) {
    errors.push(`data.lanes must have 2 or 3 entries (got ${data.lanes.length})`);
  }
  data.lanes.forEach((lane, i) => {
    const path = `data.lanes[${i}]`;
    if (!lane.name) errors.push(`${path}.name required`);
    if (!ALLOWED_COLORS.has(lane.color)) {
      errors.push(`${path}.color must be one of ${[...ALLOWED_COLORS].join('|')} (got ${lane.color})`);
    }
    if (Array.isArray(lane.clients)) {
      if (lane.clients.length > 4) errors.push(`${path}.clients exceeds max 4`);
      lane.clients.forEach((c, j) => { if (!c.icon) errors.push(`${path}.clients[${j}].icon required`); });
    }
    if (Array.isArray(lane.microservices)) {
      if (lane.microservices.length > 2) errors.push(`${path}.microservices exceeds max 2 groups`);
      lane.microservices.forEach((m, j) => {
        if (Array.isArray(m.endpoints) && m.endpoints.length > 6) {
          errors.push(`${path}.microservices[${j}].endpoints exceeds max 6`);
        }
      });
    }
    if (Array.isArray(lane.steps)) {
      if (lane.steps.length > 4) errors.push(`${path}.steps exceeds max 4`);
      lane.steps.forEach((s, j) => {
        if (typeof s.number !== 'number') errors.push(`${path}.steps[${j}].number must be number`);
        if (!['right', 'left'].includes(s.dir)) {
          errors.push(`${path}.steps[${j}].dir must be 'right' or 'left'`);
        }
        if (s.codeBlock) checkCodeBlock(`${path}.steps[${j}].codeBlock`, s.codeBlock, errors);
      });
    }
    if (lane.caption) checkCaption(`${path}.caption`, lane.caption, errors);
  });
}

function validateReqResp(data, errors) {
  if (!data.client || !data.client.icon) errors.push('data.client.icon required');
  if (!data.server || !data.server.icon) errors.push('data.server.icon required');
  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    errors.push('data.steps must be a non-empty array');
  } else {
    if (data.steps.length > 6) errors.push('data.steps exceeds max 6');
    data.steps.forEach((s, i) => {
      if (typeof s.number !== 'number') errors.push(`data.steps[${i}].number must be number`);
      if (!['right', 'left'].includes(s.dir)) errors.push(`data.steps[${i}].dir must be 'right'|'left'`);
      if (s.codeBlock) checkCodeBlock(`data.steps[${i}].codeBlock`, s.codeBlock, errors);
    });
  }
}

function validatePubsub(data, errors) {
  if (!data.broker || !data.broker.label) errors.push('data.broker.label required');
  if (Array.isArray(data.broker?.topics) && data.broker.topics.length > 4) {
    errors.push('data.broker.topics exceeds max 4');
  }
  if (Array.isArray(data.publishers)) {
    if (data.publishers.length > 4) errors.push('data.publishers exceeds max 4');
  } else errors.push('data.publishers must be an array');
  if (Array.isArray(data.subscribers)) {
    if (data.subscribers.length > 4) errors.push('data.subscribers exceeds max 4');
  } else errors.push('data.subscribers must be an array');
}

function validateLayered(data, errors) {
  if (!Array.isArray(data.layers)) { errors.push('data.layers must be an array'); return; }
  if (data.layers.length > 5) errors.push('data.layers exceeds max 5');
  data.layers.forEach((l, i) => {
    const p = `data.layers[${i}]`;
    if (!l.name) errors.push(`${p}.name required`);
    if (!ALLOWED_COLORS.has(l.color)) errors.push(`${p}.color invalid`);
    if (Array.isArray(l.items) && l.items.length > 6) errors.push(`${p}.items exceeds max 6`);
  });
}

function validateBeforeAfter(data, errors) {
  if (!data.before || !data.after) { errors.push('data.before and data.after are required'); return; }
  for (const side of ['before', 'after']) {
    const s = data[side];
    if (!s.label) errors.push(`data.${side}.label required`);
    if (Array.isArray(s.items)) {
      if (s.items.length > 5) errors.push(`data.${side}.items exceeds max 5`);
    } else errors.push(`data.${side}.items must be an array`);
  }
}

function checkCodeBlock(path, cb, errors) {
  if (!cb.text || typeof cb.text !== 'string') { errors.push(`${path}.text required`); return; }
  const lines = cb.text.split('\n');
  if (lines.length > 6) errors.push(`${path} exceeds 6 lines (got ${lines.length})`);
  const overcol = lines.findIndex((l) => l.length > 60);
  if (overcol !== -1) errors.push(`${path} line ${overcol + 1} exceeds 60 cols`);
}

function checkCaption(path, caption, errors) {
  if (typeof caption !== 'string') { errors.push(`${path} must be string`); return; }
  const words = caption.trim().split(/\s+/).filter(Boolean);
  if (words.length > 14) errors.push(`${path} exceeds 14 words (got ${words.length})`);
}

export { validate, TEMPLATES, ALLOWED_COLORS };
