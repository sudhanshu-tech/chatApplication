import express from "express";
import cors from 'cors';
import http from 'http';
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRoute.js";
import {Server} from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

//create an express app and HTTP server
const app = express();
const servers = http.createServer(app);

//Initialize Socket.IO server

export const io = new Server(servers,{
  cors: {
    origin:process.env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST"]
    }
})

//store online users
export const userSocketMap = {};

//Socket.IO connection event
io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId; //get userId from query params
  if (userId) {
    userSocketMap[userId] = socket.id; //store userId and socket id in userSocketMap
  }

  io.emit("getOnlineUsers", Object.keys(userSocketMap)); //emit online users to all clients

  socket.on('disconnect', () => {
    console.log(`User ${userId} disconnected`);
    // If userId exists in userSocketMap, remove it
    //remove user from userSocketMap when disconnected
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap)); //emit updated online users to all clients
  });
});

// Middleware to parse JSON bodies
app.use(express.json({
    limit: '4mb'
}));

app.use(cors(
  {
    origin:process.env.CORS_ORIGIN,
    credentials: true
  }
));

app.use("/api/status",(req,resp)=>resp.send("Server is live"));
app.use("/api/auth",userRouter)
app.use("/api/messages",messageRouter)


export default servers;

// app.js
// import express from "express";
// import cors from 'cors';
// import http from 'http';
// import userRouter from "./routes/userRoutes.js";
// import messageRouter from "./routes/messageRoute.js";
// import { Server } from 'socket.io';
// import dotenv from 'dotenv';

// dotenv.config();

// const app = express();
// const server = http.createServer(app);

// const io = new Server(server, {
//     cors: {
//         origin: process.env.CORS_ORIGIN || "http://localhost:5173",
//         credentials: true,
//         methods: ["GET", "POST"],
//     }
// });

// // ... socket handling here

// app.use(express.json({ limit: '4mb' }));
// app.use(cors({
//     origin: process.env.CORS_ORIGIN || "http://localhost:5173",
//     credentials: true,
// }));

// app.use("/api/status", (req, res) => res.send("Server is live"));
// app.use("/api/auth", userRouter);
// app.use("/api/messages", messageRouter);

// export { server }; // ✅ export server instead of app
