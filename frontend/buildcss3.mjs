import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import fs from 'fs';
for (const f of ['src/t1.css','src/t2.css']) {
  const res = await postcss([tailwind]).process(fs.readFileSync(f,'utf8'), {from:f, to:'/tmp/o.css'});
  fs.writeFileSync('/tmp/o-'+f.replace('/','_')+'.css', res.css);
}
