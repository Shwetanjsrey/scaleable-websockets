import { Kafka, Producer } from "kafkajs";
import prismaClient from "./prisma";
import { getEnv } from "../config/env";

const kafkaTopic = getEnv("KAFKA_TOPIC", "MESSAGES");

const kafka = new Kafka({
  clientId: getEnv("KAFKA_CLIENT_ID", "scaleable-chat"),
  brokers: getEnv("KAFKA_BROKERS", "localhost:9092").split(","),
});

let producer: null | Producer = null;

async function withRetry<T>(
  label: string,
  operation: () => Promise<T>,
  retries = 10
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      console.log(`${label} failed. Retrying (${attempt}/${retries})...`);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }

  throw lastError;
}

export async function createProducer() {
  if (producer) return producer;

  const _producer = kafka.producer();
  await withRetry("Kafka producer connection", () => _producer.connect());
  producer = _producer;
  return producer;
}

export async function produceMessage(message: string) {
  const producer = await createProducer();
  await producer.send({
    messages: [{ key: `message-${Date.now()}`, value: message }],
    topic: kafkaTopic,
  });
  return true;
}

export async function startMessageConsumer() {
  console.log("Consumer is running..");
  const consumer = kafka.consumer({
    groupId: getEnv("KAFKA_GROUP_ID", "scaleable-chat-consumer"),
  });
  await withRetry("Kafka consumer connection", () => consumer.connect());
  await consumer.subscribe({ topic: kafkaTopic, fromBeginning: true });

  await consumer.run({
    autoCommit: true,
    eachMessage: async ({ message, pause }) => {
      if (!message.value) return;
      console.log(`New Message Recv..`);
      try {
        const payload = JSON.parse(message.value.toString()) as {
          text?: string;
          message?: string;
        };

        await prismaClient.message.create({
          data: {
            text: payload.text ?? payload.message ?? message.value.toString(),
          },
        });
      } catch (err) {
        console.log("Failed to persist Kafka message", err);
        pause();
        setTimeout(() => {
          consumer.resume([{ topic: kafkaTopic }]);
        }, 60 * 1000);
      }
    },
  });
}
export default kafka;
