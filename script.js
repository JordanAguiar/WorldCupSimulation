const GIT_USER = "https://github.com/JordanAguiar"; 

const API_BASE = "https://development-internship-api.geopostenergy.com/WorldCup";

// Referências aos elementos HTML
const btnIniciar = document.getElementById("btn-iniciar");
const secaoGrupos = document.getElementById("grupos");
const secaoFaseGrupos = document.getElementById("fase-grupos");
const secaoEliminatorias = document.getElementById("eliminatorias");
const secaoCampeao = document.getElementById("campeao");

// Quando o botão for clicado, inicia tudo
btnIniciar.addEventListener("click", iniciar);

async function iniciar() {
  btnIniciar.disabled = true;
  btnIniciar.textContent = "Carregando...";

  secaoGrupos.innerHTML = "";
  secaoFaseGrupos.innerHTML = "";
  secaoEliminatorias.innerHTML = "";
  secaoCampeao.innerHTML = "";

  // Mostra as abas
  document.getElementById("abas").style.display = "flex";
  inicializarAbas();

  try {
    // ── Grupos ──
    const selecoes = await buscarSelecoes();
    const grupos = sortearGrupos(selecoes);
    exibirGrupos(grupos);
    navegarParaAba("grupos"); // vai para aba grupos

    // ── Fase de Grupos ──
    const resultadosGrupos = simularFaseGrupos(grupos);
    exibirFaseGrupos(resultadosGrupos, grupos);

    // ── Eliminatórias ──
    secaoEliminatorias.innerHTML = `<h2>Eliminatórias</h2>`;
    const classificados = pegarClassificados(grupos);
    const oitavas = montarOitavas(classificados);
    const resultadosOitavas = simularFase(oitavas);
    exibirFaseEliminatoria("— Oitavas de Final", resultadosOitavas);

    const quartas = montarProximaFase(resultadosOitavas);
    const resultadosQuartas = simularFase(quartas);
    exibirFaseEliminatoria("— Quartas de Final", resultadosQuartas);

    const semi = montarProximaFase(resultadosQuartas);
    const resultadosSemi = simularFase(semi);
    exibirFaseEliminatoria("— Semifinal", resultadosSemi);

    const final = montarProximaFase(resultadosSemi);
    const resultadoFinal = simularFase(final);
    exibirFaseEliminatoria("— Final", resultadoFinal);

    // ── Campeão ──
    const campeao = resultadoFinal[0].vencedor;
    exibirCampeao(campeao);

    // ── POST para API ──
    try {
      await enviarResultadoFinal(resultadoFinal);
      exibirStatusEnvio(true);
    } catch (erroEnvio) {
      console.error("Erro ao enviar resultado:", erroEnvio);
      exibirStatusEnvio(false);
    }

    // Navega automaticamente para o campeão no final
    navegarParaAba("grupos");

    btnIniciar.textContent = "Simular Novamente";
    btnIniciar.disabled = false;

  } catch (erro) {
    console.error("Erro:", erro);
    btnIniciar.textContent = "Erro ao carregar. Tente novamente.";
    btnIniciar.disabled = false;
  }
}
async function buscarSelecoes() {
  // Faz a requisição GET para a API
  const resposta = await fetch(`${API_BASE}/GetAllTeams`, {
    method: "GET",
    headers: {
      "git-user": GIT_USER  // header obrigatório exigido pela API
    }
  });

  // Converte a resposta para JSON
  const selecoes = await resposta.json();

  return selecoes;
}
function embaralhar(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function sortearGrupos(selecoes) {
  const nomes = ["A", "B", "C", "D", "E", "F", "G", "H"];

  // Embaralha as 32 seleções
  const embaralhadas = embaralhar([...selecoes]); // [...selecoes] cria uma cópia

  const grupos = {};

  // Divide em 8 grupos de 4
  nomes.forEach((nome, i) => {
    grupos[nome] = embaralhadas.slice(i * 4, i * 4 + 4).map(selecao => ({
      ...selecao,        // mantém todos os dados originais da seleção
      pontos: 0,
      golsPro: 0,
      golsContra: 0,
      saldoGols: 0
    }));
  });

  return grupos;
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
function simularPartida(timeA, timeB) {
  // Gera gols aleatórios entre 0 e 5 para cada time
  const golsA = Math.floor(Math.random() * 6);
  const golsB = Math.floor(Math.random() * 6);

  return { golsA, golsB };
}
function atualizarPontuacao(timeA, timeB, golsA, golsB) {
  // Atualiza gols
  timeA.golsPro += golsA;
  timeA.golsContra += golsB;
  timeB.golsPro += golsB;
  timeB.golsContra += golsA;

  // Atualiza saldo
  timeA.saldoGols = timeA.golsPro - timeA.golsContra;
  timeB.saldoGols = timeB.golsPro - timeB.golsContra;

  // Atualiza pontos
  if (golsA > golsB) {
    timeA.pontos += 3; // vitória do A
  } else if (golsB > golsA) {
    timeB.pontos += 3; // vitória do B
  } else {
    timeA.pontos += 1; // empate
    timeB.pontos += 1;
  }
}
function simularFaseGrupos(grupos) {
  // Define quais pares se enfrentam em cada rodada
  const confrontos = [
    [0, 1, 2, 3], // rodada 1: 0v1 e 2v3
    [0, 2, 1, 3], // rodada 2: 0v2 e 1v3
    [0, 3, 1, 2]  // rodada 3: 0v3 e 1v2
  ];

  const resultadosPorGrupo = {};

  Object.entries(grupos).forEach(([nomeGrupo, times]) => {
    const rodadas = [];

    confrontos.forEach((conf, i) => {
      const timeA1 = times[conf[0]];
      const timeB1 = times[conf[1]];
      const timeA2 = times[conf[2]];
      const timeB2 = times[conf[3]];

      // Simula os dois jogos da rodada
      const jogo1 = simularPartida(timeA1, timeB1);
      const jogo2 = simularPartida(timeA2, timeB2);

      // Atualiza pontuação de cada time
      atualizarPontuacao(timeA1, timeB1, jogo1.golsA, jogo1.golsB);
      atualizarPontuacao(timeA2, timeB2, jogo2.golsA, jogo2.golsB);

      rodadas.push({
        numero: i + 1,
        jogos: [
          { timeA: timeA1, timeB: timeB1, ...jogo1 },
          { timeA: timeA2, timeB: timeB2, ...jogo2 }
        ]
      });
    });

    resultadosPorGrupo[nomeGrupo] = rodadas;
  });

  return resultadosPorGrupo;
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
            <span class="resultado">${vencedor === "Empate" ? "🤝 Empate" : `✅ ${vencedor}`}</span>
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
              <td>${i < 2 ? "✅" : "❌"} ${t.name}</td>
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

function pegarClassificados(grupos) {
  const classificados = {};

  Object.entries(grupos).forEach(([nomeGrupo, times]) => {
    // Ordena pelos critérios: pontos > saldo de gols > sorteio
    const ordenados = [...times].sort((a, b) => {
      if (b.pontos !== a.pontos) return b.pontos - a.pontos;
      if (b.saldoGols !== a.saldoGols) return b.saldoGols - a.saldoGols;
      return Math.random() - 0.5;
    });

    // Guarda 1º e 2º lugar de cada grupo
    classificados[nomeGrupo] = {
      primeiro: ordenados[0],
      segundo: ordenados[1]
    };
  });

  return classificados;
}
function montarOitavas(classificados) {
  return [
    // Lado esquerdo do chaveamento
    { timeA: classificados["A"].primeiro, timeB: classificados["B"].segundo },
    { timeA: classificados["C"].primeiro, timeB: classificados["D"].segundo },
    { timeA: classificados["E"].primeiro, timeB: classificados["F"].segundo },
    { timeA: classificados["G"].primeiro, timeB: classificados["H"].segundo },
    // Lado direito do chaveamento
    { timeA: classificados["B"].primeiro, timeB: classificados["A"].segundo },
    { timeA: classificados["D"].primeiro, timeB: classificados["C"].segundo },
    { timeA: classificados["F"].primeiro, timeB: classificados["E"].segundo },
    { timeA: classificados["H"].primeiro, timeB: classificados["G"].segundo },
  ];
}
function simularPenaltis() {
  // Cada time bate entre 3 e 5 pênaltis
  let golsA = 0;
  let golsB = 0;

  // Simula até sair um vencedor (mínimo 3 cobranças cada)
  for (let i = 0; i < 5; i++) {
    if (Math.random() > 0.4) golsA++; // 60% de chance de converter
    if (Math.random() > 0.4) golsB++;
  }

  // Se ainda empatado, continua até desempatar
  while (golsA === golsB) {
    if (Math.random() > 0.4) golsA++;
    if (Math.random() > 0.4) golsB++;
  }

  return { golsA, golsB };
}
function simularPartidaEliminatoria(timeA, timeB) {
  const golsA = Math.floor(Math.random() * 6);
  const golsB = Math.floor(Math.random() * 6);

  let vencedor;
  let penaltis = null;

  if (golsA > golsB) {
    vencedor = timeA;
  } else if (golsB > golsA) {
    vencedor = timeB;
  } else {
    // Empate — vai para pênaltis
    penaltis = simularPenaltis();
    vencedor = penaltis.golsA > penaltis.golsB ? timeA : timeB;
  }

  return { golsA, golsB, vencedor, penaltis };
}
function simularFase(partidas) {
  return partidas.map(({ timeA, timeB }) => {
    const resultado = simularPartidaEliminatoria(timeA, timeB);
    return {
      timeA,
      timeB,
      ...resultado
    };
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
function montarProximaFase(resultadosFaseAnterior) {
  const proximaFase = [];

  // Pega os vencedores de 2 em 2 e forma novos confrontos
  for (let i = 0; i < resultadosFaseAnterior.length; i += 2) {
    proximaFase.push({
      timeA: resultadosFaseAnterior[i].vencedor,
      timeB: resultadosFaseAnterior[i + 1].vencedor
    });
  }

  return proximaFase;
}
function exibirCampeao(campeao) {
  secaoCampeao.innerHTML = `
    <span class="trofeu">🏆</span>
    <h2>CAMPEÃO MUNDIAL</h2>
    <p>${campeao.name}</p>
    <p style="font-size: 1rem; color: #8ab4f8; margin-top: 12px; letter-spacing: 2px;">
      WORLD CUP 2026
    </p>
  `;
}
async function enviarResultadoFinal(resultadoFinal) {
  const jogo = resultadoFinal[0];

  // Monta o objeto no formato exigido pela API
  const payload = {
    equipeA: jogo.timeA.id,
    equipeB: jogo.timeB.id,
    golsEquipeA: jogo.golsA,
    golsEquipeB: jogo.golsB,
    golsPenaltyTimeA: jogo.penaltis ? jogo.penaltis.golsA : 0,
    golsPenaltyTimeB: jogo.penaltis ? jogo.penaltis.golsB : 0
  };

  console.log("Enviando resultado:", payload);

  const resposta = await fetch(`${API_BASE}/FinalResult`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "git-user": GIT_USER
    },
    body: JSON.stringify(payload)
  });

  // Verifica se a API aceitou
  if (!resposta.ok) {
    throw new Error(`Erro ao enviar resultado: ${resposta.status}`);
  }

  const retorno = await resposta.json();
  console.log("Resposta da API:", retorno);

  return retorno;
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
function inicializarAbas() {
  const abas = document.querySelectorAll(".aba");

  abas.forEach(aba => {
    aba.addEventListener("click", () => {
      // Remove ativa de todas as abas e conteúdos
      document.querySelectorAll(".aba").forEach(a => a.classList.remove("ativa"));
      document.querySelectorAll(".aba-conteudo").forEach(c => c.classList.remove("ativa"));

      // Ativa a aba clicada e seu conteúdo
      aba.classList.add("ativa");
      document.getElementById(aba.dataset.aba).classList.add("ativa");
    });
  });
}

function navegarParaAba(id) {
  document.querySelectorAll(".aba").forEach(a => a.classList.remove("ativa"));
  document.querySelectorAll(".aba-conteudo").forEach(c => c.classList.remove("ativa"));

  document.querySelector(`.aba[data-aba="${id}"]`).classList.add("ativa");
  document.getElementById(id).classList.add("ativa");

  // Scrolla suavemente para o topo
  window.scrollTo({ top: 0, behavior: "smooth" });
}