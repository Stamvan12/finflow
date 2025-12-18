const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const centerX = size / 2;
  const centerY = size / 2;

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#10b981');
  gradient.addColorStop(1, '#059669');
  ctx.fillStyle = gradient;

  // Draw rounded rectangle background
  const radius = size * 0.15;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.arcTo(size, 0, size, radius, radius);
  ctx.lineTo(size, size - radius);
  ctx.arcTo(size, size, size - radius, size, radius);
  ctx.lineTo(radius, size);
  ctx.arcTo(0, size, 0, size - radius, radius);
  ctx.lineTo(0, radius);
  ctx.arcTo(0, 0, radius, 0, radius);
  ctx.closePath();
  ctx.fill();

  // Add subtle overlay gradient
  const overlayGradient = ctx.createRadialGradient(centerX, centerY * 0.6, 0, centerX, centerY, size * 0.6);
  overlayGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
  overlayGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = overlayGradient;
  ctx.fillRect(0, 0, size, size);

  // Draw Dollar Sign ($)
  const dollarScale = size / 200;
  ctx.strokeStyle = 'white';
  ctx.fillStyle = 'white';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.07;

  // Vertical line of $
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - 50 * dollarScale);
  ctx.lineTo(centerX, centerY + 50 * dollarScale);
  ctx.stroke();

  // Top S curve
  ctx.beginPath();
  ctx.arc(centerX - 10 * dollarScale, centerY - 20 * dollarScale, 25 * dollarScale, 0, Math.PI, true);
  ctx.stroke();

  // Bottom S curve
  ctx.beginPath();
  ctx.arc(centerX + 10 * dollarScale, centerY + 20 * dollarScale, 25 * dollarScale, Math.PI, 0, true);
  ctx.stroke();

  // Add shine effect
  const shine = ctx.createLinearGradient(0, 0, size * 0.5, size * 0.5);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(size * 0.3, size * 0.3, size * 0.4, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

// Generate icons
const icon192 = drawIcon(192);
const icon512 = drawIcon(512);

// Save to public folder
const publicDir = path.join(__dirname, 'public');
fs.writeFileSync(path.join(publicDir, 'icon-192x192.png'), icon192.toBuffer('image/png'));
fs.writeFileSync(path.join(publicDir, 'icon-512x512.png'), icon512.toBuffer('image/png'));

console.log('✅ Icons generated successfully!');
console.log('📁 Files saved:');
console.log('   - public/icon-192x192.png');
console.log('   - public/icon-512x512.png');
