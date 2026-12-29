const WIDTHS = [640, 828, 1080, 1200, 1600, 1920, 2048, 3840];

// Props for an <img>: the same picture, resized by Next to suit the screen, instead of the
// full-size original. Phones get extra pixels so details stay sharp when pinch-zoomed.
export function photo(src, sizes = "(max-width: 759px) 160vw, 100vw") {
  if (src.endsWith(".svg")) return { src };
  const url = (w) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=100`;
  return {
    sizes,
    srcSet: WIDTHS.map((w) => `${url(w)} ${w}w`).join(", "),
    src: url(1920),
    decoding: "async",
  };
}
