document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-preview-file]").forEach((input) => {
    input.addEventListener("change", () => {
      const output = document.querySelector(input.dataset.previewFile);
      if (!output) return;
      output.textContent = input.files?.[0]?.name || "No file selected";
    });
  });
});
