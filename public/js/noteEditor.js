// Note editor with auto-save
var currentNoteId = null;
var isPasswordProtected = false;
var saveTimeout = null;

function initEditor(noteId, passwordProtected) {
  currentNoteId = noteId;
  isPasswordProtected = !!passwordProtected;
  
  var titleInput = document.getElementById('note-title');
  var contentInput = document.getElementById('note-content');
  
  function autoResize() {
    contentInput.style.height = 'auto';
    contentInput.style.height = contentInput.scrollHeight + 'px';
  }
  autoResize();
  
  titleInput.addEventListener('input', function() { debounceSave(); });
  contentInput.addEventListener('input', function() {
    autoResize();
    debounceSave();
  });
}

function debounceSave() {
  var indicator = document.getElementById('save-indicator');
  indicator.className = 'save-indicator saving';
  indicator.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i><span>Đang lưu...</span>';
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(function() { saveNote(); }, 1000);
}

function saveNote() {
  var title = document.getElementById('note-title').value;
  var content = document.getElementById('note-content').value;
  var indicator = document.getElementById('save-indicator');
  
  fetch('/notes/' + currentNoteId, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title, content: content })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      indicator.className = 'save-indicator saved';
      indicator.innerHTML = '<i class="fas fa-check-circle"></i><span>Đã lưu</span>';
    } else {
      indicator.className = 'save-indicator';
      indicator.innerHTML = '<i class="fas fa-exclamation-circle text-red-500"></i><span class="text-red-500">Lỗi</span>';
    }
  })
  .catch(function() {
    indicator.className = 'save-indicator';
    indicator.innerHTML = '<i class="fas fa-exclamation-circle text-red-500"></i><span class="text-red-500">Lỗi</span>';
  });
}

function togglePinEditor() {
  fetch('/notes/' + currentNoteId + '/pin', { method: 'POST' })
  .then(function(res) { return res.json(); })
  .then(function(data) { if (data.success) window.location.reload(); })
  .catch(function() { showToast('Không thể ghim ghi chú', 'error'); });
}

function uploadImages(files) {
  if (!files || files.length === 0) return;
  var formData = new FormData();
  for (var i = 0; i < files.length; i++) {
    formData.append('images', files[i]);
  }
  fetch('/notes/' + currentNoteId + '/images', { method: 'POST', body: formData })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      var container = document.getElementById('note-images');
      data.images.forEach(function(img) {
        var div = document.createElement('div');
        div.className = 'relative group rounded-xl overflow-hidden border border-surface-200';
        div.setAttribute('data-image-id', img.id);
        div.innerHTML = '<img src="' + img.image_path + '" class="w-full h-36 object-cover"><button onclick="deleteImage(' + img.id + ')" class="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"><i class="fas fa-times text-xs"></i></button>';
        container.appendChild(div);
      });
      showToast('Đã tải ảnh lên', 'success');
    }
  })
  .catch(function() { showToast('Không thể tải ảnh lên', 'error'); });
  document.getElementById('image-upload').value = '';
}

function deleteImage(imageId) {
  fetch('/notes/' + currentNoteId + '/images/' + imageId, { method: 'DELETE' })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      var el = document.querySelector('[data-image-id="' + imageId + '"]');
      if (el) { el.style.transition = 'all 0.3s'; el.style.opacity = '0'; setTimeout(function() { el.remove(); }, 300); }
    }
  })
  .catch(function() { showToast('Không thể xóa ảnh', 'error'); });
}

function toggleLabelPanel() {
  var panel = document.getElementById('label-panel');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

function toggleNoteLabel(labelId, btn) {
  var isActive = btn.getAttribute('data-active') === 'true';
  var noteLabels = [];
  document.querySelectorAll('#label-panel button[data-label-id]').forEach(function(b) {
    var lid = parseInt(b.getAttribute('data-label-id'));
    var active = b.getAttribute('data-active') === 'true';
    if (lid === labelId) { if (!isActive) noteLabels.push(lid); }
    else if (active) { noteLabels.push(lid); }
  });
  
  fetch('/notes/' + currentNoteId + '/labels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ labelIds: noteLabels })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      btn.setAttribute('data-active', (!isActive).toString());
      if (!isActive) {
        btn.className = 'text-xs font-medium px-3 py-1.5 rounded-full transition-all bg-primary-500 text-white';
      } else {
        btn.className = 'text-xs font-medium px-3 py-1.5 rounded-full transition-all bg-surface-200 text-surface-600 hover:bg-surface-300';
      }
    }
  })
  .catch(function() { showToast('Không thể cập nhật nhãn', 'error'); });
}

function confirmDeleteEditor() {
  document.getElementById('delete-modal').style.display = 'flex';
}

function executeDeleteEditor() {
  fetch('/notes/' + currentNoteId + '/delete', {
    method: 'POST',
    headers: { 'Accept': 'application/json' }
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) { window.location.href = '/notes'; }
    else { showToast('Không thể xóa', 'error'); }
  })
  .catch(function() { showToast('Không thể xóa', 'error'); });
}

function openPasswordMenu() {
  var modal = document.getElementById('password-modal');
  var content = document.getElementById('password-modal-content');
  
  if (isPasswordProtected) {
    content.innerHTML = '<h3 class="text-lg font-bold mb-5">Bảo mật mật khẩu</h3><div class="space-y-3"><button onclick="showChangePassword()" class="w-full text-left p-3 rounded-xl border border-surface-200 hover:bg-surface-50 transition-all flex items-center gap-3"><i class="fas fa-key text-primary-500"></i><span class="text-sm font-medium">Đổi mật khẩu</span></button><button onclick="showDisablePassword()" class="w-full text-left p-3 rounded-xl border border-red-200 hover:bg-red-50 transition-all flex items-center gap-3"><i class="fas fa-unlock text-red-500"></i><span class="text-sm font-medium text-red-600">Xóa mật khẩu</span></button></div><button onclick="closePasswordModal()" class="btn-secondary w-full mt-4">Hủy</button>';
  } else {
    content.innerHTML = '<h3 class="text-lg font-bold mb-5">Đặt mật khẩu</h3><div class="space-y-4"><div><label class="block text-sm font-medium mb-2">Mật khẩu</label><input type="password" id="new-note-pw" class="input-field" placeholder="Nhập mật khẩu"></div><div><label class="block text-sm font-medium mb-2">Xác nhận mật khẩu</label><input type="password" id="confirm-note-pw" class="input-field" placeholder="Nhập lại mật khẩu"></div><div id="pw-error" class="text-red-500 text-xs" style="display:none;"></div><div class="flex gap-3"><button onclick="closePasswordModal()" class="btn-secondary flex-1">Hủy</button><button onclick="setNotePassword()" class="btn-primary flex-1">Đặt mật khẩu</button></div></div>';
  }
  modal.style.display = 'flex';
}

function closePasswordModal() {
  document.getElementById('password-modal').style.display = 'none';
}

function setNotePassword() {
  var pw = document.getElementById('new-note-pw').value;
  var confirmPw = document.getElementById('confirm-note-pw').value;
  var errEl = document.getElementById('pw-error');
  
  if (pw !== confirmPw) { errEl.textContent = 'Mật khẩu không khớp'; errEl.style.display = 'block'; return; }
  if (pw.length < 1) { errEl.textContent = 'Mật khẩu là bắt buộc'; errEl.style.display = 'block'; return; }
  
  fetch('/notes/' + currentNoteId + '/enable-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: pw, confirmPassword: confirmPw })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      isPasswordProtected = true;
      closePasswordModal();
      showToast('Đã đặt mật khẩu', 'success');
      var btn = document.getElementById('btn-password');
      btn.classList.add('text-primary-500', 'bg-primary-50');
      btn.querySelector('i').className = 'fas fa-lock';
    } else {
      errEl.textContent = data.error || 'Failed to set password';
      errEl.style.display = 'block';
    }
  })
  .catch(function() { showToast('Không thể đặt mật khẩu', 'error'); });
}

function showChangePassword() {
  var content = document.getElementById('password-modal-content');
  content.innerHTML = '<h3 class="text-lg font-bold mb-5">Đổi mật khẩu</h3><div class="space-y-4"><div><label class="block text-sm font-medium mb-2">Mật khẩu hiện tại</label><input type="password" id="current-note-pw" class="input-field" placeholder="Mật khẩu hiện tại"></div><div><label class="block text-sm font-medium mb-2">Mật khẩu mới</label><input type="password" id="new-note-pw" class="input-field" placeholder="Mật khẩu mới"></div><div><label class="block text-sm font-medium mb-2">Xác nhận mật khẩu mới</label><input type="password" id="confirm-note-pw" class="input-field" placeholder="Nhập lại mật khẩu mới"></div><div id="pw-error" class="text-red-500 text-xs" style="display:none;"></div><div class="flex gap-3"><button onclick="closePasswordModal()" class="btn-secondary flex-1">Hủy</button><button onclick="changeNotePassword()" class="btn-primary flex-1">Đổi</button></div></div>';
}

function changeNotePassword() {
  var current = document.getElementById('current-note-pw').value;
  var newPw = document.getElementById('new-note-pw').value;
  var confirmPw = document.getElementById('confirm-note-pw').value;
  var errEl = document.getElementById('pw-error');
  
  if (newPw !== confirmPw) { errEl.textContent = 'Mật khẩu mới không khớp'; errEl.style.display = 'block'; return; }
  
  fetch('/notes/' + currentNoteId + '/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword: current, newPassword: newPw, confirmNewPassword: confirmPw })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) { closePasswordModal(); showToast('Đã đổi mật khẩu', 'success'); }
    else { errEl.textContent = data.error || 'Failed'; errEl.style.display = 'block'; }
  })
  .catch(function() { showToast('Không thể đổi mật khẩu', 'error'); });
}

function showDisablePassword() {
  var content = document.getElementById('password-modal-content');
  content.innerHTML = '<h3 class="text-lg font-bold mb-5">Xóa mật khẩu</h3><div class="space-y-4"><p class="text-sm text-surface-500">Nhập mật khẩu hiện tại để xóa bảo mật.</p><div><label class="block text-sm font-medium mb-2">Mật khẩu hiện tại</label><input type="password" id="disable-note-pw" class="input-field" placeholder="Mật khẩu hiện tại"></div><div id="pw-error" class="text-red-500 text-xs" style="display:none;"></div><div class="flex gap-3"><button onclick="closePasswordModal()" class="btn-secondary flex-1">Hủy</button><button onclick="disableNotePassword()" class="btn-danger flex-1">Xóa</button></div></div>';
}

function disableNotePassword() {
  var pw = document.getElementById('disable-note-pw').value;
  var errEl = document.getElementById('pw-error');
  
  fetch('/notes/' + currentNoteId + '/disable-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: pw })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data.success) {
      isPasswordProtected = false;
      closePasswordModal();
      showToast('Đã xóa mật khẩu', 'success');
      var btn = document.getElementById('btn-password');
      btn.classList.remove('text-primary-500', 'bg-primary-50');
      btn.querySelector('i').className = 'fas fa-unlock';
    } else {
      errEl.textContent = data.error || 'Incorrect password';
      errEl.style.display = 'block';
    }
  })
  .catch(function() { showToast('Không thể xóa mật khẩu', 'error'); });
}
