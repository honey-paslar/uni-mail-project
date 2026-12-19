const currentUser = JSON.parse(localStorage.getItem("iau_current_user"));
if (!currentUser) {
    window.location.href = "index.html";
}

document.getElementById("user-email-display").textContent = `${currentUser.fullName} (${currentUser.email})`;
document.getElementById("user-badge").textContent = currentUser.role === "professor" ? "پنل اساتید" : "پنل دانشجویی";

const allUsers = JSON.parse(localStorage.getItem("iau_users_v4")) || [];
const datalist = document.getElementById("users-datalist");
allUsers.forEach(u => {
    if (u.email !== currentUser.email) {
        const option = document.createElement("option");
        option.value = u.email;
        option.textContent = `${u.fullName} (${u.role === "professor" ? "استاد" : "دانشجو"})`;
        datalist.appendChild(option);
    }
});

let currentFolder = "inbox";
const emailListEl = document.getElementById("email-list");
const emailViewEl = document.getElementById("email-view");
const folderInboxBtn = document.getElementById("folder-inbox");
const folderSentBtn = document.getElementById("folder-sent");
const searchInput = document.getElementById("search-input");

function renderEmails(filterText = "") {
    emailListEl.innerHTML = "";
    const allEmails = JSON.parse(localStorage.getItem("iau_emails_v4")) || [];

    const filtered = allEmails.filter(email => {
        const isMatchFolder = currentFolder === "inbox" 
            ? email.to === currentUser.email 
            : email.from === currentUser.email;

        const isMatchSearch = email.subject.includes(filterText) || 
                              email.fromName.includes(filterText) || 
                              email.to.includes(filterText);

        return isMatchFolder && isMatchSearch;
    });

    if (filtered.length === 0) {
        emailListEl.innerHTML = `<p style="text-align:center; color:#94a3b8; margin-top:40px; font-size:13px;">هیچ پیامی در این پوشه وجود ندارد.</p>`;
        return;
    }

    filtered.forEach(email => {
        const item = document.createElement("div");
        item.className = "email-item";
        const displayParty = currentFolder === "inbox" ? `${email.fromName} (${email.from})` : `به: ${email.to}`;
        
        item.innerHTML = `
            <div class="email-sender">${displayParty}</div>
            <div class="email-subject">${email.subject}</div>
            <div class="email-preview">${email.body}</div>
        `;

        item.addEventListener("click", () => {
            document.querySelectorAll(".email-item").forEach(el => el.classList.remove("selected"));
            item.classList.add("selected");
            showEmailContent(email);
        });

        emailListEl.appendChild(item);
    });
}

function showEmailContent(email) {
    emailViewEl.innerHTML = `
        <div class="view-header">
            <h2>${email.subject}</h2>
            <div class="view-meta">
                فرستنده: <strong>${email.fromName} (${email.from})</strong> <br>
                گیرنده: <strong>${email.to}</strong> | زمان: ${email.date}
            </div>
        </div>
        <div class="view-body">${email.body}</div>
    `;
}

folderInboxBtn.addEventListener("click", () => {
    currentFolder = "inbox";
    folderInboxBtn.classList.add("active");
    folderSentBtn.classList.remove("active");
    emailViewEl.innerHTML = `<div class="empty-view">یک ایمیل را انتخاب کنید.</div>`;
    renderEmails();
});

folderSentBtn.addEventListener("click", () => {
    currentFolder = "sent";
    folderSentBtn.classList.add("active");
    folderInboxBtn.classList.remove("active");
    emailViewEl.innerHTML = `<div class="empty-view">یک ایمیل ارسالی را انتخاب کنید.</div>`;
    renderEmails();
});

searchInput.addEventListener("input", (e) => renderEmails(e.target.value));

const composeModal = document.getElementById("compose-modal");
document.getElementById("compose-btn").addEventListener("click", () => composeModal.style.display = "flex");
document.getElementById("close-modal").addEventListener("click", () => composeModal.style.display = "none");

document.getElementById("compose-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const to = document.getElementById("to-input").value.trim().toLowerCase();
    const subject = document.getElementById("subject-input").value;
    const body = document.getElementById("body-input").value;

    const allEmails = JSON.parse(localStorage.getItem("iau_emails_v4")) || [];
    const now = new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });

    allEmails.unshift({
        id: Date.now(),
        from: currentUser.email,
        fromName: currentUser.fullName,
        to: to,
        subject: subject,
        date: `امروز - ${now}`,
        body: body
    });

    localStorage.setItem("iau_emails_v4", JSON.stringify(allEmails));

    composeModal.style.display = "none";
    e.target.reset();
    alert("ایمیل با موفقیت ارسال شد.");
    renderEmails();
});

document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("iau_current_user");
    window.location.href = "index.html";
});

renderEmails();
