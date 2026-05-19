const form = document.getElementById("feeling-form");
const message = document.getElementById("message");
const moods = ["calm", "tension", "freedom", "open", "defense"];
const checkboxes = [];

new p5((p) => {
  p.setup = () => {
    p.noCanvas();
    const optionsContainer = document.getElementById("mood-options");

    moods.forEach((mood) => {
      const wrapper = p.createDiv();
      wrapper.class("option");
      wrapper.parent(optionsContainer);

      const checkbox = p.createCheckbox(" " + mood, false);
      checkbox.parent(wrapper);
      checkboxes.push({ mood, checkbox });
    });
  };
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = checkboxes
    .filter((item) => item.checkbox.checked())
    .map((item) => item.mood);

  if (selected.length === 0) {
    message.textContent = "Please select at least one option before submitting.";
    return;
  }

  message.textContent =
    "Thanks for sharing. You selected: " +
    selected.join(", ") +
    ". Generating your personal logo…";

  const params = new URLSearchParams();
  params.set("moods", selected.join(","));
  window.setTimeout(() => {
    window.location.href = "logo.html?" + params.toString();
  }, 1400);
});
