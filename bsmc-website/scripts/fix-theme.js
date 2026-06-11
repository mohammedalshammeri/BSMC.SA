const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, '../src');

function walkDir(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walkDir(filePath));
    } else {
      if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
        results.push(filePath);
      }
    }
  });
  return results;
}

const files = walkDir(directoryPath);

let modifiedCount = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replace #060608 backgrounds with bg-[var(--bsmc-deep-teal)] or bg-[var(--bsmc-soft-teal)] or bg-white
  // In our case we will default things to white and let typography be dark
  // But wait, the hero and footer are ok, let's just make sections bg-white and text-[var(--bsmc-charcoal)]
  content = content.replace(/bg-\[\#060608\]/g, 'bg-white');
  content = content.replace(/bg-black/g, 'bg-white');
  // text-white -> text-[var(--bsmc-charcoal)] EXCEPT inside Hero or where bg is dark teal
  // Replace Gold (#C9A96E) with var(--bsmc-gold)
  content = content.replace(/\#C9A96E/g, 'var(--bsmc-gold)');
  // Replace Blues (38BDF8, 0284c7) with var(--bsmc-modern-teal) or deep-teal
  content = content.replace(/\#38BDF8/g, 'var(--bsmc-modern-teal)');
  content = content.replace(/\#0284c7/g, 'var(--bsmc-deep-teal)');
  content = content.replace(/text-text-muted/g, 'text-[var(--bsmc-charcoal)]/80');

  // Also button classes
  content = content.replace(/btn-gold/g, 'btn-primary');

  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    modifiedCount++;
    console.log(`Updated ${file}`);
  }
});

console.log(`Done! Modified ${modifiedCount} files.`);
