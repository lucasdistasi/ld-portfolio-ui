export function sortByBalance<T>(
  items: readonly T[],
  balanceOf: (item: T) => string | number,
  goesLast?: (item: T) => boolean,
): T[] {
  return [...items].sort((a, b) => {
    if (goesLast) {
      const aLast = goesLast(a);
      const bLast = goesLast(b);
      if (aLast !== bLast) return aLast ? 1 : -1;
    }

    return Number(balanceOf(b)) - Number(balanceOf(a));
  });
}
