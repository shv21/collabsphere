import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env relative to this file so configuration works no matter
// which directory the process was started from. This module must be imported
// before any other local module that reads process.env at import time
// (for example the upload middleware's file-size limit).
dotenv.config({ path: path.resolve(__dirname, '../.env') });
