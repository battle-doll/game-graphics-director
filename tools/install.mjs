import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(new URL('../', import.meta.url)),
  name = 'game-graphics-director';
function copy(src, dest) {
  if (fs.lstatSync(src).isSymbolicLink()) throw Error('Refuse symlink');
  if (fs.statSync(src).isFile()) {
    fs.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL);
    return;
  }
  fs.mkdirSync(dest);
  for (const f of fs.readdirSync(src)) {
    if (f === 'node_modules' || f === '.DS_Store' || f.endsWith('.log')) continue;
    copy(path.join(src, f), path.join(dest, f));
  }
}
export function install(target) {
  const parent = fs.realpathSync(target || os.homedir());
  let dest = parent;
  for (const folder of ['.agents', 'skills']) {
    dest = path.join(dest, folder);
    if (!fs.existsSync(dest)) fs.mkdirSync(dest);
    if (!fs.lstatSync(dest).isDirectory()) throw Error('Expected a regular directory: ' + folder);
  }
  dest = path.join(dest, name);
  copy(path.join(repo, 'skills', name), dest);
  fs.copyFileSync(path.join(repo, 'LICENSE'), path.join(dest, 'LICENSE'), fs.constants.COPYFILE_EXCL);
  return dest;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(install(process.argv[2]));
