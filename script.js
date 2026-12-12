const WHATSAPP_NUMBER = "8801567950634";
const GOOGLE_SCRIPT_URL = "PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

// Mobile Menu Toggle
const mobileMenu = document.getElementById("mobile-menu");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener("click", () => {
    mobileMenu.classList.toggle("hidden");
  });
}

function closeMobileMenu() {
  if (mobileMenu) {
    mobileMenu.classList.add("hidden");
  }
}

// FAQ Accordion
function toggleFaq(btn) {
  const item = btn.parentElement;
  const isActive = item.classList.contains("active");
  document.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("active"));
  if (!isActive) {
    item.classList.add("active");
  }
}

// Generate Unique Reference ID
function generateReferenceId() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `SIBD-${year}-${randomNum}`;
}

// Modal Controls
function openModal(uniName = "") {
  const modal = document.getElementById("apply-modal");
  resetModalToForm();
  if (uniName) {
    document.getElementById("f-uni").value = uniName;
  }
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function resetModalToForm() {
  document.getElementById("form-view").classList.remove("hidden");
  document.getElementById("confirmation-view").classList.add("hidden");
  document.getElementById("form-status").classList.add("hidden");
  document.getElementById("copy-ref-btn").textContent = "Copy";
}

function closeModal() {
  document.getElementById("apply-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

function copyRefId() {
  const refText = document.getElementById("conf-ref-id").textContent;
  navigator.clipboard?.writeText(refText).catch(() => {});
  const btn = document.getElementById("copy-ref-btn");
  btn.textContent = "Copied!";
  setTimeout(() => {
    btn.textContent = "Copy";
  }, 1800);
}

// Send Data to Google Sheets
async function sendToGoogleSheets(payload) {
  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT")) {
    return { ok: false, label: "Webhook URL not set" };
  }
  await fetch(GOOGLE_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return { ok: true, label: "Sent to Sheet" };
}

// Build WhatsApp URL
function buildWhatsAppUrl(payload) {
  const text =
    `🎓 *New Admission Enquiry — Study India BD*\n` +
    `🔖 *Ref ID:* ${payload.referenceId}\n` +
    `👤 *Name:* ${payload.name}\n` +
    `📞 *Phone/WA:* ${payload.phone}\n` +
    `🏛️ *University:* ${payload.university}\n` +
    `📚 *Course:* ${payload.course || "Not specified"}\n` +
    `🕒 *Time:* ${payload.timestamp}`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

// Form Submit Handler
async function handleFormSubmit(e) {
  e.preventDefault();
  const submitBtn = document.getElementById("submit-btn");
  const statusEl = document.getElementById("form-status");

  const payload = {
    referenceId: generateReferenceId(),
    name: document.getElementById("f-name").value.trim(),
    phone: document.getElementById("f-phone").value.trim(),
    university: document.getElementById("f-uni").value,
    course: document.getElementById("f-course").value.trim() || "Not specified",
    destination: document.getElementById("f-destination").value,
    timestamp: new Date().toLocaleString()
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";
  statusEl.classList.add("hidden");

  let sheetStatusLabel = "Not selected";

  try {
    if (payload.destination === "sheets" || payload.destination === "both") {
      const sheetRes = await sendToGoogleSheets(payload);
      sheetStatusLabel = sheetRes.label;
    }

    const waUrl = buildWhatsAppUrl(payload);
    if (payload.destination === "whatsapp" || payload.destination === "both") {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }

    document.getElementById("conf-ref-id").textContent = payload.referenceId;
    document.getElementById("conf-name").textContent = payload.name;
    document.getElementById("conf-phone").textContent = payload.phone;
    document.getElementById("conf-uni").textContent = payload.university;
    document.getElementById("conf-course").textContent = payload.course;
    document.getElementById("conf-sheet-status").textContent = sheetStatusLabel;
    document.getElementById("conf-wa-link").href = waUrl;

    document.getElementById("enquiry-form").reset();
    document.getElementById("form-view").classList.add("hidden");
    document.getElementById("confirmation-view").classList.remove("hidden");
  } catch (err) {
    statusEl.textContent = "Could not complete request automatically. Please use WhatsApp directly.";
    statusEl.classList.remove("hidden");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Enquiry";
  }
}

// Bilingual Translations (EN / বাংলা)
const translations = {
  en: {
    nav_uni: "Universities",
    nav_courses: "Courses",
    nav_admission: "Admission Process",
    nav_services: "Services",
    nav_faq: "FAQ",
    apply_now: "Apply Now",
    hero_badge: "Trusted guidance for Bangladeshi students",
    hero_title: "Your Gateway to Higher Education in India.",
    hero_desc: "Helping Bangladeshi students discover the right university and achieve their academic dreams in India.",
    chat_wa: "Chat on WhatsApp",
    feat_1: "UGC-recognised universities",
    feat_2: "Delhi–NCR campuses",
    feat_3: "English-medium programs",
    uni_title: "Featured universities in India",
    uni_sub: "Explore the universities we guide students towards — all located in Greater Noida, Delhi–NCR.",
    courses_title: "Popular courses among Bangladeshi students",
    courses_sub: "From engineering to business and health sciences — find the stream that fits your goals.",
    why_title: "Why study in India?",
    why_sub: "India has become one of the most practical study destinations for students from Bangladesh.",
    adm_title: "A clear, step-by-step admission journey",
    adm_sub: "Know exactly what happens next — from your first consultation to your arrival on campus."
  },
  bn: {
    nav_uni: "বিশ্ববিদ্যালয়সমূহ",
    nav_courses: "কোর্সসমূহ",
    nav_admission: "ভর্তি প্রক্রিয়া",
    nav_services: "সেবাসমূহ",
    nav_faq: "জিজ্ঞাসিত প্রশ্ন",
    apply_now: "আবেদন করুন",
    hero_badge: "বাংলাদেশি শিক্ষার্থীদের জন্য বিশ্বস্ত দিকনির্দেশনা",
    hero_title: "ভারতে উচ্চশিক্ষার আপনার বিশ্বস্ত প্রবেশদ্বার।",
    hero_desc: "বাংলাদেশি শিক্ষার্থীদের সঠিক বিশ্ববিদ্যালয় খুঁজে পেতে এবং ভারতে তাদের একাডেমিক স্বপ্ন পূরণে সহায়তা করছি।",
    chat_wa: "হোয়াটসঅ্যাপে চ্যাট করুন",
    feat_1: "UGC-স্বীকৃত বিশ্ববিদ্যালয়",
    feat_2: "দিল্লি–এনসিআর ক্যাম্পাস",
    feat_3: "ইংরেজি মাধ্যম প্রোগ্রাম",
    uni_title: "ভারতের নির্বাচিত বিশ্ববিদ্যালয়সমূহ",
    uni_sub: "আমরা যে বিশ্ববিদ্যালয়গুলোতে শিক্ষার্থীদের গাইড করি — সবগুলোই গ্রেটার নয়ডা, দিল্লি–এনসিআর-এ অবস্থিত।",
    courses_title: "বাংলাদেশি শিক্ষার্থীদের মাঝে জনপ্রিয় কোর্সসমূহ",
    courses_sub: "ইঞ্জিনিয়ারিং থেকে বিজনেস এবং হেলথ সায়েন্স — আপনার লক্ষ্যের সাথে মানানসই বিভাগটি বেছে নিন।",
    why_title: "কেন ভারতে পড়াশোনা করবেন?",
    why_sub: "বাংলাদেশি শিক্ষার্থীদের জন্য ভারত অন্যতম বাস্তবসম্মত উচ্চশিক্ষার গন্তব্য হয়ে উঠেছে।",
    adm_title: "ধাপে ধাপে সহজ ভর্তি প্রক্রিয়া",
    adm_sub: "প্রথম পরামর্শ থেকে শুরু করে ক্যাম্পাসে পৌঁছানো পর্যন্ত প্রতিটি ধাপ সম্পর্কে স্পষ্ট ধারণা রাখুন।"
  }
};

function setLang(lang) {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  const btnEn = document.getElementById("btn-en");
  const btnBn = document.getElementById("btn-bn");
  if (lang === "en") {
    btnEn.className = "px-2 sm:px-2.5 py-1 rounded-full bg-teal-700 text-white transition";
    btnBn.className = "px-2 sm:px-2.5 py-1 rounded-full text-slate-600 hover:text-slate-900 transition";
  } else {
    btnBn.className = "px-2 sm:px-2.5 py-1 rounded-full bg-teal-700 text-white transition";
    btnEn.className = "px-2 sm:px-2.5 py-1 rounded-full text-slate-600 hover:text-slate-900 transition";
  }
}
