function isValidEmail(email) {
  if (typeof email !== 'string') {
    return false;
  }
  // Standard robust regex for email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

module.exports = {
  isValidEmail
};
