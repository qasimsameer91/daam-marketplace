import { z } from "zod";

/** Max message length, matching the `messages.body` check constraint. */
export const MESSAGE_MAX_LENGTH = 2000;

export const uuidSchema = z.string().uuid();

export const sendMessageSchema = z.object({
  conversationId: uuidSchema,
  body: z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().min(1).max(MESSAGE_MAX_LENGTH)),
});
export type SendMessageInput = z.input<typeof sendMessageSchema>;

export const startConversationSchema = z.object({ listingId: uuidSchema });
export const conversationIdSchema = z.object({ conversationId: uuidSchema });
export const notificationIdSchema = z.object({ notificationId: uuidSchema });
