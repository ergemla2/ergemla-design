#!/usr/bin/env node
// Inject Vercel Speed Insights script into all HTML files in public/
// This runs during the build after files are copied to public/
const fs = require('fs');
const path = require('path');

const speedInsightsScript = `<script>
  window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
</script>
<script defer src="/_vercel/speed-insights/script.js"></script>
`;

function injectSpeedInsights(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  
  // Check if Speed Insights is already present
  if (html.includes('/_vercel/speed-insights/script.js')) {
    console.log(`Speed Insights already present in ${path.basename(filePath)}`);
    return;
  }
  
  // Inject after viewport meta tag, before the title
  const pattern = /(<meta name="viewport"[^>]*>)/;
  if (pattern.test(html)) {
    html = html.replace(pattern, `$1\n${speedInsightsScript}`);
    fs.writeFileSync(filePath, html, 'utf8');
    console.log(`Added Speed Insights to ${path.basename(filePath)}`);
  } else {
    console.warn(`Could not find injection point in ${path.basename(filePath)}`);
  }
}

// Process all HTML files in public/
const publicDir = path.join(process.cwd(), 'public');
if (fs.existsSync(publicDir)) {
  const files = fs.readdirSync(publicDir);
  files.forEach(file => {
    if (file.endsWith('.html')) {
      injectSpeedInsights(path.join(publicDir, file));
    }
  });
  console.log('Speed Insights injection complete');
} else {
  console.log('public/ directory not found, skipping Speed Insights injection');
}
