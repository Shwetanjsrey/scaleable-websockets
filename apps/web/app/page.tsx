"use client";
import { FormEvent, useMemo, useState } from "react";
import { useSocket } from "../context/SocketProvider";
import classes from "./page.module.css";

export default function Page() {
  const { sendMessage, messages, isConnected } = useSocket();
  const [message, setMessage] = useState("");
  const [displayName, setDisplayName] = useState("Shwetanj");

  const latestMessageTime = useMemo(() => {
    const latest = messages[messages.length - 1];
    if (!latest) {
      return "No messages yet";
    }

    return new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(latest.sentAt));
  }, [messages]);

  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(message, displayName);
    setMessage("");
  };

  return (
    <main className={classes.shell}>
      <section className={classes.sidebar} aria-label="Project details">
        <div>
          <p className={classes.kicker}>Realtime Chat</p>
          <h1>Scaleable Chat</h1>
          <p className={classes.summary}>
            A Next.js client connected to a Node.js Socket.IO gateway, designed
            for low-latency messaging and asynchronous persistence.
          </p>
        </div>

        <div className={classes.metrics}>
          <div>
            <span>{messages.length}</span>
            <p>Messages</p>
          </div>
          <div>
            <span>{latestMessageTime}</span>
            <p>Latest activity</p>
          </div>
        </div>

        <div className={classes.stack}>
          <span>Next.js</span>
          <span>Node.js</span>
          <span>Socket.IO</span>
          <span>Redis Pub/Sub</span>
          <span>Kafka</span>
          <span>PostgreSQL</span>
        </div>
      </section>

      <section className={classes.chatPanel} aria-label="Chat room">
        <header className={classes.chatHeader}>
          <div>
            <p className={classes.roomLabel}>Public room</p>
            <h2>Engineering Lounge</h2>
          </div>
          <div className={classes.connection}>
            <span
              className={
                isConnected ? classes.statusOnline : classes.statusOffline
              }
            />
            {isConnected ? "Connected" : "Disconnected"}
          </div>
        </header>

        <div className={classes.messages} aria-live="polite">
          {messages.length === 0 ? (
            <div className={classes.emptyState}>
              <h3>Start the conversation</h3>
              <p>
                Send a message from this browser, then open another tab to watch
                Socket.IO broadcast it in real time.
              </p>
            </div>
          ) : (
            messages.map((item) => (
              <article className={classes.messageBubble} key={item.id}>
                <div className={classes.messageMeta}>
                  <strong>{item.author}</strong>
                  <time dateTime={item.sentAt}>
                    {new Intl.DateTimeFormat("en", {
                      hour: "numeric",
                      minute: "2-digit",
                    }).format(new Date(item.sentAt))}
                  </time>
                </div>
                <p>{item.text}</p>
              </article>
            ))
          )}
        </div>

        <form className={classes.composer} onSubmit={handleSend}>
          <label className={classes.nameField}>
            Display name
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Your name"
            />
          </label>
          <label className={classes.messageField}>
            Message
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type a message..."
            />
          </label>
          <button disabled={!message.trim() || !isConnected} type="submit">
            Send
          </button>
        </form>
      </section>
    </main>
  );
}
