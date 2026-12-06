// Letter Thief input: keyboard shortcuts beside the tile clicks.

export function bindKeys(handlers) {
  globalThis.addEventListener("keydown", (event) => {
    const key = event.key;
    if (key === "Enter") handlers.onBank();
    else if (key === "Escape") handlers.onClear();
    else if (key === "Backspace") { event.preventDefault(); handlers.onBackspace(); }
    else if (key === "p" || key === "P") handlers.onPause();
    else if (key === "r" || key === "R") handlers.onRestart();
    else if (key === "m" || key === "M") handlers.onMute();
    else if (key === " ") { event.preventDefault(); handlers.onStart(); }
    else if (/^[a-zA-Z]$/.test(key)) handlers.onType(key.toLowerCase());
  });
}
