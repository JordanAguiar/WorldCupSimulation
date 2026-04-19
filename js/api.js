const API_BASE = "https://development-internship-api.geopostenergy.com/WorldCup";

const GIT_USER = "JordanAguiar"; 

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