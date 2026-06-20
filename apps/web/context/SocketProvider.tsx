"use client";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

interface SocketProviderProps {
  children?: React.ReactNode;
}

export interface ChatMessage {
  id: string;
  text: string;
  author: string;
  sentAt: string;
}

interface ISocketContext {
  // eslint-disable-next-line no-unused-vars
  sendMessage: (...args: [string, string?]) => void;
  messages: ChatMessage[];
  isConnected: boolean;
}

const SocketContext = React.createContext<ISocketContext | null>(null);

export const useSocket = () => {
  const state = useContext(SocketContext);
  if (!state) throw new Error(`state is undefined`);

  return state;
};

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const sendMessage: ISocketContext["sendMessage"] = useCallback(
    (msg, author = "Guest") => {
      const text = msg.trim();
      if (!text || !socket) {
        return;
      }

      socket.emit("event:message", {
        author: author.trim() || "Guest",
        message: text,
        sentAt: new Date().toISOString(),
      });
    },
    [socket]
  );

  const onMessageRec = useCallback((msg: string) => {
    try {
      const data = JSON.parse(msg) as Partial<ChatMessage> & {
        message?: string;
      };

      setMessages((prev) => [
        ...prev,
        {
          id: data.id ?? `${Date.now()}-${prev.length}`,
          text: data.text ?? data.message ?? "",
          author: data.author ?? "Anonymous",
          sentAt: data.sentAt ?? new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${prev.length}`,
          text: msg,
          author: "Anonymous",
          sentAt: new Date().toISOString(),
        },
      ]);
    }
  }, []);

  useEffect(() => {
    const _socket = io(
      process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:8000"
    );

    _socket.on("connect", () => setIsConnected(true));
    _socket.on("disconnect", () => setIsConnected(false));
    _socket.on("message", onMessageRec);

    setSocket(_socket);

    return () => {
      _socket.off("connect");
      _socket.off("disconnect");
      _socket.off("message", onMessageRec);
      _socket.disconnect();
      setSocket(undefined);
      setIsConnected(false);
    };
  }, [onMessageRec]);

  return (
    <SocketContext.Provider value={{ sendMessage, messages, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
