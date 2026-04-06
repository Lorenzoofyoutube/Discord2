import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, messages, activityLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get all messages with user information, ordered by creation date
 */
export async function getAllMessages() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get messages: database not available");
    return [];
  }

  try {
    const result = await db
      .select({
        id: messages.id,
        content: messages.content,
        isModerated: messages.isModerated,
        flaggedReason: messages.flaggedReason,
        createdAt: messages.createdAt,
        userName: users.name,
        userId: users.id,
      })
      .from(messages)
      .innerJoin(users, eq(messages.userId, users.id))
      .orderBy(messages.createdAt);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get messages:", error);
    throw error;
  }
}

/**
 * Create a new message
 */
export async function createMessage(userId: number, content: string, isModerated: number = 0, flaggedReason?: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create message: database not available");
    return null;
  }

  try {
    const result = await db.insert(messages).values({
      userId,
      content,
      isModerated,
      flaggedReason,
    });
    return result;
  } catch (error) {
    console.error("[Database] Failed to create message:", error);
    throw error;
  }
}

/**
 * Get total message count
 */
export async function getMessageCount() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get message count: database not available");
    return 0;
  }

  try {
    const result = await db.select({ count: sql<number>`COUNT(*)` }).from(messages);
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get message count:", error);
    throw error;
  }
}

/**
 * Log activity event
 */
export async function logActivity(eventType: string, messageCount?: number, description?: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot log activity: database not available");
    return null;
  }

  try {
    const result = await db.insert(activityLog).values({
      eventType,
      messageCount,
      description,
    });
    return result;
  } catch (error) {
    console.error("[Database] Failed to log activity:", error);
    throw error;
  }
}
