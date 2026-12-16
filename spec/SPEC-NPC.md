# SPEC-NPC — Skill e Padrão Oficial para Criação de NPCs

Este documento define a **skill** e o **protocolo obrigatório** que o agente deve seguir sempre que o usuário solicitar a criação ou evolução de um **NPC** (morador, animal/pet, acompanhante, objeto animado ou elemento ambiental) no jogo **Pirulito - Condomínio Carpe Diem**.

> **Regra de Ouro (Aprovação Obrigatória):**
> 1. **NUNCA** iniciar a codificação, edição de arquivos ou execução de comandos de um novo NPC antes de concluir a entrevista completa.
> 2. **SEMPRE** apresentar o **Plano de Implementação** completo e **pedir aprovação explícita do usuário** antes de executar qualquer alteração.
> 3. **AGUARDAR** o "OK / Aprovado" do usuário. Só após a aprovação explícita o agente está autorizado a implementar o NPC.

---

## 1. Fluxo Obrigatório de Trabalho (Skill)

1. **Consultar os NPCs existentes** em `src/client/game/config.js` (`NPCS_BY_HOUSE` e `EXTRA_NPCS_BY_HOUSE`) e os áudios em `src/client/public/audio/` para evitar duplicidades ou conflitos de casa/posição.
2. **Aplicar o Questionário Padronizado (Seção 2)** cobrindo todos os tópicos de aparência, comportamento parado (`idle`), reação ao passar perto, interação por cliques/toques (`1x`, `5x`, `Nx`), sons/falas, animações e recompensas.
3. **Validar as Diretrizes Obrigatórias (Seção 3)** — feedback visual/sonoro nos cliques, limite/cooldown anti-farm, hitbox amigável no Mobile/Touch, balãozinho sincronizado com áudio e otimização de assets.
4. **Montar o Plano de Implementação (Seção 4)** detalhando todos os arquivos impactados, **apresentar ao usuário e solicitar aprovação explícita antes de executar qualquer alteração**.
5. **Somente após aprovação explícita do usuário**, implementar, testar (PC + touch) e publicar (`npm run publish` e validação no Docker em `http://localhost:8080`).

---

## 2. Roteiro de Perguntas Obrigatórias

Antes de montar o plano de implementação, o agente **deve perguntar e definir** com o usuário cada um dos itens abaixo:

### 2.1. Identidade, Tipo e Localização
1. **Nome do NPC:** Como ele será chamado no código, no balãozinho e em eventuais conquistas?
2. **Tipo do NPC:**
   - [ ] Morador humano principal de uma casa (`NPCS_BY_HOUSE`)
   - [ ] Morador extra ao lado de outro NPC (`EXTRA_NPCS_BY_HOUSE` com `offsetX`)
   - [ ] Animal / Pet (ex.: gato, cachorro, pássaro)
   - [ ] Acompanhante do Pirulito
   - [ ] Objeto NPC interativo/animado no cenário
   - [ ] NPC diverso / ambiental (aéreo ou de fundo, ex.: avião, meteoro, OVNI)
3. **Localização e Fases:**
   - Em qual **casa** (número 1..30) ou **posição do cenário** ele aparece?
   - Em quais **fases** estará ativo?
   - Depende de algum **clima, horário ou época festiva** específica?

### 2.2. Aparência Visual
4. **Visual do NPC (desenho procedural ou imagem/sprite):**
   - Se **procedural** (`config.js` / `renderer.js`): pele (`skin`), cabelo (`hair` / `hairStyle`), óculos (`glasses`), barba (`beard` / `beardColor`), camisa (`shirt` / `shirtBadge`), calça/bermuda (`pants` / `shorts`), calçado (`flipFlops`), porte físico (`regular`, `stocky`, `curvy`) e item na mão (`prop`).
   - Se **imagem / sprite**: qual arquivo em `src/client/public/imagens/` ou `sprites/` será usado (ou precisa ser criado/otimizado)?

### 2.3. Comportamentos e Gatilhos de Ação
5. **Comportamento parado (`Idle`):**
   - O que o NPC faz enquanto o Pirulito está longe ou parado?
   - Exemplos: respiração suave, piscar, mexer o `prop` (beber copo, segurar vassoura, balançar rabo), olhar em volta, dançar, emitir partículas ou ficar estático.
6. **Comportamento ao Pirulito passar por ele (Proximidade):**
   - Qual a distância de reação e o que acontece quando o Pirulito passa perto?
   - Exemplos: vira o rosto para o Pirulito, acena, abre balãozinho de fala, toca voz `.mp3`, ri/late/mia, entrega uma dica, afasta inimigos ou passa a acompanhar o Pirulito.
7. **Interação por Cliques / Toques (`1x`, `5x`, `Nx`):**
   - O NPC reage a cliques/toques na tela?
   - **Quantos cliques** disparam a ação especial? (ex.: **1 clique** para reação rápida, **5x cliques** para segredo/item/conquista).
   - **Qual ação especial** acontece ao atingir o número de cliques? (ex.: entrega item/arma especial, muda animação, libera conquista, joga moedas, aciona efeito especial no cenário).
   - **Feedback a cada clique:** qual retorno visual/sonoro aparece a cada clique intermediário (ex.: pulinho, brilho, tremidinha, contador `1/5..5/5`, som de clique)?
   - **Limite / Cooldown:** a ação especial acontece **1x por fase**, **1x por partida**, tem **cooldown (X segundos)** ou pode repetir livremente?

### 2.4. Falas, Balãozinho e Áudio / Efeitos Sonoros
8. **Falas e Balãozinho:**
   - Qual a **fala padrão** (`quote`) no balãozinho?
   - Há **falas alternativas** (ao passar perto, durante os cliques, ao completar 5x cliques ou após já ter ativado)?
   - Quanto tempo o balãozinho deve ficar visível? Ele acompanha sempre a reprodução do áudio?
9. **Sons e Efeitos Sonoros (SFX / Vozes + Experiência de Distância):**
   - Haverá arquivo de voz `.mp3` em `src/client/public/audio/`? (ex.: padrão `nome.mp3` e especial `nome-acao.mp3`, como `dorivaa-taco.mp3`, `dani-vassoura.mp3`, `hiago-tanque.mp3`).
   - Quais **efeitos sonoros** devem tocar em cada gatilho (ao passar perto, a cada clique, ao concluir 5x cliques, durante animação especial)?
   - **Experiência de distância no som:** o som do NPC deve variar conforme a distância do Pirulito (**mais alto conforme chega perto, mais baixo conforme se distancia**, com pan estéreo esquerda/direita indicando a direção)?

### 2.5. Animações, Recompensas e Impacto no Gameplay
10. **Animações especiais:**
    - Descrever animações específicas para: `idle`, reação à proximidade, ação especial (ex.: 5x cliques) e retorno ao estado normal.
    - Se for **acompanhante do Pirulito**, definir distância de seguimento, velocidade e se ajuda contra inimigos/objetivos.
11. **Recompensa e Impacto no Jogo:**
    - A interação concede **pontos**, **Moedas Capivara**, **vidas**, **item/arma** (temporário ou permanente), **conquista** ou **dica de fase**?
    - Há impacto no **Ranking** (`maxPlausibleScore` em `src/server/index.js`) ou no **Save** (`game_saves`)?

---

## 3. Diretrizes Obrigatórias (Checklist de Padrão do Jogo)

| # | Diretriz | Regra de Implementação |
| :-: | :--- | :--- |
| 1 | **Feedback progressivo nos cliques** | Quando o NPC exigir múltiplos cliques (ex.: `5x`), exibir feedback visual e/ou sonoro em cada clique para o jogador perceber que o NPC é interativo. |
| 2 | **Controle anti-farm (Limite / Cooldown)** | Toda ação que dê pontos, moedas, vidas ou itens deve ter regra clara de limite (1x por fase ou cooldown) para não desequilibrar o ranking. |
| 3 | **Hitbox amigável no Mobile / Touch** | Garantir área de clique/toque confortável em telas pequenas para funcionar perfeitamente nos APKs (`android:apk` e `android:hibrido`). |
| 4 | **Áudio + Balãozinho sincronizados** | Sempre que o NPC falar (áudio `.mp3`), manter também o **balãozinho de fala** legível na tela (acessibilidade e suporte quando o som estiver mutado). |
| 5 | **Preservar NPCs e regras existentes** | Não sobrescrever moradores já cadastrados sem confirmação (ex.: Casa 4 = Milena + cachorros, Casa 1 = Dorivaa, Casa 10 = Mario + Miriam, Casa 25 = Karina + Ale). |
| 6 | **Otimização de Assets** | Qualquer imagem/sprite novo adicionado deve passar por `scripts/optimize-game-assets.ps1`. |
| 7 | **Vínculo com `SPEC-Fase.md`** | Se o NPC fizer parte de uma nova fase ou alterar o **Tour do jogo**, alinhar com `spec/SPEC-Fase.md`. |
| 8 | **Experiência de distância no som (Áudio Espacial)** | Sons emitidos por NPCs no cenário (latidos, miados, barulhos ambientais ou chamados) devem usar atenuação por distância (`playPositionalSfx` em `src/client/game/audio.js`): **quanto mais perto o jogador chega, mais alto o som fica; quanto mais se distancia, mais baixo fica**, com pan estéreo esquerda/direita. |

---

## 4. Modelo do Plano de Implementação (Saída Obrigatória para Aprovação)

> **Checkpoint Obrigatório:** Ao finalizar a entrevista, **pare aqui**, apresente o plano abaixo e pergunte explicitamente: *"Você aprova este Plano de Implementação para eu iniciar a execução?"*. Não edite nenhum arquivo até receber a aprovação.

1. **Ficha Técnica do NPC** (tabela resumida com Nome, Tipo, Casa/Fases, Aparência, Comportamento Parado, Reação ao Passar, Ação por Cliques/Toques, Limite/Cooldown, Falas/Balãozinho, Áudios/SFX, Animações e Recompensa).
2. **Arquivos a Alterar / Criar:**
   - `src/client/game/config.js` — Cadastro em `NPCS_BY_HOUSE` ou `EXTRA_NPCS_BY_HOUSE` (ou configuração dedicada de NPC/item).
   - `src/client/game/engine.js` — Máquina de estados do NPC (`idle`, proximidade, contador de cliques, cooldown/limite, animações, entrega de item/conquista/pontos, balãozinho).
   - `src/client/game/renderer.js` — Desenho do NPC, `prop`, animações especiais, efeitos visuais de clique e balãozinho.
   - `src/client/game/input.js` — Detecção de clique (mouse) e toque (touch/mobile) sobre a hitbox do NPC.
   - `src/client/game/audio.js` e `src/client/public/audio/` — Carregamento e disparo das vozes `.mp3` e efeitos sonoros (SFX).
   - `src/client/game/assets.js` e `src/client/public/imagens/` — Imagens/sprites de NPC ou item especial (se aplicável).
   - `src/client/main.js` — Integração com HUD, conquista ou **Tour do jogo** (se aplicável).
3. **Validação e Publicação:**
   - Otimizar novas imagens (`scripts/optimize-game-assets.ps1`), se houver
   - Executar `npm run publish`
   - Validar no Docker (`http://localhost:8080`) testando: estado parado (`idle`), passar perto com o Pirulito, sequência de cliques (ex.: `5x`), áudio + balãozinho, cooldown/limite e toque Mobile.
