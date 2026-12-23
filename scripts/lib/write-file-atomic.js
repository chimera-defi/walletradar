const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

function writeFileAtomic(file, content) {
  const tmp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.${randomUUID()}.tmp`);
  try {
    fs.writeFileSync(tmp, content, { mode: fs.statSync(file).mode & 0o777 });
    fs.renameSync(tmp, file);
  } catch (error) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    throw error;
  }
}

module.exports = { writeFileAtomic };
