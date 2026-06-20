import { Server } from "socket.io";
import Redis from "ioredis";
import { produceMessage } from "./kafka";
import { getEnv, getOptionalEnv } from "../config/env";

const redisChannel = getEnv("REDIS_CHANNEL", "MESSAGES");
const pub = new Redis({
  host: getEnv("REDIS_HOST", "localhost"),
  port: Number(getEnv("REDIS_PORT", "6379")),
  username: getOptionalEnv("REDIS_USERNAME"),
  password: getOptionalEnv("REDIS_PASSWORD"),
});

const sub = new Redis({
  host: getEnv("REDIS_HOST", "localhost"),
  port: Number(getEnv("REDIS_PORT", "6379")),
  username: getOptionalEnv("REDIS_USERNAME"),
  password: getOptionalEnv("REDIS_PASSWORD"),
});

class SocketService {
  private _io: Server;

  constructor() {
    console.log("Init Socket Service...");
    this._io = new Server({
      cors: {
        allowedHeaders: ["*"],
        origin: "*",
      },
    });
    sub.subscribe(redisChannel);
  }

  public initListeners() {
    const io = this.io;
    console.log("Init Socket Listeners...");

    io.on("connect", (socket) => {
      console.log(`New Socket Connected`, socket.id);
      socket.on(
        "event:message",
        async ({
          author,
          message,
          sentAt,
        }: {
          author?: string;
          message: string;
          sentAt?: string;
        }) => {
          const text = typeof message === "string" ? message.trim() : "";
          const payload = {
            id: `${socket.id}-${Date.now()}`,
            author: author?.trim() || "Guest",
            text,
            sentAt: sentAt ?? new Date().toISOString(),
          };

          if (!payload.text) {
            return;
          }

          console.log("New Message Rec.", payload.text);
          await pub.publish(redisChannel, JSON.stringify(payload));
        }
      );
    });

    sub.on("message", async (channel, message) => {
      if (channel === redisChannel) {
        console.log("new message from redis", message);
        io.emit("message", message);
        await produceMessage(message);
        console.log("Message Produced to Kafka Broker");
      }
    });
  }

  get io() {
    return this._io;
  }
}

export default SocketService;
