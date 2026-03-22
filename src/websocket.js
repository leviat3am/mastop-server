const { WebSocketServer } = require("ws");
const jwt = require("jsonwebtoken");

module.exports = (server, clients) => {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    let userId = null;

    ws.on("message", (data) => {
      const msg = JSON.parse(data);

      // 인증
      if (msg.type === "authenticate") {
        try {
          const decoded = jwt.verify(msg.token, process.env.JWT_SECRET);
          userId = decoded.userId;
          clients.set(userId, ws);
          ws.send(JSON.stringify({ type: "auth_success", userId }));
        } catch {
          ws.send(
            JSON.stringify({ type: "auth_error", message: "invalid token" }),
          );
          ws.close();
        }
      }

      // ping
      if (msg.type === "ping") {
        ws.send(JSON.stringify({ type: "pong" }));
      }
    });

    ws.on("close", () => {
      if (userId) clients.delete(userId);
    });
  });
};
