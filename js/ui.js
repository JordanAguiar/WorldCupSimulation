function navegarParaAba(id) {
  document.querySelectorAll(".aba").forEach(a => a.classList.remove("ativa"));
  document.querySelectorAll(".aba-conteudo").forEach(c => c.classList.remove("ativa"));

  document.querySelector(`.aba[data-aba="${id}"]`).classList.add("ativa");
  document.getElementById(id).classList.add("ativa");

  // Scrolla suavemente para o topo
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function exibirGrupos(grupos) {
  secaoGrupos.innerHTML = `<h2>Fase de Grupos</h2><div class="grupos-grid"></div>`;
  const grid = secaoGrupos.querySelector(".grupos-grid");

  Object.entries(grupos).forEach(([nome, selecoes]) => {
    const card = document.createElement("div");
    card.className = "grupo-card";

    card.innerHTML = `
      <h3>Grupo ${nome}</h3>
      <ul>
        ${selecoes.map(s => `<li>🏳️ ${s.name}</li>`).join("")}
      </ul>
    `;

    grid.appendChild(card);
  });
}
function exibirFaseGrupos(resultadosPorGrupo, grupos) {
  secaoFaseGrupos.innerHTML = `<h2>Resultados da Fase de Grupos</h2>`;

  Object.entries(resultadosPorGrupo).forEach(([nomeGrupo, rodadas]) => {
    const bloco = document.createElement("div");
    bloco.className = "grupo-resultados";

    // Título do grupo
    bloco.innerHTML = `<h3 class="grupo-titulo">Grupo ${nomeGrupo}</h3>`;

    // Partidas de cada rodada
    rodadas.forEach(rodada => {
      bloco.innerHTML += `<p class="rodada-titulo">Rodada ${rodada.numero}</p>`;

      rodada.jogos.forEach(jogo => {
        const vencedor = jogo.golsA > jogo.golsB
          ? jogo.timeA.name
          : jogo.golsB > jogo.golsA
          ? jogo.timeB.name
          : "Empate";

        bloco.innerHTML += `
          <div class="partida-card">
            <span class="times">${jogo.timeA.name}</span>
            <span class="placar">${jogo.golsA} x ${jogo.golsB}</span>
            <span class="times">${jogo.timeB.name}</span>
            <span class="resultado">${vencedor === "Empate" ? " Empate" : ` ${vencedor}`}</span>
          </div>
        `;
      });
    });

    // Tabela de classificação do grupo
    const timesOrdenados = [...grupos[nomeGrupo]].sort((a, b) => {
      if (b.pontos !== a.pontos) return b.pontos - a.pontos;
      if (b.saldoGols !== a.saldoGols) return b.saldoGols - a.saldoGols;
      return Math.random() - 0.5; // sorteio como critério final
    });

    bloco.innerHTML += `
      <table class="tabela-grupo">
        <thead>
          <tr>
            <th>Time</th><th>Pts</th><th>GP</th><th>GC</th><th>SG</th>
          </tr>
        </thead>
        <tbody>
          ${timesOrdenados.map((t, i) => `
            <tr class="${i < 2 ? "classificado" : ""}">
              <td>${t.name}</td>
              <td>${t.pontos}</td>
              <td>${t.golsPro}</td>
              <td>${t.golsContra}</td>
              <td>${t.saldoGols}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;

    secaoFaseGrupos.appendChild(bloco);
  });
}
function exibirFaseEliminatoria(titulo, resultados) {
  const bloco = document.createElement("div");
  bloco.className = "fase-eliminatoria";

  bloco.innerHTML = `<h3 class="fase-titulo">${titulo}</h3>`;

  resultados.forEach(jogo => {
    const temPenaltis = jogo.penaltis !== null;

    bloco.innerHTML += `
      <div class="partida-card">
        <span class="times ${jogo.vencedor.id === jogo.timeA.id ? "vencedor" : "eliminado"}">
          ${jogo.timeA.name}
        </span>
        <span class="placar">
          ${jogo.golsA} x ${jogo.golsB}
          ${temPenaltis ? `<br><small>(Pên: ${jogo.penaltis.golsA} x ${jogo.penaltis.golsB})</small>` : ""}
        </span>
        <span class="times ${jogo.vencedor.id === jogo.timeB.id ? "vencedor" : "eliminado"}">
          ${jogo.timeB.name}
        </span>
      </div>
    `;
  });

  secaoEliminatorias.appendChild(bloco);
}
function exibirStatusEnvio(sucesso) {
  const status = document.createElement("p");

  status.style.cssText = `
    margin-top: 16px;
    font-size: 0.9rem;
    letter-spacing: 2px;
    text-transform: uppercase;
  `;

  if (sucesso) {
    status.style.color = "#4cff91";
    status.textContent = "Resultado registrado com sucesso na API!";
  } else {
    status.style.color = "#ff6b6b";
    status.textContent = "Falha ao registrar na API.";
  }

  secaoCampeao.appendChild(status);
}
function exibirCampeao(campeao) {
  secaoCampeao.innerHTML = `
    <h2>Campeão Mundial</h2>
    <p>${campeao.name}</p>
    <div class="faixa-paises">
      <span>Canada</span>
      <span>·</span>
      <span>Mexico</span>
      <span>·</span>
      <span>USA</span>
    </div>
  `;
}