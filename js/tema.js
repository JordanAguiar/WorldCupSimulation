function inicializarTema() {
  const btnTema = document.getElementById("btn-tema");

  // Verifica se o usuário já tinha preferência salva
  const temaSalvo = localStorage.getItem("tema");
  if (temaSalvo === "dark") {
    document.body.classList.add("dark");
    btnTema.textContent = "Modo Claro";
  }

  btnTema.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");
    btnTema.textContent = isDark ? "Modo Claro" : "Modo Noturno";

    // Salva preferência no navegador
    localStorage.setItem("tema", isDark ? "dark" : "light");
  });
}
inicializarTema();