/* ============================
   BASIC UI: scroll, progress, counters, dark mode, smooth scroll
   ============================ */

// smooth nav scroll


// progress bar
window.onscroll = function () {
  const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  const bar = document.getElementById('progressBar');
  if (bar) bar.style.width = scrolled + "%";
};

// counters
const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
  counter.innerText = '0';
  const update = () => {
    const target = +counter.getAttribute('data-target');
    const cur = +counter.innerText;
    const inc = Math.ceil(target / 200);
    if (cur < target) {
      counter.innerText = Math.min(cur + inc, target);
      setTimeout(update, 12);
    } else counter.innerText = target.toLocaleString();
  };
  update();
});

// dark mode
const toggleBtn = document.getElementById('theme-toggle');
toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  toggleBtn.innerText = document.body.classList.contains('dark-mode') ? 'Light Mode' : 'Dark Mode';
});

/* ============================
   LOGIN / REGISTER Overlay & AUTH
   ============================ */

const loginBtn = document.getElementById('loginBtn');
const loginOverlay = document.getElementById('loginOverlay');
const closeLogin = document.getElementById('closeLogin');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const authLogin = document.getElementById('auth-login');
const authRegister = document.getElementById('auth-register');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');
const adminPanelBtn = document.getElementById('adminPanelBtn');

function openLoginOverlay() { loginOverlay.style.display = 'flex'; }
function closeLoginOverlay() { loginOverlay.style.display = 'none'; }

loginBtn.addEventListener('click', () => { openLoginOverlay(); });
closeLogin.addEventListener('click', () => closeLoginOverlay());
loginOverlay.addEventListener('click', e => { if (e.target === loginOverlay) closeLoginOverlay(); });

// tabs
tabLogin.addEventListener('click', () => { tabLogin.classList.add('active'); tabRegister.classList.remove('active'); authLogin.style.display = 'block'; authRegister.style.display = 'none'; });
tabRegister.addEventListener('click', () => { tabRegister.classList.add('active'); tabLogin.classList.remove('active'); authRegister.style.display = 'block'; authLogin.style.display = 'none'; });

/* ============================
   DATA STORAGE (LocalStorage)
   ============================ */
function uid() { return 'id_' + Math.random().toString(36).slice(2, 9); }

const defaultAdmin = { username: 'admin', password: 'admin123', role: 'admin', name: 'Government Admin' };
if (!localStorage.getItem('users')) {
  localStorage.setItem('users', JSON.stringify([
    defaultAdmin,
    { username: 'ramesh', password: '1234', role: 'farmer', name: 'Ramesh' },
    { username: 'sita', password: 'abcd', role: 'farmer', name: 'Sita' }
  ]));
}
if (!localStorage.getItem('submissions')) localStorage.setItem('submissions', JSON.stringify([]));

function getUsers() { return JSON.parse(localStorage.getItem('users') || '[]'); }
function setUsers(u) { localStorage.setItem('users', JSON.stringify(u)); }
function getSubmissions() { return JSON.parse(localStorage.getItem('submissions') || '[]'); }
function setSubmissions(s) { localStorage.setItem('submissions', JSON.stringify(s)); }
function setLoggedIn(user) { localStorage.setItem('loggedInUser', JSON.stringify(user)); updateAuthState(); }
function getLoggedIn() { return JSON.parse(localStorage.getItem('loggedInUser') || 'null'); }
function logout() { localStorage.removeItem('loggedInUser'); updateAuthState(); }

/* ======== REGISTER ======== */
registerForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const uname = document.getElementById('reg-username').value.trim();
  const pwd = document.getElementById('reg-password').value.trim();
  const fullname = document.getElementById('reg-name').value.trim();
  const phone = document.getElementById('reg-phone').value.trim();

  if (!uname || !pwd || !fullname) { registerMessage.style.color = 'red'; registerMessage.innerText = 'Please fill required fields.'; return; }

  let users = getUsers();
  if (users.find(u => u.username === uname)) {
    registerMessage.style.color = 'red'; registerMessage.innerText = 'Username already exists.';
    return;
  }
  const newUser = { username: uname, password: pwd, role: 'farmer', name: fullname, phone: phone };
  users.push(newUser);
  setUsers(users);
  registerMessage.style.color = 'green'; registerMessage.innerText = 'Registration successful. You can now login.';
  registerForm.reset();
});

/* ======== LOGIN ======== */
loginForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const uname = document.getElementById('login-username').value.trim();
  const pwd = document.getElementById('login-password').value.trim();
  const users = getUsers();
  const user = users.find(u => u.username === uname && u.password === pwd);
  if (!user) {
    loginMessage.style.color = 'red'; loginMessage.innerText = 'Invalid credentials.';
    return;
  }
  setLoggedIn(user);
  loginMessage.style.color = 'green'; loginMessage.innerText = 'Login successful!';
  setTimeout(() => { closeLoginOverlay(); loginMessage.innerText = ''; }, 700);
});

/* ======== UI ELEMENTS ======== */
const adminSection = document.getElementById('admin-section');
const dashboardSection = document.getElementById('dashboard-section');
const dashboardArea = document.querySelector('.dashboard-area');
const assignedMoneyDiv = document.querySelector('.assigned-money');
const assignedAmountP = document.getElementById('assignedAmount');
const approvalStatusP = document.getElementById('approvalStatus');
const mySubmissionsList = document.getElementById('mySubmissionsList');
const mySubmissionsCard = document.getElementById('mySubmissionsCard');
const adminListDiv = document.getElementById('adminList');
const approvedHistoryDiv = document.createElement('div');
approvedHistoryDiv.id = "approvedHistory";
adminSection.appendChild(approvedHistoryDiv);

/* ======== AUTH STATE ======== */
function updateAuthState() {
  const user = getLoggedIn();
  if (user && user.role === 'admin') {
    loginBtn.innerText = 'Logout';
    loginBtn.onclick = () => { logout(); };
    adminPanelBtn.style.display = 'inline-block';
    adminPanelBtn.onclick = () => { scrollToSection('admin-section'); };
    adminSection.style.display = 'block';
    dashboardArea.style.display = 'none';
    dashboardSection.querySelector('#dashboardMessage').style.display = 'none';
    renderAdminList();
  } else if (user && user.role === 'farmer') {
    loginBtn.innerText = 'Logout';
    loginBtn.onclick = () => { logout(); };
    adminPanelBtn.style.display = 'none';
    adminSection.style.display = 'none';
    dashboardArea.style.display = 'flex';
    dashboardSection.querySelector('#dashboardMessage').style.display = 'none';
    loadFarmerData(user.username);
  } else {
    loginBtn.innerText = 'Login';
    loginBtn.onclick = () => { openLoginOverlay(); };
    adminPanelBtn.style.display = 'none';
    adminSection.style.display = 'none';
    dashboardArea.style.display = 'none';
    dashboardSection.querySelector('#dashboardMessage').style.display = 'block';
  }
}
updateAuthState();

/* ======== FARM FORM ======== */
const farmForm = document.getElementById('farmForm');
const formMessage = document.getElementById('formMessage');

farmForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const user = getLoggedIn();
  if (!user || user.role !== 'farmer') { formMessage.style.color = 'red'; formMessage.innerText = 'Please login as farmer.'; return; }

  const land = parseFloat(document.getElementById('farmland').value);
  const landType = document.getElementById('landtype').value;
  const crops = document.getElementById('crops').value.trim();
  if (!land || !landType || !crops) { formMessage.style.color = 'red'; formMessage.innerText = 'Fill all fields.'; return; }

  let subsidy = Math.round(land * 1000);
  if (landType === 'Irrigated') subsidy += 500;
  else if (landType === 'Rainfed') subsidy += 200;

  const submissions = getSubmissions();
  const submission = {
    id: uid(),
    username: user.username,
    name: user.name || user.username,
    land,
    landType,
    crops,
    subsidyAssigned: subsidy,
    approved: false,
    adminRemarks: '',
    timestamp: new Date().toISOString()
  };
  submissions.push(submission);
  setSubmissions(submissions);

  formMessage.style.color = 'green';
  formMessage.innerText = 'Details submitted. Admin will review and approve.';
  farmForm.reset();

  loadFarmerData(user.username);
  renderAdminList();
});
function showFarmerPaySlip() {
  const user = localStorage.getItem('loggedInUser');
  if (!user) return;

  const payments = JSON.parse(localStorage.getItem('payments') || '{}');
  const paymentHistory = JSON.parse(localStorage.getItem('paymentHistory') || '{}');
  const totalPaid = payments[user] || 0;
  const history = paymentHistory[user] || [];

  const assignedDiv = document.querySelector('.assigned-money');
  const assignedText = document.getElementById('assignedAmount');
  const approval = document.getElementById('approvalStatus');

  assignedDiv.style.display = 'block';
  assignedText.innerHTML = `<b>Total Received:</b> ₹${totalPaid}`;

  if (history.length > 0) {
    let historyHTML = '<b>Payment History:</b><br>';
    history.forEach(p => {
      historyHTML += `₹${p.amount} on ${p.date}<br>`;
    });
    approval.innerHTML = historyHTML;
  } else {
    approval.innerHTML = '<b>Status:</b> Pending ⏳';
  }
}


/* ======== FARMER DASHBOARD ======== */
function loadFarmerData(username) {
  const submissions = getSubmissions().filter(s => s.username === username);
  mySubmissionsList.innerHTML = '';
  if (submissions.length === 0) {
    mySubmissionsList.innerHTML = '<p class="small">No submissions yet.</p>';
    mySubmissionsCard.style.display = 'none';
  } else {
    mySubmissionsCard.style.display = 'block';
    submissions.slice().reverse().forEach(s => {
      const div = document.createElement('div');
      div.className = 'small';
      const approvedText = s.approved ? `<strong style="color:green">Approved</strong>` : `<strong style="color:orange">Pending</strong>`;
      div.innerHTML = `
        <div><strong>${s.land} acres — ${s.landType}</strong> (${new Date(s.timestamp).toLocaleString()}) ${approvedText}</div>
        <div>Crops: ${s.crops}</div>
        <div>Assigned Subsidy: ₹${s.subsidyAssigned} ${s.approved ? '- (Approved)' : ''}</div>
        <div>Remarks: ${s.adminRemarks || '-'}</div>
        <hr/>
      `;
      mySubmissionsList.appendChild(div);
    });
  }

  const approved = submissions.filter(s => s.approved);
  if (approved.length > 0) {
    const latest = approved[approved.length - 1];
    assignedMoneyDiv.style.display = 'block';
    assignedAmountP.innerText = '₹' + latest.subsidyAssigned;
    approvalStatusP.innerText = 'Status: Approved on ' + new Date(latest.timestamp).toLocaleDateString();
    approvalStatusP.style.color = 'green';
  } else {
    assignedMoneyDiv.style.display = 'none';
  }
}

/* ======== ADMIN PANEL ======== */
function renderAdminList() {
  const submissions = getSubmissions().slice().reverse();
  adminListDiv.innerHTML = '';
  approvedHistoryDiv.innerHTML = '<h3>✅ Approved History</h3>';

  if (submissions.length === 0) {
    adminListDiv.innerHTML = '<p class="small">No submissions yet.</p>';
    return;
  }

  const approvedSubs = submissions.filter(s => s.approved);
  const pendingSubs = submissions.filter(s => !s.approved);

  // --- Pending Submissions ---
  pendingSubs.forEach(s => {
    const item = document.createElement('div');
    item.className = 'admin-item';
    const left = document.createElement('div');
    left.className = 'meta';
    left.innerHTML = `<strong>${s.name} (${s.username})</strong>
                      <div class="small">Land: ${s.land} acres • ${s.landType}</div>
                      <div class="small">Crops: ${s.crops}</div>
                      <div class="small">Submitted: ${new Date(s.timestamp).toLocaleString()}</div>
                      <div class="small">Current assigned: ₹${s.subsidyAssigned}</div>
                      <div class="small">Remarks: ${s.adminRemarks || '-'}</div>`;
    const right = document.createElement('div');
    right.className = 'actions';
    const input = document.createElement('input');
    input.type = 'number';
    input.value = s.subsidyAssigned;
    const approveBtn = document.createElement('button');
    approveBtn.textContent = 'Approve';
    const remarkInput = document.createElement('input');
    remarkInput.type = 'text';
    remarkInput.placeholder = 'Remarks';

    approveBtn.addEventListener('click', () => {
      const submissions = getSubmissions();
      const idx = submissions.findIndex(x => x.id === s.id);
      if (idx === -1) return;
      submissions[idx].approved = true;
      submissions[idx].adminRemarks = remarkInput.value;
      submissions[idx].timestamp = new Date().toISOString();
      setSubmissions(submissions);
      renderAdminList();
    });

    right.appendChild(input);
    right.appendChild(remarkInput);
    right.appendChild(approveBtn);
    item.appendChild(left);
    item.appendChild(right);
    adminListDiv.appendChild(item);
  });

  // --- Approved History ---
  if (approvedSubs.length > 0) {
    approvedSubs.forEach(s => {
      const div = document.createElement('div');
      div.className = 'approved-item';
      div.innerHTML = `
        <strong>${s.name}</strong> (${s.username}) — ₹${s.subsidyAssigned}
        <br><small>${new Date(s.timestamp).toLocaleString()}</small>
        <br><span style="color:green">Approved</span> | Remarks: ${s.adminRemarks || '-'}
        <hr>
      `;
      approvedHistoryDiv.appendChild(div);
    });
  } else {
    approvedHistoryDiv.innerHTML += '<p class="small">No approved submissions yet.</p>';
  }
}

updateAuthState();
/* =====================
   ADMIN PANEL + SALARY PAYMENT
===================== */

// Render admin panel
function renderAdminPanel() {
  const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
  const approvalList = document.getElementById('approvalList');
  const salaryList = document.getElementById('salaryList');
  approvalList.innerHTML = '';
  salaryList.innerHTML = '';

  submissions.forEach((farmer, index) => {
    // --- Approval Card ---
    const approvalCard = document.createElement('div');
    approvalCard.classList.add('admin-item');
    approvalCard.innerHTML = `
      <h4>👨‍🌾 ${farmer.username}</h4>
      <p><b>Land:</b> ${farmer.land} acres (${farmer.type || farmer.landType})</p>
      <p><b>Crops:</b> ${farmer.crops}</p>
      <p><b>Status:</b> ${farmer.status || (farmer.approved ? 'Approved' : 'Pending')}</p>
      <div class="admin-actions">
        <button onclick="approveFarmer(${index})" ${farmer.status==='Approved' || farmer.status==='Rejected'?'disabled':''}>Approve ✅</button>
        <button onclick="rejectFarmer(${index})" ${farmer.status==='Approved' || farmer.status==='Rejected'?'disabled':''}>Reject ❌</button>
      </div>
    `;
    approvalList.appendChild(approvalCard);

    // --- Salary Card ---
    const salaryCard = document.createElement('div');
    salaryCard.classList.add('admin-item');
    salaryCard.innerHTML = `
      <h4>👨‍🌾 ${farmer.username}</h4>
      <p><b>Status:</b> ${farmer.status || (farmer.approved ? 'Approved' : 'Pending')}</p>
      <p><b>Total Paid:</b> ₹${farmer.salaryPaid || 0}</p>
      <div class="admin-actions">
        <input type="number" id="salaryInput${index}" placeholder="Enter Salary" min="0">
        <button onclick="paySalary(${index})" ${farmer.status!=='Approved' || (farmer.salaryPaid||0) > 0 ? 'disabled' : ''}>Pay</button>
      </div>
    `;
    salaryList.appendChild(salaryCard);
  });
}

// --- Approve / Reject functions
function approveFarmer(index) {
  const data = JSON.parse(localStorage.getItem('submissions') || '[]');
  data[index].status = 'Approved';
  data[index].approved = true;             // <--- ADD THIS
  data[index].timestamp = new Date().toISOString();
  localStorage.setItem('submissions', JSON.stringify(data));
  renderAdminPanel();
  updateFarmerDashboard();
}

function rejectFarmer(index) {
  const data = JSON.parse(localStorage.getItem('submissions') || '[]');
  data[index].status = 'Rejected';
  data[index].approved = false;            // <--- ADD THIS
  data[index].timestamp = new Date().toISOString();
  localStorage.setItem('submissions', JSON.stringify(data));
  renderAdminPanel();
  updateFarmerDashboard();
}


// --- Pay Salary function
function paySalary(index) {
  const data = JSON.parse(localStorage.getItem('submissions') || '[]');
  const farmer = data[index];
  const salaryInput = document.getElementById(`salaryInput${index}`);
  const amount = parseFloat(salaryInput.value);

  if (farmer.status !== 'Approved') {
    alert('❌ Cannot pay salary to unapproved farmer.');
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    alert('❌ Enter valid amount');
    return;
  }

  farmer.salaryPaid = (farmer.salaryPaid || 0) + amount;
  localStorage.setItem('submissions', JSON.stringify(data));

  const payments = JSON.parse(localStorage.getItem('payments') || '{}');
  payments[farmer.username] = (payments[farmer.username] || 0) + amount;
  localStorage.setItem('payments', JSON.stringify(payments));

  const history = JSON.parse(localStorage.getItem('paymentHistory') || '{}');
  if (!history[farmer.username]) history[farmer.username] = [];
  history[farmer.username].push({ amount, date: new Date().toLocaleString() });
  localStorage.setItem('paymentHistory', JSON.stringify(history));

  alert(`✅ Paid ₹${amount} to ${farmer.username}`);
  renderAdminPanel();
  showFarmerPaySlip();
}

// --- Farmer dashboard update
function updateFarmerDashboard() {
  const user = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
  if (!user || user.role !== 'farmer') return;

  const payments = JSON.parse(localStorage.getItem('payments') || '{}');
  const assignedDiv = document.querySelector('.assigned-money');
  const assignedText = document.getElementById('assignedAmount');
  const approval = document.getElementById('approvalStatus');

  assignedDiv.style.display = 'block';
  if (payments[user.username]) {
    assignedText.textContent = `₹${payments[user.username]} received`;
    approval.textContent = 'Status: Paid ✅';
  } else {
    assignedText.textContent = 'No payment yet';
    approval.textContent = 'Status: Pending ⏳';
  }
}

// --- Farmer payslip display
function showFarmerPaySlip() {
  updateFarmerDashboard();
}

// Initial load
renderAdminPanel();
updateFarmerDashboard();
// =====================
// FARMER CROP GROWTH UPDATES
// =====================

function loadUpdates() {
  const userObj = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
if (!userObj) {
  alert('❌ Please log in first to post updates.');
  return;
}

const updates = JSON.parse(localStorage.getItem('cropUpdates') || '[]');
updates.push({
  username: userObj.username, // only store the username
  message,
  image: imageInput.files.length ? reader.result : null,
  date: new Date().toLocaleString()
});

  const updatesList = document.getElementById('updatesList');
  if (!updatesList) return;

  const allUpdates = JSON.parse(localStorage.getItem('cropUpdates') || '[]');
  updatesList.innerHTML = '';

  if (allUpdates.length === 0) {
    updatesList.innerHTML = '<p>No updates yet. Share your first crop growth update!</p>';
    return;
  }

  // Show updates (latest first)
  allUpdates.reverse().forEach(update => {
    updatesList.innerHTML += `
      <div class="update-card">
        ${update.image ? `<img src="${update.image}" alt="Crop Image" style="max-width:100%; margin-bottom:1px;">` : ''}
        <p>${update.message}</p>
        <small>By: ${update.username} on ${update.date}</small>
      </div>
    `;
  });
}

document.getElementById('updateForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const user = localStorage.getItem('loggedInUser');
  if (!user) {
    alert('❌ Please log in first to post updates.');
    return;
  }

  const message = document.getElementById('updateText').value;
  const imageInput = document.getElementById('updateImage');
  const reader = new FileReader();

  reader.onload = function() {
    const updates = JSON.parse(localStorage.getItem('cropUpdates') || '[]');
    updates.push({
      username: user,
      message,
      image: imageInput.files.length ? reader.result : null,
      date: new Date().toLocaleString()
    });
    localStorage.setItem('cropUpdates', JSON.stringify(updates));
    document.getElementById('updateForm').reset();
    document.getElementById('updateMessage').textContent = '✅ Update posted successfully!';
    loadUpdates();
  }

  if (imageInput.files.length) {
    reader.readAsDataURL(imageInput.files[0]);
  } else {
    reader.onload(); // No image
  }
});

// Load updates on page load
window.addEventListener('load', loadUpdates);
// =====================
// ADMIN VIEW FOR CROP UPDATES
// =====================

function renderAdminUpdates() {
  const updatesList = document.getElementById('adminUpdatesList');
  if (!updatesList) return;

  const updates = JSON.parse(localStorage.getItem('cropUpdates') || '[]');

  if (updates.length === 0) {
    updatesList.innerHTML = '<p>No crop updates yet.</p>';
    return;
  }

  updatesList.innerHTML = '';
  updates.slice().reverse().forEach(update => { // latest first
    updatesList.innerHTML += `
      <div class="admin-update-card" style="border:1px solid #ccc; padding:10px; margin-bottom:10px; border-radius:5px;">
        ${update.image ? `<img src="${update.image}" alt="Crop Image" style="max-width:100%; margin-bottom:10px;">` : ''}
        <p>${update.message}</p>
        <small>By: ${update.username} on ${update.date}</small>
      </div>
    `;
  });
}

// Call this inside admin render function
renderAdminUpdates();
// After approving, rejecting, or paying salary, refresh updates
renderAdminPanel();
renderAdminUpdates();
// Get the login button and overlay


// Show overlay on button click
loginBtn.addEventListener('click', () => {
  loginOverlay.style.display = 'flex';
});

// Close overlay when clicking X
closeLogin.addEventListener('click', () => {
  loginOverlay.style.display = 'none';
});

// Optional: close overlay when clicking outside the form
loginOverlay.addEventListener('click', e => {
  if (e.target === loginOverlay) loginOverlay.style.display = 'none';
});
/* =====================
   FARMER TESTIMONIALS SYSTEM
===================== */

function checkLoginForTestimonial() {
  const testimonialSection = document.getElementById('testimonials');
  if (!testimonialSection) return;

  const user = JSON.parse(localStorage.getItem('loggedInUser') || 'null');

  testimonialSection.innerHTML = `
    <h2>👩‍🌾 Farmer Testimonials</h2>
    <div id="testimonialList"></div>
  `;

  // Load existing testimonials
  loadTestimonials();

  // If user logged in, show form
  if (user && user.role === 'farmer') {
    const formHTML = `
      <form id="testimonialForm" class="testimonial-form" style="margin-top:20px;">
        <h3>Share Your Experience</h3>
        <input type="text" id="farmerName" value="${user.name || user.username}" placeholder="Your Name" required>
        <textarea id="farmerMessage" placeholder="Your Experience" required></textarea>
        <input type="file" id="farmerImage" accept="image/*">
        <button type="submit">Add Testimonial</button>
      </form>
    `;
    testimonialSection.insertAdjacentHTML('beforeend', formHTML);
    document.getElementById('testimonialForm').addEventListener('submit', saveTestimonial);
  } else {
    testimonialSection.insertAdjacentHTML('beforeend', `<p style="color:gray;">Login to share your experience!</p>`);
  }
}

function loadTestimonials() {
  const testimonials = JSON.parse(localStorage.getItem('testimonials') || '[]');
  const list = document.getElementById('testimonialList');
  if (!list) return;
  list.innerHTML = '';

  if (testimonials.length === 0) {
    list.innerHTML = '<p>No testimonials yet.</p>';
    return;
  }

  testimonials.slice().reverse().forEach(t => {
    list.innerHTML += `
      <div class="testimonial-card" style="border:1px solid #ccc; padding:10px; margin:10px 0; border-radius:5px;">
        ${t.image ? `<img src="${t.image}" alt="photo" style="width:80px;height:80px;border-radius:50%;object-fit:cover;">` : ''}
        <p><strong>${t.name}</strong></p>
        <p>${t.message}</p>
      </div>
    `;
  });
}

function saveTestimonial(e) {
  e.preventDefault();
  const name = document.getElementById('farmerName').value.trim();
  const message = document.getElementById('farmerMessage').value.trim();
  const imageInput = document.getElementById('farmerImage');
  const reader = new FileReader();

  reader.onload = function() {
    const testimonials = JSON.parse(localStorage.getItem('testimonials') || '[]');
    testimonials.push({
      name,
      message,
      image: imageInput.files.length ? reader.result : null,
      date: new Date().toLocaleString()
    });
    localStorage.setItem('testimonials', JSON.stringify(testimonials));
    document.getElementById('testimonialForm').reset();
    loadTestimonials();
  };

  if (imageInput.files.length) reader.readAsDataURL(imageInput.files[0]);
  else reader.onload();
}

// Run testimonials on page load
window.addEventListener('load', checkLoginForTestimonial);

