import { invokeLLM } from "./_core/llm";

/**
 * Moderation response from LLM
 */
export interface ModerationResult {
  isFlagged: boolean;
  reason?: string;
  confidence: number;
}

/**
 * Check if a message should be flagged using LLM
 * Detects spam, inappropriate content, and other violations
 */
export async function moderateMessage(content: string): Promise<ModerationResult> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a content moderation AI for a public chat application. Analyze messages for:
1. Spam (repetitive content, advertising, phishing)
2. Hate speech or discrimination
3. Explicit sexual content
4. Violence or threats
5. Misinformation or dangerous advice

Respond with ONLY a JSON object (no markdown, no extra text) with this exact structure:
{
  "isFlagged": boolean,
  "reason": "brief reason if flagged, null otherwise",
  "confidence": number between 0 and 1
}

Be lenient with casual conversation and jokes. Only flag genuinely problematic content.`,
        },
        {
          role: "user",
          content: `Moderate this message: "${content}"`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "moderation_result",
          strict: true,
          schema: {
            type: "object",
            properties: {
              isFlagged: {
                type: "boolean",
                description: "Whether the message should be flagged",
              },
              reason: {
                type: ["string", "null"],
                description: "Reason for flagging if applicable",
              },
              confidence: {
                type: "number",
                description: "Confidence score between 0 and 1",
              },
            },
            required: ["isFlagged", "reason", "confidence"],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the LLM response
    const messageContent = response.choices[0]?.message.content;
    const responseText = typeof messageContent === 'string' ? messageContent : "{}";
    const parsed = JSON.parse(responseText);

    return {
      isFlagged: parsed.isFlagged || false,
      reason: parsed.reason,
      confidence: parsed.confidence || 0,
    };
  } catch (error) {
    console.error("[Moderation] Failed to moderate message:", error);
    // On error, don't flag the message to avoid false positives
    return {
      isFlagged: false,
      reason: undefined,
      confidence: 0,
    };
  }
}

