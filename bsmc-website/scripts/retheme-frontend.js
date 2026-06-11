const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  if (!fs.existsSync(dir)) return filelist;
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    try {
      filelist = fs.statSync(dirFile).isDirectory()
        ? walkSync(dirFile, filelist)
        : filelist.concat(dirFile);
    } catch (err) {
      if (err.code === 'ENOENT' || err.code === 'EACCES') return;
    }
  });
  return filelist;
};

// Target specifically the sections of the public-facing pages:
const rootDir = path.join(__dirname, '../src/components/sections');
const files = walkSync(rootDir).filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Text Color replacements
  content = content.replace(/text-white\/[0-9]+/g, 'text-[var(--bsmc-charcoal)]/80');
  content = content.replace(/text-white(?![a-zA-Z\/-])/g, 'text-[var(--bsmc-deep-teal)]');
  
  // Background replacements
  content = content.replace(/bg-transparent/g, 'bg-transparent'); // No op, but keeping it
  content = content.replace(/bg-white\/[0-9]+/g, 'bg-[var(--bsmc-modern-teal)]/10');
  
  // Border replacements
  content = content.replace(/border-white\/([0-9\.]+)?/g, 'border-[var(--bsmc-soft-teal)]');
  content = content.replace(/border-t border-white/g, 'border-t border-[var(--bsmc-soft-teal)]');
  content = content.replace(/border-b border-white/g, 'border-b border-[var(--bsmc-soft-teal)]');
  
  // Neutralize hex hardcodes in inline styles if any remaining (like Pillar colors in Services)
  content = content.replace(/color:\s*['"]?#[0-9a-fA-F]+['"]?/g, 'color: "var(--bsmc-deep-teal)"');
  
  // Fix specific old gold constants and hero labels
  content = content.replace(/text-\[var\(--bsmc-gold\)]/g, 'text-[var(--bsmc-modern-teal)]');
  
  // Dark specific elements
  content = content.replace(/bg-\[\#103D47]/g, 'bg-[var(--bsmc-soft-teal)]/20');
  content = content.replace(/text-\[\#b4b4b4]/g, 'text-[var(--bsmc-charcoal)]/70');
  
  // Adjust Buttons
  content = content.replace(/bg-\[var\(--bsmc-gold\)] text-\[\#103D47]/g, 'btn-primary');
  
  // Overhaul spacing or grid classes if specifically needed. 
  // e.g. text-right for RTL is generally handled by cn(isRTL && 'text-right')
  
  fs.writeFileSync(file, content, 'utf8');
});

console.log(`Processed ${files.length} UI components across public sections.`);
