const { HttpError, str } = require('./http');

/**
 * validate(body, rules) -> clean object, or throws 400 with per-field messages.
 * rule: { label, required, max, min, oneOf, type: 'date' | 'email' | 'phone' }
 */
module.exports = function validate(body = {}, rules) {
  const out = {};
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const value = str(body[field]);
    const label = rule.label || field;
    if (!value) {
      if (rule.required) errors[field] = `${label} is required`;
      else out[field] = '';
      continue;
    }
    if (rule.max && value.length > rule.max) errors[field] = `${label} must be at most ${rule.max} characters`;
    else if (rule.min && value.length < rule.min) errors[field] = `${label} must be at least ${rule.min} characters`;
    else if (rule.oneOf && !rule.oneOf.includes(value)) errors[field] = `Choose a valid ${label.toLowerCase()}`;
    else if (rule.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[field] = 'Enter a valid email address';
    else if (rule.type === 'phone' && !/^\+?[\d\s-]{7,20}$/.test(value)) errors[field] = 'Enter a valid phone number';
    else if (rule.type === 'date') {
      const date = new Date(value);
      // one day of slack covers time zones ahead of UTC
      if (Number.isNaN(date.getTime())) errors[field] = `${label} is not a valid date`;
      else if (date.getTime() > Date.now() + 86400000) errors[field] = `${label} cannot be in the future`;
    }
    out[field] = value;
  }
  if (Object.keys(errors).length) throw new HttpError(400, 'Please check the highlighted fields', errors);
  return out;
};
