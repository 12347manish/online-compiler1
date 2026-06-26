const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

const outputPath = path.join(__dirname, "outputs");

if (!fs.existsSync(outputPath)) {
  fs.mkdirSync(outputPath, { recursive: true });
}

const executeCpp = (filepath) => {
  const jobId = path.basename(filepath).split(".")[0];
  const outPath = path.join(outputPath, `${jobId}.out`);
  const isWin = process.platform === "win32";
  const executable = isWin ? `${outPath}.exe` : outPath;
  const command = isWin
    ? `g++ "${filepath}" -o "${executable}" && "${executable}"`
    : `g++ "${filepath}" -o "${outPath}" && cd "${outputPath}" && ./${jobId}.out`;

  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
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
  executeCpp,
};
