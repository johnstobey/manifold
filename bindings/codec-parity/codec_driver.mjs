// codec_driver.mjs — thin CLI adapter around the ACTUAL prototype codec (GMQ1).
// NO codec semantics live here: it only parses argv/files and calls codec.mjs.
// Usage:
//   node codec_driver.mjs encode <descriptor.json> <q.bin> <scales.bin> <out.wire>
//   node codec_driver.mjs decode <wire.bin> <out.q>
// Exit 0 = success (prints JSON result line). Exit 2 = rejected (prints "REJECT:<msg>").
import {readFileSync,writeFileSync} from 'node:fs';
import {encode,decode} from '../../prototype/codec.mjs';
const [, , cmd, ...rest] = process.argv;
function fail(msg){process.stdout.write(`REJECT:${msg}\n`);process.exit(2);}
try {
  if (cmd === 'encode') {
    const [dFile,qFile,sFile,out] = rest;
    const d = JSON.parse(readFileSync(dFile,'utf8'));
    const q = readFileSync(qFile);
    const s = readFileSync(sFile);
    const e = encode(d,q,s);
    writeFileSync(out, e.wire);
    process.stdout.write(JSON.stringify({structured:e.structured,raw:e.raw,len:e.wire.length})+'\n');
    process.exit(0);
  } else if (cmd === 'decode') {
    const [wFile,out] = rest;
    const w = readFileSync(wFile);
    const z = decode(w);
    writeFileSync(out, z.q);
    process.stdout.write(JSON.stringify({structured:z.structured,raw:z.raw,rows:z.descriptor.rows,cols:z.descriptor.cols,q_len:z.q.length})+'\n');
    process.exit(0);
  } else { fail(`unknown command ${cmd}`); }
} catch (err) { fail(String(err && err.message || err)); }
