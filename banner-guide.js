"use strict";
document.querySelectorAll("[data-copy]").forEach((button) => {
  let timer;
  button.addEventListener("click", async () => {
    const source = document.getElementById(button.dataset.copy);
    if (!source) return;
    const status = button.parentElement.querySelector("[role=status]");
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      status.textContent = "Скопировано";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Текст выделен для копирования";
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ""; }, 1900);
  });
});
