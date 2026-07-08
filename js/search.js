document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(location.search);
  const category = params.get("category");
  const filter = document.querySelector("[data-category-filter]");
  if (category && filter) {
    const apply = () => {
      filter.value = category;
      filter.dispatchEvent(new Event("input"));
    };
    setTimeout(apply, 0);
  }
});
