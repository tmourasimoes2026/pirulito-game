# SPEC — Pirulito Game

> Documento de especificação do jogo **Pirulito** (2D Web responsivo).

---

## 1. Conceito & Gênero

- **Título:** Pirulito — Condomínio Carpe Diem Village
- **Premissa:** Um jogo 2D bem-humorado estrelado por **Pirulito**, responsável por recolher o lixo das lixeiras das **30 casas** de um condomínio residencial, cumprimentando (e ouvindo risadas de) moradores conhecidos enquanto enfrenta capivaras e ladrões de carteira.
- **Gênero:** Plataforma / Arcade 2D (Side-Scroller — visão lateral com pulo, coleta por clique/toque e eliminação de inimigos por duplo clique/toque).
- **Estilo visual:** **Cartoon 2D colorido** e vibrante.

---

## 2. Plataforma & Requisitos Técnicos

- **Plataforma:** Web (HTML5 / Navegador).
- **Responsividade obrigatória:** Layout, escala e controles adaptados para:
  - **Desktop** (mouse e teclado)
  - **Tablet** (touch em paisagem ou retrato)
  - **Mobile** (touch em telas menores)
- **Organização de arquivos:**
  - Raiz do projeto: `SPEC.md`, `docker-compose.yml`, `.env.example` (credenciais reais em `.env` fora do Git) e configurações do projeto.
  - Pasta `src/`: todo o código-fonte desenvolvido do jogo (frontend + API leve de persistência).
  - Pasta `material/`: fotos de referência, simulação da fase e imagens/sprites renderizados do jogo.
  - Pasta `external/pirulito/`: destino final dos arquivos prontos/publicados do jogo para execução no container `game-carpe` (bind mount `/external`).
  - Pasta `external/base/`: pasta de persistência dos dados do container PostgreSQL.

---

## 3. Personagem Principal — Pirulito

- **Nome:** Pirulito
- **Referência fotográfica:** `material/pirulito-ref.jpg`
- **Características visuais (Cartoon 2D colorido):**
  - Homem de óculos com armação escura retangular
  - Cabelo curto castanho/grisalho
  - Camiseta azul-marinho
  - Cordão (lanyard) preto no pescoço com chaveiro
  - Cinto preto e calça cargo/tática preta
- **Animações de ação:**
  - **Lixeira:** estende a **mão** para pegar o lixo.
  - **Capivara:** usa o **pé (chute)** para converter a capivara em anjo.
  - **Ladrão de Carteira:** usa um **porrete preto** para bater no ladrão e mandá-lo como diabinho.

---

## 4. Cenário — O Condomínio (30 Casas)

- **Referências fotográficas:**
  - Vista aérea do condomínio: `material/condominio-ref.jpg`
  - Fachada / frente das casas: `material/casa-frente-ref.jpg`
  - Simulações visuais geradas:
    - Fase 1 (Dia): `material/simulacao-fase1.jpg`
    - Fase 1 (Noite): `material/simulacao-fase1-noite.jpg`
    - Fase 1 (Natal): `material/simulacao-fase1-natal.jpg`
    - Fase 2 (Dia): `material/simulacao-fase2-dia.jpg`
    - Fase 2 (Inverno): `material/simulacao-fase2-inverno.jpg`
    - Fase 2 (Halloween): `material/simulacao-fase2-halloween.jpg`
- **Elementos do cenário:**
  - **Fundo:** Céu azul vibrante com nuvens estilizadas em cartoon atrás das casas e vegetação/árvores ao fundo.
  - **Frente das casas (30 casas no condomínio):** Casas térreas modernas brancas (platibanda reta), recorte/parede revestida em madeira, porta escura, pergolado metálico preto na garagem/frente, jardim frontal aberto com grama, pisantes de concreto, arbustos e plantas ornamentais, com placa numérica da casa e lixeira na frente.
  - **Rua e calçada:** Pavimentação em paver claro (bege/cinza) com sarjeta/meio-fio baixo.
  - **Áreas comuns de destaque:** Portaria/entrada, área comum branca e quadra de saibro (terracota) ao longo do condomínio.
- **Perspectiva:** Visão lateral 2D (Side-Scroller).

---

## 5. Jogabilidade & Controles

### Controles Joystick Virtual (Mobile & Tablet) e Mouse/Teclado (Desktop)

- **Lado Esquerdo (D-Pad em cruz com 4 setas):**
  - `◀` / `▶`: andar para esquerda / direita.
  - `▲`: **pular** (funciona com multi-touch junto com `◀`/`▶`).
  - `▼` (ou `↓` no teclado): **Pirulito solta um pum** (limite de **5 puns por fase**, recarregados a cada nova fase); NPCs próximos colocam a **mão na cara** e falam *"Meu Deus!!!"*, **Capivaras e Ladrões** próximos fazem cara de arrepio, saem correndo, **desmaiam** e viram Anjo / Diabinho, e **também acerta/mata os Chefões (Fábio e TomTom)**!
- **Lado Direito (3 botões de ação):**
  - **Botão 1 (✋ Mãozinha):** pega o lixo da lixeira próxima (ou fala com o morador próximo).
  - **Botão 2 (🦶 Pé):** dá o chute para bater na **Capivara** próxima (vira Capivara Anjo → sobe para o céu → Moeda da Capivara).
  - **Botão 3 (Porrete Preto):** bate no **Ladrão de Carteira** (vira Diabinho → desce na tela → Moeda do Ladrão Preso) ou no **Chefão Fábio**.
- **Toque / clique direto nos objetos:** continua funcionando em paralelo (lixeiras, inimigos, Chefão Fábio e NPCs).

### Controles Adicionais no Desktop

- `←` / `→`: andar para esquerda / direita.
- `↑`: pular (segurando `↑` + `→` ou `↑` + `←`, pula para a direita ou esquerda).
- `↓`: Pirulito solta um pum.
- `Q`: aciona o botão **✋ Mãozinha** (pega lixo da lixeira próxima ou fala com morador próximo).
- `W`: aciona o botão **🦶 Pé** (chute na Capivara ou nos Chefões Fábio/TomTom próximos).
- `E`: aciona o botão **Porrete Preto** (bate no Ladrão de Carteira ou nos Chefões Fábio/TomTom próximos).
- `ESC`: pausa o jogo com opção de salvar de onde parou.
- Touch/Mouse continua funcionando em paralelo no celular e tablet.

### Regras de Vidas e Dano

- O Pirulito começa com **20 vidas** (exibidas no HUD no formato `❤️ X 20`) e ganha **+1 vida extra** ao concluir cada fase.
- Para recolher o lixo da lixeira ou eliminar Capivaras/Ladrões com duplo clique, o Pirulito precisa **chegar perto** (sem necessidade de pular; o pulo continua livre via `Espaço` ou toque na tela para saltar sobre capivaras).
- Ao encostar em um inimigo (Capivara ou Ladrão de Carteira):
  - **Perde 1 vida** (de 3).
  - **Permanece onde parou** (não volta para o início da fase).
  - Ganha uma **auréola de anjo** de proteção (invulnerabilidade) por **5 segundos** para conseguir se afastar do inimigo.
- Ao perder todas as 20 vidas: **Game Over** (com opção de tentar novamente).

---

## 6. Elementos do Jogo

### Lixeiras nas Casas

- Posicionadas em frente às casas do condomínio (numeradas).
- **Estado sujo (pendente de coleta):** As lixeiras devem aparecer **sujas**, com manchas/sacos acumulados e **efeito animado de cheiro ruim saindo** (ondas/fumaça esverdeada subindo e mosquinhas cartoon ao redor).
- **Estado coletado:** Ao clicar/tocar na lixeira para o Pirulito recolher o lixo, o cheiro ruim some e a lixeira fica **limpa e fechada** com brilho de confirmação, somando pontos/progresso da fase.

### Inimigos

1. **Capivaras (Fase 1 e condomínio):**
   - Circulam pela rua como inimigos.
   - **Duplo clique/toque:** Vira **Capivara Anjo** → sobe para o céu → ganha **Moeda da Capivara**.
2. **Ladrões de Carteira (Fase 2):**
   - Inimigos introduzidos na Fase 2.
   - **Duplo clique/toque:** Vira **Diabinho** → desce para fora da tela → ganha **Moeda do Ladrão Preso**.

### NPCs — Moradores das Casas

Quando o Pirulito passa em frente a um morador, o NPC **dá risada** (`Hahaha!` + efeito sonoro). Se o Pirulito chegar próximo e o jogador **clicar/tocar no morador** ou apertar **`Espaço`**, o morador fala sua frase personalizada:

|    Casa     | Morador (NPC) | Aparência / Referência                                                                                                        | Fala interativa                          | Fase   |
| :---------: | :------------ | :---------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------- | :----- |
| **Casa 1**  | **Dorival**   | Senhor moreno de óculos                                                                                                       | *"Bora jogar uma sinuca!!!"*             | Fase 1 |
| **Casa 4**  | **Milena**    | Baseada na foto `material/npc-milena-ref.png` (mulher sorridente, cabelo ondulado com mechas loiras, brincos grandes)         | *"Oi gatinho!!"*                         | Fase 1 |
| **Casa 30** | **Thiago**    | Homem loiro escuro + **Pitbull branca (Mel)** deitada no gramado piscando                                                     | *"Cadê a barriguinha da Mel?"* (fala em áudio masculino `pt-BR` ao passar na frente!) | Fase 1 |
| **Casa 14** | **Dani**      | Baseada na foto `material/npc-dani-ref.png` (segurando prato de artesanato) + **SUV preto (Ford Bronco Sport)** na garagem (`material/carro-dani-ref.png`) | *"Eu sou artesã!!!!"* (fala em áudio feminino `pt-BR` somente em jogo ao apertar a Mãozinha `Q`/✋ ou clicar nela!) | Fase 2 |
| **Casa 15** | **Agnello**   | Baseado na foto `material/npc-agnello-ref.png` (polo amarela clara, segurando copo de banana com cerveja e canudinho)         | *"Bora para Bistrô!!!"* (fala em áudio `pt-BR` na 1ª vez que passa + entrega lata de cerveja que Pirulito segura até apertar `Q`/✋ para arremessar — mata Capivara e Ladrão!) | Fase 2 |
| **Casa 17** | **Renato**    | Homem careca segurando saco de salgadinho na mão                                                                              | *"Fiz mais biscoitos caramelizados."* (entrega saco de salgadinho que Pirulito segura até apertar `Q`/✋ para arremessar — mata Capivara e Ladrão!) | Fase 2 |
| **Casa 25** | **Karina**    | Mulher gordinha loira (personagem cartoon criado a partir da descrição)                                                       | *"Uall Pirulito"*                        | Fase 2 |

---

## 7. Fases, Progressão Infinita (Estilo Atari) & Pontuação

- **Total do condomínio:** 30 casas.
- **Estrutura sem fim (Arcade / Atari):** O jogo **não tem tela de fim definitivo** — ao concluir uma fase, o jogador avança continuamente em ciclos crescentes de dificuldade, acumulando pontuação para disputar o **Ranking de Jogadores**.
- **Fases base (que se repetem em ciclos com dificuldade crescente):**
  - **Fase 1 — Jardim Europa (Primeira Rua):**
    - Casas em destaque com moradores: **Casa 1 (Dorival)**, **Casa 4 (Milena)** e **Casa 30 (Thiago)**.
    - Inimigos principais: **Capivaras**.
    - Moeda especial: **Moeda da Capivara**.
  - **Fase 2 — Jardim Juçara II (Primeira Rua):**
    - **Período inicial:** Sempre começa **à noite** (céu estrelado, lua e luzes das casas acesas).
    - Casas em destaque com moradores: **Casa 25 (Karina)**, **Casa 14 (Dani)**, **Casa 15 (Agnello)** e **Casa 17 (Renato)**.
    - Inimigos introduzidos: **Ladrões de Carteira** (além das Capivaras).
    - Moeda especial: **Moeda do Ladrão Preso** e **Moeda da Capivara**.
    - **Chefão Final — Fábio (Salão de Festas):** Ao terminar as lixeiras da Fase 2 (e ciclos pares), o jogo entra no cenário do **Salão de Festas** (mesas, cadeiras, bandeirinhas e cozinha gourmet ao fundo). O **Chefão Fábio** (moreno, fortinho, careca, vesgo, usando camisa branca apertada, calça jeans e sapato preto) entra falando *"HAHAHA, eu não vou entregar o salão de festa kkkkk, venha me pegar!"*. O Pirulito precisa acertar **5 golpes** com o porrete preto para derrotá-lo e ganhar um grande bônus de pontos!
    - **Segundo Chefão — TomTom (Área da Piscina + NPC Rodolfo):** Após passar novamente mais duas fases (final da Fase 4 e ciclos ímpares), surge o **Chefão TomTom** no cenário de fundo de casa com **piscina e gramado em volta**. Armado com um **balde de cloro de piscina**, ele joga **canecas de cloro** que o Pirulito precisa **pular** para desviar. Atrás fica o **NPC Rodolfo** (baseado em `material/npc-rodolfo-ref.png`) torcendo (*"Pega ele, Pirulito!!"*, *"Acaba com ele!!"*). Ao derrotar o TomTom com **5 golpes**, Rodolfo corre, **dá um abraço no Pirulito** e diz *"Obrigado fofucho!!!"*.
  - **Fase 5 — Entrega na Portaria (após derrotar o Chefão TomTom):**
    - Atravessa o **condomínio inteiro** (todas as 30 casas: Fase 1 + Fase 2 juntas) até a **Portaria** dentro de um **tempo determinado** (cronômetro regressivo no HUD).
    - **Sem capivaras e sem ladrões:** os obstáculos são **bolas quicando** (pular com `↑`/`▲`), **crianças de bicicleta** (parar usando a **mãozinha `Q`/✋**) e **4 vacas malhadas** distribuídas durante o trajeto até a Portaria (pular ou afastar com a mãozinha).
    - **Objetivo:** chegar à **Portaria** e pegar o **pacote amarelo com etiqueta do destinatário** antes do tempo acabar.
  - **Fase 6 — Aventura no Rio (após a Fase da Encomenda):**
    - **Referência do cenário:** `material/rio-ref.jpg` (rio de fundo do Condomínio Carpe Diem Village, cercado por mata verde, pedras no leito e morros/condomínio ao fundo).
    - **História de abertura (sequência ilustrada):** Mostra o Pirulito descendo para o rio com seu caiaque chamando o Rodolfo, e o Rodolfo alertando que tem **jacarés e cobras** no rio.
    - **Jogabilidade no caiaque:** Pirulito e Rodolfo navegam juntos pelo rio (**pulo desativado nessa fase**; setas movem o caiaque na água), desviando de **pedras de obstáculo** e passando por **patos de rio pacíficos** (que não causam dano e fazem som de pato `"Quá quá!"`).
      - **Botão ✋ Mãozinha (`Q`):** pega as **pedras de ouro** na água e **faz remar mais rápido**!
      - **Botão Porrete Preto (`E`):** mata **Jacarés** e **Cobras** no rio.
      - **Objetivo:** coletar **30 pedras de ouro** distribuídas aleatoriamente na água.
    - **Chefão da Fase do Rio — Barba:** Ao coletar as 30 pedras de ouro, surge o **Chefão Barba** (homem fortinho, calvo, barba preta, boné de construtora, camiseta branca escrita **"BARBA"**, camisa azul aberta por cima, calça jeans e tênis preto). Derrotando-o com **5 golpes**, avança para a Fase 7!
  - **Fase 7 — Trilha de Bike na Floresta (após a Fase do Rio):**
    - **História de abertura ilustrada (3 telas):** Pirulito entra na trilha da floresta com sua **bike amarela de rodas pretas** em busca dos **30 diamantes**.
    - **Jogabilidade na trilha:** Pirulito pedala a bike amarela de rodas pretas pela trilha de terra na floresta (pulo ativo para saltar obstáculos).
      - **Objetivo:** coletar **30 diamantes** com a **Mãozinha (`Q`/✋)** (contador `💎 0/30` no topo da tela).
      - **Obstáculos aleatórios:** **buracos** na trilha e **pedras** (pular para desviar).
      - **Corujas pacíficas:** ficam nas árvores da floresta, não causam dano e fazem **som de coruja** (`"Uhuuu! 🦉"`).
      - **Inimigos:** **Ratos**, **Ursos** e **Véios do Saco** — podem ser derrotados com **Porrete (`E`)**, **Pé (`W`)** ou **Pum (`↓`/`▼`)**.
    - **Chefão da Fase 7 — Urso Grande de Cachecol Rosa (dentro de uma Caverna):** Ao coletar os 30 diamantes, a luta acontece dentro de uma **caverna** contra um **Urso Grande usando cachecol rosa**. Pode ser golpeado com **Mão (`Q`), Pé (`W`), Porrete (`E`) ou Pum (`↓`)** (**5 golpes** para vencer). Ao derrotá-lo, o jogo **volta para a Fase 1 (Jardim Europa)** com maior dificuldade, reiniciando todo o loop!
- **Aumento progressivo de dificuldade (Fase 3, 4, 5... / Ciclos):**
  - A cada nova fase/ciclo completado, o jogo aumenta gradualmente:
    - Quantidade e frequência de **Capivaras** e **Ladrões de Carteira**
    - Velocidade dos inimigos
    - Quantidade de lixeiras/desafios no percurso
    - Bônus de pontuação proporcional ao nível atual
- **Ciclo de Tempo (Dia e Noite):**
  - O jogo possui passagem de tempo dinâmica: há momentos em que o cenário fica **de dia** (céu azul ensolarado — na Fase 2 de dia passam **aviões** no céu com rastro branco), **entardecer** e **à noite** (céu noturno estrelado com lua, janelas iluminadas e **cometas** riscando o céu periodicamente em qualquer fase).
- **Eventos Sazonais (a cada 3x que completar as duas fases):**
  - Ao completar **3 ciclos das duas fases** (Jardim Europa + Jardim Juçara II), o jogo ativa épocas temáticas rotativas (**Natal**, **Inverno**, **Halloween**) que **climatizam todo o cenário, o Pirulito, os inimigos e os NPCs moradores**:
    - **Natal:** Pirulito usando **chapéu de Papai Noel**, casas com luzes/pisca-pisca e guirlandas, capivaras/ladrões e NPCs com gorros natalinos, clima festivo com brilhos/neve leve.
    - **Inverno:** Paleta fria/céu de inverno, flocos/neblina leve, Pirulito, inimigos e NPCs usando toucas e cachecóis.
    - **Halloween:** Noite temática com lua cheia, abóboras e teias nas casas, morcegos no céu, Pirulito, inimigos e NPCs com acessórios de Halloween (chapéu de bruxo, capas, etc.).
- **Pontuação:**
  - Coletar lixo de lixeira: soma pontos
  - Transformar Capivara em Anjo (duplo clique/toque): soma **Moeda da Capivara** + pontos
  - Transformar Ladrão de Carteira em Diabinho (duplo clique/toque): soma **Moeda do Ladrão Preso** + pontos
  - Concluir fase: bônus de fase

---

## 8. Telas, HUD, Ranking & Áudio

### Telas & HUD

- **Tela Inicial:**
  - Título "Pirulito — Condomínio Carpe Diem Village" com ícone **`📖`** ao lado para abrir o **Guia de Fases, Chefões & Macetes**
  - **Tutorial interativo de 3 passos ("Como Jogar")** exibido automaticamente na primeira vez (com acesso permanente pelo botão `❓ Como Jogar`)
  - **Atalho Dev (`Ctrl + Shift + 5`):** abre seletor rápido para pular diretamente para qualquer fase, chefão ou clima sazonal durante testes/desenvolvimento
  - **Campo obrigatório para informar o Nome do Jogador** antes de iniciar a partida
  - Botões **Novo Jogo**, **Continuar de onde parou** (quando houver save), **Ranking** e **Como Jogar**
- **HUD em jogo (responsivo):**
  - Nome do jogador e Vidas (`❤️ X 20`)
  - Fase / Nível atual (ex.: `Fase 1: Jardim Europa`, `Fase 2: Jardim Juçara II`, `Fase 3: Jardim Europa II`...)
  - Pontuação total (Score)
  - Contador de lixeiras recolhidas na fase
  - Contador de **Moedas da Capivara** e **Moedas do Ladrão Preso**
  - Botão de Pause e botão de Mute/Áudio
- **Tela de Transição de Fase (Zelador Pedro):** Ao concluir a fase **Jardim Europa** (indo para **Jardim Juçara II**), o **Zelador Pedro** de **macacão azul** entra andando na tela com balão de fala se apresentando e avisando que a próxima fase será em uma **rua super perigosa** e que é preciso **tomar conta da carteira**. Ao concluir **Jardim Juçara II** (após o chefão), avança diretamente para o próximo ciclo com bônus e +1 vida extra.
- **Tela Final (Game Over) & Ranking de Jogadores:**
  - Exibida quando o jogador perde todas as vidas.
  - Registra automaticamente o resultado do jogador no banco **PostgreSQL** (via API do container `game-carpe`), mantendo **apenas 1 linha por jogador sempre com sua maior pontuação**, ordenado por maior pontuação (posição, nome do jogador, pontos, moedas da capivara, moedas do ladrão preso e fase alcançada).
  - Botão **Jogar Novamente** (com o mesmo nome ou trocando de jogador).

### Música & Efeitos Sonoros (FX)

- **Música de fundo (por fase e clima):**
  - **Fase 1 (Jardim Europa):** Trilha divertida, animada e leve em estilo arcade/cartoon.
  - **Fase 2 (Jardim Juçara II):** Trilha com clima de **perigo / suspense arcade** (ritmo mais tenso e acelerado por conta dos ladrões de carteira).
  - **Fase 6 (Aventura no Rio):** Trilha heroica de **aventura / expedição** na selva + som de remada na água.
  - **Eventos Sazonais:** Variações temáticas para Natal, Inverno e Halloween.
- **Efeitos sonoros (SFX):**
  - Passos ao andar (Pirulito caminhando)
  - Pulo
  - Coleta de lixo ao clicar na lixeira
  - Capivara virando anjo e subindo para o céu + ganho da Moeda da Capivara
  - Ladrão de carteira virando diabinho e descendo na tela + ganho da Moeda do Ladrão Preso
  - **Risada do morador (NPC)** quando o Pirulito passa na frente dele
  - Dano / perda de vida e conclusão de fase

---

## 9. Infraestrutura & Deploy (Docker)

- **Execução:** O jogo e o banco de dados PostgreSQL fazem parte do **mesmo `docker-compose.yml`** do projeto.
- **Nome do Compose (`name`):** `pirulito-game`
- **Containers (no mesmo compose e rede interna):**
  1. **`game-carpe` (Aplicação Web + API):**
     - Bind mount: `./external:/external`
     - Serve os arquivos estáticos do jogo a partir de `/external/pirulito` e expõe a API REST para gravar e consultar os dados/ranking no PostgreSQL.
  2. **`postgres` (Banco de Dados PostgreSQL):**
     - Porta exposta no host: `5899` (`5899:5432`, configurável via `POSTGRES_PORT` no `.env`)
     - Bind mount dos dados: `./external/base:/var/lib/postgresql/data`
     - Armazena o **Ranking de Jogadores** (tabela `ranking`) e o **Estado Salvo da Partida** (tabela `game_saves` — ao pausar com `ESC` ou botão Pause, o jogador pode salvar de onde parou e continuar depois na Tela Inicial).
     - Credenciais configuradas via variáveis de ambiente (`.env`, não versionado no Git, com modelo em `.env.example`).
- **Fluxo de desenvolvimento e publicação:**
  1. Todo o código-fonte desenvolvido fica na pasta `src/` (na raiz do projeto).
  2. Ao finalizar o desenvolvimento / build (`npm.cmd run publish`), os arquivos prontos do jogo são copiados para `external/pirulito/` e o servidor Node/API é copiado para `external/pirulito/server/` (acessível no container em `/external/pirulito/server/index.js`), sem precisar subir a pasta `src/` para o servidor de produção.

---

## 10. Gestão de Tarefas (`tarefas.json`) e Sugestões (`sugestoes.json`)

- **Arquivos oficiais locais (preservados durante `npm run publish`):**
  - Tarefas Dev selecionadas (tela `Ctrl + Shift + 5`): `external/pirulito/tarefas.json`
  - Sugestões enviadas pelos jogadores (botão na tela de Pausa): `external/pirulito/sugestoes.json`
- **Campos gravados:**
  - Em `tarefas.json`: `id`, `dataHora`, `assunto`, `tipo` (`Nova`, `Inovação`, `Bug`), `descricao`, `ipRemoto` (e `origem` quando consolidado entre ambientes).
  - Em `sugestoes.json`: `id`, `dataHora`, `usuario`, `assunto`, `descricao`, `ipRemoto` (e `origem` quando consolidado entre ambientes).
- **Regra obrigatória de consulta e sincronização (Produção + Homologação → Local):**
  1. Sempre que o usuário pedir para consultar/ver as **tarefas dos arquivos**, o agente deve buscar em **Produção** (`http://169.58.178.228:8080/tarefas.json`), **Homologação** (`http://169.58.178.228:8081/tarefas.json`) e no arquivo **Local** (`external/pirulito/tarefas.json`), **atualizar o arquivo `external/pirulito/tarefas.json` local** consolidando todas as tarefas (identificando a `origem`: `producao`, `homologacao` ou `local`), e criar o plano de implementação.
  2. Sempre que o usuário pedir para consultar/ver as **sugestões dos arquivos**, aplicar **exatamente o mesmo processo** com `sugestoes.json`: consultar **Produção** (`http://169.58.178.228:8080/sugestoes.json`), **Homologação** (`http://169.58.178.228:8081/sugestoes.json`) e **Local** (`external/pirulito/sugestoes.json`), **atualizar o arquivo `external/pirulito/sugestoes.json` local** consolidando todas as sugestões (com `origem`) e apresentar/montar o plano de implementação.

---

## 11. Atualização em Produção e Cópia de Segurança Obrigatória (Pré-Deploy)

- **Regra obrigatória antes de qualquer atualização em Produção:**
  - **NUNCA** sobrescrever os arquivos da produção sem antes gerar uma **cópia de segurança (snapshot)** da versão que está rodando em produção.
  - O backup pré-deploy já está embutido automaticamente no script oficial de produção (`scripts/deploy-contabo.mjs`, executado via `npm run deploy:nuvem`).
- **Fluxo oficial de atualização da Produção (`npm run publish` → `npm run deploy:nuvem`):**
  1. **Build e validação local:** gerar o pacote pronto em `external/pirulito/` (`npm run publish`) e testar localmente (`http://localhost:8080/`) e/ou em Homologação (`http://169.58.178.228:8081/`).
  2. **Cópia de segurança automática pré-deploy (Etapa `[3/6]` do `deploy-contabo.mjs`):**
     - Cria a pasta datada `<pasta-prod>/backups-pre-deploy/PRE-DEPLOY-YYYYMMDD-HHMMSS/` no servidor de produção.
     - Salva `jogo-prod.tar.gz` contendo a cópia integral de `external/pirulito/`, `docker-compose.yml` e `.env` atualmente em produção.
     - Se o container `pirulito-postgres` estiver ativo, executa `pg_dump` e salva o dump compactado do banco em `banco-prod.sql.gz`.
     - Mantém automaticamente os **3 backups pré-deploy mais recentes** (removendo os mais antigos para não lotar o disco).
     - **Trava de segurança (`set -e`):** se a geração do backup falhar por qualquer motivo, o deploy é **abortado imediatamente** antes de alterar qualquer arquivo da produção.
  3. **Envio e atualização (Etapas `[4/6]` e `[5/6]`):** envia o novo pacote, extrai em `external/pirulito/`, sincroniza a senha do PostgreSQL com o `.env` e recria os containers com `docker compose up -d --force-recreate`.
  4. **Validação pós-deploy (Etapa `[6/6]`):** consulta `/api/health` e `/api/ranking` na porta `8080` de produção confirmando que o jogo e o banco subiram saudáveis.
- **Procedimento de Restauração (Rollback) caso ocorra algum problema após atualizar Produção:**
  1. Conectar via SSH na pasta de produção (`cd /root/pirulito-game`) e listar os backups disponíveis:
     `ls -1dt backups-pre-deploy/PRE-DEPLOY-*`
  2. Restaurar os arquivos do jogo (substituindo `<PRE-DEPLOY-DATA>` pela pasta desejada):
     `rm -rf external/pirulito/* && tar -xzf backups-pre-deploy/<PRE-DEPLOY-DATA>/jogo-prod.tar.gz -C .`
  3. *(Opcional — somente se precisar voltar o banco)* Restaurar o dump do PostgreSQL:
     `set -a && . ./.env && set +a && gunzip -c backups-pre-deploy/<PRE-DEPLOY-DATA>/banco-prod.sql.gz | docker exec -i pirulito-postgres psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"`
  4. Subir novamente a versão restaurada:
     `docker compose up -d --force-recreate`
