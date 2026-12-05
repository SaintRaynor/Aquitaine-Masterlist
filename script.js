/* =========================================
   HOUSE OF AQUITAINE — INTERACTIVE LOGIC
   ========================================= */

const STORAGE_KEY = 'house_of_aquitaine_masterlist_v1';

// Initial Default Roster
const defaultMembers = [
  { id: 1, name: 'EleanorOfAquitaine', rank: 'Sovereign | Duchess of Aquitaine', order: 1, status: 'Active', merit: 500 },
  { id: 2, name: 'RichardPlantagenet', rank: 'Duke of Aquitaine', order: 2, status: 'Active', merit: 320 },
  { id: 3, name: 'WilliamMarshal', rank: 'Earl of Pembroke', order: 3, status: 'Active', merit: 240 },
  { id: 4, name: 'ArthurOfBrittany', rank: 'Viscount of Thouars', order: 4, status: 'Inactive', merit: 85 },
  { id: 5, name: 'GeoffreyDeLusignan', rank: 'Baron of Aquitaine', order: 5, status: 'Active', merit: 60 },
  { id: 6, name: 'SirRolandFitzRoy', rank: 'Knight of the Crown', order: 6, status: 'Inactive', merit: 15 }
];

// Load from localStorage or use defaults
let members = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultMembers;
let currentFilter = 'All';
let searchQuery = '';

// DOM Elements
const rosterList = document.getElementById('rosterList');
const emptyState = document.getElementById('emptyState');
const addMemberForm = document.getElementById('addMemberForm');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const exportBtn = document.getElementById('exportBtn');

const totalCountEl = document.getElementById('totalCount');
const activeCountEl = document.getElementById('activeCount');
const inactiveCountEl = document.getElementById('inactiveCount');

// Save to localStorage
function saveMembers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  updateStats();
}

// Update Header Counters
function updateStats() {
  const total = members.length;
  const active = members.filter(m => m.status === 'Active').length;
  const inactive = total - active;

  totalCountEl.textContent = total;
  activeCountEl.textContent = active;
  inactiveCountEl.textContent = inactive;
}

// Render Roster Rows
function renderRoster() {
  // Sort by Rank Order first, then by Merit descending
  const sorted = [...members].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return b.merit - a.merit;
  });

  // Apply Status Filter & Search Query
  const filtered = sorted.filter(member => {
    const matchesFilter = currentFilter === 'All' || member.status === currentFilter;
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery) ||
      member.rank.toLowerCase().includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  rosterList.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }

  filtered.forEach(member => {
    const row = document.createElement('div');
    row.className = 'member-row';

    row.innerHTML = `
      <div class="member-name">${escapeHTML(member.name)}</div>
      <div>
        <span class="rank-badge" title="Click to edit rank" onclick="editRank(${member.id})">
          ${escapeHTML(member.rank)}
        </span>
      </div>
      <div>
        <select class="status-select ${member.status === 'Active' ? 'is-active' : 'is-inactive'}"
                onchange="updateStatus(${member.id}, this.value)">
          <option value="Active" ${member.status === 'Active' ? 'selected' : ''}>Active</option>
          <option value="Inactive" ${member.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
        </select>
      </div>
      <div>
        <input type="number" class="merit-input" value="${member.merit}" min="0"
               onchange="updateMerit(${member.id}, this.value)" />
      </div>
      <div class="text-right">
        <button type="button" class="btn-delete" onclick="deleteMember(${member.id})">Delete</button>
      </div>
    `;

    rosterList.appendChild(row);
  });

  updateStats();
}

// Add New Member
addMemberForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('memberName').value.trim();
  const rank = document.getElementById('memberRank').value.trim();
  const order = parseInt(document.getElementById('memberOrder').value, 10) || 1;
  const status = document.getElementById('memberStatus').value;
  const merit = parseInt(document.getElementById('memberMerit').value, 10) || 0;

  if (!name || !rank) return;

  members.push({
    id: Date.now(),
    name,
    rank,
    order,
    status,
    merit
  });

  saveMembers();
  renderRoster();
  addMemberForm.reset();
  document.getElementById('memberOrder').value = 1;
  document.getElementById('memberMerit').value = 0;
});

// Inline Status Change
window.updateStatus = function (id, newStatus) {
  const member = members.find(m => m.id === id);
  if (member) {
    member.status = newStatus;
    saveMembers();
    renderRoster();
  }
};

// Inline Merit Change
window.updateMerit = function (id, newMerit) {
  const member = members.find(m => m.id === id);
  if (member) {
    member.merit = Math.max(0, parseInt(newMerit, 10) || 0);
    saveMembers();
    renderRoster();
  }
};

// Inline Rank Edit
window.editRank = function (id) {
  const member = members.find(m => m.id === id);
  if (!member) return;
  const updatedRank = prompt('Update Rank / Noble Title:', member.rank);
  if (updatedRank !== null && updatedRank.trim() !== '') {
    member.rank = updatedRank.trim();
    saveMembers();
    renderRoster();
  }
};

// Delete Member
window.deleteMember = function (id) {
  members = members.filter(m => m.id !== id);
  saveMembers();
  renderRoster();
};

// Live Search
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderRoster();
});

// Filter Buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderRoster();
  });
});

// Export JSON Backup
exportBtn.addEventListener('click', () => {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(members, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', 'house-of-aquitaine-masterlist.json');
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
});

// Prevent XSS when rendering user text
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (tag) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[tag]));
}

// Initial Render
renderRoster();