const fs = require("fs");
const path = require("path");

const createNotebook = (name) => {
  console.log("Creating a notebook");

  fs.writeFileSync(
    path.join(__dirname, `../../../res/${name}.json`),
    "Hello",
    {},
  );
};

module.exports = createNotebook;
