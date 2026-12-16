import { ensureCurrentMonthCycle, getCurrentYearMonthBr } from './db.js';

function msUntilNextMidnightBr() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(now);

  const hh = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const mm = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  const ss = Number(parts.find((p) => p.type === 'second')?.value || 0);
  const elapsedSec = hh * 3600 + mm * 60 + ss;
  const remainingSec = Math.max(5, 86400 - elapsedSec + 5); // 00:00:05 BRT
  return remainingSec * 1000;
}

export function startRankingMonthWorker() {
  let timer = null;

  async function runCheck(reason) {
    try {
      const cycle = await ensureCurrentMonthCycle();
      const ym = getCurrentYearMonthBr();
      if (cycle.createdNow && cycle.is_rollover) {
        process.stdout.write(
          `[ranking-worker] Virada de mês detectada (${reason}): novo ciclo ${ym} iniciado (anterior: ${cycle.previous_month}, ${cycle.archived_players} jogadores arquivados).\n`
        );
      } else if (reason === 'startup') {
        process.stdout.write(`[ranking-worker] Ciclo mensal ativo: ${ym}.\n`);
      }
    } catch (err) {
      process.stderr.write(`[ranking-worker] Erro ao checar virada de mês: ${err.message}\n`);
    }
  }

  function scheduleNextMidnight() {
    const delayMs = msUntilNextMidnightBr();
    timer = setTimeout(async () => {
      await runCheck('meia-noite');
      scheduleNextMidnight();
    }, delayMs);
    if (typeof timer.unref === 'function') timer.unref();
  }

  runCheck('startup').finally(scheduleNextMidnight);

  return () => {
    if (timer) clearTimeout(timer);
  };
}
