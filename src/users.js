const { PrismaClient } = require("./generated/prisma");
const { requireAuth } = require("./auth");

const prisma = new PrismaClient();

module.exports = (app) => {
  // 전체 유저 목록
  app.get("/users", requireAuth, async (req, res) => {
    const users = await prisma.user.findMany({
      where: { id: { not: req.userId } },
      select: { id: true, name: true, email: true, avatarUrl: true },
    });
    res.json(users);
  });

  // 특정 유저 조회
  app.get("/users/:id", requireAuth, async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, name: true, email: true, avatarUrl: true },
    });
    if (!user) return res.status(404).json({ message: "user not found" });
    res.json(user);
  });
};
