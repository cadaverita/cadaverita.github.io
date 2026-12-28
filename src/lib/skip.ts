// Keys while something plays over the page: Escape ends it, Enter and Space press Skip, and no
// other key reaches the page. The browser's own shortcuts are left alone. A held key does not
// press Skip, or the press that began it would also end it.
export const onlySkip = (skip: HTMLElement | null, end: () => void) => (event: KeyboardEvent) => {
  if (event.ctrlKey || event.metaKey || event.altKey || /^F\d+$/.test(event.key)) return;
  event.stopPropagation();
  const press = (event.key === "Enter" || event.key === " ") && !event.repeat && document.activeElement === skip;
  if (!press) event.preventDefault();
  if (event.key === "Escape") end();
};
