# FIFA World Cup 2026 — Simulador de Torneio

Simulador interativo da Copa do Mundo 2026 desenvolvido com HTML, CSS e JavaScript puro (Vanilla JS). O projeto consome uma API real para buscar as 32 seleções, sorteia os grupos, simula todas as fases do torneio e registra o campeão via POST na API.

---

## Demonstração

O simulador percorre todas as fases da Copa do Mundo:

- Sorteio aleatório dos 8 grupos
- Simulação da fase de grupos com tabela de classificação
- Oitavas, Quartas, Semifinal e Final
- Disputa de pênaltis em caso de empate nas eliminatórias
- Exibição do campeão e registro via API

### Tela Inicial
![Tela inicial do simulador](img/screenshot-inicio.png)

### Grupos
![Sorteio dos grupos](img/screenshot-grupos.png)

### Fase de Grupos
![Resultados da fase de grupos](img/screenshot-fase-grupos.png)

### Eliminatórias
![Eliminatórias](img/screenshot-eliminatorias.png)

### Campeão
![Campeão mundial](img/screenshot-campeao.png)

---

## Estrutura do Projeto

```
WorldCupSimulation/
├── index.html          # Estrutura principal da aplicação
├── style.css           # Estilos e tema visual
├── img/
│   └── bg-header.png   # Imagem de fundo do header
└── js/
    ├── api.js          # Requisições GET e POST para a API
    ├── sorteio.js      # Embaralhamento e distribuição dos grupos
    ├── simulacao.js    # Regras do jogo, pontuação e chaveamento
    ├── ui.js           # Funções de exibição na tela
    ├── tema.js         # Alternância entre modo claro e escuro
    └── main.js         # Ponto de entrada, orquestra todas as etapas
```

---

## Como Executar

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
```

2. Abra o arquivo `index.html` diretamente no navegador — não é necessário nenhum servidor ou instalação.

3. Clique em **"Sortear Grupos e Iniciar"** e aguarde a simulação completa.

> ⚠️ **Importante:** Para que as chamadas à API funcionem corretamente, o valor de `GIT_USER` em `js/api.js` deve estar preenchido com o seu usuário do GitHub.

---

## API

O projeto consome a API da **Katalyst/Geopost Energy**:

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/WorldCup/GetAllTeams` | Retorna as 32 seleções |
| POST | `/WorldCup/FinalResult` | Registra o resultado da final |

Todas as requisições exigem o header:
```
git-user: seu_usuario_git
```

### Exemplo de payload do POST:
```json
{
  "equipeA": "id-da-equipe-a",
  "equipeB": "id-da-equipe-b",
  "golsEquipeA": 1,
  "golsEquipeB": 1,
  "golsPenaltyTimeA": 4,
  "golsPenaltyTimeB": 3
}
```

---

## Como Funciona

### Fase de Grupos
- 32 seleções divididas aleatoriamente em 8 grupos (A–H) de 4 times
- Cada grupo realiza 3 rodadas com 2 jogos por rodada
- Todos os times se enfrentam exatamente uma vez
- Pontuação: **vitória = 3pts**, **empate = 1pt**, **derrota = 0pts**
- Critérios de desempate: pontos → saldo de gols → sorteio

### Eliminatórias
- Os 2 primeiros de cada grupo avançam para as oitavas
- Chaveamento segue o padrão oficial da FIFA
- Em caso de empate, há disputa de pênaltis
- Fases: Oitavas → Quartas → Semifinal → Final

---

## Visual

- Design inspirado na identidade visual oficial da **FIFA World Cup 2026**
- Paleta de cores: azul `#0057A8`, vermelho `#EF3340`, verde `#00A651`
- Tipografia: **Bebas Neue** (títulos) + **Inter** (texto)
- Suporte a **modo noturno** com preferência salva no navegador

---

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6+) — Vanilla, sem frameworks
- Google Fonts (Bebas Neue, Inter)
- Fetch API para requisições HTTP
- LocalStorage para persistência do tema

---

## Requisitos do Processo Seletivo Atendidos

- [x] Consumo da API para buscar as 32 seleções
- [x] Sorteio aleatório dos grupos
- [x] Simulação das partidas da fase de grupos
- [x] Contabilização de pontuação com critérios de desempate
- [x] Classificação dos 2 primeiros de cada grupo
- [x] Simulação das eliminatórias até a final
- [x] Disputa de pênaltis em caso de empate
- [x] POST do resultado final para a API
- [x] Header `git-user` em todas as requisições

---

## Autor

**Jordan Aguiar**  
GitHub: [@JordanAguiar](https://github.com/JordanAguiar)