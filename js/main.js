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