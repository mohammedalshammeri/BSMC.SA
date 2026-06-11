const fs = require('fs');
const path = 'e:/BSMC.SA/bsmc-website/src/components/sections/home/DeptTech.tsx';
let data = fs.readFileSync(path, 'utf8');

data = data.replace(
  /01 &nbsp;\/\/ &nbsp;\{isRTL \? '.*?' : 'Tech'\}/g,
  "01 &nbsp;// &nbsp;{isRTL ? 'التقنية' : 'Tech'}"
);

data = data.replace(
  /\{isRTL\s*\?\s*'.*?'\s*:\s*'Rock-solid/g,
  "{isRTL\n                ? 'نبني بنى تحتية صلبة، وتطبيقات ذكية، وأنظمة سحابية تتحمل الملايين.'\n                : 'Rock-solid"
);

data = data.replace(/\{\/\* \?\? Pinned Header \?\? \*\/\}/g, '{/* ── Pinned Header ── */}');

fs.writeFileSync(path, data, 'utf-8');
