import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import fs from 'fs';
const css = fs.readFileSync('src/app/globals.css','utf8');
try {
  const res = await postcss([tailwind]).process(css, {from:'src/app/globals.css', to:'/tmp/out.css'});
  fs.writeFileSync('/tmp/out.css', res.css);
  console.log('WARNINGS:', JSON.stringify(res.warnings(),null,1));
  console.log('css len', res.css.length);
} catch(e){ console.log('ERROR', e.message); }
