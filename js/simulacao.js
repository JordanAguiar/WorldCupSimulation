function simularPartida(timeA, timeB) {
  // Gera gols aleatórios entre 0 e 5 para cada time
  const golsA = Math.floor(Math.random() * 6);
  const golsB = Math.floor(Math.random() * 6);

  return { golsA, golsB };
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