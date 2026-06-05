// Generates icon-only / icon-foreground / icon-background PNGs from
// public/logo.png at 1024x1024 with the brand green background.
// Run: node scripts/generate-icon-source.mjs
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const LOGO = path.join(ROOT, 'public', 'logo-white.png')
const OUT  = path.join(ROOT, 'assets')

// Brand surface (matches --brand: #16A34A) + slightly deeper top-bottom grad
// so the icon reads as a single brand tile, not a flat color square.
const BRAND_TOP    = { r: 0x18, g: 0xB1, b: 0x55, alpha: 1 }
const BRAND_BOTTOM = { r: 0x10, g: 0x82, b: 0x3C, alpha: 1 }

const SIZE = 1024
// Adaptive icon foreground must stay inside a 432dp safe zone on a 1024px
// canvas — Android applies a circular/squircle mask, so put the logo at
// ~58% of the canvas to keep it visible across all mask shapes.
const LOGO_SIZE = 595

await fs.mkdir(OUT, { recursive: true })

// 1) background — vertical gradient brand tile
const bgSvg = `
<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="rgb(${BRAND_TOP.r},${BRAND_TOP.g},${BRAND_TOP.b})" />
      <stop offset="100%" stop-color="rgb(${BRAND_BOTTOM.r},${BRAND_BOTTOM.g},${BRAND_BOTTOM.b})" />
    </linearGradient>
  </defs>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#g)" />
</svg>
`
await sharp(Buffer.from(bgSvg)).png().toFile(path.join(OUT, 'icon-background.png'))

// 2) foreground — logo on transparent canvas, centered, inside safe zone
const logoBuf = await sharp(LOGO)
  .resize(LOGO_SIZE, LOGO_SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer()

const transparent = await sharp({
  create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .png()
  .toBuffer()

const offset = Math.floor((SIZE - LOGO_SIZE) / 2)
await sharp(transparent)
  .composite([{ input: logoBuf, top: offset, left: offset }])
  .png()
  .toFile(path.join(OUT, 'icon-foreground.png'))

// 3) icon-only — flat composite (background + foreground), used by legacy
// pre-Android-8 devices that don't support adaptive icons
const bgBuf = await sharp(Buffer.from(bgSvg)).png().toBuffer()
await sharp(bgBuf)
  .composite([{ input: logoBuf, top: offset, left: offset }])
  .png()
  .toFile(path.join(OUT, 'icon-only.png'))

console.log('Generated:')
console.log('  ', path.join(OUT, 'icon-background.png'))
console.log('  ', path.join(OUT, 'icon-foreground.png'))
console.log('  ', path.join(OUT, 'icon-only.png'))
