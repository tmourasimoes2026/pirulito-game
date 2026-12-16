# SPEC-Fase — Skill e Padrão Oficial para Criação de Fases

Este documento define a **skill** e o **protocolo obrigatório** que o agente deve seguir sempre que o usuário solicitar a criação de uma nova fase no jogo **Pirulito - Condomínio Carpe Diem**.

> **Regra de Ouro (Aprovação Obrigatória):**
> 1. **NUNCA** iniciar a codificação, edição de arquivos ou execução de comandos de uma nova fase antes de concluir a entrevista completa.
> 2. **SEMPRE** apresentar o **Plano de Implementação** completo e **pedir aprovação explícita do usuário** antes de executar qualquer alteração.
> 3. **AGUARDAR** o "OK / Aprovado" do usuário. Só após a aprovação explícita o agente está autorizado a implementar a fase.

---

## 1. Fluxo Obrigatório de Trabalho (Skill)

1. **Consultar o estado atual da campanha** em `src/client/game/config.js` (`TOTAL_CAMPAIGN_STAGES` e `getStageConfig`) para exibir ao usuário a lista atual de fases numeradas.
2. **Aplicar o Questionário Padronizado (Seção 2)** cobrindo todos os tópicos obrigatórios. Caso o usuário já tenha informado alguns pontos no pedido inicial, confirmar o que já foi definido e perguntar apenas o que estiver em aberto.
3. **Validar as Diretrizes Obrigatórias (Seção 3)** — especialmente Portal/Portão final, Bar do Mazola, Fala + Balãozinho do Pedro (mostrando qual será a próxima fase), Cards de Início das Fases e Tour do Jogo.
4. **Montar o Plano de Implementação (Seção 5)** detalhando todos os arquivos que serão alterados/criados (Frontend, Backend/API, Assets/Áudio e Publicação), **apresentar ao usuário e solicitar aprovação explícita antes de executar qualquer alteração**.
5. **Somente após aprovação explícita do usuário**, implementar, testar e publicar (`npm run publish` e validação no Docker em `http://localhost:8080`).

---

## 2. Roteiro de Perguntas Obrigatórias

Antes de montar o plano de implementação, o agente **deve perguntar e definir** com o usuário cada um dos itens abaixo:

### 2.1. Identidade e Posição na Campanha
1. **Nome da fase:** Qual será o título oficial exibido no HUD e nos cards?
2. **Descrição da fase:** O que será esta fase? Qual a história, ambientação e mecânica principal?
3. **Objetivo da fase:** O que o Pirulito precisa fazer para liberar o portão/concluir a fase? (ex.: coletar itens/lixos, cumprir entregas, resolver desafio, sobreviver a um tempo, derrotar inimigos/chefão).
4. **Posição na campanha (em qual etapa ela vai entrar):**
   - Mostrar a ordem atual das fases (ex.: *"entre a Fase 2 e a Fase Halloween"*, *"após a Fase 5"*, *"como nova última fase"*).
   - Confirmar se as fases posteriores serão renumeradas.
5. **Próxima fase é de um chefão?**
   - Confirmar se a fase imediatamente seguinte será uma fase de chefão (ou se a própria nova fase terá um chefão), pois isso define alertas, ritmo e a fala do Pedro.

### 2.2. Clima, Horário e Temática Sazonal
6. **Período do dia:**
   - [ ] Dia
   - [ ] Noite
   - [ ] Entardecer (pôr do sol)
7. **Clima / Condições ambientais:**
   - [ ] Normal / Ensolarado
   - [ ] Chuva
   - [ ] Tempestade (raios e trovões)
   - [ ] Neve
   - [ ] Inverno (frio / névoa)
   - [ ] Outro (especificar)
8. **Época festiva do Brasil (se aplicável — sempre listar as opções ao usuário):**
   - [ ] Nenhuma (dia comum do condomínio)
   - [ ] Ano Novo / Réveillon (fogos, luzes douradas/brancas)
   - [ ] Carnaval (confetes, serpentinas, máscaras, marchinha)
   - [ ] Páscoa (ovos, coelhinhos, cestas)
   - [ ] Dia das Mães / Dia dos Pais
   - [ ] Festa Junina / São João (bandeirinhas, fogueira, balões, chapéu de palha)
   - [ ] Independência do Brasil — 7 de Setembro (verde e amarelo, bandeiras)
   - [ ] Dia das Crianças — 12 de Outubro (brinquedos, balões coloridos)
   - [ ] Halloween / Dia das Bruxas (abóboras, fantasmas, teias, morcegos)
   - [ ] Natal (árvores, pisca-pisca, neve/enfeites, Papai Noel)
   - [ ] Outra data comemorativa brasileira (especificar)

### 2.3. Áudio e Trilha Sonora
9. **Música de fundo e Efeito de Distância + Estéreo:**
   - Será usada uma nova faixa em `src/client/public/audio/music/` ou reutilizada/adaptada alguma trilha existente em `src/client/game/audio.js`?
   - Haverá efeitos sonoros ou falas gravadas (`.mp3` em `src/client/public/audio/`)?
   - **Efeito de distância + estéreo nos áudios:** todos os efeitos sonoros posicionais da fase devem usar `playPositionalSfx` ou loops posicionais com `StereoPannerNode` (mais alto quando perto, mais baixo quando longe, com pan esquerda/direita).

### 2.4. Casas, NPCs, Animações e Conquistas
10. **Quantas e quais casas irão aparecer na fase:**
    - Definir a quantidade/lista de casas (ex.: `PHASE_1_HOUSES` [1..13, 29, 30], `PHASE_2_HOUSES` [14..28], todas as 30 casas, ou cenário fechado sem casas).
    - **Regra padrão da Casa 4:** Se a fase incluir a **Casa 4**, já trazer automaticamente a **NPC Milena e os cachorros**.
    - **Objeto especial clicável / Conquista:**
      - Definir se terá o clique do objeto especial já existente.
      - Perguntar explicitamente se o usuário deseja **colocar outro objeto especial clicável para conquista** nesta fase (e qual será o objeto, visual, som e recompensa).
11. **Personagens NPC na tela:**
    - Quais moradores/personagens existentes (`NPCS_BY_HOUSE` / `EXTRA_NPCS_BY_HOUSE`) ou novos NPCs estarão presentes na fase?
12. **Animação de algum NPC:**
    - Algum NPC terá animação especial/customizada (acenar, dançar, pular, segurar item, reagir ao Pirulito, etc.)?
13. **NPC acompanhante do Pirulito:**
    - Haverá algum NPC que irá acompanhar o Pirulito ao longo da fase? Se sim, quem é, como se movimenta e qual a interação/benefício?
14. **Objetos NPC na tela:**
    - Quais objetos interativos ou animados ficarão no cenário (ex.: fogueira, barraca, decoração temática, móveis, equipamentos, obstáculos)?
15. **NPCs diversos na tela (elementos dinâmicos/aéreos/ambientais):**
    - Exemplos: avião, meteoro, pássaros, OVNI, balões, morcegos, fogos de artifício, drones, folhas voando, etc.

### 2.5. Jogabilidade, Balanceamento, Pontuação e Publicação
16. **Inimigos, obstáculos e tempo limite (timer):**
    - Quais inimigos/obstáculos estarão na fase (capivaras, ladrões, novos inimigos, armadilhas)?
    - A fase terá **limite de tempo** ou será sem timer?
    - Como a fase deve escalar nos 5 níveis de dificuldade (`História`, `Fácil`, `Médio`, `Difícil`, `Super Massa`)?
17. **Itens, armas e power-ups:**
    - A fase desbloqueia alguma arma ou item novo ao ser concluída?
    - Algum item especial já existente ou novo terá papel importante dentro da fase?
18. **Pontuação e bônus de conclusão:**
    - Quantos pontos cada objetivo/coleta/inimigo e a conclusão da fase devem conceder?
    - Verificar se é necessário ajustar o teto `maxPlausibleScore` no backend (`src/server/index.js`).
19. **Controles Mobile / Touch (Android):**
    - A nova fase possui algum comando extra ou clique em objeto que precise de adaptação dedicada para toque na tela (celular/tablet)?
20. **Save / Checkpoint e Publicação pós-fase:**
    - Existe algum estado extra da fase que precise ser salvo no PostgreSQL (`game_saves`)? (Lembrando: modo `História` não salva.)
    - Após aprovar e testar no **Docker local**, deseja também executar `version:bump`, `deploy:nuvem` ou regerar pacotes (`android:apk`, `android:hibrido`, `windows:setup`, etc.)?

---

## 3. Diretrizes Obrigatórias (Checklist de Padrão do Jogo)

Toda nova fase **deve obrigatoriamente** respeitar estas diretrizes:

| # | Diretriz | Regra de Implementação |
| :-: | :--- | :--- |
| 1 | **Portal / Portão no final** | Manter o portal/portão ao final da fase como marco de conclusão e transição para a próxima etapa. |
| 2 | **Bar do Mazola** | Manter o **Bar do Mazola** (`hasPostGateBar` em `src/client/game/config.js` e renderização pós-portão em `renderer.js` / `engine.js`). |
| 3 | **Fala do Pedro + Balãozinho** | - Se o usuário não definiu a fala do **Pedro**, **perguntar obrigatoriamente**.<br>- **Mostrar ao usuário qual será a próxima fase** para ajudar a definir a fala coerente do Pedro dando gancho/dica sobre o que vem a seguir.<br>- Garantir que **o Pedro fale** (áudio/voz quando disponível) **E mantenha o balãozinho de fala** visível na tela. |
| 4 | **Cards de início das fases** | Reestruturar os cards de início/história de todas as fases afetadas (numeração, títulos, textos e imagens `stageX-story-1..3.jpg` em `src/client/public/imagens/` e `src/client/main.js`). |
| 5 | **Tour do jogo** | Verificar o Tour do jogo (`tour-step-*.jpg` e etapas em `src/client/main.js` / `index.html`) para avaliar se é necessário inserir ou alterar algum passo contemplando a nova fase/mecânica. |
| 6 | **Compatibilidade Mobile / Touch** | Garantir que toda nova interação (cliques em objetos especiais, minigames ou botões extras) funcione com toque de tela no Android (`android:apk` e `android:hibrido`). |
| 7 | **Ranking e Save no PostgreSQL** | Atualizar limites de `phaseReached`, `stageNumber` e validar `maxPlausibleScore` em `src/server/index.js`, além de garantir que renumerações não quebrem saves existentes em `game_saves`. |
| 8 | **Otimização de Assets** | Sempre otimizar novas imagens/cards/backdrops usando `scripts/optimize-card-images.ps1` e `scripts/optimize-game-assets.ps1` para manter o jogo leve e o APK enxuto. |
| 9 | **Tela de atalho das fases (`Ctrl + Shift + 5`)** | Sempre que uma nova fase for criada, adicioná-la (e atualizar a ordem/numeração, se aplicável) na tela de atalho rápido das fases (`DEV_STAGE_OPTIONS` / `devStageModal` em `src/client/main.js`). |
| 10 | **Padrão de NPCs** | Para qualquer NPC novo ou com interações especiais (cliques, sons, reações), seguir também o roteiro de `spec/SPEC-NPC.md`. |
| 11 | **Cards de novidade na entrada do jogo** | Sempre que houver uma fase nova, ao jogador entrar no jogo, **exibir automaticamente os cards da nova fase** caso ele ainda não tenha visto; se já viu, não exibir novamente (controle persistido em `localStorage`). |
| 12 | **Escopo padrão: somente Web / Docker local** | Trabalhar **apenas na versão principal Web / Docker local** (`npm run publish`). **Nunca** atualizar a nuvem (`deploy:nuvem`) nem exportar para outras plataformas (Android, Windows, Mac, SNES) sem solicitação explícita do usuário. |
| 13 | **Verificação e compactação de áudios** | Sempre inspecionar o tamanho e bitrate de novos arquivos `.mp3` (música de fundo, falas e SFX) e avaliar se precisam ser compactados **mantendo a mesma qualidade perceptível** (ex.: músicas em ~96–128 kbps e falas/SFX em ~64–96 kbps mono, sem metadados/capas desnecessárias) antes de publicar. |
| 14 | **Efeito de distância + estéreo nos áudios** | Todos os sons de efeito posicionais no cenário (animais, NPCs, inimigos, objetos, portão, portal, pássaros, cachorros, máquinas/fliperama) devem aplicar **efeito de distância + estéreo nos áudios** (`playPositionalSfx` ou loops posicionais com `StereoPannerNode` em `src/client/game/audio.js`). |
| 15 | **Fidelidade ao padrão atual do jogo** | Toda construção de fases e telas de chefões **precisa seguir rigorosamente o padrão que o jogo já tem hoje**: fundos ilustrados no mesmo estilo cartoon 2D das demais fases/chefões (`boss-*.jpg`, `*-backdrop.jpg`), barra de vida única padrão (`drawBossHudBar`, sem duplicar barras nem repetir `"CHEFÃO"` no nome), HUD/títulos coerentes (sem exibir época festiva em telas que não tenham festa), animações suaves sem pisca-pisca nem cortes nas bordas, sincronia de boca exclusiva de quem está falando e controles/mecânicas consistentes com o restante do jogo. |

---

## 4. Referência da Campanha Atual (Base para Inserção)

> *Sempre conferir `src/client/game/config.js` antes de exibir ao usuário caso novas fases já tenham sido adicionadas.*

| Fase | Nome Atual | Clima / Temporada | Período | Chefão |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Jardim Europa | Normal | Dia | — |
| 2 | Jardim Juçara II | Normal (OVNI + Ladrões) | Noite | Fábio (`fabio`) |
| 3 | Jardim Europa | Inverno | Dia | — |
| 4 | Jardim Juçara II | Halloween | Noite | TomTom (`tomtom`) |
| 5 | Entrega na Portaria! | Natal | Dia | — |
| 6 | Armário de Encomendas! | Normal | Dia | — |
| 7 | Aventura no Rio! | Normal | Dia | Barba (`barba`) |
| 8 | A Casa do Rato-Aranha! | Normal | Dia | Rato-Aranha (`spiderRat`) |
| 9 | A Lareira do Luiz Felipe! | Normal | Dia | — |
| 10 | A Procura da Lua! | São João | Noite | Mingau (`mingal` — Escritório, Dia) |
| 11 | Procura Meu Gato! | Tempestade | — | — |
| 12 | Casa de Máquinas da Piscina! | Tempestade | — | — |
| 13 | Trilha de Bike na Floresta! | Normal | — | Urso Cachecol Rosa (`pinkScarfBear`) |

---

## 5. Modelo do Plano de Implementação (Saída Obrigatória para Aprovação)

> **Checkpoint Obrigatório:** Ao finalizar a entrevista, **pare aqui**, apresente o plano abaixo e pergunte explicitamente: *"Você aprova este Plano de Implementação para eu iniciar a execução?"*. Não edite nenhum arquivo até receber a aprovação.

Após coletar todas as respostas da Seção 2 e validar a Seção 3, o agente deve apresentar ao usuário um **Plano de Implementação** contendo:

1. **Resumo da Nova Fase** (tabela com Nome, Posição na campanha, Próxima fase / Chefão, Objetivo, Inimigos/Timer/Dificuldades, Itens/Power-ups, Pontuação/Bônus, Clima/Período/Festa, Casas, NPCs, Acompanhante, Objetos/Conquistas, NPCs diversos, Música, Fala do Pedro, Mobile/Touch e Save).
2. **Impacto na Ordem da Campanha** (tabela *Antes → Depois* caso haja renumeração, incluindo impacto em `game_saves`).
3. **Arquivos a Alterar / Criar:**
   - `src/client/game/config.js` — Atualizar `TOTAL_CAMPAIGN_STAGES`, `SEASON_LABELS`, `getStageConfig()`, `hasPostGateBar` (Bar do Mazola), `houseNumbers`, `bossType`, clima/horário, timer e balanceamento por dificuldade.
   - `src/client/game/engine.js` — Lógica da fase, objetivo, inimigos, itens/power-ups, Casa 4 (Milena e cachorros), NPC acompanhante, animações de NPC, objetos especiais clicáveis/conquistas, NPCs diversos, portal/portão final, fala e balãozinho do Pedro.
   - `src/client/game/input.js` — Garantir suporte teclado + **Mobile / Touch** para novas interações.
   - `src/client/game/renderer.js` — Cenário, clima (chuva/neve/tempestade/festa), iluminação (dia/noite/entardecer), objetos NPC, personagens NPC, Bar do Mazola, portal final e balãozinho do Pedro.
   - `src/client/game/audio.js` e `src/client/public/audio/` — Música de fundo, efeitos sonoros e falas (incluindo Pedro), verificando tamanho/bitrate e compactando sem perda perceptível de qualidade quando necessário.
   - `src/client/game/assets.js` e `src/client/public/imagens/` — Backdrops, sprites, objetos especiais e cards de história (`story-1..3.jpg`), passando por `scripts/optimize-card-images.ps1` / `scripts/optimize-game-assets.ps1`.
   - `src/client/main.js` e `src/client/index.html` — Reestruturação dos cards de início das fases, HUD, **inclusão da nova fase na tela de atalho rápido (`DEV_STAGE_OPTIONS` / `devStageModal` — `Ctrl + Shift + 5`)**, overlay de conclusão e revisão do **Tour do jogo**.
   - `src/server/index.js` (e `src/server/db.js`, se houver novo campo de save) — Atualizar limite máximo de `phaseReached` (`/api/ranking`), `stageNumber` (`/api/save`) e validar `maxPlausibleScore`.
4. **Validação e Publicação:**
   - Executar otimização de imagens novas (`scripts/optimize-card-images.ps1` / `scripts/optimize-game-assets.ps1`)
   - Executar `npm run publish`
   - Reiniciar/validar container Docker (`http://localhost:8080`)
   - Testar abertura pela **tela de atalho das fases (`Ctrl + Shift + 5`)**, início da fase, cards, Tour, fala/balãozinho do Pedro, Bar do Mazola, portal final, controles touch e salvamento/ranking no PostgreSQL
   - Opcional (conforme definido na entrevista): `npm run version:bump`, `npm run deploy:nuvem` e rebuild de pacotes (`android:apk`, `android:hibrido`, `windows:setup`, etc.).
