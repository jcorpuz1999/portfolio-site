/* Makes a whole table row clickable without stealing clicks from links and buttons inside it. */
export const rowProps = go => ({
  className: 'a-row--click',
  onClick: e => {
    if (e.target.closest('a, button, input, select, label')) return;
    go();
  },
});
