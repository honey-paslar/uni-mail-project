// تبدیل خودکار اعداد فارسی و عربی به انگلیسی
function toEnglishDigits(str) {
    return str.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
              .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
}

// راه‌اندازی حساب‌های پیش‌فرض آیدین (دانشجو) و زینب (استاد)
if (!localStorage.getItem("iau_users_v4")) {
    const defaultUsers = [
        { username: "403231986", password: "1234", role: "student", fullName: "آیدین", email: "403231986@iau.ir" },
        { username: "zeynab", password: "1234", role: "professor", fullName: "استاد زینب", email: "zeynab@prof.iau.ir" }
    ];
    localStorage.setItem("iau_users_v4", JSON.stringify(defaultUsers));
}

// راه‌اندازی ایمیل‌های اولیه
if (!localStorage.getItem("iau_emails_v4")) {
    const defaultEmails = [
        {
            id: 1,
            from: "edu@iau.ir",
            fromName: "اداره آموزش دانشگاه",
            to: "403231986@iau.ir",
            subject: "فعال‌سازی پست الکترونیک دانشجویی",
            date: "۱۴۰۵/۰۹/۲۴ - ۱۰:۰۰",
            body: "آیدین گرامی،\nحساب پست الکترونیک دانشگاهی شما با شماره دانشجویی 403231986 فعال شد."
        },
        {
            id: 2,
            from: "edu@iau.ir",
            fromName: "اداره آموزش دانشگاه",
            to: "zeynab@prof.iau.ir",
            subject: "لیست دانشجویان نیمسال جاری",
            date: "۱۴۰۵/۰۹/۲۴ - ۰۹:۳۰",
            body: "استاد زینب گرامی،\nلیست حضور و غیاب دانشجویان در پورتال آموزشی بارگذاری شد."
        }
    ];
    localStorage.setItem("iau_emails_v4", JSON.stringify(defaultEmails));
}

let selectedRole = "student";

const tabStudent = document.getElementById("tab-student");
const tabProfessor = document.getElementById("tab-professor");
const userLabel = document.getElementById("user-label");
const domainSuffix = document.getElementById("domain-suffix");
const loginUsernameInput = document.getElementById("login-username");

// تغییر تب بین دانشجو و استاد
tabStudent.addEventListener("click", () => {
    selectedRole = "student";
    tabStudent.classList.add("active");
    tabProfessor.classList.remove("active");
    userLabel.textContent = "شماره دانشجویی:";
    domainSuffix.textContent = "@iau.ir";
    loginUsernameInput.placeholder = "مثلاً: 403231986";
});

tabProfessor.addEventListener("click", () => {
    selectedRole = "professor";
    tabProfessor.classList.add("active");
    tabStudent.classList.remove("active");
    userLabel.textContent = "نام کاربری استاد:";
    domainSuffix.textContent = "@prof.iau.ir";
    loginUsernameInput.placeholder = "مثلاً: zeynab";
});

// بررسی فرم ورود
document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = toEnglishDigits(loginUsernameInput.value).trim().toLowerCase();
    const password = toEnglishDigits(document.getElementById("login-password").value).trim();
    const users = JSON.parse(localStorage.getItem("iau_users_v4")) || [];

    const foundUser = users.find(u => u.username === username && u.password === password && u.role === selectedRole);

    if (foundUser) {
        localStorage.setItem("iau_current_user", JSON.stringify(foundUser));
        window.location.href = "inbox.html";
    } else {
        document.getElementById("login-error").textContent = "نام کاربری، رمز عبور یا نوع کاربری (دانشجو/استاد) اشتباه است.";
    }
});

// باز و بسته کردن پنجره ثبت‌نام
const registerModal = document.getElementById("register-modal");
document.getElementById("open-register-btn").addEventListener("click", () => {
    registerModal.style.display = "flex";
});
document.getElementById("close-register").addEventListener("click", () => {
    registerModal.style.display = "none";
});

// تغییر برچسب فرم ثبت‌نام
document.getElementById("reg-role").addEventListener("change", (e) => {
    const label = document.getElementById("reg-user-label");
    label.textContent = e.target.value === "student" 
        ? "شماره دانشجویی (نام کاربری ایمیل):" 
        : "نام کاربری انگلیسی استاد:";
});

// ثبت‌نام کاربر جدید
document.getElementById("register-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const role = document.getElementById("reg-role").value;
    const fullName = document.getElementById("reg-fullname").value.trim();
    const username = toEnglishDigits(document.getElementById("reg-username").value).trim().toLowerCase();
    const password = toEnglishDigits(document.getElementById("reg-password").value).trim();

    const users = JSON.parse(localStorage.getItem("iau_users_v4")) || [];

    if (users.some(u => u.username === username)) {
        alert("این نام کاربری یا شماره دانشجویی قبلاً ثبت شده است.");
        return;
    }

    const domain = role === "student" ? "@iau.ir" : "@prof.iau.ir";
    const newUser = {
        username,
        password,
        role,
        fullName,
        email: username + domain
    };

    users.push(newUser);
    localStorage.setItem("iau_users_v4", JSON.stringify(users));
    localStorage.setItem("iau_current_user", JSON.stringify(newUser));

    alert(`حساب شما با آدرس ${newUser.email} ساخته شد.`);
    window.location.href = "inbox.html";
});
