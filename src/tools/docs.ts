import { z } from "zod";
import { docsClient } from "../auth.js";

export const AppendToDocSchema = z.object({
  documentId: z.string().min(1, "Document ID is required"),
  text: z.string().min(1, "Text to append is required")
});

export async function appendToDoc(documentId: string, text: string) {
  // First, fetch the document to get its structural bounds.
  const doc = await docsClient.documents.get({ documentId });
  const content = doc.data.body?.content;
  
  if (!content) {
    throw new Error("Could not retrieve document content.");
  }

  // The last structural element is the end of the document.
  // We need to insert text at (endIndex - 1) of the body.
  const lastElement = content[content.length - 1];
  const insertionIndex = lastElement.endIndex ? lastElement.endIndex - 1 : 1;

  const response = await docsClient.documents.batchUpdate({
    documentId,
    requestBody: {
      requests: [
        {
          insertText: {
            location: {
              index: insertionIndex
            },
            text: text + "\n"
          }
        }
      ]
    }
  });

  return response.data;
}
