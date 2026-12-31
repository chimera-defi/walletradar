import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import fs from 'fs';
for (const f of ['src/t1.css','src/t2.css']) {
  const res = await postcss([tailwind]).process(fs.readFileSync(f,'utf8'), {from:f, to:'/tmp/o.css'});
  const i = res.css.indexOf('.x');
  console.log(f, JSON.stringify(res.css.slice(i-200, i+200)));
}
