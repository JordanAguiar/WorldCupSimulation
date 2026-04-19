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