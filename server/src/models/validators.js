// Shared schema validators.

const paise = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number of paise',
};

module.exports = { paise };
