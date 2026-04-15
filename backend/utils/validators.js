/**
 * Input Validation Utilities
 */

const validateUsername = (username) => {
  return (
    typeof username === 'string' &&
    username.length >= 3 &&
    username.length <= 50 &&
    /^[a-zA-Z0-9_-]+$/.test(username)
  );
};

const validatePassword = (password) => {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    password.length <= 128
  );
};

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return email && emailRegex.test(email);
};

const validateUploadType = (type) => {
  const validTypes = ['inventaire', 'bulletin_souscription', 'note_information'];
  return validTypes.includes(type);
};

module.exports = {
  validateUsername,
  validatePassword,
  validateEmail,
  validateUploadType,
};
