"use client";

import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { useMemo, useState } from "react";

type Difficulty = "Fácil" | "Médio" | "Difícil";

const PIECE_VALUE: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

function materialScore(chess: Chess) {
  // positivo = vantagem das pretas (IA), negativo = vantagem das brancas (jogadora)
  const board = chess.board();
  let score = 0;
  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      const v = PIECE_VALUE[piece.type] ?? 0;
      score += piece.color === "b" ? v : -v;
    }
  }
  return score;
}

function pickRandom<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function Home() {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [status, setStatus] = useState("Sua vez (Brancas).");
  const [difficulty, setDifficulty] = useState<Difficulty>("Médio");
  const [moves, setMoves] = useState<string[]>(game.history());

  function syncUI() {
    setFen(game.fen());
    setMoves(game.history());
    updateStatus();
  }

  function updateStatus() {
    if (game.isGameOver()) {
      if (game.isCheckmate()) setStatus("Xeque-mate!");
      else if (game.isDraw()) setStatus("Empate!");
      else setStatus("Fim de jogo.");
      return;
    }
    if (game.inCheck()) {
      setStatus(game.turn() === "w" ? "Sua vez (Brancas) — XEQUE!" : "IA pensando… (XEQUE)");
      return;
    }
    setStatus(game.turn() === "w" ? "Sua vez (Brancas)." : "IA pensando…");
  }

  function chooseMoveEasy() {
    const all = game.moves({ verbose: true });
    return all.length ? pickRandom(all) : null;
  }

  function chooseMoveMedium() {
    const all = game.moves({ verbose: true });
    if (!all.length) return null;

    const captures = all.filter((m) => m.captured);
    return captures.length ? pickRandom(captures) : pickRandom(all);
  }

  function chooseMoveHard() {
    const all = game.moves({ verbose: true });
    if (!all.length) return null;

    let bestMove = all[0];
    let bestScore = -Infinity;

    for (const m of all) {
      // aplica
      const played = game.move(m);
      if (!played) continue;

      // score base: material (pretas - brancas)
      let score = materialScore(game);

      // bonus se dá xeque
      if (game.inCheck()) score += 0.35;

      // penalidade se o oponente tem capturas fortes logo em seguida
      // (1-ply simples: simula "melhor captura do oponente")
      const replies = game.moves({ verbose: true });
      const oppCaptures = replies.filter((r) => r.captured);

      if (oppCaptures.length) {
        let worst = 0;
        for (const r of oppCaptures) {
          const capVal = PIECE_VALUE[r.captured!] ?? 0;
          if (capVal > worst) worst = capVal;
        }
        score -= worst * 0.55;
      }

      // desfaz
      game.undo();

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
    }

    return bestMove ?? pickRandom(all);
  }

  function aiMove() {
    if (game.isGameOver()) return;
    if (game.turn() !== "b") return;

    const move =
      difficulty === "Fácil"
        ? chooseMoveEasy()
        : difficulty === "Médio"
        ? chooseMoveMedium()
        : chooseMoveHard();

    if (!move) return;

    game.move(move);
    syncUI();
  }

  // v5 (Options API): callback recebe objeto { sourceSquare, targetSquare }
  function onPieceDrop(args: any) {
    const from = args?.sourceSquare as string | undefined;
    const to = args?.targetSquare as string | undefined;

    if (!from || !to) return false;
    if (game.isGameOver()) return false;
    if (game.turn() !== "w") return false;

    const ok = game.move({ from, to, promotion: "q" });
    if (!ok) return false;

    syncUI();

    // IA joga logo depois
    setTimeout(aiMove, 400);
    return true;
  }

  function reset() {
    game.reset();
    setStatus("Sua vez (Brancas).");
    syncUI();
  }

  function undoTwoPlies() {
    // desfaz jogada da IA e a sua (se existirem)
    game.undo();
    game.undo();
    syncUI();
  }

  async function copyPGN() {
    try {
      await navigator.clipboard.writeText(game.pgn());
      setStatus("PGN copiado! ✅");
      setTimeout(updateStatus, 1200);
    } catch {
      setStatus("Não consegui copiar o PGN (permita clipboard).");
      setTimeout(updateStatus, 1500);
    }
  }

  const options = useMemo(
    () => ({
      id: "chessboard",
      position: fen,
      allowDragging: true,
      onPieceDrop,
      // showBoardNotation: true,
    }),
    [fen]
  );

  // Agrupa histórico em pares (1. branco / preto)
  const pairedMoves = useMemo(() => {
    const result: Array<{ n: number; w?: string; b?: string }> = [];
    for (let i = 0; i < moves.length; i += 2) {
      result.push({ n: i / 2 + 1, w: moves[i], b: moves[i + 1] });
    }
    return result;
  }, [moves]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-slate-100">
      <div className="mx-auto max-w-5xl p-6">
        <div className="mb-6 flex flex-col gap-2">
          <h1 className="text-3xl font-semibold">♟ Chess vs AI</h1>
          <p className="text-slate-300">{status}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[520px_1fr]">
          <div className="rounded-2xl bg-slate-900/60 p-4 shadow-lg ring-1 ring-white/10">
            <Chessboard options={options as any} />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 ring-1 ring-white/10">
                <span className="text-sm text-slate-300">IA:</span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="rounded-lg bg-slate-800 px-2 py-1 text-sm ring-1 ring-white/10"
                >
                  <option>Fácil</option>
                  <option>Médio</option>
                  <option>Difícil</option>
                </select>
              </div>

              <button
                onClick={undoTwoPlies}
                className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium ring-1 ring-white/10 hover:bg-slate-700"
                title="Desfaz sua jogada e a da IA"
              >
                Desfazer
              </button>

              <button
                onClick={reset}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
              >
                Reiniciar
              </button>
            </div>
          </div>

          <aside className="rounded-2xl bg-slate-900/60 p-4 shadow-lg ring-1 ring-white/10">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Histórico</h2>
              <button
                onClick={copyPGN}
                className="rounded-xl bg-slate-800 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-slate-700"
              >
                Copiar PGN
              </button>
            </div>

            <div className="max-h-[420px] overflow-auto rounded-xl ring-1 ring-white/10">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-900">
                  <tr className="text-slate-300">
                    <th className="w-12 px-3 py-2">#</th>
                    <th className="px-3 py-2">Brancas</th>
                    <th className="px-3 py-2">Pretas</th>
                  </tr>
                </thead>
                <tbody>
                  {pairedMoves.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-3 py-6 text-center text-slate-400">
                        Faça uma jogada para começar.
                      </td>
                    </tr>
                  ) : (
                    pairedMoves.map((r) => (
                      <tr key={r.n} className="border-t border-white/5">
                        <td className="px-3 py-2 text-slate-400">{r.n}</td>
                        <td className="px-3 py-2">{r.w ?? ""}</td>
                        <td className="px-3 py-2">{r.b ?? ""}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Dica: “Difícil” usa uma heurística simples (material + cheque + evita perder peça).
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
