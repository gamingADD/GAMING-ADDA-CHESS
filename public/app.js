const form = document.querySelector("#registration");
const message = document.querySelector("#message");
form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "Submitting…";
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/register", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Registration failed.");
    message.textContent = `${result.message} Your provisional player ID is ${result.player.id}.`;
    form.reset();
  } catch (error) {
    message.textContent = error.message;
  }
});