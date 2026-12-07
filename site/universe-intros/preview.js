/* Lab page: after a scene ends, drop the ?scene= parameter so the list shows. */
document.addEventListener('mavi-universe-intro-end', () => {
  const url = new URL(location.href);
  url.searchParams.delete('scene');
  url.searchParams.delete('t');
  history.replaceState(null, '', url);
});
