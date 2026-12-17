"use node";
import { action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";
import { ConvexError } from "convex/values";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { parseLegalCheckAnswer } from "../lib/parseLegalCheckAnswer";

/**
 * Checks if a document is a legal document using Gemini and updates the document record.
 * @param documentId - The ID of the document to check
 */
export const checkLegalDocument = action({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const doc = await ctx.runQuery(api.documents.getDocument, { documentId });
    if (!doc || !doc.content)
      throw new ConvexError("Document not found or has no content");

    try {
      const apiKey = process.env.GOOGLE_API_KEY;
      if (!apiKey) throw new Error("GOOGLE_API_KEY not set");
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `Is the following document a legal document (such as a contract, agreement, policy, or court filing)? Reply with exactly one word: yes or no.\n\n${doc.content.slice(0, 20000)}`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const geminiText = await response.text();
      const answer = parseLegalCheckAnswer(geminiText);
      if (answer === "no") {
        // Delete the document only on a clear "no"
        await ctx.runMutation(api.documents.deleteDocument, { documentId });
        return { deleted: true };
      }
      if (answer === "unclear") {
        console.warn("Unclear Gemini legal check reply, keeping document:", geminiText);
      }
      // Keep the document if legal or unclear
      return { deleted: false };
    } catch (err) {
      // Do not delete on error, just log
      console.error("Error in Gemini legal check:", err);
      return {
        deleted: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  },
});
