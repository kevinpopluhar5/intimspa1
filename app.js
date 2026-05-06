
const STORAGE_KEYS = {
  offers: 'intim_demo_offers_v1',
  reservations: 'intim_demo_reservations_v1',
  messages: 'intim_demo_messages_v1',
  companies: 'intim_demo_companies_v1'
};

const DEFAULT_OFFERS = [
  {
    id:'offer-1',
    title:'Privátna sauna',
    city:'Bratislava',
    type:'Sauna',
    price:25,
    desc:'Súkromné miesto vhodné pre zamilované páry a pokojný večerný oddych.',
    desc2:'Príjemná atmosféra, teplo a komfort vytvárajú priestor pre pokojný relax bez rušivých vplyvov.',
    images:['images/hero-home.jpg']
  },
  {
    id:'offer-2',
    title:'Wellness pre dvoch',
    city:'Trnava',
    type:'Privát',
    price:30,
    desc:'Elegantné súkromie, príjemná atmosféra a priestor vytvorený na spoločný relax.',
    desc2:'Ideálna voľba pre dvojicu, ktorá si chce dopriať pokojný oddych a príjemné chvíle.',
    images:['images/hero-home.jpg']
  },
  {
    id:'offer-3',
    title:'Oddychový bazén',
    city:'Nitra',
    type:'Bazén',
    price:35,
    desc:'Komorný bazén pre regeneráciu, pokoj a chvíle bez ruchu okolia.',
    desc2:'Teplá voda uvoľňuje svaly a pokojné prostredie pomáha spomaliť myseľ po náročnom dni.',
    images:['images/hero-home.jpg']
  },
  {
    id:'offer-4',
    title:'Romantický privát',
    city:'Bratislava',
    type:'Privát',
    price:40,
    desc:'Príjemné prostredie pre spoločné chvíle, výročie alebo večerný únik od povinností.',
    desc2:'Priestor navrhnutý tak, aby pôsobil elegantne, útulne a prirodzene pohodlne.',
    images:['images/hero-home.jpg']
  },
  {
    id:'offer-5',
    title:'VIP relax zóna',
    city:'Žilina',
    type:'Privát',
    price:45,
    desc:'Premyslený oddych v súkromí s dôrazom na pohodlie a nadčasový štýl.',
    desc2:'Väčší priestor pre hostí, ktorí chcú viac komfortu, ticha a súkromia.',
    images:['images/hero-home.jpg']
  },
  {
    id:'offer-6',
    title:'Sauna & jacuzzi',
    city:'Trnava',
    type:'Jacuzzi',
    price:55,
    desc:'Kombinácia tepla a vody pre maximálny relax vo dvojici alebo v súkromí.',
    desc2:'Kombinácia sauny a jacuzzi prináša príjemné uvoľnenie tela aj mysle.',
    images:['images/hero-home.jpg']
  }
];

const DEFAULT_COMPANIES = [
  {
    id: 'company-1',
    name: 'INTIM SPA Demo s.r.o.',
    ico: '12345678',
    dic: '',
    contact: 'Administrátor',
    email: 'info@intimspa.sk',
    phone: '+421 900 000 000',
    city: 'Bratislava',
    address: 'Bratislava',
    status: 'active',
    note: 'Demo firma pre prvé ponuky.'
  }
];


const DEFAULT_MESSAGES = [
  {subject:'Záujem o rezerváciu', text:'Dobrý deň, mal by som záujem o rezerváciu na budúci víkend pre 2 osoby.', time:'Pred 20 minútami'},
  {subject:'Otázka k ponuke', text:'Je v cene zahrnutý aj vstup do jacuzzi alebo len samotná sauna?', time:'Pred 1 hodinou'}
];

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function seedStore() {
  if (!localStorage.getItem(STORAGE_KEYS.offers)) writeStore(STORAGE_KEYS.offers, DEFAULT_OFFERS);
  if (!localStorage.getItem(STORAGE_KEYS.reservations)) writeStore(STORAGE_KEYS.reservations, []);
  if (!localStorage.getItem(STORAGE_KEYS.messages)) writeStore(STORAGE_KEYS.messages, DEFAULT_MESSAGES);
  if (!localStorage.getItem(STORAGE_KEYS.companies)) writeStore(STORAGE_KEYS.companies, DEFAULT_COMPANIES);
}
seedStore();

function formatPrice(price) {
  return `Od ${price}€ za noc`;
}

// mobile menu
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.getElementById('mobileMenu');
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuToggle.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// smooth anchor scroll
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// homepage render

function getPublicOfferStatusMeta(availability) {
  const status = availability || 'active';

  if (status === 'occupied') {
    return {
      label: 'Obsadené',
      className: 'public-offer-status-occupied',
      locked: true,
      button: 'Momentálne obsadené'
    };
  }

  if (status === 'maintenance') {
    return {
      label: 'Údržba',
      className: 'public-offer-status-maintenance',
      locked: true,
      button: 'Dočasne nedostupné'
    };
  }

  return {
    label: 'Dostupné',
    className: 'public-offer-status-active',
    locked: false,
    button: 'Zobraziť ponuku'
  };
}


function renderOffersHome() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const offers = normalizeOfferAvailability(normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS))).filter(offer => offer.availability !== 'hidden');
  grid.innerHTML = offers.map(offer => {
    const status = getPublicOfferStatusMeta(offer.availability);

    return `
      <article class="product-card ${status.locked ? 'product-card-unavailable' : ''}" data-city="${offer.city}" data-type="${offer.type}" data-price="${offer.price}" data-name="${offer.title.toLowerCase()}">
        <a class="card-link" href="${status.locked ? '#' : `detail.html?offer=${offer.id}`}" ${status.locked ? 'aria-disabled="true"' : ''}>
          <div class="product-image-wrap">
            <img src="${offer.images?.[0] || 'images/hero-home.jpg'}" alt="${offer.title}" />
            <span class="public-offer-status ${status.className}">${status.label}</span>
          </div>
          <div class="product-body">
            <div class="location-badge">${offer.city}</div>
            <h3>${offer.title}</h3>
            <p>${offer.desc}</p>
            <div class="price">${formatPrice(offer.price)}</div>
            <span class="product-button">${status.button}</span>
          </div>
        </a>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.product-card-unavailable .card-link').forEach(link => {
    link.addEventListener('click', event => event.preventDefault());
  });
}
renderOffersHome();

// homepage filters
const searchInput = document.getElementById('searchInput');
const cityFilter = document.getElementById('cityFilter');
const typeFilter = document.getElementById('typeFilter');
const priceFilter = document.getElementById('priceFilter');
const priceValue = document.getElementById('priceValue');
const showAllBtn = document.getElementById('showAllBtn');
const emptyState = document.getElementById('emptyState');

function applyFilters() {
  const cards = [...document.querySelectorAll('.product-card')];
  if (!cards.length) return;

  const search = (searchInput?.value || '').trim().toLowerCase();
  const city = cityFilter?.value || '';
  const type = typeFilter?.value || '';
  const maxPrice = Number(priceFilter?.value || 9999);

  let visibleCount = 0;
  cards.forEach(card => {
    const name = card.dataset.name || '';
    const visible =
      (!search || name.includes(search)) &&
      (!city || city === card.dataset.city) &&
      (!type || type === card.dataset.type) &&
      (Number(card.dataset.price || 0) <= maxPrice);

    card.hidden = !visible;
    if (visible) visibleCount++;
  });

  if (emptyState) emptyState.hidden = visibleCount !== 0;
}
if (priceFilter && priceValue) {
  priceFilter.addEventListener('input', () => {
    priceValue.textContent = priceFilter.value + '€';
    applyFilters();
  });
}
searchInput?.addEventListener('input', applyFilters);
cityFilter?.addEventListener('change', applyFilters);
typeFilter?.addEventListener('change', applyFilters);
showAllBtn?.addEventListener('click', (e) => {
  e.preventDefault();
  if (searchInput) searchInput.value = '';
  if (cityFilter) cityFilter.value = '';
  if (typeFilter) typeFilter.value = '';
  if (priceFilter) priceFilter.value = '85';
  if (priceValue) priceValue.textContent = '85€';
  applyFilters();
});
applyFilters();

// contact form
const contactForm = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');
contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const inputs = [...contactForm.querySelectorAll('input, textarea')];
  const valid = inputs.every(el => el.value.trim() !== '');
  if (!valid) {
    formNote.textContent = 'Prosím vyplňte všetky polia formulára.';
    return;
  }
  const messages = readStore(STORAGE_KEYS.messages, DEFAULT_MESSAGES);
  messages.unshift({
    subject: 'Nová správa z formulára',
    text: `${document.getElementById('firstName').value} ${document.getElementById('lastName').value}: ${document.getElementById('message').value}`,
    time: 'Práve teraz'
  });
  writeStore(STORAGE_KEYS.messages, messages);
  formNote.textContent = 'Ďakujeme, vaša správa bola odoslaná. Ozveme sa vám čo najskôr.';
  contactForm.reset();
});

// detail page data
let currentOffer = null;
function getOfferById(id) {
  const offers = normalizeOfferAvailability(normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS)));
  const visibleOffers = offers.filter(offer => offer.availability !== 'hidden');
  return visibleOffers.find(o => o.id === id) || visibleOffers[0] || offers[0];
}
function renderDetailPage() {
  const title = document.getElementById('detailTitle');
  if (!title) return;
  const params = new URLSearchParams(window.location.search);
  currentOffer = getOfferById(params.get('offer'));
  title.innerHTML = currentOffer.title.replace(' ', ' <span>') + '</span>';
  document.getElementById('detailDesc1').textContent = currentOffer.desc;
  document.getElementById('detailDesc2').textContent = currentOffer.desc2 || currentOffer.desc;
  document.getElementById('detailPrice').textContent = currentOffer.price + '€';

  const imgs = currentOffer.images || [];
  ['galleryMain1','galleryMain2','galleryMain3','galleryMain4'].forEach((id, index) => {
    const el = document.getElementById(id);
    if (el) el.src = imgs[index] || imgs[0] || 'images/hero-home.jpg';
  });

  const thumbWrap = document.getElementById('lightboxThumbs');
  if (thumbWrap) {
    thumbWrap.innerHTML = imgs.map((img, i) => `
      <button class="lightbox-thumb ${i===0?'active':''}" data-gallery-index="${i}"><img src="${img}" alt="Miniatúra ${i+1}"></button>
    `).join('');
  }
}
renderDetailPage();

// gallery
let currentGalleryIndex = 0;
function galleryImages() {
  return (currentOffer?.images?.length ? currentOffer.images : ['images/hero-home.jpg']);
}
const lightbox = document.getElementById('lightbox');
const lightboxMainImage = document.getElementById('lightboxMainImage');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxClose = document.getElementById('lightboxClose');
document.querySelectorAll('.gallery-open').forEach(btn => {
  btn.addEventListener('click', () => {
    currentGalleryIndex = Number(btn.dataset.index || 0);
    openLightbox();
  });
});
function syncThumbListeners() {
  document.querySelectorAll('.lightbox-thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      currentGalleryIndex = Number(thumb.dataset.galleryIndex || 0);
      renderLightbox();
    });
  });
}
function renderLightbox() {
  const imgs = galleryImages();
  if (!lightboxMainImage) return;
  currentGalleryIndex = (currentGalleryIndex + imgs.length) % imgs.length;
  lightboxMainImage.src = imgs[currentGalleryIndex];
  document.querySelectorAll('.lightbox-thumb').forEach((thumb, i) => {
    thumb.classList.toggle('active', i === currentGalleryIndex);
  });
}
function openLightbox() {
  if (!lightbox) return;
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  renderLightbox();
  syncThumbListeners();
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = '';
}
lightboxPrev?.addEventListener('click', () => { currentGalleryIndex--; renderLightbox(); });
lightboxNext?.addEventListener('click', () => { currentGalleryIndex++; renderLightbox(); });
lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (e) => {
  if (e.target.dataset.closeLightbox === 'true') closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (!lightbox?.hidden) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') { currentGalleryIndex++; renderLightbox(); }
    if (e.key === 'ArrowLeft') { currentGalleryIndex--; renderLightbox(); }
  }
});

// customer booking availability calendar
let customerCalendarDate = new Date();
let customerSelectedFrom = '';
let customerSelectedTo = '';

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseDateKey(value) {
  if (!value) return null;
  const parts = String(value).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function dateKeyToSk(value) {
  const date = parseDateKey(value);
  if (!date) return '';
  return date.toLocaleDateString('sk-SK', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function skDateToKey(value) {
  if (!value) return '';
  const parts = String(value).split('.').map(part => part.trim()).filter(Boolean);
  if (parts.length !== 3) return '';
  const [day, month, year] = parts.map(Number);
  if (!day || !month || !year) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getReservationRange(reservation) {
  const start = parseDateKey(reservation.from) || parseDateKey(skDateToKey(reservation.from));
  const end = parseDateKey(reservation.to) || parseDateKey(skDateToKey(reservation.to)) || start;
  if (!start) return null;
  return { start, end: end < start ? start : end };
}

function isCustomerDateBooked(dateKey) {
  const reservations = readStore(STORAGE_KEYS.reservations, []);
  const date = parseDateKey(dateKey);
  if (!date || !currentOffer) return false;

  return reservations.some(reservation => {
    if (reservation.offerId !== currentOffer.id) return false;
    if ((reservation.status || 'Nová') === 'Stornovaná') return false;

    const range = getReservationRange(reservation);
    if (!range) return false;

    return date >= range.start && date <= range.end;
  });
}

function isDateRangeAvailable(fromKey, toKey) {
  const from = parseDateKey(fromKey);
  const to = parseDateKey(toKey);
  if (!from || !to || to < from) return false;

  const cursor = new Date(from);
  while (cursor <= to) {
    if (isCustomerDateBooked(toDateKey(cursor))) return false;
    cursor.setDate(cursor.getDate() + 1);
  }
  return true;
}

function updateBookingDateInputs() {
  const fromInput = document.getElementById('dateFrom');
  const toInput = document.getElementById('dateTo');
  if (fromInput) fromInput.value = customerSelectedFrom ? dateKeyToSk(customerSelectedFrom) : '';
  if (toInput) toInput.value = customerSelectedTo ? dateKeyToSk(customerSelectedTo) : '';
}


let customerFromPicker = null;
let customerToPicker = null;

function syncCustomerFlatpickrInputs() {
  if (customerFromPicker) {
    if (customerSelectedFrom) {
      customerFromPicker.setDate(parseDateKey(customerSelectedFrom), false);
    } else {
      customerFromPicker.clear();
    }
  }

  if (customerToPicker) {
    if (customerSelectedTo) {
      customerToPicker.setDate(parseDateKey(customerSelectedTo), false);
    } else {
      customerToPicker.clear();
    }
  }
}

function setCustomerBookingRange(fromKey, toKey = '') {
  const note = document.getElementById('customerCalendarNote');

  if (!fromKey) {
    customerSelectedFrom = '';
    customerSelectedTo = '';
  } else if (!toKey) {
    customerSelectedFrom = fromKey;
    customerSelectedTo = '';
    if (note) note.textContent = 'Teraz vyber dátum odchodu.';
  } else if (!isDateRangeAvailable(fromKey, toKey)) {
    customerSelectedFrom = fromKey;
    customerSelectedTo = '';
    if (note) note.textContent = 'Vybraný rozsah obsahuje obsadený deň. Vyber nový termín.';
  } else {
    customerSelectedFrom = fromKey;
    customerSelectedTo = toKey;
    if (note) note.textContent = `Vybraný termín: ${dateKeyToSk(customerSelectedFrom)} – ${dateKeyToSk(customerSelectedTo)}`;
  }

  updateBookingDateInputs();
  syncCustomerFlatpickrInputs();
  renderCustomerBookingCalendar();
}

function getDisabledCustomerCalendarDates() {
  const disabled = [];
  const reservations = readStore(STORAGE_KEYS.reservations, []);
  const today = new Date();
  today.setHours(0,0,0,0);

  reservations.forEach(reservation => {
    if (!currentOffer || reservation.offerId !== currentOffer.id) return;
    if ((reservation.status || 'Nová') === 'Stornovaná') return;

    const range = getReservationRange(reservation);
    if (!range) return;

    const cursor = new Date(range.start);
    while (cursor <= range.end) {
      disabled.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
  });

  return disabled;
}

function initSmallBookingCalendars() {
  if (!window.flatpickr) return;

  const disableDates = getDisabledCustomerCalendarDates();

  const sharedOptions = {
    minDate: 'today',
    dateFormat: 'd.m.Y',
    disableMobile: true,
    disable: disableDates,
    onMonthChange: function(selectedDates, dateStr, instance) {
      customerCalendarDate = new Date(instance.currentYear, instance.currentMonth, 1);
      renderCustomerBookingCalendar();
    },
    onYearChange: function(selectedDates, dateStr, instance) {
      customerCalendarDate = new Date(instance.currentYear, instance.currentMonth, 1);
      renderCustomerBookingCalendar();
    }
  };

  customerFromPicker = flatpickr('#dateFrom', {
    ...sharedOptions,
    onChange: function(selectedDates) {
      if (!selectedDates[0]) return;
      const key = toDateKey(selectedDates[0]);
      customerCalendarDate = new Date(selectedDates[0].getFullYear(), selectedDates[0].getMonth(), 1);

      if (customerSelectedTo && customerSelectedTo >= key && isDateRangeAvailable(key, customerSelectedTo)) {
        setCustomerBookingRange(key, customerSelectedTo);
      } else {
        setCustomerBookingRange(key, '');
      }
    }
  });

  customerToPicker = flatpickr('#dateTo', {
    ...sharedOptions,
    onChange: function(selectedDates) {
      if (!selectedDates[0]) return;
      const key = toDateKey(selectedDates[0]);
      customerCalendarDate = new Date(selectedDates[0].getFullYear(), selectedDates[0].getMonth(), 1);

      if (!customerSelectedFrom || key < customerSelectedFrom) {
        setCustomerBookingRange(key, '');
      } else {
        setCustomerBookingRange(customerSelectedFrom, key);
      }
    }
  });
}


function renderCustomerBookingCalendar() {
  const grid = document.getElementById('customerCalendarGrid');
  const title = document.getElementById('customerCalMonth');
  const note = document.getElementById('customerCalendarNote');
  if (!grid || !title) return;

  const year = customerCalendarDate.getFullYear();
  const month = customerCalendarDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const today = new Date();
  today.setHours(0,0,0,0);

  title.textContent = firstDay.toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });

  const cells = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push('<div class="customer-calendar-day customer-calendar-muted"></div>');
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const key = toDateKey(date);
    const booked = isCustomerDateBooked(key);
    const past = date < today;
    const selected = key === customerSelectedFrom || key === customerSelectedTo;
    const inRange = customerSelectedFrom && customerSelectedTo && key > customerSelectedFrom && key < customerSelectedTo;
    const disabled = booked || past;

    cells.push(`
      <button type="button"
        class="customer-calendar-day ${booked ? 'is-booked' : ''} ${past ? 'is-past' : ''} ${selected ? 'is-selected' : ''} ${inRange ? 'is-in-range' : ''}"
        data-customer-date="${key}"
        ${disabled ? 'disabled' : ''}>
        <span>${day}</span>
      </button>
    `);
  }

  grid.innerHTML = cells.join('');

  grid.querySelectorAll('[data-customer-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.customerDate;

      if (!customerSelectedFrom || (customerSelectedFrom && customerSelectedTo) || key < customerSelectedFrom) {
        setCustomerBookingRange(key, '');
      } else {
        setCustomerBookingRange(customerSelectedFrom, key);
      }
    });
  });
}

function initCustomerBookingCalendar() {
  const calendar = document.getElementById('customerBookingCalendar');
  if (!calendar) return;

  customerCalendarDate = new Date();
  customerCalendarDate.setDate(1);

  document.getElementById('customerCalPrev')?.addEventListener('click', () => {
    customerCalendarDate.setMonth(customerCalendarDate.getMonth() - 1);
    renderCustomerBookingCalendar();
  });

  document.getElementById('customerCalNext')?.addEventListener('click', () => {
    customerCalendarDate.setMonth(customerCalendarDate.getMonth() + 1);
    renderCustomerBookingCalendar();
  });

  initSmallBookingCalendars();

  document.querySelectorAll('.calendar-trigger').forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const picker = idx === 0 ? customerFromPicker : customerToPicker;
      if (picker) picker.open();
      document.getElementById('customerBookingCalendar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  updateBookingDateInputs();
  renderCustomerBookingCalendar();
}
initCustomerBookingCalendar();


// booking submit
const bookingForm = document.getElementById('bookingForm');
const bookingMsg = document.getElementById('bookingNoteMessage');
bookingForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const required = [...bookingForm.querySelectorAll('input[required]')];
  const valid = required.every(el => el.value.trim() !== '');
  if (!valid) {
    bookingMsg.textContent = 'Prosím vyplňte všetky povinné údaje.';
    return;
  }
  const fromKey = skDateToKey(document.getElementById('dateFrom').value);
  const toKey = skDateToKey(document.getElementById('dateTo').value);
  if (!isDateRangeAvailable(fromKey, toKey)) {
    bookingMsg.textContent = 'Vybraný termín už nie je dostupný. Vyber iný termín.';
    renderCustomerBookingCalendar();
    return;
  }

  const reservations = readStore(STORAGE_KEYS.reservations, []);
  reservations.unshift({
    name: document.getElementById('fullName').value,
    email: document.getElementById('bookingEmail').value,
    phone: document.getElementById('bookingPhone').value,
    from: document.getElementById('dateFrom').value,
    to: document.getElementById('dateTo').value,
    guests: document.getElementById('guestsText').value,
    note: document.getElementById('bookingNote').value,
    offerId: currentOffer?.id,
    offerTitle: currentOffer?.title,
    status: 'Nová'
  });
  writeStore(STORAGE_KEYS.reservations, reservations);
  window.location.href = 'success.html';
});





// admin page


function getCompanies() {
  return readStore(STORAGE_KEYS.companies, DEFAULT_COMPANIES);
}

function getCompanyById(id) {
  const companies = getCompanies();
  return companies.find(company => company.id === id) || null;
}

function getOfferCompanyName(offer) {
  return getCompanyById(offer.companyId)?.name || offer.companyName || 'Bez firmy';
}

function normalizeOfferCompanyData(offers) {
  const companies = getCompanies();
  const defaultCompany = companies[0] || DEFAULT_COMPANIES[0];

  let changed = false;
  const normalized = offers.map(offer => {
    const patch = {};

    if (!offer.companyId && defaultCompany) {
      patch.companyId = defaultCompany.id;
      patch.companyName = defaultCompany.name;
      changed = true;
    }

    if (!offer.companyName && offer.companyId) {
      const company = companies.find(item => item.id === offer.companyId);
      if (company) {
        patch.companyName = company.name;
        changed = true;
      }
    }

    if (offer.type !== 'Privátny wellness' && offer.type !== 'Komerčný wellness') {
      patch.type = offer.type && String(offer.type).toLowerCase().includes('komer') ? 'Komerčný wellness' : 'Privátny wellness';
      changed = true;
    }

    return Object.keys(patch).length ? { ...offer, ...patch } : offer;
  });

  if (changed) writeStore(STORAGE_KEYS.offers, normalized);
  return normalized;
}

function populateAdminCompanySelect(selectedId = '') {
  const select = document.getElementById('adminCompany');
  if (!select) return;

  const companies = getCompanies().filter(company => company.status !== 'hidden');
  select.innerHTML = '<option value="">Vybrať firmu</option>' + companies.map(company => `
    <option value="${company.id}" ${company.id === selectedId ? 'selected' : ''}>${company.name}</option>
  `).join('');
}


const OFFER_AVAILABILITY = {
  active: { label: 'Aktívna', className: 'availability-active' },
  hidden: { label: 'Skrytá', className: 'availability-hidden' },
  occupied: { label: 'Obsadená', className: 'availability-occupied' },
  maintenance: { label: 'Údržba', className: 'availability-maintenance' }
};

function normalizeOfferAvailability(offers) {
  let changed = false;
  const normalized = offers.map(offer => {
    if (!offer.availability) {
      changed = true;
      return { ...offer, availability: 'active' };
    }
    return offer;
  });

  if (changed) writeStore(STORAGE_KEYS.offers, normalized);
  return normalized;
}

function setOfferAvailability(index, availability) {
  const offers = normalizeOfferAvailability(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS));
  if (!offers[index]) return;
  offers[index].availability = availability;
  writeStore(STORAGE_KEYS.offers, offers);
  renderAdmin();
}

function getOfferAvailabilityMeta(value) {
  return OFFER_AVAILABILITY[value] || OFFER_AVAILABILITY.active;
}


let adminReservationFiltersBound = false;
let activeReservationDetailIndex = null;

function getAdminReservationFilters() {
  const search = document.getElementById('reservationSearch')?.value?.trim().toLowerCase() || '';
  const status = document.getElementById('reservationStatusFilter')?.value || 'all';
  const offer = document.getElementById('reservationOfferFilter')?.value || 'all';
  const dateFrom = document.getElementById('reservationDateFromFilter')?.value || '';
  return { search, status, offer, dateFrom };
}

function filterAdminReservations(reservations) {
  const { search, status, offer, dateFrom } = getAdminReservationFilters();

  return reservations
    .map((reservation, originalIndex) => ({ reservation, originalIndex }))
    .filter(({ reservation }) => {
      const searchable = [
        reservation.name,
        reservation.email,
        reservation.phone,
        reservation.offerTitle,
        reservation.guests,
        reservation.note,
        reservation.status
      ].join(' ').toLowerCase();

      const matchesSearch = !search || searchable.includes(search);
      const matchesStatus = status === 'all' || (reservation.status || 'Nová') === status;
      const matchesOffer = offer === 'all' || (reservation.offerTitle || '') === offer;
      const matchesDate = !dateFrom || !reservation.from || reservation.from >= dateFrom;

      return matchesSearch && matchesStatus && matchesOffer && matchesDate;
    });
}

function bindAdminReservationFilters() {
  if (adminReservationFiltersBound) return;

  const search = document.getElementById('reservationSearch');
  const status = document.getElementById('reservationStatusFilter');
  const offer = document.getElementById('reservationOfferFilter');
  const dateFrom = document.getElementById('reservationDateFromFilter');
  const reset = document.getElementById('reservationFilterReset');

  [search, status, offer, dateFrom].forEach(input => {
    if (!input) return;
    input.addEventListener('input', renderAdmin);
    input.addEventListener('change', renderAdmin);
  });

  if (reset) {
    reset.addEventListener('click', () => {
      if (search) search.value = '';
      if (status) status.value = 'all';
      if (offer) offer.value = 'all';
      if (dateFrom) dateFrom.value = '';
      renderAdmin();
    });
  }

  adminReservationFiltersBound = true;
}

function updateReservationStatus(index, status) {
  const reservations = readStore(STORAGE_KEYS.reservations, []);
  if (!reservations[index]) return;

  reservations[index].status = status;
  writeStore(STORAGE_KEYS.reservations, reservations);
  renderAdmin();

  if (activeReservationDetailIndex === index) {
    openReservationDetail(index);
  }
}

function getReservationStatusClass(status) {
  if (status === 'Potvrdená') return 'admin-badge-confirmed';
  if (status === 'Stornovaná') return 'admin-badge-pending';
  return 'admin-badge-new';
}

function openReservationDetail(index) {
  const reservations = readStore(STORAGE_KEYS.reservations, []);
  const reservation = reservations[index];
  const modal = document.getElementById('reservationDetailModal');

  if (!reservation || !modal) return;

  activeReservationDetailIndex = index;

  const status = reservation.status || 'Nová';
  const statusEl = document.getElementById('reservationModalStatus');
  const titleEl = document.getElementById('reservationModalTitle');

  if (titleEl) titleEl.textContent = reservation.name || 'Rezervácia';
  if (document.getElementById('reservationModalSubtitle')) {
    document.getElementById('reservationModalSubtitle').textContent = reservation.offerTitle || 'Detail rezervácie';
  }

  if (statusEl) {
    statusEl.textContent = status;
    statusEl.className = `admin-reservation-status ${getReservationStatusClass(status)}`;
  }

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value || '-';
  };

  setText('reservationDetailName', reservation.name);
  setText('reservationDetailOffer', reservation.offerTitle);
  setText('reservationDetailEmail', reservation.email);
  setText('reservationDetailPhone', reservation.phone);
  setText('reservationDetailDate', `${reservation.from || '-'} – ${reservation.to || '-'}`);
  setText('reservationDetailGuests', reservation.guests);

  const note = document.getElementById('reservationDetailNote');
  if (note) note.textContent = reservation.note || 'Bez poznámky.';

  modal.hidden = false;
  document.body.classList.add('admin-modal-open');
}

function closeReservationDetail() {
  const modal = document.getElementById('reservationDetailModal');
  if (modal) modal.hidden = true;
  activeReservationDetailIndex = null;
  document.body.classList.remove('admin-modal-open');
}

function bindReservationDetailModal() {
  const modal = document.getElementById('reservationDetailModal');
  if (!modal || modal.dataset.bound === 'true') return;

  const close = document.getElementById('reservationDetailClose');
  const accept = document.getElementById('reservationModalAccept');
  const cancel = document.getElementById('reservationModalCancel');

  if (close) close.addEventListener('click', closeReservationDetail);
  modal.querySelectorAll('[data-close-reservation]').forEach(el => {
    el.addEventListener('click', closeReservationDetail);
  });

  if (accept) {
    accept.addEventListener('click', () => {
      if (activeReservationDetailIndex === null) return;
      updateReservationStatus(activeReservationDetailIndex, 'Potvrdená');
    });
  }

  if (cancel) {
    cancel.addEventListener('click', () => {
      if (activeReservationDetailIndex === null) return;
      updateReservationStatus(activeReservationDetailIndex, 'Stornovaná');
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeReservationDetail();
  });

  modal.dataset.bound = 'true';
}


function populateReservationOfferFilter(reservations) {
  const offerSelect = document.getElementById('reservationOfferFilter');
  if (!offerSelect) return;

  const currentValue = offerSelect.value || 'all';
  const offers = [...new Set(reservations.map(r => r.offerTitle).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'sk'));

  offerSelect.innerHTML = `
    <option value="all">Všetky ponuky</option>
    ${offers.map(offer => `<option value="${offer}">${offer}</option>`).join('')}
  `;

  if (currentValue !== 'all' && offers.includes(currentValue)) {
    offerSelect.value = currentValue;
  }
}

function updateReservationNavBadge(reservations) {
  const badge = document.getElementById('reservationNavBadge');
  if (!badge) return;

  const newCount = reservations.filter(r => (r.status || 'Nová') === 'Nová').length;
  badge.textContent = newCount;
  badge.hidden = newCount === 0;
}


function parseLocalDate(value) {
  if (!value) return null;
  const parts = String(value).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function isSameLocalDay(a, b) {
  return a && b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function getWeekRange(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay() || 7;
  start.setDate(start.getDate() - day + 1);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function calculateEstimatedRevenue(reservations, offers) {
  return reservations.reduce((sum, reservation) => {
    if ((reservation.status || 'Nová') !== 'Potvrdená') return sum;
    const offer = offers.find(item => item.id === reservation.offerId || item.title === reservation.offerTitle);
    const price = Number(offer?.price || 0);
    return sum + price;
  }, 0);
}


function formatMonthLabel(value) {
  const [year, month] = String(value).split('-').map(Number);
  if (!year || !month) return 'Vybraný mesiac';
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });
}

function bindDashboardInsightControls() {
  const monthPicker = document.getElementById('statMonthPicker');
  if (!monthPicker || monthPicker.dataset.bound === 'true') return;

  monthPicker.addEventListener('change', renderAdmin);
  monthPicker.dataset.bound = 'true';
}


function updateDashboardInsights(reservations, offers) {
  const today = new Date();
  const { start, end } = getWeekRange(today);
  const monthPicker = document.getElementById('statMonthPicker');

  if (monthPicker && !monthPicker.value) {
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    monthPicker.value = `${year}-${month}`;
  }

  const todayCount = reservations.filter(reservation => {
    const date = parseLocalDate(reservation.from);
    return isSameLocalDay(date, today);
  }).length;

  const weekCount = reservations.filter(reservation => {
    const date = parseLocalDate(reservation.from);
    return date && date >= start && date <= end;
  }).length;

  const selectedMonth = monthPicker?.value || '';
  const monthCount = reservations.filter(reservation => {
    const date = parseLocalDate(reservation.from);
    if (!date || !selectedMonth) return false;
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return value === selectedMonth;
  }).length;

  const pendingCount = reservations.filter(reservation => {
    const status = reservation.status || 'Nová';
    return status === 'Nová' || status === 'Čaká na potvrdenie';
  }).length;

  const cancelledCount = reservations.filter(reservation => (reservation.status || 'Nová') === 'Stornovaná').length;
  const revenue = calculateEstimatedRevenue(reservations, offers);

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('statTodayReservations', todayCount);
  setText('statWeekReservations', weekCount);
  setText('statMonthReservations', monthCount);
  setText('statMonthLabel', selectedMonth ? formatMonthLabel(selectedMonth) : 'Vybraný mesiac');
  setText('statPendingReservations', pendingCount);
  setText('statCancelledReservations', cancelledCount);
  setText('statEstimatedRevenue', `${revenue}€`);
}




function renderAdmin() {
  const offerList = document.getElementById('offerList');
  const reservationTableBody = document.getElementById('reservationTableBody');
  const messageList = document.getElementById('messageList');
  const companyList = document.getElementById('companyList');
  if (!offerList || !reservationTableBody || !messageList) return;

  bindAdminReservationFilters();
  bindReservationDetailModal();
  bindDashboardInsightControls();

  const offers = normalizeOfferAvailability(normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS)));
  const reservations = readStore(STORAGE_KEYS.reservations, []);
  populateReservationOfferFilter(reservations);
  updateReservationNavBadge(reservations);
  updateDashboardInsights(reservations, offers);
  const filteredReservations = filterAdminReservations(reservations);
  const messages = readStore(STORAGE_KEYS.messages, DEFAULT_MESSAGES);
  const companies = getCompanies();

  const statOffers = document.getElementById('statOffers');
  const statReservations = document.getElementById('statReservations');
  const statMessages = document.getElementById('statMessages');
  const statConfirmed = document.getElementById('statConfirmed');
  const statCompanies = document.getElementById('statCompanies');
  if (statOffers) statOffers.textContent = offers.length;
  if (statCompanies) statCompanies.textContent = companies.length;
  if (statReservations) statReservations.textContent = reservations.length;
  if (statMessages) statMessages.textContent = messages.length;
  if (statConfirmed) statConfirmed.textContent = reservations.filter(r => r.status === 'Potvrdená').length;

  offerList.innerHTML = offers.map((offer, index) => {
    const availability = getOfferAvailabilityMeta(offer.availability || 'active');

    return `
      <article class="admin-offer-card" data-offer-index="${index}">
        <div class="admin-offer-thumb">
          <img src="${offer.images?.[0] || 'images/hero-home.jpg'}" alt="${offer.title}">
          <span class="admin-offer-status ${availability.className}">${availability.label}</span>
        </div>
        <div class="admin-offer-body">
          <div class="admin-offer-badge">${offer.city}</div>
          <h3>${offer.title}</h3>
          <div class="admin-offer-company">Firma: <strong>${getOfferCompanyName(offer)}</strong></div>
          <p>${offer.desc}</p>
          <div class="admin-offer-meta">
            <span>${offer.type}</span>
            <strong>Od ${offer.price}€</strong>
          </div>
          <div class="admin-offer-availability-control">
            <label for="offerAvailability-${index}">Stav dostupnosti</label>
            <select id="offerAvailability-${index}" data-offer-availability="${index}">
              <option value="active" ${offer.availability === 'active' ? 'selected' : ''}>Aktívna</option>
              <option value="hidden" ${offer.availability === 'hidden' ? 'selected' : ''}>Skrytá</option>
              <option value="occupied" ${offer.availability === 'occupied' ? 'selected' : ''}>Obsadená</option>
              <option value="maintenance" ${offer.availability === 'maintenance' ? 'selected' : ''}>Údržba</option>
            </select>
          </div>
        </div>
      </article>
    `;
  }).join('');


  if (companyList) {
    companyList.innerHTML = companies.length ? companies.map((company, index) => {
      const offerCount = offers.filter(offer => offer.companyId === company.id).length;
      const statusLabel = company.status === 'hidden' ? 'Skrytá' : 'Aktívna';
      const statusClass = company.status === 'hidden' ? 'company-status-hidden' : 'company-status-active';

      return `
        <article class="admin-company-card" data-company-index="${index}">
          <div class="admin-company-card-head">
            <div>
              <span class="admin-company-kicker">Firma</span>
              <h3>${company.name}</h3>
            </div>
            <span class="admin-company-status ${statusClass}">${statusLabel}</span>
          </div>
          <div class="admin-company-info">
            <span>IČO: <strong>${company.ico || '-'}</strong></span>
            <span>Mesto: <strong>${company.city || '-'}</strong></span>
            <span>Email: <strong>${company.email || '-'}</strong></span>
            <span>Telefón: <strong>${company.phone || '-'}</strong></span>
          </div>
          <div class="admin-company-footer">
            <span>${offerCount} wellness ponúk</span>
            <button type="button" class="admin-company-edit" data-company-edit="${index}">Upraviť</button>
          </div>
        </article>
      `;
    }).join('') : '<div class="admin-company-empty">Zatiaľ tu nie je žiadna firma.</div>';
  }

  reservationTableBody.innerHTML = filteredReservations.length ? filteredReservations.map(({ reservation: r, originalIndex }) => `
    <tr class="admin-reservation-row" data-res-detail="${originalIndex}">
      <td>${r.name || '-'}</td>
      <td>${r.offerTitle || '-'}</td>
      <td>${r.from || '-'} – ${r.to || '-'}</td>
      <td>${r.guests || '-'}</td>
      <td><span class="admin-badge ${getReservationStatusClass(r.status || 'Nová')}">${r.status || 'Nová'}</span></td>
      <td>
        <div class="admin-table-actions">
          <button class="admin-table-btn admin-table-btn-accept" type="button" data-res-confirm="${originalIndex}">Prijať</button>
          <button class="admin-table-btn admin-table-btn-cancel" type="button" data-res-cancel="${originalIndex}">Stornovať</button>
          <button class="admin-table-btn admin-table-btn-detail" type="button" data-res-open="${originalIndex}">Detail</button>
        </div>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="6">Žiadne rezervácie nezodpovedajú zvolenému filtru.</td></tr>';

  messageList.innerHTML = messages.length ? messages.map((msg, index) => {
    const status = msg.status || 'Čakajúca na odpoveď';
    const statusClass = status === 'Odpovedaná' ? 'message-status-answered' : 'message-status-waiting';

    return `
      <div class="admin-message-card admin-message-card-clickable" data-message-index="${index}">
        <div class="admin-message-card-head">
          <strong>${msg.subject || 'Správa'}</strong>
          <span class="admin-message-card-status ${statusClass}">${status}</span>
        </div>
        <p>${msg.text || ''}</p>
        <div class="admin-message-card-foot">
          <span>${msg.name || 'Zákazník'}${msg.email ? ' · ' + msg.email : ''}</span>
          <em>${msg.time || ''}</em>
        </div>
      </div>
    `;
  }).join('') : '<div class="admin-message-card"><strong>Žiadne správy</strong><p>Z kontaktného formulára zatiaľ nič neprišlo.</p></div>';

  messageList.querySelectorAll('[data-message-index]').forEach(card => {
    card.addEventListener('click', () => openMessageDetail(Number(card.dataset.messageIndex)));
  });

  companyList?.querySelectorAll('[data-company-index]').forEach(card => {
    card.addEventListener('click', () => openCompanyModal(Number(card.dataset.companyIndex)));
  });

  companyList?.querySelectorAll('[data-company-edit]').forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      openCompanyModal(Number(btn.dataset.companyEdit));
    });
  });

  offerList.querySelectorAll('[data-offer-availability]').forEach(select => {
    select.addEventListener('click', (event) => event.stopPropagation());
    select.addEventListener('change', (event) => {
      event.stopPropagation();
      setOfferAvailability(Number(select.dataset.offerAvailability), select.value);
    });
  });

  offerList.querySelectorAll('[data-offer-index]').forEach(row => {
    row.addEventListener('click', () => openOfferModal(Number(row.dataset.offerIndex)));
  });

  reservationTableBody.querySelectorAll('[data-res-confirm]').forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      updateReservationStatus(Number(btn.dataset.resConfirm), 'Potvrdená');
    });
  });

  reservationTableBody.querySelectorAll('[data-res-cancel]').forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      updateReservationStatus(Number(btn.dataset.resCancel), 'Stornovaná');
    });
  });

  reservationTableBody.querySelectorAll('[data-res-open]').forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      openReservationDetail(Number(btn.dataset.resOpen));
    });
  });

  reservationTableBody.querySelectorAll('[data-res-detail]').forEach(row => {
    row.addEventListener('click', () => openReservationDetail(Number(row.dataset.resDetail)));
  });
}
renderAdmin();


// admin modal
const adminModal = document.getElementById('adminModal');
const adminModalClose = document.getElementById('adminModalClose');
const addOfferBtn = document.getElementById('addOfferBtn');
const adminOfferForm = document.getElementById('adminOfferForm');
const adminFormNote = document.getElementById('adminFormNote');
const deleteOfferBtn = document.getElementById('deleteOfferBtn');

const adminInputs = {
  title: document.getElementById('adminTitle'),
  city: document.getElementById('adminCity'),
  price: document.getElementById('adminPrice'),
  company: document.getElementById('adminCompany'),
  type: document.getElementById('adminType'),
  desc: document.getElementById('adminDesc'),
  desc2: document.getElementById('adminDesc2'),
  images: [
    {input: document.getElementById('adminImage1'), preview: document.getElementById('adminImagePreview1')},
    {input: document.getElementById('adminImage2'), preview: document.getElementById('adminImagePreview2')},
    {input: document.getElementById('adminImage3'), preview: document.getElementById('adminImagePreview3')},
    {input: document.getElementById('adminImage4'), preview: document.getElementById('adminImagePreview4')}
  ]
};

let editingOfferIndex = null;
let editingImages = ['','','',''];

function resetOfferForm() {
  adminInputs.title.value = '';
  adminInputs.city.value = '';
  adminInputs.price.value = '';
  populateAdminCompanySelect('');
  adminInputs.company.value = '';
  adminInputs.type.value = 'Privátny wellness';
  adminInputs.desc.value = '';
  adminInputs.desc2.value = '';
  editingImages = ['','','',''];
  adminInputs.images.forEach(slot => {
    if (slot.input) slot.input.value = '';
    if (slot.preview) {
      slot.preview.src = '';
      slot.preview.style.display = 'none';
    }
  });
}
function fillOfferForm(offer) {
  if (!offer) {
    resetOfferForm();
    return;
  }
  adminInputs.title.value = offer.title || '';
  adminInputs.city.value = offer.city || '';
  adminInputs.price.value = offer.price || '';
  populateAdminCompanySelect(offer.companyId || '');
  adminInputs.company.value = offer.companyId || '';
  adminInputs.type.value = offer.type || 'Privátny wellness';
  adminInputs.desc.value = offer.desc || '';
  adminInputs.desc2.value = offer.desc2 || offer.desc || '';
  editingImages = [0,1,2,3].map(i => offer.images?.[i] || '');
  adminInputs.images.forEach((slot, i) => {
    if (!slot.preview) return;
    slot.preview.src = editingImages[i] || '';
    slot.preview.style.display = editingImages[i] ? 'block' : 'none';
    if (slot.input) slot.input.value = '';
  });
}
function openOfferModal(index = null) {
  editingOfferIndex = index;
  const offers = normalizeOfferAvailability(normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS)));
  fillOfferForm(index !== null ? offers[index] : null);
  const heading = document.getElementById('adminModalHeading');
  if (heading) heading.textContent = index !== null ? 'Detail / Úprava ponuky' : 'Pridať novú ponuku';
  if (deleteOfferBtn) deleteOfferBtn.style.display = index !== null ? 'inline-flex' : 'none';
  if (adminFormNote) adminFormNote.textContent = '';
  if (adminModal) adminModal.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeOfferModal() {
  if (adminModal) adminModal.hidden = true;
  document.body.style.overflow = '';
}
addOfferBtn?.addEventListener('click', () => openOfferModal());
adminModalClose?.addEventListener('click', closeOfferModal);
adminModal?.addEventListener('click', (e) => {
  if (e.target.dataset.closeAdmin === 'true') closeOfferModal();
});
document.addEventListener('keydown', (e) => {
  if (!adminModal?.hidden && e.key === 'Escape') closeOfferModal();
  if (!companyModal?.hidden && e.key === 'Escape') closeCompanyModal();
  if (!messageDetailModal?.hidden && e.key === 'Escape') closeMessageDetail();
});

adminInputs.images.forEach((slot, index) => {
  slot.input?.addEventListener('change', () => {
    const file = slot.input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      editingImages[index] = reader.result;
      if (slot.preview) {
        slot.preview.src = editingImages[index];
        slot.preview.style.display = 'block';
      }
    };
    reader.readAsDataURL(file);
  });
});

adminOfferForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const offers = normalizeOfferAvailability(normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS)));
  const companies = getCompanies();

  const title = adminInputs.title.value.trim();
  const city = adminInputs.city.value.trim();
  const price = Number(String(adminInputs.price.value).replace(/[^0-9]/g, '')) || 0;
  const companyId = adminInputs.company.value;
  const company = companies.find(item => item.id === companyId);
  const type = adminInputs.type.value.trim();
  const desc = adminInputs.desc.value.trim();
  const desc2 = adminInputs.desc2.value.trim();

  if (!title || !city || !price || !companyId || !company || !type || !desc || !desc2) {
    if (adminFormNote) adminFormNote.textContent = 'Prosím vyplň všetky polia vrátane firmy.';
    return;
  }

  const id = editingOfferIndex !== null ? offers[editingOfferIndex].id : 'offer-' + Date.now();
  const fallbackImages = ['images/hero-home.jpg','images/hero-home.jpg','images/hero-home.jpg','images/hero-home.jpg'];

  const item = {
    id,
    title,
    city,
    price,
    type,
    companyId,
    companyName: company.name,
    desc,
    desc2,
    availability: editingOfferIndex !== null ? (offers[editingOfferIndex].availability || 'active') : 'active',
    images: editingImages.map((img, i) => img || fallbackImages[i] || fallbackImages[0])
  };

  if (editingOfferIndex !== null) {
    offers[editingOfferIndex] = item;
  } else {
    offers.push(item);
  }

  writeStore(STORAGE_KEYS.offers, offers);
  if (adminFormNote) adminFormNote.textContent = 'Zmeny boli uložené.';
  renderOffersHome();
  renderAdmin();
  setTimeout(closeOfferModal, 350);
});

deleteOfferBtn?.addEventListener('click', () => {
  if (editingOfferIndex === null) return;
  const offers = normalizeOfferAvailability(normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS)));
  offers.splice(editingOfferIndex, 1);
  writeStore(STORAGE_KEYS.offers, offers);
  renderOffersHome();
  renderAdmin();
  closeOfferModal();
});




// admin messages reply modal
let activeMessageIndex = null;

function getMessageStatusClass(status) {
  return status === 'Odpovedaná' ? 'message-status-answered' : 'message-status-waiting';
}

function openMessageDetail(index) {
  const messages = readStore(STORAGE_KEYS.messages, DEFAULT_MESSAGES);
  const message = messages[index];
  const modal = document.getElementById('messageDetailModal');

  if (!message || !modal) return;

  activeMessageIndex = index;

  const status = message.status || 'Čakajúca na odpoveď';
  const statusEl = document.getElementById('messageDetailStatus');

  document.getElementById('messageDetailTitle').textContent = message.subject || 'Správa';
  document.getElementById('messageDetailMeta').textContent = message.name || 'Zákazník';
  document.getElementById('messageDetailEmail').textContent = message.email || '-';
  document.getElementById('messageDetailTime').textContent = message.time || '-';
  document.getElementById('messageDetailText').textContent = message.text || '-';

  if (statusEl) {
    statusEl.textContent = status;
    statusEl.className = `admin-message-status ${getMessageStatusClass(status)}`;
  }

  const replyText = document.getElementById('messageReplyText');
  const replyNote = document.getElementById('messageReplyNote');
  if (replyText) replyText.value = message.reply || '';
  if (replyNote) replyNote.textContent = '';

  modal.hidden = false;
  document.body.classList.add('admin-modal-open');
}

function closeMessageDetail() {
  const modal = document.getElementById('messageDetailModal');
  if (modal) modal.hidden = true;
  activeMessageIndex = null;
  document.body.classList.remove('admin-modal-open');
}

const messageDetailModal = document.getElementById('messageDetailModal');
const messageDetailClose = document.getElementById('messageDetailClose');
const messageReplyForm = document.getElementById('messageReplyForm');

messageDetailClose?.addEventListener('click', closeMessageDetail);
messageDetailModal?.addEventListener('click', (event) => {
  if (event.target.dataset.closeMessage === 'true') closeMessageDetail();
});

messageReplyForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (activeMessageIndex === null) return;

  const replyText = document.getElementById('messageReplyText');
  const replyNote = document.getElementById('messageReplyNote');
  const messages = readStore(STORAGE_KEYS.messages, DEFAULT_MESSAGES);

  if (!messages[activeMessageIndex]) return;

  const reply = replyText?.value?.trim() || '';
  if (!reply) {
    if (replyNote) replyNote.textContent = 'Napíš odpoveď.';
    return;
  }

  messages[activeMessageIndex] = {
    ...messages[activeMessageIndex],
    reply,
    status: 'Odpovedaná',
    answeredAt: 'Práve teraz'
  };

  writeStore(STORAGE_KEYS.messages, messages);
  if (replyNote) replyNote.textContent = 'Odpoveď bola uložená.';
  renderAdmin();
  openMessageDetail(activeMessageIndex);
});


// companies admin
const companyModal = document.getElementById('companyModal');
const companyModalClose = document.getElementById('companyModalClose');
const companyForm = document.getElementById('companyForm');
const companyFormNote = document.getElementById('companyFormNote');
const deleteCompanyBtn = document.getElementById('deleteCompanyBtn');
const addCompanyBtn = document.getElementById('addCompanyBtn');
const addCompanyBtnTop = document.getElementById('addCompanyBtnTop');

const companyInputs = {
  name: document.getElementById('companyName'),
  ico: document.getElementById('companyIco'),
  dic: document.getElementById('companyDic'),
  contact: document.getElementById('companyContact'),
  email: document.getElementById('companyEmail'),
  phone: document.getElementById('companyPhone'),
  city: document.getElementById('companyCity'),
  address: document.getElementById('companyAddress'),
  status: document.getElementById('companyStatus'),
  note: document.getElementById('companyNote')
};

let editingCompanyIndex = null;

function resetCompanyForm() {
  Object.values(companyInputs).forEach(input => {
    if (!input) return;
    input.value = '';
  });
  if (companyInputs.status) companyInputs.status.value = 'active';
}

function fillCompanyForm(company) {
  if (!company) {
    resetCompanyForm();
    return;
  }

  companyInputs.name.value = company.name || '';
  companyInputs.ico.value = company.ico || '';
  companyInputs.dic.value = company.dic || '';
  companyInputs.contact.value = company.contact || '';
  companyInputs.email.value = company.email || '';
  companyInputs.phone.value = company.phone || '';
  companyInputs.city.value = company.city || '';
  companyInputs.address.value = company.address || '';
  companyInputs.status.value = company.status || 'active';
  companyInputs.note.value = company.note || '';
}

function openCompanyModal(index = null) {
  editingCompanyIndex = index;
  const companies = getCompanies();
  fillCompanyForm(index !== null ? companies[index] : null);

  const heading = document.getElementById('companyModalHeading');
  if (heading) heading.textContent = index !== null ? 'Detail / Úprava firmy' : 'Pridať firmu';
  if (deleteCompanyBtn) deleteCompanyBtn.style.display = index !== null ? 'inline-flex' : 'none';
  if (companyFormNote) companyFormNote.textContent = '';
  if (companyModal) companyModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeCompanyModal() {
  if (companyModal) companyModal.hidden = true;
  document.body.style.overflow = '';
}

addCompanyBtn?.addEventListener('click', () => openCompanyModal());
addCompanyBtnTop?.addEventListener('click', () => openCompanyModal());
companyModalClose?.addEventListener('click', closeCompanyModal);
companyModal?.addEventListener('click', (event) => {
  if (event.target.dataset.closeCompany === 'true') closeCompanyModal();
});

companyForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const companies = getCompanies();

  const company = {
    id: editingCompanyIndex !== null ? companies[editingCompanyIndex].id : 'company-' + Date.now(),
    name: companyInputs.name.value.trim(),
    ico: companyInputs.ico.value.trim(),
    dic: companyInputs.dic.value.trim(),
    contact: companyInputs.contact.value.trim(),
    email: companyInputs.email.value.trim(),
    phone: companyInputs.phone.value.trim(),
    city: companyInputs.city.value.trim(),
    address: companyInputs.address.value.trim(),
    status: companyInputs.status.value || 'active',
    note: companyInputs.note.value.trim()
  };

  if (!company.name || !company.ico || !company.contact || !company.email || !company.phone || !company.city || !company.address) {
    if (companyFormNote) companyFormNote.textContent = 'Prosím vyplň povinné údaje firmy.';
    return;
  }

  if (editingCompanyIndex !== null) {
    companies[editingCompanyIndex] = company;
  } else {
    companies.push(company);
  }

  writeStore(STORAGE_KEYS.companies, companies);

  const offers = normalizeOfferCompanyData(readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS)).map(offer => {
    if (offer.companyId !== company.id) return offer;
    return { ...offer, companyName: company.name };
  });
  writeStore(STORAGE_KEYS.offers, offers);

  if (companyFormNote) companyFormNote.textContent = 'Firma bola uložená.';
  renderAdmin();
  renderOffersHome();
  setTimeout(closeCompanyModal, 350);
});

deleteCompanyBtn?.addEventListener('click', () => {
  if (editingCompanyIndex === null) return;

  const companies = getCompanies();
  const company = companies[editingCompanyIndex];
  const offers = readStore(STORAGE_KEYS.offers, DEFAULT_OFFERS);
  const hasOffers = offers.some(offer => offer.companyId === company.id);

  if (hasOffers) {
    if (companyFormNote) companyFormNote.textContent = 'Firmu nemožno vymazať, kým má priradené ponuky. Najprv presuň alebo vymaž ponuky.';
    return;
  }

  companies.splice(editingCompanyIndex, 1);
  writeStore(STORAGE_KEYS.companies, companies);
  renderAdmin();
  closeCompanyModal();
});



const AUTH_KEYS = {
  customer: 'intim_demo_customers_v1',
  admin: 'intim_demo_admins_v1',
  customerSession: 'intim_demo_customer_session_v1',
  adminSession: 'intim_demo_admin_session_v1'
};

function seedUsers() {
  const customers = readStore(AUTH_KEYS.customer, []);
  if (!Array.isArray(customers) || !customers.length) {
    writeStore(AUTH_KEYS.customer, [
      { firstName: 'Demo', lastName: 'Klient', email: 'klient@intimspa.sk', phone: '0900000000', password: '123456' }
    ]);
  }
  const admins = readStore(AUTH_KEYS.admin, []);
  if (!Array.isArray(admins) || !admins.length) {
    writeStore(AUTH_KEYS.admin, [
      { name: 'Admin', email: 'admin@intimspa.sk', password: 'admin123' }
    ]);
  }
}
seedUsers();


function getSafeRedirect(fallback = 'home.html') {
  const params = new URLSearchParams(window.location.search);
  const redirect = (params.get('redirect') || '').trim();
  if (!redirect) return fallback;
  if (redirect.startsWith('http://') || redirect.startsWith('https://') || redirect.startsWith('//')) return fallback;
  if (redirect.includes('..')) return fallback;
  return redirect;
}
function goAfterCustomerAuth() {
  window.location.href = getSafeRedirect('home.html');
}
(function handleCustomerAccess() {
  const protectedPages = ['page-home', 'page-detail', 'page-success'];
  const isProtected = protectedPages.some(cls => document.body.classList.contains(cls));
  if (isProtected) {
    const session = readStore(AUTH_KEYS.customerSession, null);
    if (!session) {
      const target = (window.location.pathname.split('/').pop() || 'home.html') + (window.location.search || '') + (window.location.hash || '');
      window.location.replace(`login.html?redirect=${encodeURIComponent(target)}`);
      return;
    }
  }
  if (document.body.classList.contains('page-auth')) {
    const session = readStore(AUTH_KEYS.customerSession, null);
    const params = new URLSearchParams(window.location.search);
    if (session && !params.get('logout')) {
      const note = document.getElementById('customerLoginNote');
      if (note) note.textContent = `Ste už prihlásený ako ${session.name || session.email}. Po ďalšom vstupe pokračujete priamo na web.`;
    }
  }
})();

function setupAuthTabs() {
  const tabs = document.querySelectorAll('[data-auth-tab]');
  if (!tabs.length) return;
  const loginPane = document.getElementById('authLoginPane');
  const registerPane = document.getElementById('authRegisterPane');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const isRegister = tab.dataset.authTab === 'register';
      tabs.forEach(btn => btn.classList.toggle('active', btn === tab));
      if (loginPane) {
        loginPane.hidden = isRegister;
        loginPane.classList.toggle('active', !isRegister);
      }
      if (registerPane) {
        registerPane.hidden = !isRegister;
        registerPane.classList.toggle('active', isRegister);
      }
    });
  });
}
setupAuthTabs();

const customerLoginForm = document.getElementById('customerLoginForm');
customerLoginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('customerLoginEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('customerLoginPassword')?.value || '';
  const note = document.getElementById('customerLoginNote');
  const customers = readStore(AUTH_KEYS.customer, []);
  const user = customers.find(item => item.email.toLowerCase() === email && item.password === password);
  if (!user) {
    if (note) note.textContent = 'Nesprávny email alebo heslo.';
    return;
  }
  writeStore(AUTH_KEYS.customerSession, { email: user.email, name: `${user.firstName} ${user.lastName}`.trim() });
  if (note) note.textContent = 'Prihlásenie prebehlo úspešne. Presmerovávame vás na web...';
  customerLoginForm.reset();
  setTimeout(goAfterCustomerAuth, 250);
});

const customerRegisterForm = document.getElementById('customerRegisterForm');
customerRegisterForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const firstName = document.getElementById('customerFirstName')?.value.trim();
  const lastName = document.getElementById('customerLastName')?.value.trim();
  const email = document.getElementById('customerRegisterEmail')?.value.trim().toLowerCase();
  const phone = document.getElementById('customerRegisterPhone')?.value.trim();
  const password = document.getElementById('customerRegisterPassword')?.value || '';
  const note = document.getElementById('customerRegisterNote');
  if (password.length < 6) {
    if (note) note.textContent = 'Heslo musí mať aspoň 6 znakov.';
    return;
  }
  const customers = readStore(AUTH_KEYS.customer, []);
  if (customers.some(item => item.email.toLowerCase() === email)) {
    if (note) note.textContent = 'Účet s týmto emailom už existuje.';
    return;
  }
  customers.push({ firstName, lastName, email, phone, password });
  writeStore(AUTH_KEYS.customer, customers);
  writeStore(AUTH_KEYS.customerSession, { email, name: `${firstName} ${lastName}`.trim() });
  if (note) note.textContent = 'Registrácia prebehla úspešne. Presmerovávame vás na web...';
  customerRegisterForm.reset();
  setTimeout(goAfterCustomerAuth, 250);
});

const adminLoginForm = document.getElementById('adminLoginForm');
adminLoginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('adminLoginEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('adminLoginPassword')?.value || '';
  const note = document.getElementById('adminLoginNote');
  const admins = readStore(AUTH_KEYS.admin, []);
  const admin = admins.find(item => item.email.toLowerCase() === email && item.password === password);
  if (!admin) {
    if (note) note.textContent = 'Nesprávny admin email alebo heslo.';
    return;
  }
  writeStore(AUTH_KEYS.adminSession, { email: admin.email, name: admin.name || 'Admin' });
  if (note) note.textContent = 'Prihlásenie prebehlo úspešne. Presmerovávame do administrácie...';
  adminLoginForm.reset();
  setTimeout(() => { window.location.href = 'admin-dashboard.html'; }, 250);
});

const adminRegisterForm = document.getElementById('adminRegisterForm');
adminRegisterForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('adminRegisterName')?.value.trim();
  const email = document.getElementById('adminRegisterEmail')?.value.trim().toLowerCase();
  const password = document.getElementById('adminRegisterPassword')?.value || '';
  const passwordConfirm = document.getElementById('adminRegisterPasswordConfirm')?.value || '';
  const note = document.getElementById('adminRegisterNote');
  if (password.length < 6) {
    if (note) note.textContent = 'Heslo musí mať aspoň 6 znakov.';
    return;
  }
  if (password !== passwordConfirm) {
    if (note) note.textContent = 'Heslá sa nezhodujú.';
    return;
  }
  const admins = readStore(AUTH_KEYS.admin, []);
  if (admins.some(item => item.email.toLowerCase() === email)) {
    if (note) note.textContent = 'Admin účet s týmto emailom už existuje.';
    return;
  }
  admins.push({ name, email, password });
  writeStore(AUTH_KEYS.admin, admins);
  writeStore(AUTH_KEYS.adminSession, { email, name: name || 'Admin' });
  if (note) note.textContent = 'Admin účet bol vytvorený. Presmerovávame do administrácie...';
  adminRegisterForm.reset();
  setTimeout(() => { window.location.href = 'admin-dashboard.html'; }, 250);
});

(function protectAdmin() {
  const onAdminDashboard = document.body.classList.contains('page-admin-dashboard');
  if (!onAdminDashboard) return;
  const session = readStore(AUTH_KEYS.adminSession, null);
  if (!session) {
    window.location.href = 'adminlogin.html';
    return;
  }
  const nameEl = document.getElementById('adminUserName');
  if (nameEl) nameEl.textContent = session.name || 'Admin';
  document.querySelectorAll('a[href="adminlogin.html"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem(AUTH_KEYS.adminSession);
      window.location.href = 'adminlogin.html';
    });
  });
})();
