// Note actions for the notes index page
let deleteNoteId = null;

function setView(mode) {
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.set('view', mode);
  window.location.href = '/notes?' + urlParams.toString();
}

function togglePin(noteId) {
  fetch('/notes/' + noteId + '/pin', { method: 'POST' })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.success) {
        window.location.reload();
      }
    })
    .catch(function() { showToast('Failed to pin note', 'error'); });
}

function confirmDelete(noteId) {
  deleteNoteId = noteId;
  document.getElementById('delete-modal').style.display = 'flex';
}

function closeDeleteModal() {
  document.getElementById('delete-modal').style.display = 'none';
  deleteNoteId = null;
}

function executeDelete() {
  if (!deleteNoteId) return;
  fetch('/notes/' + deleteNoteId + '/delete', {
    method: 'POST',
    headers: { 'Accept': 'application/json' }
  })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.success) {
        var card = document.querySelector('[data-note-id="' + deleteNoteId + '"]');
        if (card) {
          card.style.transition = 'all 0.3s ease';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.9)';
          setTimeout(function() { card.remove(); }, 300);
        }
        closeDeleteModal();
        showToast('Đã xóa ghi chú', 'success');
      } else if (data.requirePassword) {
        closeDeleteModal();
        window.location.href = '/notes/' + deleteNoteId + '/edit';
      } else {
        showToast('Không thể xóa ghi chú', 'error');
      }
    })
    .catch(function() { showToast('Failed to delete note', 'error'); });
}

// Live search with debounce (300ms)
var searchInput = document.getElementById('search-input');
if (searchInput) {
  var searchTimeout;
  searchInput.addEventListener('input', function() {
    var self = this;
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(function() {
      var urlParams = new URLSearchParams(window.location.search);
      if (self.value) {
        urlParams.set('search', self.value);
      } else {
        urlParams.delete('search');
      }
      window.location.href = '/notes?' + urlParams.toString();
    }, 300);
  });
}
