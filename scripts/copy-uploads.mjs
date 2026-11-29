import fs from 'fs';
import path from 'path';

const root = process.cwd();
const source = path.join(root, 'backend', 'uploads');
const destination = path.join(root, 'frontend', 'public', 'uploads');

if (fs.existsSync(source)) {
  fs.mkdirSync(destination, { recursive: true });

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.isFile()) {
      fs.copyFileSync(path.join(source, entry.name), path.join(destination, entry.name));
    }
  }
}
