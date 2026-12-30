/*
  Where the photograph of the circle (seva-circle) lies on the paper: the people are there, and what stands at its left isn't; its edges run out as wet colour does.
  Made once: node fires-mask.mjs <the folder of sharp>/dist/index.mjs, which writes fires-mask.webp beside it.
*/
import { fileURLToPath } from 'node:url';

const { default: sharp } = await import(process.argv[2]);
const [w, h] = [624, 640];
const at = (points) => points.map(([x, y]) => `${x * w},${y * h}`).join(' ');
const SHAPE = [[0.115, -0.2], [0.12, 0.3], [0.13, 0.37], [0.185, 0.43], [0.19, 0.6], [0.15, 0.7], [0.13, 0.76], [0.2, 0.815], [0.36, 0.83], [0.5, 0.86], [0.66, 0.83], [0.82, 0.85], [0.95, 0.8], [0.975, 0.6], [0.985, 0.3], [0.985, -0.2]];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <filter id="wet" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="13"/>
    <feComponentTransfer result="soft"><feFuncA type="linear" slope="1"/></feComponentTransfer>
    <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="4" result="cloud"/>
    <feDisplacementMap in="soft" in2="cloud" scale="46" xChannelSelector="R" yChannelSelector="G"/>
    <feGaussianBlur stdDeviation="2.2"/>
  </filter>
  <polygon points="${at(SHAPE)}" fill="#fff" filter="url(#wet)"/>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 70, alphaQuality: 82 }).toFile(fileURLToPath(new URL('./fires-mask.webp', import.meta.url)));
