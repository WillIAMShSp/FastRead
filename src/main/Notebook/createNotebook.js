const fs = require("fs");
const path = require("path");

const createNotebook = () => {
  console.log("Creating a notebook");

  fs.writeFileSync(
    path.join(__dirname, "../../../res/Notebook1.txt"),
    "Hello",
    {},
  );
};

module.exports = createNotebook;
