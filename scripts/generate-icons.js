const { mkdirSync } = require("fs");
const { join } = require("path");
const sharp = require("sharp");

const iconsDir = join(__dirname, "..", "public", "icons");
const source = join(__dirname, "..", "public", "logo-light.png");
const artworkBounds = { left: 162, top: 0, width: 260, height: 260 };
const maskableSize = 512;
const maskableArtworkSize = 368;
const maskableOffset = Math.round((maskableSize - maskableArtworkSize) / 2);

async function generateIcons() {
  mkdirSync(iconsDir, { recursive: true });
  const logoMark = await sharp(source).extract(artworkBounds).png().toBuffer();

  for (const size of [192, 512]) {
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: "#ffffff",
      },
    })
      .composite([{ input: await sharp(logoMark).resize(size, size).png().toBuffer(), left: 0, top: 0 }])
      .png()
      .toFile(join(iconsDir, `icon-${size}x${size}.png`));
  }

  const maskableArtwork = await sharp(logoMark)
    .resize(maskableArtworkSize, maskableArtworkSize)
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: maskableSize,
      height: maskableSize,
      channels: 4,
      background: "#ffffff",
    },
  })
    .composite([{ input: maskableArtwork, left: maskableOffset, top: maskableOffset }])
    .png()
    .toFile(join(iconsDir, "icon-maskable-512x512.png"));
}

generateIcons()
  .then(() => console.log("PWA icons generated successfully!"))
  .catch((error) => {
    console.error("Failed to generate PWA icons:", error);
    process.exitCode = 1;
  });
