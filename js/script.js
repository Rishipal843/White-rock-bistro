document.addEventListener("DOMContentLoaded", () => {
    // --------------------------------------------------------------------------
    // 1. Navigation & Component Helpers
    // --------------------------------------------------------------------------
    const highlightActiveLink = () => {
        let currentPage = window.location.pathname.split("/").pop() || "index.html";

        document.querySelectorAll('.nav-link').forEach(link => {
            const rawHref = link.getAttribute('href');
            if (!rawHref) return;

            const cleanHref = rawHref.replace(/^(\.\/|\.\.\/)/, '').split('#')[0].split('?')[0];
            link.classList.remove('active');

            if (
                cleanHref === currentPage || 
                (currentPage === 'index.html' && (cleanHref === '' || cleanHref === 'index.html'))
            ) {
                link.classList.add('active');
            }
        });
    };

    const initNavbarEvents = () => {
        const hamburger = document.getElementById('hamburgerBtn');
        const navLinks = document.getElementById('navLinks');

        highlightActiveLink();

        if (!hamburger || !navLinks) return;

        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            navLinks.classList.toggle('active');
        });

        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });

        document.addEventListener('click', (e) => {
            const navbarWrapper = document.querySelector('.navbar-wrapper');
            if (navbarWrapper && !navbarWrapper.contains(e.target)) {
                navLinks.classList.remove('active');
            }
        });
    };

    const loadComponent = (id, file) => {
        const target = document.getElementById(id);
        if (!target) return Promise.resolve();

        const rootPath = file.startsWith('/') ? file : `./${file.replace(/^\.\//, '')}`;

        return fetch(rootPath)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status} on ${rootPath}`);
                return res.text();
            })
            .then(html => {
                target.innerHTML = html;
            })
            .catch(err => {
                console.warn(`Fetch notice: ${err.message}. Assuming component is static.`);
            });
    };

    Promise.all([
        loadComponent("navbar-placeholder", "components/navbar.html"),
        loadComponent("footer-placeholder", "components/footer.html")
    ]).finally(() => {
        initNavbarEvents();
    });

    // --------------------------------------------------------------------------
    // 2. Reservation Form: AM/PM Toggle & WhatsApp Dispatcher
    // --------------------------------------------------------------------------
    const bookingForm = document.querySelector(".booking-form");

    if (bookingForm) {
        const ampmBtns = bookingForm.querySelectorAll(".ampm-btn");

        // AM / PM Toggle Handler
        ampmBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                ampmBtns.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
            });
        });

        // Form Submit -> Redirect to WhatsApp
        bookingForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const fullName = document.getElementById("fullName")?.value.trim() || "";
            const mobile = document.getElementById("mobile")?.value.trim() || "";
            const resDate = document.getElementById("resDate")?.value || "";
            const resTime = document.getElementById("resTime")?.value.trim() || "";
            
            const activeAmPm = bookingForm.querySelector(".ampm-btn.active")?.textContent.trim() || "PM";
            const fullTime = `${resTime} ${activeAmPm}`;

            const guestsSelect = document.getElementById("guests");
            const guests = guestsSelect ? guestsSelect.options[guestsSelect.selectedIndex].text : "";
            const message = document.getElementById("message")?.value.trim() || "";

            let text = `*New Table Reservation Request*\n\n` +
                       `*Name:* ${fullName}\n` +
                       `*Mobile:* ${mobile}\n` +
                       `*Date:* ${resDate}\n` +
                       `*Time:* ${fullTime}\n` +
                       `*Guests:* ${guests}`;

            if (message) {
                text += `\n*Special Requests:* ${message}`;
            }

            const whatsappNumber = "8437953411";
            const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

            window.open(whatsappURL, "_blank");

            bookingForm.reset();
            ampmBtns.forEach((b) => b.classList.remove("active"));
            const pmBtn = Array.from(ampmBtns).find((b) => b.textContent.trim() === "PM");
            if (pmBtn) pmBtn.classList.add("active");
        });
    }

    // --------------------------------------------------------------------------
    // 3. Private Event Inquiry Form -> WhatsApp Dispatcher (No Alert)
    // --------------------------------------------------------------------------
    const privateEventForm = document.querySelector(".private-inquiry-form");

    if (privateEventForm) {
        privateEventForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const privateName = document.getElementById("privateName")?.value.trim() || "";
            const privateEmail = document.getElementById("privateEmail")?.value.trim() || "";
            const privatePhone = document.getElementById("privatePhone")?.value.trim() || "";
            const privateDate = document.getElementById("privateDate")?.value || "";
            
            const guestsSelect = document.getElementById("privateGuests");
            const privateGuests = guestsSelect ? guestsSelect.options[guestsSelect.selectedIndex].text : "";
            const privateDetails = document.getElementById("privateDetails")?.value.trim() || "";

            let text = `*New Private Event Inquiry*\n\n` +
                       `*Name:* ${privateName}\n` +
                       `*Email:* ${privateEmail}\n` +
                       `*Phone:* ${privatePhone}\n` +
                       `*Preferred Date:* ${privateDate}\n` +
                       `*Estimated Guests:* ${privateGuests}`;

            if (privateDetails) {
                text += `\n*Event Details:* ${privateDetails}`;
            }

            const whatsappNumber = "8437953411";
            const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

            window.open(whatsappURL, "_blank");

            privateEventForm.reset();
        });
    }
});

// --------------------------------------------------------------------------
// 4. Live Music JSON Schedule Loader
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", function() {
  fetch('./events.json')
    .then(response => response.json())
    .then(data => {
      const musicData = data.liveMusic;
      document.getElementById('music-title').textContent = musicData.title;
      document.getElementById('music-desc').textContent = `${musicData.schedule} — ${musicData.description} (${musicData.featuredPerformer})`;
    })
    .catch(error => {
      console.error('Error loading events:', error);
      document.getElementById('music-desc').textContent = "Every Friday & Saturday (6:30 p.m. – 9:00 p.m.) featuring local acoustic artists in the dining room.";
    });
});