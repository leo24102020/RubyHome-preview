// Pure input rules. Classic-browser API and CommonJS export share the same code.
(() => {
  /** @param {string} value @returns {string|null} null means an unsupported number. */
  const normalizePhoneDigits = (value) => {
    const raw = value.trim();
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (raw.startsWith('+')) {
      return raw.startsWith('+7') && digits.length <= 11 ? digits : null;
    }
    if (digits.length === 10) return `7${digits}`;
    if (digits.length === 11 && digits.startsWith('8')) return `7${digits.slice(1)}`;
    if (digits.startsWith('7') && digits.length <= 11) return digits;
    if (digits === '8') return '7';
    return digits.length < 10 ? `7${digits}` : null;
  };

  /** @param {string} digits Country code followed by up to ten national digits. */
  const formatPhone = (digits) => {
    if (!digits) return '';
    const number = digits.slice(1, 11);
    let value = '+7';
    if (number.length) value += ` (${number.slice(0, 3)}`;
    if (number.length >= 3) value += ') ';
    if (number.length > 3) value += number.slice(3, 6);
    if (number.length > 6) value += `-${number.slice(6, 8)}`;
    if (number.length > 8) value += `-${number.slice(8, 10)}`;
    return value;
  };

  const isValidPhone = (value) => /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(value);
  const normalizeName = (value) => value.trim().normalize('NFC');
  const isValidName = (value) => {
    const name = normalizeName(value);
    return /\p{L}/u.test(name)
      && /^[\p{Script=Cyrillic}\p{Script=Latin}\s'’\-]+$/u.test(name)
      && (name.match(/['’\-]/g) || []).length <= 1;
  };

  const validation = Object.freeze({ normalizePhoneDigits, formatPhone, isValidPhone, normalizeName, isValidName });
  if (typeof module === 'object' && module.exports) module.exports = validation;
  else window.RubyHomeFormValidation = validation;
})();
