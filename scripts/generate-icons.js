const { mkdirSync } = require("fs");
const { join } = require("path");
const sharp = require("sharp");
const iosLaunchScreens = require("../src/lib/pwa-ios-launch-screens.json");

const iconsDir = join(__dirname, "..", "public", "icons");
const launchScreensDir = join(__dirname, "..", "public", "apple-startup");
const source = join(__dirname, "..", "public", "logo-light.png");
const artworkBounds = { left: 162, top: 0, width: 260, height: 260 };
const maskableSize = 512;
const maskableArtworkSize = 368;
const maskableOffset = Math.round((maskableSize - maskableArtworkSize) / 2);

async function generateIcons() {
  mkdirSync(iconsDir, { recursive: true });
  mkdirSync(launchScreensDir, { recursive: true });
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

  for (const screen of iosLaunchScreens) {
    const width = screen.deviceWidth * screen.pixelRatio;
    const height = screen.deviceHeight * screen.pixelRatio;
    const artworkSize = Math.round(width * 0.3);
    const offset = Math.round((width - artworkSize) / 2);
    const artwork = await sharp(logoMark).resize(artworkSize, artworkSize).png().toBuffer();
    const fileName = `iphone-${screen.deviceWidth}x${screen.deviceHeight}@${screen.pixelRatio}x.png`;

    await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: "#ffffff",
      },
    })
      .composite([{ input: artwork, left: offset, top: Math.round((height - artworkSize) / 2) }])
      .png()
      .toFile(join(launchScreensDir, fileName));
  }
}

generateIcons()
  .then(() => console.log("PWA icons and iOS launch screens generated successfully!"))
  .catch((error) => {
    console.error("Failed to generate PWA icons:", error);
    process.exitCode = 1;
  });
