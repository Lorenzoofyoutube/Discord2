import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createMessage, getAllMessages, getMessageCount, logActivity } from "./db";
import { moderateMessage } from "./moderation";
import { notifyOwner } from "./_core/notification";
import { broadcastNewMessage, broadcastActivityUpdate } from "./_core/websocket";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  chat: router({
    /**
     * Get all messages from the public chat
     */
    getMessages: publicProcedure.query(async () => {
      return await getAllMessages();
    }),

    /**
     * Send a new message to the public chat
     * Includes automatic moderation check
     */
    sendMessage: protectedProcedure
      .input(
        z.object({
          content: z.string().min(1).max(1000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new Error("User not authenticated");
        }

        // Moderate the message
        const moderation = await moderateMessage(input.content);

        // Create the message
        const result = await createMessage(
          ctx.user.id,
          input.content,
          moderation.isFlagged ? 1 : 0,
          moderation.reason
        );

        // Broadcast new message to all connected clients
        const allMessages = await getAllMessages();
        const newMessage = allMessages[allMessages.length - 1];
        if (newMessage) {
          broadcastNewMessage({
            id: newMessage.id,
            userName: newMessage.userName || "Anônimo",
            content: newMessage.content,
            createdAt: newMessage.createdAt,
            isModerated: newMessage.isModerated,
            flaggedReason: newMessage.flaggedReason || undefined,
          });
        }

        // Log moderation event if flagged
        if (moderation.isFlagged) {
          await logActivity(
            "moderation",
            undefined,
            `Message flagged: ${moderation.reason}`
          );

          // Broadcast moderation event
          broadcastActivityUpdate({
            eventType: "moderation",
            description: `Message flagged: ${moderation.reason}`,
          });

          // Notify owner about flagged message
          await notifyOwner({
            title: "Chat Moderation Alert",
            content: `A message was flagged for: ${moderation.reason}. Content: "${input.content.substring(0, 100)}..."`,
          });
        }

        // Check for activity milestones
        const messageCount = await getMessageCount();
        const milestones = [10, 50, 100, 500, 1000];

        if (milestones.includes(messageCount)) {
          await logActivity(
            "milestone",
            messageCount,
            `Chat reached ${messageCount} messages!`
          );

          // Broadcast milestone event
          broadcastActivityUpdate({
            eventType: "milestone",
            messageCount: messageCount,
            description: `Chat reached ${messageCount} messages!`,
          });

          // Notify owner about milestone
          await notifyOwner({
            title: `Chat Milestone: ${messageCount} Messages!`,
            content: `Your public chat has reached ${messageCount} messages. Great engagement!`,
          });
        }

        return result;
      }),

    /**
     * Get total message count
     */
    getMessageCount: publicProcedure.query(async () => {
      return await getMessageCount();
    }),
  }),
});

export type AppRouter = typeof appRouter;
