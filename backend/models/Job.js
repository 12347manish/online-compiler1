const jobs = new Map();
let idCounter = 1;

class Job {
  constructor({ language, filepath }) {
    this._id = String(idCounter++);
    this.language = language;
    this.filepath = filepath;
    this.submittedAt = new Date();
    this.status = "pending";
  }

  async save() {
    jobs.set(this._id, this);
    return this;
  }

  static async findById(id) {
    return jobs.get(String(id)) || null;
  }
}

module.exports = Job;
