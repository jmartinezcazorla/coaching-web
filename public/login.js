document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const button = e.target.querySelector("button");
  button.disabled = true;
  button.textContent = "Accediendo...";

  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email.value,
      password: password.value
    })
  });

  if (res.ok) {
    window.location.href = "/reservas.html";
  } else {
    alert("Credenciales incorrectas");
    button.disabled = false;
    button.textContent = "Entrar";
  }
});
