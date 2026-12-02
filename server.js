const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { Chess } = require("chess.js");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

// Development-only in-memory storage. Replace with PostgreSQL before launch.
const registrations = [];
const games = new Map();

app.get("/api/config", (_req, res) => res.json({
  tournament: "Online Open Chess Championship",
  organiser: "Gaming Adda",
  entryFeeINR: 100,
  clock: "15 minutes + 10 seconds",
  format: "Knockout",
  expectedPlayers: "500+"
}));

app.post("/api/register", (req, res) => {
  const { name, email, phone, lichessOrChessId } = req.body || {};
  if (![name, email, phone].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "Name, email and phone are required." });
  }
  const player = {
    id: `GA-${String(registrations.length + 1).padStart(5, "0")}`,
    name: name.trim(), email: email.trim().toLowerCase(),
    phone: phone.trim(), chessId: String(lichessOrChessId || "").trim(),
    paymentStatus: "PENDING", createdAt: new Date().toISOString()
  };
  registrations.push(player);
  res.status(201).json({ message: "Registration received. Payment verification is pending.", player });
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

io.on("connection", socket => {
  socket.on("game:create", ({ gameId, whiteId, blackId } = {}, ack = () => {}) => {
    if (!gameId || games.has(gameId)) return ack({ error: "Invalid or already-used game ID." });
    games.set(gameId, {
      chess: new Chess(), whiteId, blackId,
      clocks: { w: 15 * 60 * 1000, b: 15 * 60 * 1000 },
      increment: 10000, lastTick: Date.now(), active: "w",
      status: "WAITING"
    });
    socket.join(gameId);
    ack({ ok: true, fen: games.get(gameId).chess.fen() });
  });

  socket.on("game:join", ({ gameId } = {}, ack = () => {}) => {
    const game = games.get(gameId);
    if (!game) return ack({ error: "Game not found." });
    socket.join(gameId);
    ack({ ok: true, fen: game.chess.fen(), clocks: game.clocks, status: game.status });
  });

  socket.on("game:move", ({ gameId, playerId, from, to, promotion } = {}, ack = () => {}) => {
    const game = games.get(gameId);
    if (!game) return ack({ error: "Game not found." });
    if (game.status === "FINISHED") return ack({ error: "Game has finished." });

    const turn = game.chess.turn();
    const expectedPlayer = turn === "w" ? game.whiteId : game.blackId;
    if (!expectedPlayer || playerId !== expectedPlayer) return ack({ error: "It is not your turn." });

    try {
      const move = game.chess.move({ from, to, promotion: promotion || "q" });
      if (!move) return ack({ error: "Illegal move." });
      game.clocks[turn] = Math.max(0, game.clocks[turn] - (Date.now() - game.lastTick)) + game.increment;
      game.active = game.chess.turn();
      game.lastTick = Date.now();

      const outcome = game.chess.isGameOver();
      if (outcome) game.status = "FINISHED";
      const update = {
        fen: game.chess.fen(), san: move.san, clocks: game.clocks,
        status: game.status,
        result: game.chess.isCheckmate() ? (turn === "w" ? "WHITE_WINS" : "BLACK_WINS")
          : game.chess.isDraw() ? "DRAW" : null
      };
      io.to(gameId).emit("game:update", update);
      ack({ ok: true, ...update });
    } catch (_err) {
      ack({ error: "Move rejected." });
    }
  });
});

server.listen(PORT, () => console.log(`Gaming Adda chess server listening on ${PORT}`));