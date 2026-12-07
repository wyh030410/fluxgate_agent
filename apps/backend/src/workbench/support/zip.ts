// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { Buffer as Buffer2 } from "node:buffer";
function crc32(bytes) {
  let crc = 4294967295;
  for (let byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
  }
  return (crc ^ 4294967295) >>> 0;
}
function createSupportZip(entries) {
  if (!entries.length || entries.length > 32) throw new Error("Invalid support ZIP entry count");
  let names = /* @__PURE__ */ new Set(), local = [], central = [], offset = 0;
  for (let entry2 of entries) {
    if (!/^[a-z0-9][a-z0-9._-]{0,80}$/i.test(entry2.name) || names.has(entry2.name)) throw new Error("Invalid support ZIP name");
    names.add(entry2.name);
    let name40 = Buffer2.from(entry2.name, "utf8"), data = Buffer2.from(entry2.text, "utf8");
    if (data.length > 2 * 1024 * 1024 || offset + data.length > 8 * 1024 * 1024) throw new Error("Support ZIP too large");
    let crc = crc32(data), header5 = Buffer2.alloc(30);
    header5.writeUInt32LE(67324752, 0), header5.writeUInt16LE(20, 4), header5.writeUInt16LE(2048, 6), header5.writeUInt16LE(33, 12), header5.writeUInt32LE(crc, 14), header5.writeUInt32LE(data.length, 18), header5.writeUInt32LE(data.length, 22), header5.writeUInt16LE(name40.length, 26), local.push(header5, name40, data);
    let directory2 = Buffer2.alloc(46);
    directory2.writeUInt32LE(33639248, 0), directory2.writeUInt16LE(20, 4), directory2.writeUInt16LE(20, 6), directory2.writeUInt16LE(2048, 8), directory2.writeUInt16LE(33, 14), directory2.writeUInt32LE(crc, 16), directory2.writeUInt32LE(data.length, 20), directory2.writeUInt32LE(data.length, 24), directory2.writeUInt16LE(name40.length, 28), directory2.writeUInt32LE(offset, 42), central.push(directory2, name40), offset += header5.length + name40.length + data.length;
  }
  let directoryBytes = Buffer2.concat(central), end = Buffer2.alloc(22);
  return end.writeUInt32LE(101010256, 0), end.writeUInt16LE(entries.length, 8), end.writeUInt16LE(entries.length, 10), end.writeUInt32LE(directoryBytes.length, 12), end.writeUInt32LE(offset, 16), Buffer2.concat([...local, directoryBytes, end]);
}

export { crc32, createSupportZip };
