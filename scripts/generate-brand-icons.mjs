/**
 * © 2025 Exequiel Echevarria — ExePaginasWeb
 * Genera todos los íconos PWA / Favicon / Apple Touch Icon desde public/favicon.svg
 * usando Sharp para mantener 100% coherencia con la identidad visual #090d16 + #10b981.
 *
 * Uso: node scripts/generate-brand-icons.mjs
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public')
const SOURCE_SVG = path.join(PUBLIC_DIR, 'favicon.svg')

/**
 * Envuelve un buffer PNG de 32x32 en un contenedor ICO estándar (ICO header + 1 DIRENTRY).
 */
function wrapPngAsIco(pngBuffer, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // Reserved
  header.writeUInt16LE(1, 2) // Type: 1 = ICO
  header.writeUInt16LE(1, 4) // Count: 1 image

  const entry = Buffer.alloc(16)
  entry.writeUInt8(size === 256 ? 0 : size, 0) // Width
  entry.writeUInt8(size === 256 ? 0 : size, 1) // Height
  entry.writeUInt8(0, 2) // Color palette
  entry.writeUInt8(0, 3) // Reserved
  entry.writeUInt16LE(1, 4) // Color planes
  entry.writeUInt16LE(32, 6) // Bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8) // Image size
  entry.writeUInt32LE(header.length + entry.length, 12) // Offset

  return Buffer.concat([header, entry, pngBuffer])
}

async function main() {
  const svgBuffer = await fs.readFile(SOURCE_SVG)

  const targets = [
    { name: 'icon-512', size: 512, webp: true },
    { name: 'icon-192', size: 192, webp: true },
    { name: 'apple-touch-icon', size: 180, webp: true },
    { name: 'logo', size: 512, webp: false },
  ]

  for (const target of targets) {
    const pngPath = path.join(PUBLIC_DIR, `${target.name}.png`)
    await sharp(svgBuffer, { density: 300 })
      .resize(target.size, target.size)
      .png({ compressionLevel: 9 })
      .toFile(pngPath)

    if (target.webp) {
      const webpPath = path.join(PUBLIC_DIR, `${target.name}.webp`)
      await sharp(svgBuffer, { density: 300 })
        .resize(target.size, target.size)
        .webp({ quality: 92 })
        .toFile(webpPath)
    }
  }

  const icoPng = await sharp(svgBuffer, { density: 300 }).resize(32, 32).png().toBuffer()
  await fs.writeFile(path.join(PUBLIC_DIR, 'favicon.ico'), wrapPngAsIco(icoPng, 32))

  console.log('Brand icons generated successfully from public/favicon.svg')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
