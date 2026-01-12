// DEMO USERS (FAKE DATABASE)

const USERS = [
    { username: "manager",  password: "sabrin7",  role: "manager" },
    { username: "director", password: "sabrin7", role: "director" },
    { username: "sales",    password: "sabrin7",    role: "sales" }
];


// SESSION HANDLING (LOGIN MEMORY)


// Save logged-in user in browser
function saveUser(user) {
    localStorage.setItem("kgl_user", JSON.stringify(user));
}

// Remove logged-in user (logout)
function removeUser() {
    localStorage.removeItem("kgl_user");
}

// Get logged-in user from browser
function getUser() {
    const data = localStorage.getItem("kgl_user");
    if (!data) return null;

    try {
        return JSON.parse(data);
    } catch {
        return null;
    }
}



//  SHOW / HIDE SECTIONS


// Hide everything and show one section
function showSection(sectionId) {
    document.querySelectorAll(".section, .view")
        .forEach(el => el.classList.add("hidden"));

    const section = document.getElementById(sectionId);
    if (section) section.classList.remove("hidden");
}



//  ROLE PERMISSIONS


function applyUserRole(role) {

    // ----- Sidebar layout (if exists) -----
    const managerMenu  = document.querySelector(".manager-menu");
    const directorMenu = document.querySelector(".director-menu");

    if (managerMenu || directorMenu) {

        if (managerMenu)  managerMenu.classList.add("hidden");
        if (directorMenu) directorMenu.classList.add("hidden");

        if (role === "manager" && managerMenu)
            managerMenu.classList.remove("hidden");

        if (role === "director" && directorMenu)
            directorMenu.classList.remove("hidden");

        if (role === "manager")  showView("procurement");
        if (role === "director") showView("director");

        return;
    }

    // ----- Navbar layout -----
    const navButtons = document.querySelectorAll("nav button");
    navButtons.forEach(btn => btn.disabled = false);

    function disableButton(sectionId) {
        navButtons.forEach(btn => {
            if (btn.getAttribute("onclick")?.includes(sectionId)) {
                btn.disabled = true;
            }
        });
    }

    if (role === "manager") {
        disableButton("director");
        showSection("procurement");
    }

    if (role === "sales") {
        disableButton("procurement");
        disableButton("director");
        showSection("sales");
    }

    if (role === "director") {
        disableButton("procurement");
        disableButton("sales");
        disableButton("credit");
        showSection("director");
    }
}



//  AUTH CHECK (LOGIN OR APP)


function checkAuth() {
    const user = getUser();
    const loginView = document.getElementById("loginView");

    const appParts = document.querySelectorAll(
        "header, nav, footer, main, .app, .content, .sidebar"
    );

    if (!user) {
        if (loginView) loginView.classList.remove("hidden");
        appParts.forEach(el => el.classList.add("hidden"));
    } else {
        if (loginView) loginView.classList.add("hidden");
        appParts.forEach(el => el.classList.remove("hidden"));
        applyUserRole(user.role);
    }
}



// PAGE LOADED


document.addEventListener("DOMContentLoaded", function () {

    // ----- LOGIN FORM -----
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const username = document.getElementById("loginUsername")?.value || "";
            const password = document.getElementById("loginPassword")?.value || "";

            const foundUser = USERS.find(user =>
                user.username === username && user.password === password
            );

            if (!foundUser) {
                alert("Invalid login details");
                return;
            }

            saveUser({
                username: foundUser.username,
                role: foundUser.role
            });

            checkAuth();
        });
    }


    // ----- LOGOUT BUTTONS -----
    document.querySelectorAll(".logout").forEach(btn => {
        btn.addEventListener("click", function () {
            removeUser();
            checkAuth();
        });
    });


   
    // DUMMY FORMS (TEST DATA)
    

    let totalProcurement = 0;
    let totalSales = 0;
    let totalCredit = 0;

    const procurementForm = document.getElementById("procurementForm");
    if (procurementForm) {
        procurementForm.addEventListener("submit", function (e) {
            e.preventDefault();
            alert("Procurement recorded");
            totalProcurement += 100000;
            document.getElementById("totalProcurement").innerText = totalProcurement;
            this.reset();
        });
    }

    const salesForm = document.getElementById("salesForm");
    if (salesForm) {
        salesForm.addEventListener("submit", function (e) {
            e.preventDefault();
            alert("Sale recorded");
            totalSales += 50000;
            document.getElementById("totalSales").innerText = totalSales;
            this.reset();
        });
    }

    const creditForm = document.getElementById("creditForm");
    if (creditForm) {
        creditForm.addEventListener("submit", function (e) {
            e.preventDefault();
            alert("Credit sale recorded");
            totalCredit += 70000;
            document.getElementById("totalCredit").innerText = totalCredit;
            this.reset();
        });
    }


    
    // VIEW SWITCHING HELPER
    

    window.showView = function (viewId) {
        document.querySelectorAll(".view")
            .forEach(v => v.classList.add("hidden"));

        const view = document.getElementById(viewId);
        if (view) view.classList.remove("hidden");
    };


    // START AUTH CHECK
   
    checkAuth();
});