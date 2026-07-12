import { google } from 'googleapis';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

// Load environment variables from the .env file in the project root
dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
// Remove any quotes the user might have accidentally pasted around the token
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN?.replace(/^"|"$/g, '');

if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
  console.error("Missing Google OAuth credentials in environment variables.");
  console.error("Please set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN.");
  process.exit(1);
}

// Fix for node-fetch "Premature close" issue on Windows with gzip
google.options({
  headers: {
    'Accept-Encoding': 'identity'
  }
});

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  "http://localhost" // Required by constructor, but unused for refresh token flow here
);

let credentials = { refresh_token: REFRESH_TOKEN };
try {
  const tokenPath = path.join(PROJECT_ROOT, 'tokens.json');
  if (fs.existsSync(tokenPath)) {
    const tokens = JSON.parse(fs.readFileSync(tokenPath, 'utf-8'));
    credentials = { ...credentials, ...tokens };
  }
} catch (e) {
  // Ignore
}

oauth2Client.setCredentials(credentials);

export const gmailClient = google.gmail({ version: 'v1', auth: oauth2Client });
export const docsClient = google.docs({ version: 'v1', auth: oauth2Client });
