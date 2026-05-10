const { PrismaClient } = require("./generated/prisma");
const { requireAuth } = require("./auth");

const prisma = new PrismaClient();

module.exports = (app, clients) => {
  // 메시지 전송
  app.post("/messages", requireAuth, async (req, res) => {
    const { toUserId, text } = req.body;

    const message = await prisma.message.create({
      data: {
        fromUserId: req.userId,
        toUserId,
        content: text,
      },
    });

    // 수신자가 접속 중이면 WebSocket으로 실시간 전달
    const targetSocket = clients.get(toUserId);
    console.log("[msg] clients 목록:", [...clients.keys()]);
    console.log("[msg] 수신자 소켓:", !!targetSocket);
    if (targetSocket) {
      targetSocket.send(
        JSON.stringify({
          type: "new_message",
          fromUserId: req.userId,
          content: text, // text → content
          sentAt: message.sentAt,
        }),
      );
    }

    res.json(message);
  });

  // 대화 내역 조회
  app.get("/messages/:userId", requireAuth, async (req, res) => {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { fromUserId: req.userId, toUserId: req.params.userId },
          { fromUserId: req.params.userId, toUserId: req.userId },
        ],
      },
      orderBy: { sentAt: "asc" },
    });
    res.json(messages);
  });
};
