/** Only fields needed by SSR markup; motion tracks stay in the conditional player chunk. */
export function getIntroMarkup(source) {
  const frame = ({ id, width, height }) => ({ id, width, height });
  return {
    cluster: frame(source.cluster),
    products: source.products.map(frame),
  };
}
