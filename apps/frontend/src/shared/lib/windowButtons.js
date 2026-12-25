// The room that Windows' own buttons (minimise, maximise, close) take at the right of the top row. They keep their size on
// the screen while the app is zoomed, so in the pixels of the page it changes.
import { ref } from "vue";

const USUAL = 140;
export const windowButtonsWidth = ref(0);

export function installWindowButtons(platform) {
  const overlay = navigator.windowControlsOverlay;
  const update = () => {
    const area = overlay?.visible ? overlay.getTitlebarAreaRect() : null,
      width = platform === 'darwin' ? 0 : area?.width > 0 ? Math.ceil(window.innerWidth - area.right) + 2 : USUAL;
    windowButtonsWidth.value = width;
    document.documentElement.style.setProperty('--titlebar-controls-w', `${width}px`);
  };
  overlay?.addEventListener?.('geometrychange', update);
  window.addEventListener('resize', update);
  update();
}
