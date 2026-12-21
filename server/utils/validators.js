import mongoose from 'mongoose';

export const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

export const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim();
};

// Keep this list in sync with the upload allowlist in middleware/upload.js so
// every accepted source file gets a text preview and can be sent to Gemini.
export const isAllowedCodeFile = (extension) => {
  const allowed = [
    '.js', '.jsx', '.ts', '.tsx', '.py',
    '.css', '.scss', '.json', '.md', '.markdown', '.txt',
    '.sh', '.yaml', '.yml', '.xml', '.sql', '.c', '.cpp', '.h',
    '.java', '.go', '.rs', '.php', '.rb'
  ];
  return allowed.includes(extension.toLowerCase());
};

// SVG is deliberately excluded: it can contain executable script and must
// never be served inline from the application origin.
export const isAllowedImageFile = (extension) => {
  const allowed = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
  return allowed.includes(extension.toLowerCase());
};

const MIME_TYPES = {
  '.js': 'text/javascript',
  '.jsx': 'text/javascript',
  '.ts': 'text/plain',
  '.tsx': 'text/plain',
  '.json': 'application/json',
  '.html': 'text/html',
  '.htm': 'text/html',
  '.css': 'text/css',
  '.scss': 'text/plain',
  '.py': 'text/x-python',
  '.md': 'text/markdown',
  '.markdown': 'text/markdown',
  '.txt': 'text/plain',
  '.sql': 'text/plain',
  '.yaml': 'text/yaml',
  '.yml': 'text/yaml',
  '.xml': 'application/xml',
  '.c': 'text/plain',
  '.cpp': 'text/plain',
  '.h': 'text/plain',
  '.java': 'text/plain',
  '.go': 'text/plain',
  '.rs': 'text/plain',
  '.php': 'text/plain',
  '.rb': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

// Server-side MIME resolution so a forged multipart Content-Type is ignored.
export const getMimeTypeForExtension = (extension) => {
  return MIME_TYPES[extension.toLowerCase()] || 'application/octet-stream';
};
