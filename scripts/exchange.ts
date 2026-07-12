import { google } from 'googleapis';
import fs from 'fs';
const credentialsContent = fs.readFileSync('client_secret_172574623845-2ekgtm7s29ua2fe312dasci35pvf5nhd.apps.googleusercontent.com.json', 'utf-8');
const credentials = JSON.parse(credentialsContent);
const { client_secret, client_id, redirect_uris } = credentials.installed || credentials.web;
const oauth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris && redirect_uris.length > 0 ? redirect_uris[0] : "http://localhost");
oauth2Client.getToken("4/0AXEQxIAnsp8kCghqfC2J5GFzAu4IcZG5nIf8C3FG_ZLR6fNWy3mcEf9Z-Key7G4y9WUh5A").then(({tokens}) => {
  fs.writeFileSync('tokens.json', JSON.stringify(tokens, null, 2));
  console.log("Tokens saved");
}).catch(console.error);
