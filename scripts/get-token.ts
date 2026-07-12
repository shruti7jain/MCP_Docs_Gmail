import { google } from 'googleapis';
import fs from 'fs';
import http from 'http';
import url from 'url';
import { execSync } from 'child_process';

const CREDENTIALS_PATH = 'client_secret_172574623845-2ekgtm7s29ua2fe312dasci35pvf5nhd.apps.googleusercontent.com.json';
const TOKEN_PATH = 'tokens.json';

if (!fs.existsSync(CREDENTIALS_PATH)) {
  console.error(`Error: Could not find ${CREDENTIALS_PATH}`);
  process.exit(1);
}

const content = fs.readFileSync(CREDENTIALS_PATH, 'utf-8');
const credentials = JSON.parse(content);
const { client_secret, client_id } = credentials.installed || credentials.web;

const PORT = 3000;
const redirectUri = `http://localhost:${PORT}`;

const oauth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirectUri
);

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/documents'
];

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
});

console.log('----------------------------------------------------');
console.log('Authorize this app by visiting this url:\n');
console.log(authUrl);
console.log('----------------------------------------------------');
console.log(`Waiting for authorization on ${redirectUri}...`);

const server = http.createServer((req, res) => {
  try {
    const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    const code = parsedUrl.searchParams.get('code');
    
    if (code) {
      console.log('\nAuthorization code received! Fetching tokens via curl (workaround for Node network issues)...');
      
      const data = `client_id=${client_id}&client_secret=${client_secret}&code=${code}&grant_type=authorization_code&redirect_uri=${redirectUri}`;
      const curlCmd = `curl -s -X POST https://oauth2.googleapis.com/token -d "${data}"`;
      
      try {
        const result = execSync(curlCmd).toString();
        const tokens = JSON.parse(result);
        
        if (tokens.error) {
          throw new Error(tokens.error_description || tokens.error);
        }
        
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
        
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h1>Success!</h1><p>Authentication complete. You can close this tab and return to the terminal.</p>');
        console.log(`\n--- Success! ---`);
        console.log(`Tokens stored to ${TOKEN_PATH}`);
        
        setTimeout(() => {
          server.close();
          process.exit(0);
        }, 1000);
      } catch (err) {
        console.error('Error fetching token with curl:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Authentication failed during curl fetch.');
        process.exit(1);
      }
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found or Missing Code');
    }
  } catch (err) {
    console.error('Error processing request:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Server error.');
  }
});

server.listen(PORT, () => {
  // Server is running
});
