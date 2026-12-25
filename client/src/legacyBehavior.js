var unitPrice = 4999;
var currentQty = 1;
var detailCopy = {
  crown:
    "पारंपरिक अलंकृत स्वर्ण-आभा युक्त मुकुट, जो प्रतिमा को भव्य और राजसी मंदिर स्वरूप प्रदान करता है।",
  face: "सौम्य, शांत एवं करुणामय मुखमुद्रा, माथे पर पारंपरिक तिलक और राजस्थानी मूंछों का सुंदर रूप।",
  garland:
    "गहरे लाल गुलाब और सुनहरे गेंदे के फूलों की दोहरी माला का आकर्षक पारंपरिक अलंकरण।",
  base: "स्थिर एवं नक्काशीदार आधार, जिससे प्रतिमा आपके पूजा स्थान पर सहजता से स्थापित होती है।",
};

function selectDetail(key, btn) {
  document.getElementById("detail-description").textContent = detailCopy[key];
  var tabs = document.querySelectorAll(".detail-tab");
  tabs.forEach(function (t) {
    t.classList.remove("bg-light-primary", "text-light-on-primary");
    t.classList.add(
      "bg-light-surface",
      "text-light-on-surface",
      "border",
      "border-temple-gold/40",
    );
  });
  btn.classList.remove(
    "bg-light-surface",
    "text-light-on-surface",
    "border",
    "border-temple-gold/40",
  );
  btn.classList.add("bg-light-primary", "text-light-on-primary");
}

function updateQty(delta) {
  currentQty = Math.max(1, Math.min(10, currentQty + delta));
  var total = (unitPrice * currentQty).toLocaleString("en-IN");
  document.getElementById("product-qty").textContent = currentQty;
  document.getElementById("product-total").textContent = "₹" + total;
  document.getElementById("modal-summary").textContent =
    "बाबा रामदेव जी महाराज की दिव्य प्रतिमा (मात्रा: " +
    currentQty +
    " • कुल: ₹" +
    total +
    ") के लिए अपना विवरण दर्ज करें।";
}

function toggleMobileMenu() {
  var menu = document.getElementById("mobile-nav-menu");
  var icon = document.getElementById("mobile-menu-icon");
  var isHidden = menu.hasAttribute("hidden");
  if (isHidden) {
    menu.removeAttribute("hidden");
    icon.textContent = "close";
  } else {
    menu.setAttribute("hidden", "");
    icon.textContent = "menu";
  }
}
function closeMobileMenu() {
  var menu = document.getElementById("mobile-nav-menu");
  var icon = document.getElementById("mobile-menu-icon");
  menu.setAttribute("hidden", "");
  icon.textContent = "menu";
}
function openOrderModal() {
  document.getElementById("order-modal").removeAttribute("hidden");
}
function closeOrderModal() {
  document.getElementById("order-modal").setAttribute("hidden", "");
  var feedback = document.getElementById("order-feedback");
  feedback.setAttribute("hidden", "");
  if (feedback.dataset.receiptUrl) {
    URL.revokeObjectURL(feedback.dataset.receiptUrl);
    delete feedback.dataset.receiptUrl;
  }
}
async function submitOrder(e) {
  e.preventDefault();
  var feedback = document.getElementById("order-feedback");
  var form = e.currentTarget;
  var submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    var orderDetails = {
      name: form.elements.name.value,
      phone: form.elements.phone.value,
      address: form.elements.address.value,
      quantity: currentQty,
    };
    var response = await fetch(
      (window.__API_BASE_URL__ || "") + "/api/orders",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderDetails),
      },
    );
    var result = await response.json();
    if (!response.ok)
      throw new Error(result.message || "Order could not be submitted.");
    feedback.textContent =
      window.__ORDER_SUCCESS_MESSAGE__ + " (Order ID: " + result.orderId + ")";
    feedback.classList.remove("text-red-700");
    feedback.removeAttribute("hidden");
    form.reset();
    try {
      var receiptBlob = await window.__GENERATE_ORDER_RECEIPT__(
        Object.assign({}, orderDetails, result),
      );
      if (feedback.dataset.receiptUrl)
        URL.revokeObjectURL(feedback.dataset.receiptUrl);
      var receiptUrl = URL.createObjectURL(receiptBlob);
      feedback.dataset.receiptUrl = receiptUrl;
      var downloadLink = document.createElement("a");
      downloadLink.href = receiptUrl;
      downloadLink.download = "Ramdev-Murti-Order-" + result.orderId + ".pdf";
      downloadLink.textContent = "बिल डाउनलोड करें (PDF)";
      downloadLink.className =
        "inline-flex items-center justify-center rounded-full bg-temple-gold px-5 py-3 font-semibold text-deep-maroon shadow-sm";
      downloadLink.style.display = "inline-block";
      downloadLink.style.marginTop = "0.75rem";
      downloadLink.style.textDecoration = "none";
      feedback.appendChild(document.createElement("br"));
      feedback.appendChild(downloadLink);
      downloadLink.click();
    } catch (receiptError) {
      console.error("Order receipt PDF generation failed:", receiptError);
      var receiptErrorMessage = document.createElement("span");
      receiptErrorMessage.textContent =
        " PDF बिल अभी नहीं बन पाया। कृपया ऑर्डर ID के साथ सहायता से संपर्क करें।";
      feedback.appendChild(receiptErrorMessage);
    }
  } catch (error) {
    feedback.textContent =
      error.message || "Order could not be submitted. Please try again.";
    feedback.classList.add("text-red-700");
  } finally {
    feedback.removeAttribute("hidden");
    submitButton.disabled = false;
  }
}

var translations = {
  hi: {
    navHome: "होम",
    navAbout: "बाबा के बारे में",
    navDetails: "प्रतिमा विवरण",
    navReviews: "भक्तों के अनुभव",
    navContact: "संपर्क",
    orderNowBtn: "अभी ऑर्डर करें",
    heroBadge: "जय बाबा री सा 🙏",
    heroTitle: "घर लाएं बाबा रामदेव जी का दिव्य आशीर्वाद",
    heroSub:
      "श्रद्धा, विश्वास और सकारात्मकता का प्रतीक। बाबा रामदेव जी महाराज की सुंदर प्रतिमा से अपने घर को भक्ति और शांति से सजाएं।",
    heroPriceLabel: "विशेष भेंट मूल्य",
    heroPackLabel: "सुरक्षा गारंटी",
    heroPackValue: "सुरक्षित पैकेजिंग",
    heroCtaPrimary: "अभी ऑर्डर करें",
    heroCtaSecondary: "विशेषताएं जानें",
    heroCaption: "बाबा रामदेव जी महाराज प्रतिमा",
    aboutTitle: "श्रद्धा का प्रतीक, विश्वास का आधार",
    aboutBody:
      "बाबा रामदेव जी महाराज राजस्थान के लोकदेवता हैं। भक्तों की आस्था और विश्वास का प्रतीक यह सुंदर प्रतिमा आपके पूजा स्थल को एक विशेष आध्यात्मिक अनुभूति प्रदान करती है।",
    aboutTag1: "घर के मंदिर के लिए आदर्श",
    aboutTag2: "शुभ अवसरों पर भेंट हेतु उपयुक्त",
    aboutImageCaption: "रुणिचा धाम — बाबा रामदेव जी की वास्तविक समाधि",
    detailsTitle: "बाबा रामदेव जी महाराज की दिव्य प्रतिमा",
    detailsSub:
      "प्रतिमा के प्रत्येक पारंपरिक स्वरूप को विस्तार से देखें और सीधे ऑर्डर करें।",
    highlightsTitle: "प्रतिमा की मुख्य विशेषताएं",
    reelsTitle: "भक्ति एवं दर्शन रील्स",
    reelsSub:
      "प्रतिमा के नजदीकी दर्शन, पूजा घर में स्थापना और सुरक्षित पैकेजिंग की झलक देखें।",
    faqTitle: "सामान्य प्रश्न (FAQ)",
    faqSub: "ऑर्डर, डिलीवरी और पेमेंट से जुड़े आपके मुख्य सवालों के जवाब।",
    ctaTitle: "अपने घर में लाएं श्रद्धा और भक्ति का सुंदर प्रतीक",
    ctaSub: "बाबा रामदेव जी महाराज की प्रतिमा आज ही अपने घर लाएं।",
    ctaBtn: "अभी ऑर्डर करें",
  },
  en: {
    navHome: "Home",
    navAbout: "About Baba",
    navDetails: "Product Details",
    navReviews: "Customer Reviews",
    navContact: "Contact",
    orderNowBtn: "Order Now",
    heroBadge: "Jai Baba Ri Sa 🙏",
    heroTitle: "Bring Home the Divine Blessings of Baba Ramdev Ji",
    heroSub:
      "A timeless symbol of devotion, faith, and positivity. Adorn your home pooja mandir with this sacred Baba Ramdev Ji Maharaj idol.",
    heroPriceLabel: "Sacred Offering Price",
    heroPackLabel: "Transit Assurance",
    heroPackValue: "Safe Packaging",
    heroCtaPrimary: "Order Now",
    heroCtaSecondary: "Explore Details",
    heroCaption: "Baba Ramdev Ji Maharaj Idol",
    aboutTitle: "A Symbol of Devotion, A Pillar of Faith",
    aboutBody:
      "Baba Ramdev Ji Maharaj is revered across Rajasthan and beyond as a beacon of faith and harmony. This sacred idol brings a serene spiritual presence to your home mandir.",
    aboutTag1: "Ideal for Home Mandir",
    aboutTag2: "Meaningful Auspicious Gift",
    aboutImageCaption: "Runecha Dham — Sacred Samadhi of Baba Ramdev Ji",
    detailsTitle: "Sacred Baba Ramdev Ji Maharaj Idol",
    detailsSub:
      "Inspect every traditional detail of the idol and place your order directly.",
    highlightsTitle: "Key Highlights of the Idol",
    reelsTitle: "Devotional & Darshan Reels",
    reelsSub:
      "Preview close-up darshan, home mandir placement, and protective transit packaging.",
    faqTitle: "Frequently Asked Questions",
    faqSub:
      "Quick answers regarding ordering, safe delivery, and payment options.",
    ctaTitle: "Invite Peace & Devotion into Your Home",
    ctaSub: "Bring home the sacred Baba Ramdev Ji Maharaj idol today.",
    ctaBtn: "Order Now",
  },
  gu: {
    navHome: "હોમ",
    navAbout: "બાબા વિશે",
    navDetails: "મૂર્તિ વિગતો",
    navReviews: "ભક્તોના પ્રતિભાવ",
    navContact: "સંપર્ક",
    orderNowBtn: "હમણાં ઓર્ડર કરો",
    heroBadge: "જય બાબા રી સા 🙏",
    heroTitle: "ઘરે લાવો બાબા રામદેવજી મહારાજના દિવ્ય આશીર્વાદ",
    heroSub:
      "શ્રદ્ધા, વિશ્વાસ અને સકારાત્મકતાનું પ્રતીક. બાબા રામદેવજી મહારાજની સુંદર મૂર્તિથી તમારા પૂજા ઘરને ભક્તિ અને શાંતિથી સજાવો.",
    heroPriceLabel: "વિશેષ ભેટ કિંમત",
    heroPackLabel: "સુરક્ષા ખાતરી",
    heroPackValue: "સુરક્ષિત પેકેજિંગ",
    heroCtaPrimary: "હમણાં ઓર્ડર કરો",
    heroCtaSecondary: "વિશેષતાઓ જુઓ",
    heroCaption: "બાબા રામદેવજી મહારાજ મૂર્તિ",
    aboutTitle: "શ્રદ્ધાનું પ્રતીક, વિશ્વાસનો આધાર",
    aboutBody:
      "બાબા રામદેવજી મહારાજ ભક્તોની અતૂટ આસ્થા અને શ્રદ્ધાના પ્રતીક છે. આ પવિત્ર મૂર્તિ તમારા ઘરના પૂજા સ્થાનને દિવ્ય આધ્યાત્મિક અનુભૂતિ આપે છે.",
    aboutTag1: "ઘરના મંદિર માટે શ્રેષ્ઠ",
    aboutTag2: "શુભ પ્રસંગોએ ભેટ માટે યોગ્ય",
    aboutImageCaption: "રુણિચા ધામ — બાબા રામદેવજીની વાસ્તવિક સમાધિ",
    detailsTitle: "બાબા રામદેવજી મહારાજની દિવ્ય મૂર્તિ",
    detailsSub:
      "મૂર્તિના દરેક પરંપરાગત સ્વરૂપને વિગતવાર જુઓ અને સીધો ઓર્ડર કરો.",
    highlightsTitle: "મૂર્તિની મુખ્ય વિશેષતાઓ",
    reelsTitle: "ભક્તિ અને દર્શન રીલ્સ",
    reelsSub:
      "મૂર્તિના નજીકથી દર્શન, પૂજા ઘરમાં સ્થાપના અને સુરક્ષિત પેકેજિંગની ઝલક જુઓ.",
    faqTitle: "સામાન્ય પ્રશ્નો (FAQ)",
    faqSub: "ઓર્ડર, ડિલિવરી અને પેમેન્ટ સંબંધિત તમારા મુખ્ય પ્રશ્નોના જવાબ.",
    ctaTitle: "તમારા ઘરમાં લાવો શ્રદ્ધા અને ભક્તિનું સુંદર પ્રતીક",
    ctaSub: "બાબા રામદેવજી મહારાજની પવિત્ર મૂર્તિ આજે જ ઘરે લાવો.",
    ctaBtn: "હમણાં ઓર્ડર કરો",
  },
};

function setLanguage(lang) {
  var dict = translations[lang] || translations.hi;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });
  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    var isActive = btn.getAttribute("data-lang-btn") === lang;
    if (isActive) {
      btn.classList.add("bg-temple-gold", "text-light-on-secondary");
      btn.classList.remove("text-soft-beige", "hover:text-warm-ivory");
    } else {
      btn.classList.remove("bg-temple-gold", "text-light-on-secondary");
      btn.classList.add("text-soft-beige", "hover:text-warm-ivory");
    }
  });
}
