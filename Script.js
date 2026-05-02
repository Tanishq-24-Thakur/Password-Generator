let isUnlocked = false;

function unlock() {
  let master = document.getElementById("master").value;
  if (master === "") { showToast("⚠️ Enter a master password"); return; }
  isUnlocked = true;
  document.getElementById("lockScreen").style.display = "none";
  document.getElementById("appScreen").style.display  = "flex";
  showData();
}

document.getElementById("master").addEventListener("keydown", e => { if (e.key === "Enter") unlock(); });

function lockVault() {
  isUnlocked = false;
  document.getElementById("master").value = "";
  document.getElementById("appScreen").style.display  = "none";
  document.getElementById("lockScreen").style.display = "flex";
  showToast("🔒 Vault locked!");
}

function save() {
  let site = document.getElementById("site").value.trim();
  let user = document.getElementById("user").value.trim();
  let pass = document.getElementById("pass").value;
  if (!site || !user || !pass) { showToast("⚠️ Fill all fields"); return; }

  let data = JSON.parse(localStorage.getItem("passvault_data")) || [];
  data.push({ site, user, pass });
  localStorage.setItem("passvault_data", JSON.stringify(data));

  ["site","user","pass"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("strength").innerText = "";
  document.getElementById("strengthWrap").style.display = "none";
  showToast("✅ Password saved!");
  showData();
}

function showData() {
  let listDiv = document.getElementById("list");
  listDiv.innerHTML = "";
  let data   = JSON.parse(localStorage.getItem("passvault_data")) || [];
  let search = document.getElementById("search").value.toLowerCase();

  document.getElementById("vaultCount").textContent =
    data.length + " password" + (data.length !== 1 ? "s" : "");

  if (data.length === 0) {
    listDiv.innerHTML = '<div class="empty-state"><p>🗂️ No passwords saved yet.</p><small>Add your first one above!</small></div>';
    return;
  }

  data.forEach((item, i) => {
    if (!item.site.toLowerCase().includes(search) && !item.user.toLowerCase().includes(search)) return;
    let card = document.createElement("div");
    card.className = "pw-card";
    card.innerHTML = `
      <div class="pw-card-top">
        <div>
          <div class="pw-site">🌐 ${item.site}</div>
          <div class="pw-user">👤 ${item.user}</div>
        </div>
      </div>
      <div class="pw-pass-row">
        <input type="password" id="p${i}" value="${item.pass}" readonly />
        <div class="pw-actions">
          <button class="btn btn-secondary btn-sm" onclick="toggleShow(${i})" id="showBtn${i}">👁 Show</button>
          <button class="btn btn-secondary btn-sm" onclick="copyPass(${i})">📋 Copy</button>
          <button class="btn btn-danger btn-sm"    onclick="removeData(${i})">🗑 Delete</button>
        </div>
      </div>`;
    listDiv.appendChild(card);
  });
}

function toggleShow(i) {
  let field = document.getElementById("p" + i);
  let btn   = document.getElementById("showBtn" + i);
  field.type = field.type === "password" ? "text" : "password";
  btn.textContent = field.type === "text" ? "🙈 Hide" : "👁 Show";
}

function copyPass(i) {
  navigator.clipboard.writeText(document.getElementById("p" + i).value);
  showToast("📋 Copied to clipboard!");
}

function removeData(i) {
  if (!confirm("Delete this entry?")) return;
  let data = JSON.parse(localStorage.getItem("passvault_data")) || [];
  data.splice(i, 1);
  localStorage.setItem("passvault_data", JSON.stringify(data));
  showToast("🗑️ Deleted!");
  showData();
}

function generate() {
  let chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$";
  let pass  = Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  document.getElementById("pass").value = pass;
  checkStrength();
  showToast("🎲 Password generated!");
}

function checkStrength() {
  let p = document.getElementById("pass").value;
  let s = document.getElementById("strength");
  let bar = document.getElementById("strengthBar");
  let wrap = document.getElementById("strengthWrap");
  if (!p) { wrap.style.display = "none"; s.innerText = ""; return; }
  wrap.style.display = "block";
  if (p.length < 6) {
    bar.style.cssText = "width:30%;background:#ff5c5c"; s.style.color = "#ff5c5c"; s.innerText = "🔴 Weak";
  } else if (p.length < 10 || !/[A-Z]/.test(p) || !/[0-9]/.test(p)) {
    bar.style.cssText = "width:60%;background:#facc15"; s.style.color = "#facc15"; s.innerText = "🟡 Medium";
  } else {
    bar.style.cssText = "width:100%;background:#4ade80"; s.style.color = "#4ade80"; s.innerText = "🟢 Strong";
  }
}

function toggleMasterEye() {
  let input = document.getElementById("master");
  input.type = input.type === "password" ? "text" : "password";
}

function togglePassEye() {
  let input = document.getElementById("pass");
  input.type = input.type === "password" ? "text" : "password";
}

function showToast(msg) {
  let toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.className = "toast show";
  setTimeout(() => { toast.className = "toast"; }, 2500);
}