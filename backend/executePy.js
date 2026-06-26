const { exec } = require("child_process");

const pythonCmd = process.platform === "win32" ? "python" : "python3";

const executePy = (filepath) => {
  return new Promise((resolve, reject) => {
    exec(`"${pythonCmd}" "${filepath}"`, (error, stdout, stderr) => {
      if (error) {
        reject(stderr || error.message);
        return;
      }
      if (stderr) {
        reject(stderr);
        return;
      }
      resolve(stdout);
    });
  });
};

module.exports = {
  executePy,
};
