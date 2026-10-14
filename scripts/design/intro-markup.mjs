/** Only fields needed by SSR markup; motion tracks stay in the conditional player chunk. */
export function getIntroMarkup(source) {
  const frame = ({ id, width, height }) => ({ id, width, height });
  return {
    width: source.width, height: source.height, exit: source.exit,
    cluster: frame(source.cluster), status: frame(source.status),
    products: source.products.map(frame),
    confetti: source.confetti.map(item => ({ ...frame(item), color: item.color })),
    captions: source.captions.map(item => ({ ...frame(item), text: item.text,
      fontSize: item.fontSize, letterSpacing: item.letterSpacing })),
  };
}
