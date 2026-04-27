async function render(csrfToken, userId) {
  return `
<div class="container">
    <div class="dashboard-header">
        <div class="search-bar">
            <input type="text" id="searchInput" placeholder="Search files...">
            <button class="btn-secondary" onclick="searchFiles()" style="width: auto; padding: 8px 24px;">Search</button>
        </div>
        <div style="display: flex; gap: 10px;">
            <button class="btn" onclick="showCreateFolderModal()" style="width: auto; padding: 8px 24px; background: #34a853;">📁 New Folder</button>
            <button class="btn" onclick="document.getElementById('fileInput').click()" style="width: auto; padding: 8px 24px;">+ Upload</button>
        </div>
        <input type="file" id="fileInput" style="display: none" multiple>
    </div>
    
    <!-- Modal tạo thư mục -->
    <div id="folderModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
        <div style="background: white; border-radius: 8px; padding: 24px; width: 400px; max-width: 90%;">
            <h3 style="margin-bottom: 20px;">Create New Folder</h3>
            <input type="text" id="folderName" placeholder="Folder name" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 20px;">
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
                <button onclick="closeFolderModal()" class="btn-secondary" style="padding: 8px 16px;">Cancel</button>
                <button onclick="createFolder()" class="btn" style="padding: 8px 16px;">Create</button>
            </div>
        </div>
    </div>
    
    <div class="upload-area" onclick="document.getElementById('fileInput').click()">
        <div>📁 Drag and drop files here or click to upload</div>
        <div style="font-size: 12px; color: #5f6368; margin-top: 8px;">Maximum file size: 50MB</div>
    </div>
    
    <div class="file-list" id="fileList">
        <div style="padding: 24px; text-align: center; color: #5f6368;">Loading files...</div>
    </div>
</div>

<script>
    let currentFiles = [];

    async function loadFiles() {
        try {
            const response = await fetch('/api/files');
            const data = await response.json();
            if (data.files) {
                currentFiles = data.files;
                renderFileList(currentFiles);
            } else {
                renderFileList([]);
            }
        } catch (error) {
            console.error('Load files error:', error);
            showToast('Failed to load files', true);
        }
    }

    // Hiển thị modal tạo thư mục
    function showCreateFolderModal() {
        document.getElementById('folderModal').style.display = 'flex';
        document.getElementById('folderName').value = '';
    }

    // Đóng modal
    function closeFolderModal() {
        document.getElementById('folderModal').style.display = 'none';
    }

    // Tạo thư mục mới
    async function createFolder() {
        const folderName = document.getElementById('folderName').value.trim();
        
        if (!folderName) {
            showToast('Please enter folder name', true);
            return;
        }
        
        try {
            const response = await fetch('/api/folder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ folderName: folderName })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showToast('Folder created successfully');
                closeFolderModal();
                loadFiles(); // Tải lại danh sách
            } else {
                showToast(data.error || 'Failed to create folder', true);
            }
        } catch (error) {
            console.error('Create folder error:', error);
            showToast('Network error', true);
        }
    }

    function renderFileList(files) {
        const container = document.getElementById('fileList');
        if (!files || files.length === 0) {
            container.innerHTML = '<div style="padding: 48px; text-align: center; color: #5f6368;">No files or folders found</div>';
            return;
        }
        
        // Sắp xếp: thư mục lên trước, file xuống sau
        const sortedFiles = [...files].sort((a, b) => {
            const aIsFolder = a.mimeType === 'application/vnd.google-apps.folder';
            const bIsFolder = b.mimeType === 'application/vnd.google-apps.folder';
            if (aIsFolder && !bIsFolder) return -1;
            if (!aIsFolder && bIsFolder) return 1;
            return (a.fileName || a.name).localeCompare(b.fileName || b.name);
        });
        
        let html = '';
        for (let i = 0; i < sortedFiles.length; i++) {
            const file = sortedFiles[i];
            const fileId = file.googleFileId || file.id;
            const fileName = file.fileName || file.name;
            const fileHash = file.fileHash || file.hash;
            const fileSize = file.size || 0;
            const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
            
            html += '<div class="file-item" data-id="' + fileId + '">';
            html += '<div class="file-info">';
            html += '<span class="file-icon">' + (isFolder ? '📁' : '📄') + '</span>';
            html += '<span class="file-name">' + escapeHtml(fileName) + '</span>';
            
            if (fileHash && !isFolder) {
                html += '<span class="hash-badge" data-id="' + fileId + '">🔑 View Hash</span>';
            }
            if (!isFolder) {
                html += '<span style="font-size: 12px; color: #5f6368;">' + formatSize(fileSize) + '</span>';
            }
            html += '</div>';
            html += '<div class="file-actions">';
            
            if (!isFolder) {
                html += '<button class="download-btn" data-id="' + fileId + '">⬇️ Download</button>';
            }
            html += '<button class="delete-btn" data-id="' + fileId + '">🗑️ Delete</button>';
            html += '</div>';
            html += '</div>';
        }
        container.innerHTML = html;
        
        // Gắn sự kiện cho nút Download
        const downloadBtns = document.querySelectorAll('.download-btn');
        for (let i = 0; i < downloadBtns.length; i++) {
            downloadBtns[i].onclick = function() {
                const id = this.getAttribute('data-id');
                if (id) downloadFile(id);
            };
        }
        
        // Gắn sự kiện cho nút Delete
        const deleteBtns = document.querySelectorAll('.delete-btn');
        for (let i = 0; i < deleteBtns.length; i++) {
            deleteBtns[i].onclick = function() {
                const id = this.getAttribute('data-id');
                if (id) deleteFile(id);
            };
        }
        
        // Gắn sự kiện cho hash badge
        const hashBadges = document.querySelectorAll('.hash-badge');
        for (let i = 0; i < hashBadges.length; i++) {
            hashBadges[i].onclick = function() {
                const id = this.getAttribute('data-id');
                if (id) showHash(id);
            };
        }
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatSize(bytes) {
        if (!bytes) return '';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

    async function showHash(fileId) {
        try {
            const response = await fetch('/api/hash/' + fileId);
            if (!response.ok) throw new Error('Failed to get hash');
            const data = await response.json();
            showToast('File: ' + (data.fileName || 'Unknown') + '\\nSHA-256: ' + (data.hash || 'N/A').substring(0, 16) + '...');
        } catch (error) {
            console.error('Hash error:', error);
            showToast('Failed to get hash', true);
        }
    }

    function downloadFile(fileId) {
        if (!fileId) {
            showToast('Error: Invalid file ID', true);
            return;
        }
        window.location.href = '/api/download/' + fileId;
        showToast('Download started');
    }

    async function deleteFile(fileId) {
        if (!fileId) {
            showToast('Error: Invalid file ID', true);
            return;
        }
        
        if (!confirm('Are you sure you want to delete this item?')) {
            return;
        }
        
        try {
            const response = await fetch('/api/delete/' + fileId, { 
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showToast(data.message || 'Deleted successfully');
                await loadFiles();
            } else {
                showToast(data.error || 'Delete failed', true);
            }
        } catch (error) {
            console.error('Delete error:', error);
            showToast('Network error: ' + error.message, true);
        }
    }

    async function searchFiles() {
        const query = document.getElementById('searchInput').value;
        if (!query || query.length < 2) {
            loadFiles();
            return;
        }
        try {
            const response = await fetch('/api/search?q=' + encodeURIComponent(query));
            const data = await response.json();
            if (data.files) renderFileList(data.files);
        } catch (error) {
            console.error('Search error:', error);
            showToast('Search failed', true);
        }
    }

    // Upload handler
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.onchange = async function(e) {
            const files = e.target.files;
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const formData = new FormData();
                formData.append('file', file);
                try {
                    const response = await fetch('/api/upload', { method: 'POST', body: formData });
                    const data = await response.json();
                    if (response.ok) {
                        showToast('Uploaded: ' + file.name);
                        loadFiles();
                    } else {
                        showToast('Failed: ' + file.name + ' - ' + (data.error || 'Unknown'), true);
                    }
                } catch (error) {
                    console.error('Upload error:', error);
                    showToast('Failed: ' + file.name, true);
                }
            }
            fileInput.value = '';
        };
    }

    // Search on Enter key
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.onkeypress = function(e) {
            if (e.key === 'Enter') {
                searchFiles();
            }
        };
    }

    // Load files on page load
    loadFiles();
</script>
  `;
}

module.exports = { render };