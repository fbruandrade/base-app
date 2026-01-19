import { createClient } from "redis";

type CacheSetOptions = {
  ttlSeconds?: number;
};

type RedisClient = ReturnType<typeof createClient>;

let redisClient: RedisClient | null = null;
let redisConnectPromise: Promise<RedisClient> | null = null;

async function getRedisClient(): Promise<RedisClient | null> {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  if (redisClient) return redisClient;
  if (redisConnectPromise) return redisConnectPromise;

  const client = createClient({ url });
  redisConnectPromise = (client.connect() as unknown as Promise<void>).then(() => {
    redisClient = client;
    return client;
  });

  try {
    return await redisConnectPromise;
  } catch {
    redisConnectPromise = null;
    redisClient = null;
    return null;
  }
}

export async function cacheGetJson<T>(key: string): Promise<T | null> {
  const client = await getRedisClient();
  if (!client) return null;

  const raw = await client.get(key);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSetJson(key: string, value: unknown, options: CacheSetOptions = {}) {
  const client = await getRedisClient();
  if (!client) return;

  const payload = JSON.stringify(value);
  if (options.ttlSeconds && options.ttlSeconds > 0) {
    await client.set(key, payload, { EX: options.ttlSeconds });
    return;
  }

  await client.set(key, payload);
}
