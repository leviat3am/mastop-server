require("dotenv").config();
const express = require("express");
const http = require("http");

const app = express();
const server = http.createServer(app);
const clients = new Map();

app.use(express.json());

require("./auth")(app);
require("./users")(app);
require("./messages")(app, clients);
require("./websocket")(server, clients);

app.get("/", (req, res) => {
  res.send("mastop server running!");
});

const PORT = process.env.PORT || 3005;
server.listen(PORT, () => {
  console.log(`서버 실행 중 : http://localhost:${PORT}`);
});
