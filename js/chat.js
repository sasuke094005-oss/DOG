document.addEventListener("DOMContentLoaded", () => {
  const chat = document.querySelector("[data-live-chat]");
  if (!chat) return;
  const log = chat.querySelector("[data-chat-log]");
  const form = chat.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.querySelector("input");
    if (!input.value.trim()) return;
    log.insertAdjacentHTML("beforeend", `<p><strong>You:</strong> ${input.value}</p><p><strong>Admin:</strong> Live chat is simulated in this MVP. Your contact form messages reach the dashboard.</p>`);
    input.value = "";
  });
});
