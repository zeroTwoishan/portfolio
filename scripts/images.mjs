// One-time image pipeline: writes web-sized copies under new names. Never writes to the masters it reads.
// Run with `npm run images` after adding or replacing a source image.
// `npm run images -- poster` makes only the Darkroom poster, from the tracked animated WebP, so it works in a
// fresh checkout that lacks the untracked source-media/ photo.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

async function variants(src, outBase, widths, input = {}) {
  for (const w of widths) {
    const img = sharp(src, input).resize({ width: w, withoutEnlargement: true })
    await img.clone().avif({ quality: 55 }).toFile(`${outBase}-${w}.avif`)
    await img.clone().webp({ quality: 78 }).toFile(`${outBase}-${w}.webp`)
  }
  console.log(`${outBase}: ${widths.join(', ')}`)
}

// Darkroom's poster is the LAST frame of the animated demo (the finished edit), not the first.
async function darkroomPoster() {
  const src = 'public/media/darkroom.webp'
  const { pages } = await sharp(src).metadata()
  await variants(src, 'public/media/darkroom-poster', [800, 1120], { page: pages - 1 })
}
if (process.argv[2] === 'poster') {
  await darkroomPoster()
  process.exit(0)
}

await mkdir('public/media/portrait', { recursive: true })
// The portrait master: the campus photo Ishan chose (1500 × 2000), kept out of git like every master.
const PORTRAIT = 'source-media/ishan-campus.jpg'
await variants(PORTRAIT, 'public/media/portrait/ishan-edit', [480, 720, 1086])
// About's hanging frame: a 4:5 head-and-shoulders crop, so the face reads at 148 px. Box centred on him (head
// x≈655–975, hair from y≈565, shoulders x≈360–1190), with headroom for the frame's rounded corners.
{
  const crop = { left: 380, top: 440, width: 800, height: 1000 }
  for (const w of [480, 760]) {
    const img = sharp(PORTRAIT).extract(crop).resize({ width: w })
    await img.clone().avif({ quality: 55 }).toFile(`public/media/portrait/ishan-crop-${w}.avif`)
    await img.clone().webp({ quality: 78 }).toFile(`public/media/portrait/ishan-crop-${w}.webp`)
  }
  console.log('public/media/portrait/ishan-crop: 480, 760')
}

// Project images for the Projects section.
await darkroomPoster()
await variants('public/media/cinescope.webp', 'public/media/cinescope', [800, 1280])
await variants('public/media/xceed-learning.webp', 'public/media/xceed-learning', [800, 1600])

// Grain: a 256px tile of white specks with random low alpha, laid over the living background (never over photos).
const size = 256
const noise = Buffer.alloc(size * size * 4, 255)
for (let i = 3; i < noise.length; i += 4) noise[i] = Math.floor(Math.random() * 14)
await sharp(noise, { raw: { width: size, height: size, channels: 4 } }).webp({ lossless: true }).toFile('public/grain.webp') // lossy would smooth the noise away
console.log('public/grain.webp')
