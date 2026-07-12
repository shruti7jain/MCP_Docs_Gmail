import { draftEmail, sendEmail } from "../src/tools/gmail.js";
import { appendToDoc } from "../src/tools/docs.js";

async function runTests() {
  console.log("Starting tests...");

  try {
    console.log("Testing draftEmail...");
    const draft = await draftEmail("test@example.com", "Test Draft", "This is a test draft email.");
    console.log("Draft created successfully:", draft.id);
  } catch (error) {
    console.error("Failed to create draft:", error);
  }

  try {
    console.log("Testing sendEmail...");
    const sent = await sendEmail("test@example.com", "Test Send", "This is a test sent email.");
    console.log("Email sent successfully:", sent.id);
  } catch (error) {
    console.error("Failed to send email:", error);
  }

  try {
    console.log("Testing appendToDoc...");
    // We need a valid document ID to test this. We will use a placeholder or prompt the user.
    // For now, we will skip or expect failure if the ID is invalid.
    const docId = process.env.TEST_DOC_ID;
    if (docId) {
      await appendToDoc(docId, "This is a test appended text.");
      console.log("Text appended successfully.");
    } else {
      console.log("Skipping appendToDoc test: TEST_DOC_ID not provided in environment.");
    }
  } catch (error) {
    console.error("Failed to append to doc:", error);
  }

  console.log("Tests finished.");
}

runTests();
