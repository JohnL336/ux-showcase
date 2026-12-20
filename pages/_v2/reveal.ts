// After a press that shows something off the screen, brings it into view.
// Nothing moves if it is already in the upper part of the screen.
export default function reveal(id: string) {
  // Waits a moment so the new content is on the page.
  setTimeout(() => {
    const section = document.getElementById(id);
    if (!section) return;
    const { top } = section.getBoundingClientRect();
    if (top < 0 || top > window.innerHeight * 0.6) section.scrollIntoView({ block: 'start' });
  }, 50);
}
