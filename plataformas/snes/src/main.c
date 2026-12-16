/*---------------------------------------------------------------------------------
    PIRULITO - CONDOMINIO CARPE DIEM (Edicao 16-bit Super Nintendo / SNES)
    Compilado com PVSnesLib 4.8.0 (65816)

    Controles SNES:
      D-Pad Esq/Dir : Andar pela rua do condominio
      B             : Pular
      Y             : Maozinha (coletar lixeiras)
      A             : Chute (chuta Capivaras -> viram anjinhos!)
      X             : Porrete (derrota Ladroes de Carteira!)
      L + R (juntos): Pum Especial (exclusivo SNES - derrota todos inimigos!)
      START         : Iniciar / Pausa / Reiniciar
---------------------------------------------------------------------------------*/
#include <snes.h>

extern char bg_tiles, bg_tiles_end;
extern char bg_pal, bg_pal_end;
extern char bg_map, bg_map_end;
extern char spr_tiles, spr_tiles_end;
extern char spr_pal, spr_pal_end;

/* Estados do jogo */
#define STATE_TITLE    0
#define STATE_PLAYING  1
#define STATE_PAUSED   2
#define STATE_WIN      3
#define STATE_GAMEOVER 4

/* Indices de tiles 16x16 na folha sprites.bmp (128x64) */
#define TILE_PIR_IDLE   0
#define TILE_PIR_WALK1  2
#define TILE_PIR_WALK2  4
#define TILE_PIR_JUMP   6
#define TILE_PIR_KICK   8
#define TILE_PIR_CLUB   10
#define TILE_PIR_FART   12
#define TILE_FART_CLOUD 14

#define TILE_CAP_WALK1  32
#define TILE_CAP_WALK2  34
#define TILE_CAP_ANGEL  36
#define TILE_THF_WALK1  38
#define TILE_THF_WALK2  40
#define TILE_BIN_FULL   42
#define TILE_BIN_EMPTY  44
#define TILE_STAR       46

/* Constantes de fisica e cenario */
#define GROUND_Y        172
#define WORLD_LEN       1024
#define MAX_ENEMIES     4
#define MAX_BINS        6
#define FART_COOLDOWN   180

/* Tipos de inimigo */
#define ENEMY_NONE      0
#define ENEMY_CAPIVARA  1
#define ENEMY_THIEF     2
#define ENEMY_ANGEL     3

/* Acoes do Pirulito */
#define ACT_NONE        0
#define ACT_KICK        1
#define ACT_CLUB        2
#define ACT_HAND        3
#define ACT_FART        4

/* OAM IDs (multiplos de 4) */
#define OAM_PLAYER      0
#define OAM_FART1       4
#define OAM_FART2       8
#define OAM_STAR        12
#define OAM_BINS_BASE   16   /* 6 lixeiras: 16, 20, 24, 28, 32, 36 */
#define OAM_ENEMY_BASE  40   /* 4 inimigos: 40, 44, 48, 52 */

/* Variaveis globais do jogo */
u8 gameState;
u8 fase;
u8 hp;
u8 binsCollected;
u8 binsTarget;
u16 score;
u16 frameCount;

/* Jogador (Pirulito) */
s16 px;
s16 py;
s16 pvy;
u8 pOnGround;
u8 pFlip;
u8 pAction;
u8 pActionTimer;
u8 pInvuln;
u16 fartCooldown;
u8 fartCloudTimer;
s16 fartCloudX;
s16 fartCloudY;
u8 starTimer;
s16 starX;
s16 starY;

/* Camera */
s16 camX;

/* Lixeiras */
s16 binX[MAX_BINS];
u8 binCollected[MAX_BINS];

/* Inimigos */
u8 enType[MAX_ENEMIES];
s16 enX[MAX_ENEMIES];
s16 enY[MAX_ENEMIES];
s8 enDir[MAX_ENEMIES];
u8 enFlip[MAX_ENEMIES];

/* Controle anterior para deteccao de borda */
u16 prevPad;

/*---------------------------------------------------------------------------------*/
static void clearTextScreen(void)
{
    u8 row;
    for (row = 0; row < 28; row++)
    {
        consoleDrawText(0, row, "                                ");
    }
}

/*---------------------------------------------------------------------------------*/
static void hideAllSprites(void)
{
    u8 i;
    for (i = 0; i < 64; i += 4)
    {
        oamSetVisible(i, OBJ_HIDE);
    }
}

/*---------------------------------------------------------------------------------*/
static void setupStage(u8 stageNum)
{
    u8 i;
    fase = stageNum;
    px = 48;
    py = GROUND_Y;
    pvy = 0;
    pOnGround = 1;
    pFlip = 0;
    pAction = ACT_NONE;
    pActionTimer = 0;
    pInvuln = 30;
    fartCooldown = 0;
    fartCloudTimer = 0;
    starTimer = 0;
    camX = 0;
    binsCollected = 0;
    binsTarget = MAX_BINS;

    /* Posiciona lixeiras ao longo da rua do condominio */
    for (i = 0; i < MAX_BINS; i++)
    {
        binX[i] = 130 + ((s16)i * 155);
        binCollected[i] = 0;
    }

    /* Posiciona Capivaras e Ladroes */
    for (i = 0; i < MAX_ENEMIES; i++)
    {
        enX[i] = 240 + ((s16)i * 200);
        enY[i] = GROUND_Y;
        enDir[i] = (i & 1) ? 1 : -1;
        enFlip[i] = (enDir[i] < 0) ? 1 : 0;
        if (stageNum == 1)
        {
            enType[i] = (i == 1 || i == 3) ? ENEMY_THIEF : ENEMY_CAPIVARA;
        }
        else
        {
            enType[i] = (i & 1) ? ENEMY_THIEF : ENEMY_CAPIVARA;
        }
    }

    bgSetScroll(1, 0, 0);
}

/*---------------------------------------------------------------------------------*/
static void drawTitleScreen(void)
{
    clearTextScreen();
    hideAllSprites();
    consoleDrawText(4, 3, "PIRULITO - CARPE DIEM");
    consoleDrawText(5, 5, "EDICAO 16-BIT SNES!");
    consoleDrawText(7, 9, "PRESS START TO PLAY");
    consoleDrawText(2, 13, "B:PULAR  Y:LIXO  A:CHUTE");
    consoleDrawText(2, 15, "X:PORRETE  L+R:PUM SUPER");
    consoleDrawText(4, 18, "COLETE TODAS LIXEIRAS!");
}

/*---------------------------------------------------------------------------------*/
static void drawHud(void)
{
    consoleDrawText(1, 1, "SC:%04u HP:%u F%u LIX:%u/%u",
                    score, (u16)hp, (u16)fase, (u16)binsCollected, (u16)binsTarget);
    if (fartCooldown == 0)
    {
        consoleDrawText(1, 2, "PUM(L+R):PRONTO!          ");
    }
    else
    {
        consoleDrawText(1, 2, "PUM(L+R):CARREGANDO...    ");
    }
}

/*---------------------------------------------------------------------------------*/
static void triggerFartSpecial(void)
{
    u8 i;
    pAction = ACT_FART;
    pActionTimer = 24;
    fartCooldown = FART_COOLDOWN;
    fartCloudTimer = 36;
    fartCloudX = px + (pFlip ? 14 : -14);
    fartCloudY = py - 2;

    /* Derrota/afasta todos os inimigos visiveis na tela! */
    for (i = 0; i < MAX_ENEMIES; i++)
    {
        s16 sx = enX[i] - camX;
        if (sx >= -16 && sx <= 272)
        {
            if (enType[i] == ENEMY_CAPIVARA)
            {
                enType[i] = ENEMY_ANGEL;
                score += 100;
            }
            else if (enType[i] == ENEMY_THIEF)
            {
                enType[i] = ENEMY_NONE;
                score += 150;
            }
        }
    }
}

/*---------------------------------------------------------------------------------*/
static void updateGameplay(u16 pad0, u16 padDown)
{
    u8 i;
    u8 moving = 0;
    s16 hitX;
    s16 dx;
    s16 dy;
    u8 speed;

    /* Pausa */
    if (padDown & KEY_START)
    {
        gameState = STATE_PAUSED;
        consoleDrawText(12, 12, "== PAUSA ==");
        return;
    }

    /* PUM ESPECIAL EXCLUSIVO SNES: L + R simultaneamente! */
    if ((pad0 & KEY_L) && (pad0 & KEY_R) && fartCooldown == 0 && pAction == ACT_NONE)
    {
        triggerFartSpecial();
    }

    /* Movimento horizontal */
    if (pad0 & KEY_LEFT)
    {
        px -= 2;
        if (px < 8) px = 8;
        pFlip = 1;
        moving = 1;
    }
    else if (pad0 & KEY_RIGHT)
    {
        px += 2;
        if (px > WORLD_LEN - 24) px = WORLD_LEN - 24;
        pFlip = 0;
        moving = 1;
    }

    /* Pulo (B) */
    if ((padDown & KEY_B) && pOnGround)
    {
        pvy = -8;
        pOnGround = 0;
    }

    /* Fisica vertical */
    if (!pOnGround)
    {
        py += pvy;
        if ((frameCount & 1) == 0)
        {
            pvy += 1;
        }
        if (py >= GROUND_Y)
        {
            py = GROUND_Y;
            pvy = 0;
            pOnGround = 1;
        }
    }

    /* Acoes: Chute (A), Porrete (X), Maozinha (Y) */
    if (pAction == ACT_NONE)
    {
        if (padDown & KEY_A)
        {
            pAction = ACT_KICK;
            pActionTimer = 14;
        }
        else if (padDown & KEY_X)
        {
            pAction = ACT_CLUB;
            pActionTimer = 14;
        }
        else if (padDown & KEY_Y)
        {
            pAction = ACT_HAND;
            pActionTimer = 12;
        }
    }

    if (pActionTimer > 0)
    {
        pActionTimer--;
        if (pActionTimer == 0)
        {
            pAction = ACT_NONE;
        }
    }

    if (pInvuln > 0) pInvuln--;
    if (fartCooldown > 0) fartCooldown--;
    if (fartCloudTimer > 0) fartCloudTimer--;
    if (starTimer > 0) starTimer--;

    /* Coletar lixeiras com Y (Maozinha) */
    if (pAction == ACT_HAND)
    {
        for (i = 0; i < MAX_BINS; i++)
        {
            if (!binCollected[i])
            {
                dx = px - binX[i];
                if (dx < 0) dx = -dx;
                if (dx < 24 && py > GROUND_Y - 24)
                {
                    binCollected[i] = 1;
                    binsCollected++;
                    score += 50;
                    starTimer = 20;
                    starX = binX[i];
                    starY = GROUND_Y - 18;
                }
            }
        }
    }

    /* Ponto de ataque para Chute (A) e Porrete (X) */
    hitX = px + (pFlip ? -16 : 16);

    /* Atualiza inimigos */
    speed = (fase >= 2) ? 2 : 1;
    for (i = 0; i < MAX_ENEMIES; i++)
    {
        if (enType[i] == ENEMY_NONE) continue;

        if (enType[i] == ENEMY_ANGEL)
        {
            enY[i] -= 2;
            if (enY[i] < -16)
            {
                enType[i] = ENEMY_NONE;
            }
            continue;
        }

        /* Patrulha na rua */
        if ((frameCount & 1) == 0 || speed > 1)
        {
            enX[i] += enDir[i];
            if (enX[i] < 60)
            {
                enDir[i] = 1;
                enFlip[i] = 0;
            }
            else if (enX[i] > WORLD_LEN - 40)
            {
                enDir[i] = -1;
                enFlip[i] = 1;
            }
        }

        /* Verifica ataque do Pirulito */
        if (pAction == ACT_KICK && enType[i] == ENEMY_CAPIVARA)
        {
            dx = hitX - enX[i];
            if (dx < 0) dx = -dx;
            dy = py - enY[i];
            if (dy < 0) dy = -dy;
            if (dx < 22 && dy < 20)
            {
                enType[i] = ENEMY_ANGEL;
                score += 100;
                starTimer = 18;
                starX = enX[i];
                starY = enY[i] - 14;
                continue;
            }
        }
        else if (pAction == ACT_CLUB && enType[i] == ENEMY_THIEF)
        {
            dx = hitX - enX[i];
            if (dx < 0) dx = -dx;
            dy = py - enY[i];
            if (dy < 0) dy = -dy;
            if (dx < 24 && dy < 20)
            {
                enType[i] = ENEMY_NONE;
                score += 150;
                starTimer = 18;
                starX = enX[i];
                starY = enY[i] - 14;
                continue;
            }
        }

        /* Colisao inimigo x Pirulito */
        if (pInvuln == 0 && pAction != ACT_FART)
        {
            dx = px - enX[i];
            if (dx < 0) dx = -dx;
            dy = py - enY[i];
            if (dy < 0) dy = -dy;
            if (dx < 12 && dy < 12)
            {
                hp--;
                pInvuln = 60;
                if (hp == 0)
                {
                    gameState = STATE_GAMEOVER;
                    clearTextScreen();
                    hideAllSprites();
                    consoleDrawText(10, 9, "GAME OVER!");
                    consoleDrawText(7, 12, "SCORE FINAL: %04u", score);
                    consoleDrawText(6, 15, "PRESS START RETRY");
                    return;
                }
            }
        }
    }

    /* Vitoria da fase quando coleta todas as lixeiras */
    if (binsCollected >= binsTarget)
    {
        if (fase < 3)
        {
            setupStage(fase + 1);
            clearTextScreen();
            consoleDrawText(8, 10, "FASE %u CONCLUIDA!", (u16)(fase - 1));
        }
        else
        {
            gameState = STATE_WIN;
            clearTextScreen();
            hideAllSprites();
            consoleDrawText(5, 8, "PARABENS PIRULITO!");
            consoleDrawText(4, 10, "CONDOMINIO LIMPO 100%%");
            consoleDrawText(7, 13, "SCORE FINAL: %04u", score);
            consoleDrawText(6, 16, "PRESS START AGAIN");
            return;
        }
    }

    /* Camera acompanha o Pirulito */
    camX = px - 112;
    if (camX < 0) camX = 0;
    if (camX > WORLD_LEN - 256) camX = WORLD_LEN - 256;
    bgSetScroll(1, (u16)(camX & 511), 0);

    /* Renderiza Sprite do Pirulito */
    {
        u16 tile = TILE_PIR_IDLE;
        if (pAction == ACT_KICK) tile = TILE_PIR_KICK;
        else if (pAction == ACT_CLUB) tile = TILE_PIR_CLUB;
        else if (pAction == ACT_FART) tile = TILE_PIR_FART;
        else if (!pOnGround) tile = TILE_PIR_JUMP;
        else if (moving) tile = ((frameCount >> 3) & 1) ? TILE_PIR_WALK1 : TILE_PIR_WALK2;

        if (pInvuln > 0 && ((frameCount >> 2) & 1))
        {
            oamSetVisible(OAM_PLAYER, OBJ_HIDE);
        }
        else
        {
            oamSet(OAM_PLAYER, px - camX, py, 3, pFlip, 0, tile, 0);
            oamSetEx(OAM_PLAYER, OBJ_SMALL, OBJ_SHOW);
        }
    }

    /* Renderiza Nuvem Verde de Pum (L+R) */
    if (fartCloudTimer > 0)
    {
        s16 fx = fartCloudX - camX;
        if (fx >= -16 && fx <= 256)
        {
            oamSet(OAM_FART1, fx, fartCloudY, 3, 0, 0, TILE_FART_CLOUD, 0);
            oamSetEx(OAM_FART1, OBJ_SMALL, OBJ_SHOW);
            oamSet(OAM_FART2, fx + (pFlip ? 12 : -12), fartCloudY - 6, 3, 1, 0, TILE_FART_CLOUD, 0);
            oamSetEx(OAM_FART2, OBJ_SMALL, OBJ_SHOW);
        }
    }
    else
    {
        oamSetVisible(OAM_FART1, OBJ_HIDE);
        oamSetVisible(OAM_FART2, OBJ_HIDE);
    }

    /* Renderiza Estrela de Pontos */
    if (starTimer > 0)
    {
        s16 sx = starX - camX;
        if (sx >= 0 && sx <= 240)
        {
            oamSet(OAM_STAR, sx, starY - (20 - starTimer), 3, 0, 0, TILE_STAR, 0);
            oamSetEx(OAM_STAR, OBJ_SMALL, OBJ_SHOW);
        }
    }
    else
    {
        oamSetVisible(OAM_STAR, OBJ_HIDE);
    }

    /* Renderiza Lixeiras */
    for (i = 0; i < MAX_BINS; i++)
    {
        u8 id = OAM_BINS_BASE + (i * 4);
        s16 sx = binX[i] - camX;
        if (sx >= -16 && sx <= 256)
        {
            u16 tile = binCollected[i] ? TILE_BIN_EMPTY : TILE_BIN_FULL;
            oamSet(id, sx, GROUND_Y, 2, 0, 0, tile, 0);
            oamSetEx(id, OBJ_SMALL, OBJ_SHOW);
        }
        else
        {
            oamSetVisible(id, OBJ_HIDE);
        }
    }

    /* Renderiza Inimigos */
    for (i = 0; i < MAX_ENEMIES; i++)
    {
        u8 id = OAM_ENEMY_BASE + (i * 4);
        s16 sx = enX[i] - camX;
        if (enType[i] != ENEMY_NONE && sx >= -16 && sx <= 256)
        {
            u16 tile = TILE_CAP_WALK1;
            if (enType[i] == ENEMY_CAPIVARA)
            {
                tile = ((frameCount >> 3) & 1) ? TILE_CAP_WALK1 : TILE_CAP_WALK2;
            }
            else if (enType[i] == ENEMY_ANGEL)
            {
                tile = TILE_CAP_ANGEL;
            }
            else if (enType[i] == ENEMY_THIEF)
            {
                tile = ((frameCount >> 3) & 1) ? TILE_THF_WALK1 : TILE_THF_WALK2;
            }
            oamSet(id, sx, enY[i], 3, enFlip[i], 0, tile, 0);
            oamSetEx(id, OBJ_SMALL, OBJ_SHOW);
        }
        else
        {
            oamSetVisible(id, OBJ_HIDE);
        }
    }

    /* Atualiza HUD a cada 4 frames */
    if ((frameCount & 3) == 0)
    {
        drawHud();
    }
}

/*---------------------------------------------------------------------------------*/
int main(void)
{
    u16 pad0;
    u16 padDown;

    /* Inicializa console de texto padrao no BG0 (Gfx 0x3000, Map 0x6800, Paleta 0) */
    consoleInitDefaultText(0);
    bgSetGfxPtr(0, 0x3000);
    bgSetMapPtr(0, 0x6800, SC_32x32);

    /* Carrega cenario 16-bit do Condominio no BG1 (Paleta 1, Tiles 0x4000, Map 0x1000) */
    bgInitTileSet(1, &bg_tiles, &bg_pal, 1, (&bg_tiles_end - &bg_tiles), 16 * 2, BG_16COLORS, 0x4000);
    bgInitMapSet(1, &bg_map, (&bg_map_end - &bg_map), SC_64x32, 0x1000);

    /* Carrega Sprites 16x16 na VRAM 0x0000 */
    oamInitGfxSet(&spr_tiles, (&spr_tiles_end - &spr_tiles), &spr_pal, 16 * 2, 0, 0x0000, OBJ_SIZE16_L32);

    /* Modo 1 (BG0 texto + BG1 cenario + Sprites), desativa BG2 */
    setMode(BG_MODE1, 0);
    bgSetDisable(2);

    gameState = STATE_TITLE;
    score = 0;
    hp = 3;
    fase = 1;
    frameCount = 0;
    prevPad = 0;

    drawTitleScreen();
    setScreenOn();

    while (1)
    {
        pad0 = padsCurrent(0);
        padDown = pad0 & (u16)(~prevPad);
        prevPad = pad0;
        frameCount++;

        if (gameState == STATE_TITLE)
        {
            if (padDown & KEY_START)
            {
                score = 0;
                hp = 3;
                clearTextScreen();
                setupStage(1);
                gameState = STATE_PLAYING;
                drawHud();
            }
        }
        else if (gameState == STATE_PLAYING)
        {
            updateGameplay(pad0, padDown);
        }
        else if (gameState == STATE_PAUSED)
        {
            if (padDown & KEY_START)
            {
                consoleDrawText(12, 12, "           ");
                gameState = STATE_PLAYING;
            }
        }
        else if (gameState == STATE_GAMEOVER || gameState == STATE_WIN)
        {
            if (padDown & KEY_START)
            {
                score = 0;
                hp = 3;
                clearTextScreen();
                setupStage(1);
                gameState = STATE_PLAYING;
                drawHud();
            }
        }

        WaitForVBlank();
    }

    return 0;
}
