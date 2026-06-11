const fs = require('fs');
const path = require('path');

const filesToRevert = [
  '../src/components/sections/home/HeroSection.tsx',
  '../src/components/sections/home/AiConcierge.tsx',
  '../src/components/layout/Footer.tsx',
  '../src/components/sections/services/ServicesPage.tsx' // Services is dark-themed
];

filesToRevert.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  if (!fs.existsSync(fullPath)) return;
  
  let content = fs.readFileSync(fullPath, 'utf8');

  // Fix Hero backgrounds and borders
  content = content.replace(/text-\[var\(--bsmc-deep-teal\)\]/g, 'text-white');
  content = content.replace(/text-\[var\(--bsmc-charcoal\)\]\/[0-9]+/g, 'text-white/80');
  content = content.replace(/border-\[var\(--bsmc-soft-teal\)\]/g, 'border-white/20');
  content = content.replace(/bg-\[var\(--bsmc-modern-teal\)\]\/10/g, 'bg-white/10');
  
  // Specific hero label reset
  content = content.replace(/var\(--bsmc-modern-teal\)/g, 'var(--bsmc-gold)');
  
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`Reverted colors for ${path.basename(fullPath)}`);
});
