const { google } = require('googleapis');
const { Readable } = require('stream');
const crypto = require('crypto');

let driveClient = null;

async function initGoogleDrive() {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_DRIVE_CLIENT_ID,
    process.env.GOOGLE_DRIVE_CLIENT_SECRET,
    process.env.GOOGLE_DRIVE_REDIRECT_URI
  );
  
  auth.setCredentials({
    refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN
  });
  
  driveClient = google.drive({ version: 'v3', auth });
  return driveClient;
}

async function getDriveClient() {
  if (!driveClient) {
    await initGoogleDrive();
  }
  return driveClient;
}

async function uploadFileToDrive(fileBuffer, fileName, mimeType, parentFolderId = 'root') {
  const drive = await getDriveClient();
  const stream = Readable.from(fileBuffer);
  
  const fileMetadata = {
    name: fileName,
    parents: [parentFolderId]
  };
  
  const media = {
    mimeType: mimeType,
    body: stream
  };
  
  const response = await drive.files.create({
    requestBody: fileMetadata,
    media: media,
    fields: 'id, name, size, md5Checksum, createdTime'
  });
  
  return response.data;
}

async function downloadFileFromDrive(fileId) {
  const drive = await getDriveClient();
  const response = await drive.files.get(
    { fileId, alt: 'media' },
    { responseType: 'stream' }
  );
  
  return response.data;
}

async function deleteFileFromDrive(fileId) {
  const drive = await getDriveClient();
  await drive.files.delete({ fileId });
  return true;
}

async function listFilesInFolder(folderId = 'root') {
  const drive = await getDriveClient();
  const response = await drive.files.list({
    q: `'${folderId}' in parents and trashed=false`,
    fields: 'files(id, name, mimeType, size, md5Checksum, createdTime, modifiedTime)',
    orderBy: 'folder, name_natural'
  });
  return response.data.files;
}

async function createFolder(folderName, parentFolderId = 'root') {
  const drive = await getDriveClient();
  const fileMetadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [parentFolderId]
  };
  
  const response = await drive.files.create({
    requestBody: fileMetadata,
    fields: 'id, name'
  });
  
  return response.data;
}

async function searchFiles(query, userIdFolderId) {
  const drive = await getDriveClient();
  const searchQuery = `name contains '${query}' and '${userIdFolderId}' in parents and trashed=false`;
  
  const response = await drive.files.list({
    q: searchQuery,
    fields: 'files(id, name, mimeType, size, md5Checksum, createdTime)'
  });
  
  return response.data.files;
}

function calculateFileHash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

module.exports = {
  initGoogleDrive,
  getDriveClient,
  uploadFileToDrive,
  downloadFileFromDrive,
  deleteFileFromDrive,
  listFilesInFolder,
  createFolder,
  searchFiles,
  calculateFileHash
};