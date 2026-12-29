// Regenerate only the existing public school artwork. Never scan uploads or ID photos.
import { mkdir, readdir } from 'node:fs/promises';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const root = 'public';
const output = join(root,'web-art');
await mkdir(output,{recursive:true});
async function convert(path, width, quality=76) {
  const file = parse(path);
  const name = file.name + '.webp';
  await sharp(join(root,path)).rotate().resize({width,withoutEnlargement:true}).webp({quality}).toFile(join(output,name));
}
await convert('school-logo.png',220,90);
await convert('school-campus-uniform-v3.png',1440);
for (const file of await readdir(join(root,'images/programmes'))) {
  if (/\.(png|jpg)$/.test(file)) await convert('images/programmes/'+file,1000);
}

await sharp(join(root,'school-campus-uniform-v3.png')).resize(680,800,{fit:'cover'}).webp({quality:69}).toFile(join(output,'campus-mobile.webp'));
