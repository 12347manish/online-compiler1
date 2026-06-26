const Job = require("./models/Job");
const { executeCpp } = require("./executeCpp");
const { executePy } = require("./executePy");

const runJob = async (jobId) => {
  const job = await Job.findById(jobId);
  if (job === null) {
    console.error(`cannot find Job with id ${jobId}`);
    return;
  }

  try {
    let output;
    job.startedAt = new Date();
    if (job.language === "cpp") {
      output = await executeCpp(job.filepath);
    } else if (job.language === "py") {
      output = await executePy(job.filepath);
    }
    job.completedAt = new Date();
    job.output = output;
    job.status = "success";
    await job.save();
  } catch (err) {
    job.completedAt = new Date();
    job.output = typeof err === "string" ? err : JSON.stringify(err);
    job.status = "error";
    await job.save();
    console.error(jobId, err);
  }
};

const addJobToQueue = (jobId) => {
  setImmediate(() => {
    runJob(jobId);
  });
};

module.exports = {
  addJobToQueue,
};
