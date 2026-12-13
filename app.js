"use strict";

const AVENZO_COUNTRIES = [
["Afghanistan","AF","93"],["Albania","AL","355"],["Algeria","DZ","213"],["Andorra","AD","376"],["Angola","AO","244"],["Antigua and Barbuda","AG","1-268"],["Argentina","AR","54"],["Armenia","AM","374"],["Australia","AU","61"],["Austria","AT","43"],["Azerbaijan","AZ","994"],["Bahamas","BS","1-242"],["Bahrain","BH","973"],["Bangladesh","BD","880"],["Barbados","BB","1-246"],["Belarus","BY","375"],["Belgium","BE","32"],["Belize","BZ","501"],["Benin","BJ","229"],["Bhutan","BT","975"],["Bolivia","BO","591"],["Bosnia and Herzegovina","BA","387"],["Botswana","BW","267"],["Brazil","BR","55"],["Brunei","BN","673"],["Bulgaria","BG","359"],["Burkina Faso","BF","226"],["Burundi","BI","257"],["Cabo Verde","CV","238"],["Cambodia","KH","855"],["Cameroon","CM","237"],["Canada","CA","1"],["Central African Republic","CF","236"],["Chad","TD","235"],["Chile","CL","56"],["China","CN","86"],["Colombia","CO","57"],["Comoros","KM","269"],["Congo (Republic of the)","CG","242"],["Costa Rica","CR","506"],["Côte d’Ivoire","CI","225"],["Croatia","HR","385"],["Cuba","CU","53"],["Cyprus","CY","357"],["Czechia","CZ","420"],["Democratic Republic of the Congo","CD","243"],["Denmark","DK","45"],["Djibouti","DJ","253"],["Dominica","DM","1-767"],["Dominican Republic","DO","1-809"],["Ecuador","EC","593"],["Egypt","EG","20"],["El Salvador","SV","503"],["Equatorial Guinea","GQ","240"],["Eritrea","ER","291"],["Estonia","EE","372"],["Eswatini","SZ","268"],["Ethiopia","ET","251"],["Fiji","FJ","679"],["Finland","FI","358"],["France","FR","33"],["Gabon","GA","241"],["Gambia","GM","220"],["Georgia","GE","995"],["Germany","DE","49"],["Ghana","GH","233"],["Greece","GR","30"],["Grenada","GD","1-473"],["Guatemala","GT","502"],["Guinea","GN","224"],["Guinea-Bissau","GW","245"],["Guyana","GY","592"],["Haiti","HT","509"],["Honduras","HN","504"],["Hungary","HU","36"],["Iceland","IS","354"],["India","IN","91"],["Indonesia","ID","62"],["Iran","IR","98"],["Iraq","IQ","964"],["Ireland","IE","353"],["Israel","IL","972"],["Italy","IT","39"],["Jamaica","JM","1-876"],["Japan","JP","81"],["Jordan","JO","962"],["Kazakhstan","KZ","7"],["Kenya","KE","254"],["Kiribati","KI","686"],["Kosovo","XK","383"],["Kuwait","KW","965"],["Kyrgyzstan","KG","996"],["Laos","LA","856"],["Latvia","LV","371"],["Lebanon","LB","961"],["Lesotho","LS","266"],["Liberia","LR","231"],["Libya","LY","218"],["Liechtenstein","LI","423"],["Lithuania","LT","370"],["Luxembourg","LU","352"],["Madagascar","MG","261"],["Malawi","MW","265"],["Malaysia","MY","60"],["Maldives","MV","960"],["Mali","ML","223"],["Malta","MT","356"],["Marshall Islands","MH","692"],["Mauritania","MR","222"],["Mauritius","MU","230"],["Mexico","MX","52"],["Micronesia","FM","691"],["Moldova","MD","373"],["Monaco","MC","377"],["Mongolia","MN","976"],["Montenegro","ME","382"],["Morocco","MA","212"],["Mozambique","MZ","258"],["Myanmar","MM","95"],["Namibia","NA","264"],["Nauru","NR","674"],["Nepal","NP","977"],["Netherlands","NL","31"],["New Zealand","NZ","64"],["Nicaragua","NI","505"],["Niger","NE","227"],["Nigeria","NG","234"],["North Korea","KP","850"],["North Macedonia","MK","389"],["Norway","NO","47"],["Oman","OM","968"],["Pakistan","PK","92"],["Palau","PW","680"],["Palestine","PS","970"],["Panama","PA","507"],["Papua New Guinea","PG","675"],["Paraguay","PY","595"],["Peru","PE","51"],["Philippines","PH","63"],["Poland","PL","48"],["Portugal","PT","351"],["Qatar","QA","974"],["Romania","RO","40"],["Russia","RU","7"],["Rwanda","RW","250"],["Saint Kitts and Nevis","KN","1-869"],["Saint Lucia","LC","1-758"],["Saint Vincent and the Grenadines","VC","1-784"],["Samoa","WS","685"],["San Marino","SM","378"],["São Tomé and Príncipe","ST","239"],["Saudi Arabia","SA","966"],["Senegal","SN","221"],["Serbia","RS","381"],["Seychelles","SC","248"],["Sierra Leone","SL","232"],["Singapore","SG","65"],["Slovakia","SK","421"],["Slovenia","SI","386"],["Solomon Islands","SB","677"],["Somalia","SO","252"],["South Africa","ZA","27"],["South Korea","KR","82"],["South Sudan","SS","211"],["Spain","ES","34"],["Sri Lanka","LK","94"],["Sudan","SD","249"],["Suriname","SR","597"],["Sweden","SE","46"],["Switzerland","CH","41"],["Syria","SY","963"],["Taiwan","TW","886"],["Tajikistan","TJ","992"],["Tanzania","TZ","255"],["Thailand","TH","66"],["Timor-Leste","TL","670"],["Togo","TG","228"],["Tonga","TO","676"],["Trinidad and Tobago","TT","1-868"],["Tunisia","TN","216"],["Türkiye","TR","90"],["Turkmenistan","TM","993"],["Tuvalu","TV","688"],["Uganda","UG","256"],["Ukraine","UA","380"],["United Arab Emirates","AE","971"],["United Kingdom","GB","44"],["United States","US","1"],["Uruguay","UY","598"],["Uzbekistan","UZ","998"],["Vanuatu","VU","678"],["Vatican City","VA","39-06"],["Venezuela","VE","58"],["Vietnam","VN","84"],["Yemen","YE","967"],["Zambia","ZM","260"],["Zimbabwe","ZW","263"],["Hong Kong","HK","852"],["Macao","MO","853"],["Puerto Rico","PR","1-787"]
];

function flagEmoji(iso) {
  return iso === "XK" ? "🇽🇰" :
    iso.toUpperCase().replace(/./g, c =>
      String.fromCodePoint(127397 + c.charCodeAt(0))
    );
}

function money(value, currency) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency === "Other" ? "USD" : currency,
      maximumFractionDigits: 2
    }).format(Number(value));
  } catch (e) {
    return String(value) + " " + currency;
  }
}

function safeUrl(raw) {
  try {
    const u = new URL(raw);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch (e) {
    return "";
  }
}

function getLocalProducts() {
  try {
    return JSON.parse(sessionStorage.getItem("avenzo_demo_products") || "[]");
  } catch (e) {
    return [];
  }
}

function saveLocalProducts(items) {
  try {
    sessionStorage.setItem("avenzo_demo_products", JSON.stringify(items));
    return true;
  } catch (e) {
    return false;
  }
}

function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[c]));
}

function makeProductCard(p) {
  const photos = Array.isArray(p.photos) ? p.photos : [];
  const image = photos.length
    ? `<img src="${photos[0]}" alt="${escapeText(p.name)}">`
    : `<span class="placeholder">📦</span>`;

  const website = p.url ? safeUrl(p.url) : "";

  return `
    <article class="product-card">
      <div class="product-image">
        ${image}
        <span class="badge">${escapeText(p.category)}</span>
      </div>
      <div class="product-info">
        <h3>${escapeText(p.name)}</h3>
        <div class="company">${escapeText(p.company)}</div>
        <div class="price">${money(p.price, p.currency)}</div>
        <p>${escapeText(p.description)}</p>
        <div class="product-meta">
          📍 ${escapeText(p.city)}, ${escapeText(p.country)}
          ${p.stock !== "" ? " · Stock: " + escapeText(p.stock) : ""}
        </div>
        <a class="btn btn-gold"
          href="https://wa.me/923474573824?text=${encodeURIComponent("Hello AVENZO, I am interested in " + p.name)}"
          target="_blank" rel="noopener noreferrer">Ask seller ↗</a>
        ${website ? `<a class="btn btn-light-border" href="${website}" target="_blank" rel="noopener noreferrer">Website</a>` : ""}
      </div>
    </article>`;
}

document.querySelectorAll(".year").forEach(el => {
  el.textContent = new Date().getFullYear();
});

/* Countries displayed on home page */
const homeCountries = document.getElementById("home-countries");
if (homeCountries) {
  ["Pakistan", "United States", "United Kingdom", "China",
   "United Arab Emirates", "Saudi Arabia"].forEach(name => {
    const c = AVENZO_COUNTRIES.find(item => item[0] === name);
    if (!c) return;
    const a = document.createElement("a");
    a.className = "country-mini";
    a.href = "countries.html";
    a.innerHTML = `<span>${flagEmoji(c[1])}</span><b>${escapeText(c[0])}</b>`;
    homeCountries.appendChild(a);
  });
}

/* Countries directory */
const directory = document.getElementById("country-grid");
if (directory) {
  const search = document.getElementById("country-search");
  const count = document.getElementById("country-count");

  function drawCountries() {
    const q = search.value.trim().toLowerCase();
    const filtered = AVENZO_COUNTRIES.filter(c =>
      (c[0] + " " + c[2] + " +" + c[2]).toLowerCase().includes(q)
    );

    count.textContent = filtered.length + " countries/territories shown";
    directory.innerHTML = filtered.map(c => `
      <article class="country-card">
        <span class="country-flag">${flagEmoji(c[1])}</span>
        <div><b>${escapeText(c[0])}</b>
        <small>Calling code: +${escapeText(c[2])}</small></div>
      </article>
    `).join("") || '<div class="empty-state">No matching country found.</div>';
  }

  search.addEventListener("input", drawCountries);
  drawCountries();
}

/* Fill country dropdowns */
const countrySelects = [
  document.getElementById("s-country"),
  document.getElementById("product-country")
].filter(Boolean);

countrySelects.forEach(select => {
  AVENZO_COUNTRIES.slice().sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(c => {
      const option = document.createElement("option");
      option.value = c[0];
      option.textContent = flagEmoji(c[1]) + " " + c[0];
      select.appendChild(option);
    });
});

/* Product search, filters and sorting */
const results = document.getElementById("product-results");

if (results) {
  const params = new URLSearchParams(location.search);
  const searchInput = document.getElementById("product-search");
  const category = document.getElementById("product-category");
  const country = document.getElementById("product-country");
  const sort = document.getElementById("product-sort");
  const topSearch = document.getElementById("top-q");

  searchInput.value = params.get("q") || "";
  if (params.get("category")) category.value = params.get("category");
  if (topSearch) topSearch.value = searchInput.value;

  function drawProducts() {
    let list = getLocalProducts();
    const q = searchInput.value.trim().toLowerCase();

    list = list.filter(p =>
      [p.name, p.company, p.description, p.country, p.city]
        .join(" ").toLowerCase().includes(q) &&
      (!category.value || p.category === category.value) &&
      (!country.value || p.country === country.value)
    );

    if (sort.value === "low") list.sort((a, b) => a.price - b.price);
    else if (sort.value === "high") list.sort((a, b) => b.price - a.price);
    else if (sort.value === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.reverse();

    results.innerHTML = list.map(makeProductCard).join("") ||
      '<div class="empty-state">No listings found in this browser session. Add a product on the Sell Products page to preview it here.</div>';
  }

  [searchInput, category, country, sort].forEach(el =>
    el.addEventListener("input", drawProducts)
  );

  drawProducts();
}

/* Seller form and local listing preview */
const sellForm = document.getElementById("sell-form");

if (sellForm) {
  const photoInput = document.getElementById("s-photos");
  const photoPreview = document.getElementById("s-photo-preview");
  const videoInput = document.getElementById("s-video");
  const videoInfo = document.getElementById("s-video-info");

  let chosenPhotos = [];
  let chosenVideo = null;

  photoInput.addEventListener("change", () => {
    photoPreview.innerHTML = "";
    chosenPhotos = Array.from(photoInput.files || []);

    if (chosenPhotos.length > 4) {
      photoInput.value = "";
      chosenPhotos = [];
      photoPreview.textContent = "Please choose a maximum of 4 photos.";
      return;
    }

    chosenPhotos.forEach(file => {
      if (!file.type.startsWith("image/")) return;
      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      img.alt = "Product photo preview";
      photoPreview.appendChild(img);
    });
  });

  videoInput.addEventListener("change", () => {
    chosenVideo = videoInput.files && videoInput.files[0] || null;
    videoInfo.textContent = chosenVideo
      ? `Selected: ${chosenVideo.name} (${(chosenVideo.size / 1024 / 1024).toFixed(1)} MB). This demo does not upload the video.`
      : "Select one video. This demo does not upload video to a server.";
  });

  sellForm.addEventListener("submit", event => {
    event.preventDefault();

    const value = id => document.getElementById(id).value.trim();
    const price = Number(value("s-price"));
    const rawUrl = value("s-url");
    const url = rawUrl ? safeUrl(rawUrl) : "";
    const status = document.getElementById("sell-status");

    if (!Number.isFinite(price) || price < 0) {
      status.textContent = "Enter a valid non-negative price.";
      return;
    }

    if (rawUrl && !url) {
      status.textContent = "Enter a valid website URL beginning with https:// or http://.";
      return;
    }

    if (chosenPhotos.length > 4) {
      status.textContent = "Select up to four photos.";
      return;
    }

    const product = {
      name: value("s-name"),
      company: value("s-company"),
      category: value("s-category"),
      condition: value("s-condition"),
      price,
      currency: value("s-currency"),
      stock: value("s-stock"),
      moq: value("s-moq"),
      country: value("s-country"),
      city: value("s-city"),
      shipping: value("s-shipping"),
      url,
      description: value("s-description"),
      photos: chosenPhotos.map(file => URL.createObjectURL(file)),
      videoName: chosenVideo ? chosenVideo.name : "",
      createdAt: Date.now()
    };

    const all = getLocalProducts();
    all.push(product);
    const saved = saveLocalProducts(all);

    document.getElementById("sell-preview").innerHTML = makeProductCard(product);
    status.textContent = saved
      ? "Preview created in this browser session. It is not publicly uploaded or visible to other visitors."
      : "Preview created, but the browser could not keep it in session storage. Keep this tab open to view it.";
  });

  sellForm.addEventListener("reset", () => {
    setTimeout(() => {
      chosenPhotos = [];
      chosenVideo = null;
      photoPreview.innerHTML = "";
      videoInfo.textContent = "Select one video. This demo does not upload video to a server.";
      document.getElementById("sell-status").textContent = "";
    }, 0);
  });
}
