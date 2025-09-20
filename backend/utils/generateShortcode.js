const shortid = require("shortid");

function generateUniqueShortcode() {
  return shortid.generate(); // creates unique 7–10 char ID
}

module.exports = generateUniqueShortcode
