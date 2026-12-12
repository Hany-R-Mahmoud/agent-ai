// R4: Done on the key-points sheet counts only after the full text's last page was reached; headless tests page through first.
export function readDone(g) {
  if (g.legal().some((x) => x.id === 'full')) g.act('full');
  while (g.legal().some((x) => x.id === 'next')) g.act('next');
  return g.act('done');
}
