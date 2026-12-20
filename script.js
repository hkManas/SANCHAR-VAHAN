/**
 * SANCHAR-VAHAN — Intercity Bus Reservation Portal
 * Pure Vanilla JavaScript Architecture (Zero external libraries or frameworks)
 * 
 * Features:
 * - Multi-corridor bus search & city swap
 * - Bus filtering (type, time, price) and sorting
 * - Seater & Multi-Deck Sleeper seat layouts with realistic aisles
 * - Quota rules: Ladies (all female), Senior Citizens (60+), Divyangjan (concession declaration)
 * - Passenger form with strict regex validations (name, 10-digit mobile, email, age)
 * - Booking summary review & demo confirmation
 * - Unique PNR and booking reference generator
 * - Printable e-ticket with dedicated print stylesheet
 * - PNR Enquiry lookup
 * - My Bookings history and cancellation with immediate seat release
 * - Dark mode toggle with localStorage persistence
 */

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. Constants & Storage Keys
  // ---------------------------------------------------------------------------
  const STORAGE_KEYS = {
    THEME: 'sanchar_vahan_theme',
    BOOKINGS: 'sanchar_vahan_bookings',
    BUS_SEATS: 'sanchar_vahan_bus_seats',
    PROFILE: 'sanchar_vahan_profile'
  };

  const MAX_SEATS_PER_BOOKING = 6;

  // ---------------------------------------------------------------------------
  // 2. Base Bus Fleet Master Data
  // ---------------------------------------------------------------------------
  const BUS_FLEET_DATA = [
    {
      busNumber: 'SV-DL-1042',
      operator: 'Rajdhani Express Line',
      busType: 'AC Sleeper',
      depTime: '06:30 AM',
      arrTime: '12:00 PM',
      duration: '5h 30m',
      depTime24: '06:30',
      arrTime24: '12:00',
      source: 'New Delhi',
      destination: 'Jaipur',
      boardingPoint: 'ISBT Kashmiri Gate (Platform 4)',
      droppingPoint: 'Sindhi Camp Bus Stand',
      fare: 650,
      totalSeats: 30,
      layoutType: 'sleeper',
      initialBooked: [2, 5, 11, 14, 22, 27]
    },
    {
      busNumber: 'SV-DL-2089',
      operator: 'Royal Rajasthan Roadways',
      busType: 'AC Seater',
      depTime: '08:00 AM',
      arrTime: '01:45 PM',
      duration: '5h 45m',
      depTime24: '08:00',
      arrTime24: '13:45',
      source: 'New Delhi',
      destination: 'Jaipur',
      boardingPoint: 'Dhaula Kuan Metro Bus Stop',
      droppingPoint: 'Transport Nagar Bypass',
      fare: 480,
      totalSeats: 32,
      layoutType: 'seater',
      initialBooked: [1, 4, 8, 12, 19, 25, 30]
    },
    {
      busNumber: 'SV-JP-3301',
      operator: 'Garuda Deluxe Carriers',
      busType: 'Non-AC Sleeper',
      depTime: '02:30 PM',
      arrTime: '08:30 PM',
      duration: '6h 00m',
      depTime24: '14:30',
      arrTime24: '20:30',
      source: 'New Delhi',
      destination: 'Jaipur',
      boardingPoint: 'Anand Vihar ISBT',
      droppingPoint: 'Sindhi Camp Central Plaza',
      fare: 420,
      totalSeats: 30,
      layoutType: 'sleeper',
      initialBooked: [3, 9, 16, 21]
    },
    {
      busNumber: 'SV-JP-4415',
      operator: 'Ganga Sagar Express',
      busType: 'Non-AC Seater',
      depTime: '10:15 PM',
      arrTime: '04:15 AM',
      duration: '6h 00m',
      depTime24: '22:15',
      arrTime24: '04:15',
      source: 'New Delhi',
      destination: 'Jaipur',
      boardingPoint: 'Sarai Kale Khan Terminal',
      droppingPoint: 'Ajmer Road Flyover',
      fare: 350,
      totalSeats: 32,
      layoutType: 'seater',
      initialBooked: [6, 7, 15, 20, 28]
    },
    {
      busNumber: 'SV-MH-1102',
      operator: 'Deccan Superfast Lines',
      busType: 'AC Seater',
      depTime: '07:00 AM',
      arrTime: '10:30 AM',
      duration: '3h 30m',
      depTime24: '07:00',
      arrTime24: '10:30',
      source: 'Mumbai',
      destination: 'Pune',
      boardingPoint: 'Dadar Asiad Bus Stand',
      droppingPoint: 'Swargate Bus Terminal',
      fare: 380,
      totalSeats: 32,
      layoutType: 'seater',
      initialBooked: [2, 3, 10, 14, 18, 26]
    },
    {
      busNumber: 'SV-MH-2280',
      operator: 'Konkan Deluxe Translink',
      busType: 'AC Sleeper',
      depTime: '11:00 PM',
      arrTime: '03:00 AM',
      duration: '4h 00m',
      depTime24: '23:00',
      arrTime24: '03:00',
      source: 'Mumbai',
      destination: 'Pune',
      boardingPoint: 'Borivali East National Park',
      droppingPoint: 'Wakad Bridge Corner',
      fare: 550,
      totalSeats: 30,
      layoutType: 'sleeper',
      initialBooked: [4, 8, 12, 19, 25]
    },
    {
      busNumber: 'SV-KA-5501',
      operator: 'Kaveri Vaibhav Travels',
      busType: 'AC Sleeper',
      depTime: '09:00 PM',
      arrTime: '05:30 AM',
      duration: '8h 30m',
      depTime24: '21:00',
      arrTime24: '05:30',
      source: 'Bengaluru',
      destination: 'Chennai',
      boardingPoint: 'Majestic Bus Stand Platform 10',
      droppingPoint: 'Koyambedu CMBT',
      fare: 750,
      totalSeats: 30,
      layoutType: 'sleeper',
      initialBooked: [1, 5, 9, 14, 20, 24]
    },
    {
      busNumber: 'SV-KA-6612',
      operator: 'Southern Star Express',
      busType: 'Non-AC Seater',
      depTime: '06:00 AM',
      arrTime: '01:30 PM',
      duration: '7h 30m',
      depTime24: '06:00',
      arrTime24: '13:30',
      source: 'Bengaluru',
      destination: 'Chennai',
      boardingPoint: 'Shantinagar Bus Station',
      droppingPoint: 'Tambaram Sanatorium',
      fare: 450,
      totalSeats: 32,
      layoutType: 'seater',
      initialBooked: [3, 7, 11, 15, 23]
    },
    {
      busNumber: 'SV-UP-7720',
      operator: 'Awadh Deluxe Rath',
      busType: 'AC Sleeper',
      depTime: '08:30 PM',
      arrTime: '05:00 AM',
      duration: '8h 30m',
      depTime24: '20:30',
      arrTime24: '05:00',
      source: 'New Delhi',
      destination: 'Lucknow',
      boardingPoint: 'Akshardham Metro Terminal',
      droppingPoint: 'Alambagh Central Bus Stand',
      fare: 820,
      totalSeats: 30,
      layoutType: 'sleeper',
      initialBooked: [2, 6, 13, 18, 25]
    },
    {
      busNumber: 'SV-GJ-8840',
      operator: 'Gujarat Gaurav Travels',
      busType: 'AC Seater',
      depTime: '07:30 AM',
      arrTime: '04:00 PM',
      duration: '8h 30m',
      depTime24: '07:30',
      arrTime24: '16:00',
      source: 'Ahmedabad',
      destination: 'Mumbai',
      boardingPoint: 'Geeta Mandir Bus Port',
      droppingPoint: 'Borivali Western Express',
      fare: 620,
      totalSeats: 32,
      layoutType: 'seater',
      initialBooked: [1, 2, 9, 16, 21, 29]
    }
  ];

  // ---------------------------------------------------------------------------
  // 3. Application State
  // ---------------------------------------------------------------------------
  const state = {
    currentView: 'home',
    theme: 'light',
    
    // Search parameters
    search: {
      from: '',
      to: '',
      date: ''
    },

    // Search results list
    searchResults: [],
    activeFilters: {
      busTypes: ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater'],
      depTimes: ['early', 'morning', 'afternoon', 'evening'],
      arrTimes: ['early', 'day', 'night'],
      maxPrice: 2500
    },
    activeSort: 'departure-asc',

    // Currently opened bus for booking
    selectedBus: null,
    selectedSeats: [], // Array of seat objects { seatNo, seatType, quota, deck }

    // Passenger Form & Active Summary
    passengersData: [],
    activeSummary: null,
    confirmedTicket: null,

    // My Bookings & Local Storage Cache
    bookings: [],
    busSeatsOccupancy: {}, // { [busNumber_date]: [seatNumbers...] }

    // User profile
    profile: {
      name: '',
      phone: '',
      email: ''
    },

    // Modal state
    pendingCancellationPnr: null
  };

  // ---------------------------------------------------------------------------
  // Intro & Audio Runtime State
  // ---------------------------------------------------------------------------
  let introTimer = null;
  let introProgress = 0;
  let isAudioPlaying = false;

  // ---------------------------------------------------------------------------
  // 4. DOM Elements Cache
  // ---------------------------------------------------------------------------
  let el = {};

  function initDOMElements() {
    el = {
      html: document.documentElement,
      themeToggleBtn: document.getElementById('themeToggleBtn'),
      themeText: document.getElementById('themeText'),
      userProfileBtn: document.getElementById('userProfileBtn'),
      userDisplayName: document.getElementById('userDisplayName'),

      // Audio & Intro Overlay Elements
      vandeMataramAudio: document.getElementById('vandeMataramAudio'),
      introOverlay: document.getElementById('introOverlay'),
      introProgressBar: document.getElementById('introProgressBar'),
      introPercentText: document.getElementById('introPercentText'),
      introStatusText: document.getElementById('introStatusText'),
      startAudioBtn: document.getElementById('startAudioBtn'),
      audioBtnIcon: document.getElementById('audioBtnIcon'),
      audioBtnLabel: document.getElementById('audioBtnLabel'),
      skipIntroBtn: document.getElementById('skipIntroBtn'),
      replayIntroBtn: document.getElementById('replayIntroBtn'),

      // Navigation Buttons
      navButtons: document.querySelectorAll('.nav-btn'),
      navHome: document.getElementById('navHome'),
      navSearch: document.getElementById('navSearch'),
      navPnr: document.getElementById('navPnr'),
      navBookings: document.getElementById('navBookings'),
      navHelp: document.getElementById('navHelp'),
      bookingsCountBadge: document.getElementById('bookingsCountBadge'),
      brandLogo: document.getElementById('brandLogo'),

      // Views
      views: {
        'home': document.getElementById('viewHome'),
        'search-results': document.getElementById('viewSearchResults'),
        'seat-selection': document.getElementById('viewSeatSelection'),
        'passenger-details': document.getElementById('viewPassengerDetails'),
        'booking-summary': document.getElementById('viewBookingSummary'),
        'ticket': document.getElementById('viewTicket'),
        'pnr': document.getElementById('viewPnr'),
        'my-bookings': document.getElementById('viewMyBookings'),
        'help': document.getElementById('viewHelp')
      },

      // Global Alert
      globalAlert: document.getElementById('globalAlert'),
      globalAlertMsg: document.getElementById('globalAlertMsg'),
      globalAlertClose: document.getElementById('globalAlertClose'),

      // Search Form
      busSearchForm: document.getElementById('busSearchForm'),
      searchFrom: document.getElementById('searchFrom'),
      searchTo: document.getElementById('searchTo'),
      journeyDate: document.getElementById('journeyDate'),
      swapCitiesBtn: document.getElementById('swapCitiesBtn'),
      searchValidationMsg: document.getElementById('searchValidationMsg'),
      popularRoutesContainer: document.getElementById('popularRoutesContainer'),

      // Results View
      resultsFrom: document.getElementById('resultsFrom'),
      resultsTo: document.getElementById('resultsTo'),
      resultsDate: document.getElementById('resultsDate'),
      resultsCount: document.getElementById('resultsCount'),
      btnModifySearch: document.getElementById('btnModifySearch'),
      busListContainer: document.getElementById('busListContainer'),
      btnResetFilters: document.getElementById('btnResetFilters'),
      priceRangeSlider: document.getElementById('priceRangeSlider'),
      priceRangeValue: document.getElementById('priceRangeValue'),

      // Seat Selection View
      btnBackToResults: document.getElementById('btnBackToResults'),
      deckBusOperator: document.getElementById('deckBusOperator'),
      deckBusNumber: document.getElementById('deckBusNumber'),
      deckBusType: document.getElementById('deckBusType'),
      deckDepTime: document.getElementById('deckDepTime'),
      deckBoarding: document.getElementById('deckBoarding'),
      deckArrTime: document.getElementById('deckArrTime'),
      deckDropping: document.getElementById('deckDropping'),
      deckBaseFare: document.getElementById('deckBaseFare'),
      deckLayoutMount: document.getElementById('deckLayoutMount'),
      selectedSeatsPills: document.getElementById('selectedSeatsPills'),
      cartSeatsCount: document.getElementById('cartSeatsCount'),
      cartBaseFare: document.getElementById('cartBaseFare'),
      cartTotalAmount: document.getElementById('cartTotalAmount'),
      btnProceedToPassengers: document.getElementById('btnProceedToPassengers'),
      btnClearSeats: document.getElementById('btnClearSeats'),

      // Passenger Details View
      btnBackToSeats: document.getElementById('btnBackToSeats'),
      passengerDetailsForm: document.getElementById('passengerDetailsForm'),
      passengersFormContainer: document.getElementById('passengersFormContainer'),
      btnCancelPassengerEntry: document.getElementById('btnCancelPassengerEntry'),

      // Summary View
      btnBackToPassengers: document.getElementById('btnBackToPassengers'),
      btnSummaryBack: document.getElementById('btnSummaryBack'),
      btnConfirmBooking: document.getElementById('btnConfirmBooking'),
      sumOperator: document.getElementById('sumOperator'),
      sumBusNumber: document.getElementById('sumBusNumber'),
      sumBusType: document.getElementById('sumBusType'),
      sumDate: document.getElementById('sumDate'),
      sumRoute: document.getElementById('sumRoute'),
      sumDepBoarding: document.getElementById('sumDepBoarding'),
      sumArrDropping: document.getElementById('sumArrDropping'),
      sumDuration: document.getElementById('sumDuration'),
      summaryPassengersTbody: document.getElementById('summaryPassengersTbody'),
      sumTotalAmount: document.getElementById('sumTotalAmount'),

      // Ticket View
      btnPrintTicket: document.getElementById('btnPrintTicket'),
      btnBookAnother: document.getElementById('btnBookAnother'),
      btnGoToMyBookings: document.getElementById('btnGoToMyBookings'),
      ticketPnr: document.getElementById('ticketPnr'),
      ticketStatusBadge: document.getElementById('ticketStatusBadge'),
      ticketBookingRef: document.getElementById('ticketBookingRef'),
      ticketBusNum: document.getElementById('ticketBusNum'),
      ticketOperator: document.getElementById('ticketOperator'),
      ticketBusType: document.getElementById('ticketBusType'),
      ticketDepTime: document.getElementById('ticketDepTime'),
      ticketSource: document.getElementById('ticketSource'),
      ticketBoardingPoint: document.getElementById('ticketBoardingPoint'),
      ticketJourneyDate: document.getElementById('ticketJourneyDate'),
      ticketDuration: document.getElementById('ticketDuration'),
      ticketArrTime: document.getElementById('ticketArrTime'),
      ticketDestination: document.getElementById('ticketDestination'),
      ticketDroppingPoint: document.getElementById('ticketDroppingPoint'),
      ticketPassengersTbody: document.getElementById('ticketPassengersTbody'),
      ticketPassengerCount: document.getElementById('ticketPassengerCount'),
      ticketTotalFare: document.getElementById('ticketTotalFare'),
      ticketIssuedAt: document.getElementById('ticketIssuedAt'),

      // PNR Enquiry View
      pnrSearchForm: document.getElementById('pnrSearchForm'),
      pnrInput: document.getElementById('pnrInput'),
      pnrErrorMsg: document.getElementById('pnrErrorMsg'),
      pnrResultContainer: document.getElementById('pnrResultContainer'),

      // My Bookings View
      myBookingsList: document.getElementById('myBookingsList'),
      btnBookNewFromMyBookings: document.getElementById('btnBookNewFromMyBookings'),

      // Modals
      cancelConfirmModal: document.getElementById('cancelConfirmModal'),
      cancelModalPnr: document.getElementById('cancelModalPnr'),
      cancelModalRoute: document.getElementById('cancelModalRoute'),
      cancelModalDate: document.getElementById('cancelModalDate'),
      cancelModalSeats: document.getElementById('cancelModalSeats'),
      btnCloseCancelModal: document.getElementById('btnCloseCancelModal'),
      btnDismissCancelModal: document.getElementById('btnDismissCancelModal'),
      btnConfirmCancelBooking: document.getElementById('btnConfirmCancelBooking'),

      profileModal: document.getElementById('profileModal'),
      profileForm: document.getElementById('profileForm'),
      profileNameInput: document.getElementById('profileNameInput'),
      profilePhoneInput: document.getElementById('profilePhoneInput'),
      profileEmailInput: document.getElementById('profileEmailInput'),
      btnCloseProfileModal: document.getElementById('btnCloseProfileModal'),
      btnDismissProfileModal: document.getElementById('btnDismissProfileModal')
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Storage Layer (localStorage Safe Access)
  // ---------------------------------------------------------------------------
  function isStorageAvailable() {
    try {
      const k = '__sv_test__';
      localStorage.setItem(k, k);
      localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadSavedState() {
    if (!isStorageAvailable()) return;

    // 1. Theme
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        state.theme = savedTheme;
      }
    } catch (e) {
      state.theme = 'light';
    }

    // 2. Bookings
    try {
      const rawBookings = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (rawBookings) {
        const parsed = JSON.parse(rawBookings);
        if (Array.isArray(parsed)) {
          state.bookings = parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved bookings:', e);
      state.bookings = [];
    }

    // 3. Occupied Bus Seats map
    try {
      const rawSeats = localStorage.getItem(STORAGE_KEYS.BUS_SEATS);
      if (rawSeats) {
        const parsed = JSON.parse(rawSeats);
        if (typeof parsed === 'object' && parsed !== null) {
          state.busSeatsOccupancy = parsed;
        }
      }
    } catch (e) {
      state.busSeatsOccupancy = {};
    }

    // 4. Profile
    try {
      const rawProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (rawProfile) {
        const parsed = JSON.parse(rawProfile);
        if (parsed && typeof parsed.name === 'string') {
          state.profile = parsed;
        }
      }
    } catch (e) {
      // ignore
    }
  }

  function saveBookingsToStorage() {
    if (!isStorageAvailable()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(state.bookings));
      localStorage.setItem(STORAGE_KEYS.BUS_SEATS, JSON.stringify(state.busSeatsOccupancy));
    } catch (e) {
      console.error('Storage write error:', e);
      showGlobalAlert('Unable to save booking to browser storage: ' + (e.message || 'quota exceeded'), 'error');
    }
  }

  function saveProfileToStorage() {
    if (!isStorageAvailable()) return;
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
    } catch (e) {
      // ignore
    }
  }

  function applyTheme(newTheme) {
    state.theme = newTheme;
    el.html.setAttribute('data-theme', newTheme);
    if (newTheme === 'dark') {
      document.body.classList.add('dark-theme');
      if (el.themeText) el.themeText.textContent = 'Light';
    } else {
      document.body.classList.remove('dark-theme');
      if (el.themeText) el.themeText.textContent = 'Dark';
    }

    if (isStorageAvailable()) {
      try {
        localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
      } catch (e) {
        // ignore
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. View Routing
  // ---------------------------------------------------------------------------
  function switchView(viewName) {
    if (!el.views[viewName]) return;
    state.currentView = viewName;

    // Toggle active class on view sections
    Object.keys(el.views).forEach(function (name) {
      const v = el.views[name];
      if (v) {
        if (name === viewName) {
          v.classList.add('active');
        } else {
          v.classList.remove('active');
        }
      }
    });

    // Update active state in nav buttons
    el.navButtons.forEach(function (btn) {
      const target = btn.getAttribute('data-view');
      if (target === viewName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Hook specific view triggers
    if (viewName === 'my-bookings') {
      renderMyBookingsList();
    } else if (viewName === 'pnr') {
      clearPnrSearch();
    }
  }

  function updateBookingsBadge() {
    if (!el.bookingsCountBadge) return;
    const count = state.bookings.length;
    if (count > 0) {
      el.bookingsCountBadge.textContent = count;
      el.bookingsCountBadge.classList.remove('hidden');
    } else {
      el.bookingsCountBadge.classList.add('hidden');
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Global Alerts & Validation Helpers
  // ---------------------------------------------------------------------------
  function showGlobalAlert(message, type) {
    if (!el.globalAlert) return;
    el.globalAlert.className = 'site-alert alert-' + (type || 'info');
    if (el.globalAlertMsg) el.globalAlertMsg.textContent = message;
    el.globalAlert.classList.remove('hidden');

    // Auto dismiss after 5 seconds if success/info
    if (type !== 'error') {
      setTimeout(function () {
        hideGlobalAlert();
      }, 5000);
    }
  }

  function hideGlobalAlert() {
    if (el.globalAlert) el.globalAlert.classList.add('hidden');
  }

  function getTodayDateString() {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const dateObj = new Date(year, month, day);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  /**
   * Checks if a bus has already departed today based on current system time
   */
  function isBusDepartedToday(depTime24, journeyDateStr) {
    const todayStr = getTodayDateString();
    if (journeyDateStr !== todayStr) {
      return false; // Future date is not departed
    }

    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();

    const parts = depTime24.split(':');
    const depHours = parseInt(parts[0], 10);
    const depMinutes = parseInt(parts[1], 10);

    if (depHours < currentHours) return true;
    if (depHours === currentHours && depMinutes <= currentMinutes) return true;
    return false;
  }

  // ---------------------------------------------------------------------------
  // 8. Dynamic Bus Generator (Ensures any Indian city pair produces realistic buses)
  // ---------------------------------------------------------------------------
  function getBusesForRoute(fromCity, toCity, journeyDateStr) {
    // Check if we have pre-configured buses matching this corridor
    const exactMatches = BUS_FLEET_DATA.filter(function (b) {
      return (b.source.toLowerCase() === fromCity.toLowerCase() &&
              b.destination.toLowerCase() === toCity.toLowerCase());
    });

    let results = [];

    if (exactMatches.length > 0) {
      // Clone exact matches
      results = exactMatches.map(function (b) {
        return Object.assign({}, b, { journeyDate: journeyDateStr });
      });
    } else {
      // Synthesize realistic diverse fleet for any other city corridor
      const operators = [
        'Garuda Intercity Lines',
        'National Highway Express',
        'Bharat Deluxe Carriers',
        'Kaveri Vaibhav Travels',
        'Samrat Superfast Lines',
        'Royal Intercity Sleeper'
      ];

      const times = [
        { dep: '06:00 AM', arr: '12:30 PM', dur: '6h 30m', dep24: '06:00', arr24: '12:30', type: 'AC Seater', fare: 480, seats: 32, layout: 'seater' },
        { dep: '09:15 AM', arr: '04:00 PM', dur: '6h 45m', dep24: '09:15', arr24: '16:00', type: 'Non-AC Seater', fare: 360, seats: 32, layout: 'seater' },
        { dep: '02:30 PM', arr: '09:30 PM', dur: '7h 00m', dep24: '14:30', arr24: '21:30', type: 'AC Sleeper', fare: 680, seats: 30, layout: 'sleeper' },
        { dep: '08:45 PM', arr: '03:45 AM', dur: '7h 00m', dep24: '20:45', arr24: '03:45', type: 'AC Sleeper', fare: 720, seats: 30, layout: 'sleeper' },
        { dep: '10:30 PM', arr: '05:45 AM', dur: '7h 15m', dep24: '22:30', arr24: '05:45', type: 'Non-AC Sleeper', fare: 440, seats: 30, layout: 'sleeper' }
      ];

      results = times.map(function (t, idx) {
        const hash = Math.abs(fromCity.charCodeAt(0) + toCity.charCodeAt(0) * 13 + idx * 7) % 9000 + 1000;
        return {
          busNumber: 'SV-' + fromCity.substring(0, 2).toUpperCase() + '-' + hash,
          operator: operators[idx % operators.length],
          busType: t.type,
          depTime: t.dep,
          arrTime: t.arr,
          duration: t.dur,
          depTime24: t.dep24,
          arrTime24: t.arr24,
          source: fromCity,
          destination: toCity,
          boardingPoint: fromCity + ' Central Intercity Bus Terminal',
          droppingPoint: toCity + ' Main Bypass Stand',
          fare: t.fare,
          totalSeats: t.seats,
          layoutType: t.layout,
          journeyDate: journeyDateStr,
          initialBooked: [1 + idx, 5 + idx, 9 + idx, 15 + idx]
        };
      });
    }

    // Attach real-time available seats based on localStorage booked seats
    results.forEach(function (bus) {
      const busKey = bus.busNumber + '_' + journeyDateStr;
      const bookedList = getBookedSeatsForBus(busKey, bus.initialBooked || []);
      bus.bookedSeatNumbers = bookedList;
      bus.availableSeatsCount = Math.max(0, bus.totalSeats - bookedList.length);
      bus.isDeparted = isBusDepartedToday(bus.depTime24, journeyDateStr);
    });

    return results;
  }

  function getBookedSeatsForBus(busKey, defaultInitial) {
    if (state.busSeatsOccupancy[busKey]) {
      return state.busSeatsOccupancy[busKey];
    }
    // Set default initial booked seats in occupancy state
    state.busSeatsOccupancy[busKey] = defaultInitial.slice();
    return state.busSeatsOccupancy[busKey];
  }

  // ---------------------------------------------------------------------------
  // 9. Search Execution & Filter Pipeline
  // ---------------------------------------------------------------------------
  function handleSearchSubmit(e) {
    if (e) e.preventDefault();
    if (el.searchValidationMsg) el.searchValidationMsg.classList.add('hidden');

    const fromVal = el.searchFrom ? el.searchFrom.value.trim() : '';
    const toVal = el.searchTo ? el.searchTo.value.trim() : '';
    const dateVal = el.journeyDate ? el.journeyDate.value : '';

    // Validation 1: Required fields
    if (!fromVal || !toVal || !dateVal) {
      showSearchError('Please select source city, destination city, and a journey date.');
      return;
    }

    // Validation 2: Same city rule
    if (fromVal.toLowerCase() === toVal.toLowerCase()) {
      showSearchError('Source and destination cannot be the same city. Please select different locations.');
      return;
    }

    // Validation 3: Past date check
    const todayStr = getTodayDateString();
    if (dateVal < todayStr) {
      showSearchError('Journey date cannot be in the past. Please choose today or a future date.');
      return;
    }

    // Execute Search
    state.search.from = fromVal;
    state.search.to = toVal;
    state.search.date = dateVal;

    state.searchResults = getBusesForRoute(fromVal, toVal, dateVal);

    // Update Results View Headers
    if (el.resultsFrom) el.resultsFrom.textContent = fromVal;
    if (el.resultsTo) el.resultsTo.textContent = toVal;
    if (el.resultsDate) el.resultsDate.textContent = formatDisplayDate(dateVal);

    renderBusList();
    switchView('search-results');
  }

  function showSearchError(msg) {
    if (el.searchValidationMsg) {
      el.searchValidationMsg.textContent = msg;
      el.searchValidationMsg.classList.remove('hidden');
    }
  }

  function swapCities() {
    if (!el.searchFrom || !el.searchTo) return;
    const temp = el.searchFrom.value;
    el.searchFrom.value = el.searchTo.value;
    el.searchTo.value = temp;
    if (el.searchValidationMsg) el.searchValidationMsg.classList.add('hidden');
  }

  // ---------------------------------------------------------------------------
  // 10. Filter & Sort Engine
  // ---------------------------------------------------------------------------
  function filterAndSortBuses() {
    const rawList = state.searchResults || [];

    const filtered = rawList.filter(function (bus) {
      // 1. Bus Type Filter
      if (state.activeFilters.busTypes.indexOf(bus.busType) === -1) {
        return false;
      }

      // 2. Max Price Filter
      if (bus.fare > state.activeFilters.maxPrice) {
        return false;
      }

      // 3. Departure Time Filter
      const depHour = parseInt(bus.depTime24.split(':')[0], 10);
      let depSlot = 'evening';
      if (depHour < 6) depSlot = 'early';
      else if (depHour < 12) depSlot = 'morning';
      else if (depHour < 18) depSlot = 'afternoon';
      if (state.activeFilters.depTimes.indexOf(depSlot) === -1) {
        return false;
      }

      // 4. Arrival Time Filter
      const arrHour = parseInt(bus.arrTime24.split(':')[0], 10);
      let arrSlot = 'night';
      if (arrHour < 6) arrSlot = 'early';
      else if (arrHour < 18) arrSlot = 'day';
      if (state.activeFilters.arrTimes.indexOf(arrSlot) === -1) {
        return false;
      }

      return true;
    });

    // Sorting
    filtered.sort(function (a, b) {
      if (state.activeSort === 'price-asc') return a.fare - b.fare;
      if (state.activeSort === 'price-desc') return b.fare - a.fare;
      if (state.activeSort === 'departure-asc') return a.depTime24.localeCompare(b.depTime24);
      if (state.activeSort === 'departure-desc') return b.depTime24.localeCompare(a.depTime24);
      return 0;
    });

    return filtered;
  }

  function renderBusList() {
    if (!el.busListContainer) return;
    const buses = filterAndSortBuses();

    if (el.resultsCount) {
      el.resultsCount.textContent = buses.length + (buses.length === 1 ? ' Bus Found' : ' Buses Available');
    }

    el.busListContainer.innerHTML = '';

    if (buses.length === 0) {
      el.busListContainer.innerHTML = 
        '<div class="empty-results-box">' +
          '<span class="empty-icon" aria-hidden="true">🚌</span>' +
          '<h3 class="empty-title">No Buses Match Your Filters</h3>' +
          '<p class="empty-desc">Try resetting your price or time range filters to see available buses on this route.</p>' +
          '<button type="button" class="btn btn-outline btn-sm" id="btnResetFiltersEmpty" style="margin-top: 1rem;">Reset Filters</button>' +
        '</div>';

      const resetBtn = document.getElementById('btnResetFiltersEmpty');
      if (resetBtn) {
        resetBtn.addEventListener('click', resetFilters);
      }
      return;
    }

    buses.forEach(function (bus) {
      const card = document.createElement('div');
      card.className = 'bus-card';

      // Live seat count text
      let seatStatusClass = 'bus-avail-seats';
      if (bus.availableSeatsCount <= 5) seatStatusClass += ' low-seats';

      const isDeparted = bus.isDeparted;

      card.innerHTML = 
        '<div class="bus-info-col">' +
          '<h3 class="bus-operator-name">' + escapeHtml(bus.operator) + '</h3>' +
          '<div class="bus-id-type">' +
            '<span class="bus-num-tag">' + escapeHtml(bus.busNumber) + '</span>' +
            '<span class="bus-badge">' + escapeHtml(bus.busType) + '</span>' +
          '</div>' +
          '<div class="stop-point" style="margin-top: 0.25rem;">Boarding: ' + escapeHtml(bus.boardingPoint) + '</div>' +
        '</div>' +

        '<div class="bus-sched-col">' +
          '<div class="sched-stop">' +
            '<span class="stop-time">' + escapeHtml(bus.depTime) + '</span>' +
            '<span class="stop-city">' + escapeHtml(bus.source) + '</span>' +
          '</div>' +
          '<div class="sched-duration-wrap">' +
            '<span class="dur-text">' + escapeHtml(bus.duration) + '</span>' +
            '<div class="dur-line"></div>' +
          '</div>' +
          '<div class="sched-stop text-right">' +
            '<span class="stop-time">' + escapeHtml(bus.arrTime) + '</span>' +
            '<span class="stop-city">' + escapeHtml(bus.destination) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="bus-action-col">' +
          '<div class="bus-fare-price">₹' + bus.fare + '</div>' +
          (isDeparted 
            ? '<span class="bus-departed-badge">Departed Today</span>'
            : '<span class="' + seatStatusClass + '">' + bus.availableSeatsCount + ' Seats Open</span>'
          ) +
          '<button type="button" class="btn btn-primary btn-sm btn-view-seats" data-bus="' + escapeHtml(bus.busNumber) + '" ' + (isDeparted ? 'disabled' : '') + '>' +
            (isDeparted ? 'Not Bookable' : 'View Seats') +
          '</button>' +
        '</div>';

      const viewBtn = card.querySelector('.btn-view-seats');
      if (viewBtn && !isDeparted) {
        viewBtn.addEventListener('click', function () {
          openSeatLayout(bus);
        });
      }

      el.busListContainer.appendChild(card);
    });
  }

  function resetFilters() {
    state.activeFilters.busTypes = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater'];
    state.activeFilters.depTimes = ['early', 'morning', 'afternoon', 'evening'];
    state.activeFilters.arrTimes = ['early', 'day', 'night'];
    state.activeFilters.maxPrice = 2500;

    // Reset inputs in DOM
    document.querySelectorAll('.bus-type-filter').forEach(function (cb) { cb.checked = true; });
    document.querySelectorAll('.dep-time-filter').forEach(function (cb) { cb.checked = true; });
    document.querySelectorAll('.arr-time-filter').forEach(function (cb) { cb.checked = true; });
    if (el.priceRangeSlider) el.priceRangeSlider.value = 2500;
    if (el.priceRangeValue) el.priceRangeValue.textContent = '₹2,500';

    renderBusList();
  }

  // ---------------------------------------------------------------------------
  // 11. Seat Layout Engine (Seater & Multi-Deck Sleeper)
  // ---------------------------------------------------------------------------
  /**
   * Identifies seat quota category:
   * Ladies: e.g. Seats 1..4 (or L1..L3)
   * Senior Citizen: Seats 5..7 (or L4..L6)
   * Divyangjan: Seat 8 (or L7)
   * Standard: all others
   */
  function getSeatCategory(seatNum, layoutType) {
    if (layoutType === 'seater') {
      if (seatNum >= 1 && seatNum <= 4) return 'ladies';
      if (seatNum >= 5 && seatNum <= 7) return 'senior';
      if (seatNum === 8) return 'divyang';
      return 'standard';
    } else {
      // Sleeper (L1..L15, U1..U15)
      if (seatNum >= 1 && seatNum <= 3) return 'ladies';
      if (seatNum >= 4 && seatNum <= 6) return 'senior';
      if (seatNum === 7) return 'divyang';
      return 'standard';
    }
  }

  function openSeatLayout(bus) {
    state.selectedBus = bus;
    state.selectedSeats = [];

    // Populate Bus Deck Header
    if (el.deckBusOperator) el.deckBusOperator.textContent = bus.operator;
    if (el.deckBusNumber) el.deckBusNumber.textContent = bus.busNumber;
    if (el.deckBusType) el.deckBusType.textContent = bus.busType;
    if (el.deckDepTime) el.deckDepTime.textContent = bus.depTime;
    if (el.deckBoarding) el.deckBoarding.textContent = bus.boardingPoint;
    if (el.deckArrTime) el.deckArrTime.textContent = bus.arrTime;
    if (el.deckDropping) el.deckDropping.textContent = bus.droppingPoint;
    if (el.deckBaseFare) el.deckBaseFare.textContent = '₹' + bus.fare;

    renderSeatDeck(bus);
    updateCartUI();
    switchView('seat-selection');
  }

  function renderSeatDeck(bus) {
    if (!el.deckLayoutMount) return;
    el.deckLayoutMount.innerHTML = '';

    const busKey = bus.busNumber + '_' + bus.journeyDate;
    const bookedList = state.busSeatsOccupancy[busKey] || bus.initialBooked || [];

    if (bus.layoutType === 'seater') {
      renderSeaterDeck(bus, bookedList);
    } else {
      renderSleeperDeck(bus, bookedList);
    }
  }

  /**
   * Renders a 32-Seat Seater layout (8 rows x 4 seats: 2 Window/Aisle + Central Aisle + 2 Aisle/Window)
   */
  function renderSeaterDeck(bus, bookedList) {
    const container = document.createElement('div');
    container.className = 'seater-grid';

    const totalRows = 8; // 8 * 4 = 32 seats

    for (let r = 1; r <= totalRows; r++) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'seat-row';

      const s1 = (r - 1) * 4 + 1; // Left Window
      const s2 = (r - 1) * 4 + 2; // Left Aisle
      const s3 = (r - 1) * 4 + 3; // Right Aisle
      const s4 = (r - 1) * 4 + 4; // Right Window

      rowDiv.appendChild(createSeatButton(s1, 'Seat ' + s1, 'Window', 'seater', bookedList));
      rowDiv.appendChild(createSeatButton(s2, 'Seat ' + s2, 'Aisle', 'seater', bookedList));

      // Aisle Spacer
      const spacer = document.createElement('div');
      spacer.className = 'seat-aisle-spacer';
      spacer.textContent = 'R' + r;
      rowDiv.appendChild(spacer);

      rowDiv.appendChild(createSeatButton(s3, 'Seat ' + s3, 'Aisle', 'seater', bookedList));
      rowDiv.appendChild(createSeatButton(s4, 'Seat ' + s4, 'Window', 'seater', bookedList));

      container.appendChild(rowDiv);
    }

    el.deckLayoutMount.appendChild(container);
  }

  /**
   * Renders a 30-Berth Sleeper layout: Lower Deck (L1..L15) & Upper Deck (U1..U15)
   * 1 Single Berth on Left + Aisle + 2 Double Berths on Right (5 rows x 3 berths = 15 per deck)
   */
  function renderSleeperDeck(bus, bookedList) {
    const container = document.createElement('div');
    container.className = 'sleeper-decks-container';

    // Lower Deck
    const lowerSec = document.createElement('div');
    lowerSec.className = 'sleeper-deck-section';
    lowerSec.innerHTML = '<div class="sleeper-deck-title">Lower Deck (Berths L1 to L15)</div>';

    const lowerRows = document.createElement('div');
    lowerRows.className = 'sleeper-rows-list';

    for (let r = 1; r <= 5; r++) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'sleeper-row';

      const b1 = (r - 1) * 3 + 1; // Single Left
      const b2 = (r - 1) * 3 + 2; // Double Right (Aisle)
      const b3 = (r - 1) * 3 + 3; // Double Right (Window)

      rowDiv.appendChild(createBerthButton(b1, 'L' + b1, 'Single Lower', 'Lower', bookedList));

      const spacer = document.createElement('div');
      spacer.className = 'seat-aisle-spacer';
      spacer.textContent = 'R' + r;
      rowDiv.appendChild(spacer);

      rowDiv.appendChild(createBerthButton(b2, 'L' + b2, 'Double Lower', 'Lower', bookedList));
      rowDiv.appendChild(createBerthButton(b3, 'L' + b3, 'Double Lower', 'Lower', bookedList));

      lowerRows.appendChild(rowDiv);
    }
    lowerSec.appendChild(lowerRows);
    container.appendChild(lowerSec);

    // Upper Deck
    const upperSec = document.createElement('div');
    upperSec.className = 'sleeper-deck-section';
    upperSec.innerHTML = '<div class="sleeper-deck-title">Upper Deck (Berths U1 to U15)</div>';

    const upperRows = document.createElement('div');
    upperRows.className = 'sleeper-rows-list';

    for (let r = 1; r <= 5; r++) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'sleeper-row';

      const b1 = (r - 1) * 3 + 1; // Single Left Upper
      const b2 = (r - 1) * 3 + 2; // Double Right Upper
      const b3 = (r - 1) * 3 + 3; // Double Right Upper

      // Upper deck numbers mapped to 16..30 in internal index
      const internalB1 = 15 + b1;
      const internalB2 = 15 + b2;
      const internalB3 = 15 + b3;

      rowDiv.appendChild(createBerthButton(internalB1, 'U' + b1, 'Single Upper', 'Upper', bookedList));

      const spacer = document.createElement('div');
      spacer.className = 'seat-aisle-spacer';
      spacer.textContent = 'R' + r;
      rowDiv.appendChild(spacer);

      rowDiv.appendChild(createBerthButton(internalB2, 'U' + b2, 'Double Upper', 'Upper', bookedList));
      rowDiv.appendChild(createBerthButton(internalB3, 'U' + b3, 'Double Upper', 'Upper', bookedList));

      upperRows.appendChild(rowDiv);
    }
    upperSec.appendChild(upperRows);
    container.appendChild(upperSec);

    el.deckLayoutMount.appendChild(container);
  }

  function createSeatButton(seatNum, seatLabel, position, layoutType, bookedList) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'seat-item';
    btn.id = 'seat-elem-' + seatNum;
    btn.setAttribute('data-seat-num', seatNum);

    const isBooked = (bookedList.indexOf(seatNum) !== -1);
    const category = getSeatCategory(seatNum, layoutType);

    if (category !== 'standard') {
      btn.classList.add('cat-' + category);
    }

    let badgeText = position;
    if (category === 'ladies') badgeText = 'Ladies 🌸';
    else if (category === 'senior') badgeText = 'Senior 👴';
    else if (category === 'divyang') badgeText = 'Divyang ♿';

    btn.innerHTML = 
      '<span class="seat-num-text">' + seatNum + '</span>' +
      '<span class="seat-badge-text">' + badgeText + '</span>';

    if (isBooked) {
      btn.classList.add('is-booked');
      btn.disabled = true;
      btn.setAttribute('title', seatLabel + ' is already occupied');
    } else {
      btn.setAttribute('title', seatLabel + ' (' + badgeText + ') - Available');
      btn.addEventListener('click', function () {
        toggleSeatSelection({
          seatNo: seatNum,
          label: seatLabel,
          position: position,
          category: category,
          deck: 'Main'
        });
      });
    }

    return btn;
  }

  function createBerthButton(seatNum, berthLabel, position, deck, bookedList) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'berth-item';
    btn.id = 'seat-elem-' + seatNum;
    btn.setAttribute('data-seat-num', seatNum);

    const isBooked = (bookedList.indexOf(seatNum) !== -1);
    const category = getSeatCategory(seatNum <= 15 ? seatNum : seatNum - 15, 'sleeper');

    if (category !== 'standard') {
      btn.classList.add('cat-' + category);
    }

    let badgeText = position;
    if (category === 'ladies') badgeText = 'Ladies 🌸';
    else if (category === 'senior') badgeText = 'Senior 👴';
    else if (category === 'divyang') badgeText = 'Divyang ♿';

    btn.innerHTML = 
      '<span class="seat-num-text">' + berthLabel + '</span>' +
      '<span class="seat-badge-text">' + badgeText + '</span>';

    if (isBooked) {
      btn.classList.add('is-booked');
      btn.disabled = true;
      btn.setAttribute('title', 'Berth ' + berthLabel + ' is already occupied');
    } else {
      btn.setAttribute('title', 'Berth ' + berthLabel + ' (' + deck + ' Deck · ' + badgeText + ') - Available');
      btn.addEventListener('click', function () {
        toggleSeatSelection({
          seatNo: seatNum,
          label: berthLabel,
          position: position,
          category: category,
          deck: deck
        });
      });
    }

    return btn;
  }

  // ---------------------------------------------------------------------------
  // 12. Seat Selection & Maximum Quota Enforcement
  // ---------------------------------------------------------------------------
  function toggleSeatSelection(seatObj) {
    const existingIdx = state.selectedSeats.findIndex(function (s) {
      return s.seatNo === seatObj.seatNo;
    });

    if (existingIdx !== -1) {
      // Unselect
      state.selectedSeats.splice(existingIdx, 1);
      const btn = document.getElementById('seat-elem-' + seatObj.seatNo);
      if (btn) btn.classList.remove('is-selected');
    } else {
      // Check maximum seats limit (Max 6)
      if (state.selectedSeats.length >= MAX_SEATS_PER_BOOKING) {
        showGlobalAlert('You can select a maximum of ' + MAX_SEATS_PER_BOOKING + ' seats per booking.', 'error');
        return;
      }

      state.selectedSeats.push(seatObj);
      const btn = document.getElementById('seat-elem-' + seatObj.seatNo);
      if (btn) btn.classList.add('is-selected');

      // Informative category guidance toast
      if (seatObj.category === 'ladies') {
        showGlobalAlert('Selected Ladies Quota seat. All passengers on this booking must be female.', 'info');
      } else if (seatObj.category === 'senior') {
        showGlobalAlert('Selected Senior Citizen seat. Passenger must be 60 years or older.', 'info');
      } else if (seatObj.category === 'divyang') {
        showGlobalAlert('Selected Divyangjan seat. Declaration required on passenger form.', 'info');
      }
    }

    updateCartUI();
  }

  function clearSeatSelection() {
    state.selectedSeats.forEach(function (s) {
      const btn = document.getElementById('seat-elem-' + s.seatNo);
      if (btn) btn.classList.remove('is-selected');
    });
    state.selectedSeats = [];
    updateCartUI();
  }

  function updateCartUI() {
    const count = state.selectedSeats.length;
    const baseFare = state.selectedBus ? state.selectedBus.fare : 0;
    const totalFare = count * baseFare;

    if (el.cartSeatsCount) el.cartSeatsCount.textContent = count;
    if (el.cartBaseFare) el.cartBaseFare.textContent = '₹' + baseFare + ' per seat';
    if (el.cartTotalAmount) el.cartTotalAmount.textContent = '₹' + totalFare;

    if (el.btnProceedToPassengers) {
      el.btnProceedToPassengers.disabled = (count === 0);
      el.btnProceedToPassengers.textContent = count === 0 
        ? 'Select Seats to Proceed' 
        : 'Proceed for ' + count + ' ' + (count === 1 ? 'Seat' : 'Seats') + ' (₹' + totalFare + ')';
    }

    // Render pills list
    if (el.selectedSeatsPills) {
      el.selectedSeatsPills.innerHTML = '';
      if (count === 0) {
        el.selectedSeatsPills.innerHTML = '<span class="no-selection-msg">No seat selected yet. Click any available seat on the bus diagram.</span>';
      } else {
        state.selectedSeats.forEach(function (s) {
          const pill = document.createElement('span');
          pill.className = 'seat-pill';
          pill.innerHTML = 
            '<span>' + s.label + (s.category !== 'standard' ? ' (' + s.category + ')' : '') + '</span>' +
            '<span class="seat-pill-remove" aria-label="Remove seat">✕</span>';

          const removeBtn = pill.querySelector('.seat-pill-remove');
          if (removeBtn) {
            removeBtn.addEventListener('click', function (e) {
              e.stopPropagation();
              toggleSeatSelection(s);
            });
          }

          el.selectedSeatsPills.appendChild(pill);
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 13. Passenger Details Form Generation & Strict Validation
  // ---------------------------------------------------------------------------
  function buildPassengerForm() {
    if (!el.passengersFormContainer) return;
    el.passengersFormContainer.innerHTML = '';

    state.selectedSeats.forEach(function (seat, idx) {
      const card = document.createElement('div');
      card.className = 'passenger-entry-card';

      let quotaBadgeHtml = '';
      if (seat.category === 'ladies') {
        quotaBadgeHtml = '<span class="badge-quota quota-ladies">Ladies Quota (Female Only)</span>';
      } else if (seat.category === 'senior') {
        quotaBadgeHtml = '<span class="badge-quota quota-senior">Senior Citizen Quota (Age 60+)</span>';
      } else if (seat.category === 'divyang') {
        quotaBadgeHtml = '<span class="badge-quota quota-divyang">Divyangjan Quota (♿ Concession)</span>';
      }

      // Pre-fill profile for first passenger if available
      const defaultName = (idx === 0 && state.profile.name) ? state.profile.name : '';
      const defaultPhone = (idx === 0 && state.profile.phone) ? state.profile.phone : '';
      const defaultEmail = (idx === 0 && state.profile.email) ? state.profile.email : '';

      card.innerHTML = 
        '<div class="passenger-card-header">' +
          '<div class="pass-seat-badge">' +
            '<span class="badge-seat-no">' + seat.label + '</span>' +
            '<span class="badge-seat-type">' + seat.position + (seat.deck ? ' · ' + seat.deck + ' Deck' : '') + '</span>' +
            quotaBadgeHtml +
          '</div>' +
          '<span class="font-mono text-sm" style="font-weight: 700; color: var(--color-saffron);">₹' + state.selectedBus.fare + '</span>' +
        '</div>' +

        '<div class="passenger-fields-grid">' +
          '<div class="form-field">' +
            '<label class="field-label" for="passName_' + idx + '">Full Name <span style="color:red">*</span></label>' +
            '<input type="text" id="passName_' + idx + '" class="form-control" placeholder="Letters only (e.g. Ramesh Sharma)" value="' + escapeHtml(defaultName) + '" required />' +
            '<span class="form-inline-error hidden" id="errName_' + idx + '"></span>' +
          '</div>' +

          '<div class="form-field">' +
            '<label class="field-label" for="passAge_' + idx + '">Age <span style="color:red">*</span></label>' +
            '<input type="number" id="passAge_' + idx + '" class="form-control" placeholder="' + (seat.category === 'senior' ? '60+' : 'e.g. 32') + '" min="1" max="120" required />' +
            '<span class="form-inline-error hidden" id="errAge_' + idx + '"></span>' +
          '</div>' +

          '<div class="form-field">' +
            '<label class="field-label" for="passGender_' + idx + '">Gender <span style="color:red">*</span></label>' +
            '<select id="passGender_' + idx + '" class="form-control" required>' +
              '<option value="" disabled selected>Select</option>' +
              '<option value="Female">Female</option>' +
              '<option value="Male">Male</option>' +
              '<option value="Other">Other</option>' +
            '</select>' +
            '<span class="form-inline-error hidden" id="errGender_' + idx + '"></span>' +
          '</div>' +

          '<div class="form-field">' +
            '<label class="field-label" for="passPhone_' + idx + '">Mobile (10 digits) <span style="color:red">*</span></label>' +
            '<input type="tel" id="passPhone_' + idx + '" class="form-control" placeholder="9876543210" maxlength="10" value="' + escapeHtml(defaultPhone) + '" required />' +
            '<span class="form-inline-error hidden" id="errPhone_' + idx + '"></span>' +
          '</div>' +

          '<div class="form-field">' +
            '<label class="field-label" for="passEmail_' + idx + '">Email Address <span style="color:red">*</span></label>' +
            '<input type="email" id="passEmail_' + idx + '" class="form-control" placeholder="passenger@example.com" value="' + escapeHtml(defaultEmail) + '" required />' +
            '<span class="form-inline-error hidden" id="errEmail_' + idx + '"></span>' +
          '</div>' +
        '</div>' +

        (seat.category === 'divyang' 
          ? '<div class="quota-declaration-box">' +
              '<input type="checkbox" id="passDivyang_' + idx + '" required />' +
              '<label for="passDivyang_' + idx + '"><strong>Declaration:</strong> I certify that this passenger has an authentic disability / Divyangjan concession certificate.</label>' +
              '<span class="form-inline-error hidden" id="errDivyang_' + idx + '"></span>' +
            '</div>'
          : ''
        );

      el.passengersFormContainer.appendChild(card);
    });
  }

  function validateAndSubmitPassengerForm(e) {
    if (e) e.preventDefault();
    hideGlobalAlert();

    const passengers = [];
    let hasError = false;

    // Reset all error messages
    state.selectedSeats.forEach(function (_, idx) {
      ['Name', 'Age', 'Gender', 'Phone', 'Email', 'Divyang'].forEach(function (f) {
        const errElem = document.getElementById('err' + f + '_' + idx);
        if (errElem) {
          errElem.classList.add('hidden');
          errElem.textContent = '';
        }
      });
    });

    // Check if ANY selected seat is Ladies Quota
    const hasLadiesSeat = state.selectedSeats.some(function (s) {
      return s.category === 'ladies';
    });

    // Validate each passenger
    for (let idx = 0; idx < state.selectedSeats.length; idx++) {
      const seat = state.selectedSeats[idx];
      const nameInput = document.getElementById('passName_' + idx);
      const ageInput = document.getElementById('passAge_' + idx);
      const genderInput = document.getElementById('passGender_' + idx);
      const phoneInput = document.getElementById('passPhone_' + idx);
      const emailInput = document.getElementById('passEmail_' + idx);
      const divyangCb = document.getElementById('passDivyang_' + idx);

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const ageVal = ageInput ? parseInt(ageInput.value, 10) : NaN;
      const genderVal = genderInput ? genderInput.value : '';
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';

      // 1. Name validation (letters and spaces only, 2-50 chars)
      const nameRegex = /^[A-Za-z\s]{2,50}$/;
      if (!nameVal || !nameRegex.test(nameVal)) {
        showFieldError('Name', idx, 'Name must contain only letters and spaces (2-50 characters).');
        hasError = true;
      }

      // 2. Age validation
      if (isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
        showFieldError('Age', idx, 'Enter a valid age between 1 and 120.');
        hasError = true;
      } else if (seat.category === 'senior' && ageVal < 60) {
        // Senior citizen rule
        showFieldError('Age', idx, 'Senior Citizen quota requires passenger age to be 60 or above.');
        hasError = true;
      }

      // 3. Gender validation
      if (!genderVal) {
        showFieldError('Gender', idx, 'Please select gender.');
        hasError = true;
      } else if (seat.category === 'ladies' && genderVal !== 'Female') {
        showFieldError('Gender', idx, 'Ladies quota seat can only be booked for a female passenger.');
        hasError = true;
      }

      // 4. Mobile validation (10 digits starting with 6-9)
      const phoneRegex = /^[6-9]\d{9}$/;
      if (!phoneVal || !phoneRegex.test(phoneVal)) {
        showFieldError('Phone', idx, 'Mobile must be exactly 10 digits starting with 6, 7, 8 or 9.');
        hasError = true;
      }

      // 5. Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal || !emailRegex.test(emailVal)) {
        showFieldError('Email', idx, 'Enter a valid email address.');
        hasError = true;
      }

      // 6. Divyangjan declaration validation
      if (seat.category === 'divyang' && divyangCb && !divyangCb.checked) {
        showFieldError('Divyang', idx, 'You must tick the Divyangjan declaration to proceed.');
        hasError = true;
      }

      passengers.push({
        seatNo: seat.seatNo,
        seatLabel: seat.label,
        seatPosition: seat.position,
        category: seat.category,
        name: nameVal,
        age: ageVal,
        gender: genderVal,
        phone: phoneVal,
        email: emailVal,
        divyangCertified: (seat.category === 'divyang')
      });
    }

    // Comprehensive Ladies Rule Check:
    // If any ladies quota seat is booked, EVERY passenger on this booking must be female
    if (hasLadiesSeat) {
      const anyNonFemale = passengers.some(function (p) {
        return p.gender !== 'Female';
      });
      if (anyNonFemale) {
        showGlobalAlert('Ladies Quota Rule: When booking a Ladies quota seat, EVERY passenger on this ticket must be female.', 'error');
        hasError = true;
      }
    }

    if (hasError) {
      return;
    }

    state.passengersData = passengers;
    buildBookingSummary();
    switchView('booking-summary');
  }

  function showFieldError(field, idx, msg) {
    const errElem = document.getElementById('err' + field + '_' + idx);
    if (errElem) {
      errElem.textContent = msg;
      errElem.classList.remove('hidden');
    }
  }

  // ---------------------------------------------------------------------------
  // 14. Booking Summary & Final Confirmation Engine
  // ---------------------------------------------------------------------------
  function buildBookingSummary() {
    const bus = state.selectedBus;
    const passengers = state.passengersData;
    const totalFare = passengers.length * bus.fare;

    state.activeSummary = {
      bus: bus,
      passengers: passengers,
      totalFare: totalFare,
      journeyDate: bus.journeyDate
    };

    if (el.sumOperator) el.sumOperator.textContent = bus.operator;
    if (el.sumBusNumber) el.sumBusNumber.textContent = bus.busNumber;
    if (el.sumBusType) el.sumBusType.textContent = bus.busType;
    if (el.sumDate) el.sumDate.textContent = formatDisplayDate(bus.journeyDate);
    if (el.sumRoute) el.sumRoute.textContent = bus.source + ' → ' + bus.destination;
    if (el.sumDepBoarding) el.sumDepBoarding.textContent = bus.depTime + ' (' + bus.boardingPoint + ')';
    if (el.sumArrDropping) el.sumArrDropping.textContent = bus.arrTime + ' (' + bus.droppingPoint + ')';
    if (el.sumDuration) el.sumDuration.textContent = bus.duration;
    if (el.sumTotalAmount) el.sumTotalAmount.textContent = '₹' + totalFare;

    if (el.summaryPassengersTbody) {
      el.summaryPassengersTbody.innerHTML = '';
      passengers.forEach(function (p) {
        const tr = document.createElement('tr');
        tr.innerHTML = 
          '<td><strong>' + escapeHtml(p.seatLabel) + '</strong></td>' +
          '<td>' + escapeHtml(p.name) + '</td>' +
          '<td>' + p.age + '</td>' +
          '<td>' + escapeHtml(p.gender) + '</td>' +
          '<td><span class="badge-quota quota-' + p.category + '">' + (p.category.toUpperCase()) + '</span></td>' +
          '<td>' + escapeHtml(p.phone) + '</td>' +
          '<td class="text-right">₹' + bus.fare + '</td>';
        el.summaryPassengersTbody.appendChild(tr);
      });
    }
  }

  function confirmBookingAndGenerateTicket() {
    const sum = state.activeSummary;
    if (!sum) return;

    // Generate unique PNR (e.g. SV-948201)
    const pnrRandom = Math.floor(100000 + Math.random() * 900000);
    const pnr = 'SV-' + pnrRandom;

    // Generate unique booking ref
    const bookingRef = 'BK-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);

    const bookingRecord = {
      pnr: pnr,
      bookingRef: bookingRef,
      status: 'CONFIRMED',
      busNumber: sum.bus.busNumber,
      operator: sum.bus.operator,
      busType: sum.bus.busType,
      source: sum.bus.source,
      destination: sum.bus.destination,
      boardingPoint: sum.bus.boardingPoint,
      droppingPoint: sum.bus.droppingPoint,
      depTime: sum.bus.depTime,
      arrTime: sum.bus.arrTime,
      duration: sum.bus.duration,
      journeyDate: sum.journeyDate,
      passengers: sum.passengers,
      seatNumbers: sum.passengers.map(function (p) { return p.seatNo; }),
      seatLabels: sum.passengers.map(function (p) { return p.seatLabel; }),
      totalFare: sum.totalFare,
      bookedAt: new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short'
      })
    };

    // 1. Mark seats as occupied in bus seat pool for this date
    const busKey = sum.bus.busNumber + '_' + sum.journeyDate;
    if (!state.busSeatsOccupancy[busKey]) {
      state.busSeatsOccupancy[busKey] = [];
    }
    bookingRecord.seatNumbers.forEach(function (num) {
      if (state.busSeatsOccupancy[busKey].indexOf(num) === -1) {
        state.busSeatsOccupancy[busKey].push(num);
      }
    });

    // 2. Add to bookings list
    state.bookings.unshift(bookingRecord);

    // 3. Save to localStorage
    saveBookingsToStorage();
    updateBookingsBadge();

    // 4. Update available count in current searchResults if present
    const matchedBus = state.searchResults.find(function (b) {
      return b.busNumber === sum.bus.busNumber;
    });
    if (matchedBus) {
      matchedBus.bookedSeatNumbers = state.busSeatsOccupancy[busKey];
      matchedBus.availableSeatsCount = Math.max(0, matchedBus.totalSeats - matchedBus.bookedSeatNumbers.length);
    }

    // 5. Render Confirmed Printable E-Ticket
    state.confirmedTicket = bookingRecord;
    renderConfirmedTicket(bookingRecord);
    switchView('ticket');

    showGlobalAlert('Booking Confirmed! Your PNR is ' + pnr + '. Ticket generated successfully.', 'success');
  }

  // ---------------------------------------------------------------------------
  // 15. Printable E-Ticket View Engine
  // ---------------------------------------------------------------------------
  function renderConfirmedTicket(ticket) {
    if (el.ticketPnr) el.ticketPnr.textContent = ticket.pnr;
    if (el.ticketBookingRef) el.ticketBookingRef.textContent = ticket.bookingRef;
    if (el.ticketBusNum) el.ticketBusNum.textContent = ticket.busNumber;
    if (el.ticketOperator) el.ticketOperator.textContent = ticket.operator;
    if (el.ticketBusType) el.ticketBusType.textContent = ticket.busType;
    if (el.ticketDepTime) el.ticketDepTime.textContent = ticket.depTime;
    if (el.ticketSource) el.ticketSource.textContent = ticket.source;
    if (el.ticketBoardingPoint) el.ticketBoardingPoint.textContent = ticket.boardingPoint;
    if (el.ticketJourneyDate) el.ticketJourneyDate.textContent = formatDisplayDate(ticket.journeyDate);
    if (el.ticketDuration) el.ticketDuration.textContent = ticket.duration;
    if (el.ticketArrTime) el.ticketArrTime.textContent = ticket.arrTime;
    if (el.ticketDestination) el.ticketDestination.textContent = ticket.destination;
    if (el.ticketDroppingPoint) el.ticketDroppingPoint.textContent = ticket.droppingPoint;
    if (el.ticketPassengerCount) el.ticketPassengerCount.textContent = ticket.passengers.length;
    if (el.ticketTotalFare) el.ticketTotalFare.textContent = '₹' + ticket.totalFare;
    if (el.ticketIssuedAt) el.ticketIssuedAt.textContent = ticket.bookedAt;

    if (el.ticketStatusBadge) {
      el.ticketStatusBadge.className = 'ticket-status-badge status-' + ticket.status.toLowerCase();
      el.ticketStatusBadge.textContent = ticket.status;
    }

    if (el.ticketPassengersTbody) {
      el.ticketPassengersTbody.innerHTML = '';
      ticket.passengers.forEach(function (p) {
        const tr = document.createElement('tr');
        tr.innerHTML = 
          '<td><strong>' + escapeHtml(p.seatLabel) + '</strong></td>' +
          '<td>' + escapeHtml(p.name) + '</td>' +
          '<td>' + p.age + '</td>' +
          '<td>' + escapeHtml(p.gender) + '</td>' +
          '<td><span class="badge-quota quota-' + p.category + '">' + (p.category.toUpperCase()) + '</span></td>' +
          '<td>' + escapeHtml(p.phone) + '</td>';
        el.ticketPassengersTbody.appendChild(tr);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 16. PNR Enquiry Engine
  // ---------------------------------------------------------------------------
  function handlePnrSearch(e) {
    if (e) e.preventDefault();
    if (el.pnrErrorMsg) el.pnrErrorMsg.classList.add('hidden');
    if (!el.pnrInput || !el.pnrResultContainer) return;

    const inputPnr = el.pnrInput.value.trim().toUpperCase();

    if (!inputPnr) {
      el.pnrErrorMsg.textContent = 'Please enter a valid PNR number.';
      el.pnrErrorMsg.classList.remove('hidden');
      return;
    }

    const booking = state.bookings.find(function (b) {
      return b.pnr.toUpperCase() === inputPnr;
    });

    if (!booking) {
      el.pnrErrorMsg.textContent = 'No booking found for PNR "' + inputPnr + '". Please verify the number from your confirmation SMS or email.';
      el.pnrErrorMsg.classList.remove('hidden');
      el.pnrResultContainer.classList.add('hidden');
      return;
    }

    // Render PNR Found Card
    el.pnrResultContainer.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'booking-item-card';

    const isConfirmed = (booking.status === 'CONFIRMED');

    card.innerHTML = 
      '<div class="booking-item-header">' +
        '<div class="b-pnr-wrap">' +
          '<span class="b-pnr-lbl">PNR:</span>' +
          '<span class="b-pnr-num">' + booking.pnr + '</span>' +
          '<span class="ticket-status-badge status-' + booking.status.toLowerCase() + '">' + booking.status + '</span>' +
        '</div>' +
        '<span class="font-mono text-sm" style="color:var(--color-text-muted);">Ref: ' + booking.bookingRef + '</span>' +
      '</div>' +

      '<div class="booking-item-body">' +
        '<div>' +
          '<div style="font-size:1.125rem; font-weight:800; color:var(--color-text-main);">' + escapeHtml(booking.source) + ' → ' + escapeHtml(booking.destination) + '</div>' +
          '<div style="font-size:0.8125rem; color:var(--color-text-muted); margin-top:0.25rem;">Date: <strong>' + formatDisplayDate(booking.journeyDate) + '</strong> (' + booking.depTime + ')</div>' +
          '<div style="font-size:0.75rem; color:var(--color-text-muted);">Operator: ' + escapeHtml(booking.operator) + ' (' + booking.busNumber + ')</div>' +
        '</div>' +

        '<div>' +
          '<div style="font-size:0.8125rem; font-weight:700; color:var(--color-text-secondary);">Passengers (' + booking.passengers.length + '):</div>' +
          '<div style="font-size:0.8125rem; color:var(--color-text-main); margin-top:0.25rem;">' + 
            booking.passengers.map(function(p){ return escapeHtml(p.name) + ' (' + p.seatLabel + ')'; }).join(', ') + 
          '</div>' +
        '</div>' +

        '<div style="text-align:right;">' +
          '<div style="font-size:0.75rem; color:var(--color-text-muted);">Total Fare Paid</div>' +
          '<div class="b-fare-paid">₹' + booking.totalFare + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="booking-item-footer">' +
        '<span style="font-size:0.75rem; color:var(--color-text-muted);">Booked on: ' + booking.bookedAt + '</span>' +
        '<div class="b-actions">' +
          '<button type="button" class="btn btn-outline btn-sm btn-pnr-view-ticket">Print / View E-Ticket</button>' +
          (isConfirmed 
            ? '<button type="button" class="btn btn-danger btn-sm btn-pnr-cancel-ticket">Cancel Booking</button>'
            : '<span style="font-size:0.8125rem; color:var(--color-danger); font-weight:600;">Booking is Cancelled</span>'
          ) +
        '</div>' +
      '</div>';

    const viewTicketBtn = card.querySelector('.btn-pnr-view-ticket');
    if (viewTicketBtn) {
      viewTicketBtn.addEventListener('click', function () {
        renderConfirmedTicket(booking);
        switchView('ticket');
      });
    }

    const cancelBtn = card.querySelector('.btn-pnr-cancel-ticket');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () {
        promptCancelBooking(booking.pnr);
      });
    }

    el.pnrResultContainer.appendChild(card);
    el.pnrResultContainer.classList.remove('hidden');
  }

  function clearPnrSearch() {
    if (el.pnrInput) el.pnrInput.value = '';
    if (el.pnrErrorMsg) el.pnrErrorMsg.classList.add('hidden');
    if (el.pnrResultContainer) {
      el.pnrResultContainer.innerHTML = '';
      el.pnrResultContainer.classList.add('hidden');
    }
  }

  // ---------------------------------------------------------------------------
  // 17. My Bookings & Cancellation Logic (Releasing Seats)
  // ---------------------------------------------------------------------------
  function renderMyBookingsList() {
    if (!el.myBookingsList) return;
    el.myBookingsList.innerHTML = '';

    const list = state.bookings || [];

    if (list.length === 0) {
      el.myBookingsList.innerHTML = 
        '<div class="empty-results-box">' +
          '<span class="empty-icon" aria-hidden="true">🎫</span>' +
          '<h3 class="empty-title">No Bookings Found</h3>' +
          '<p class="empty-desc">You have not booked any bus journeys on this browser session yet.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btnBookNowEmpty" style="margin-top: 1rem;">Book a Bus Journey</button>' +
        '</div>';

      const bookNowBtn = document.getElementById('btnBookNowEmpty');
      if (bookNowBtn) {
        bookNowBtn.addEventListener('click', function () {
          switchView('home');
        });
      }
      return;
    }

    list.forEach(function (booking) {
      const card = document.createElement('div');
      card.className = 'booking-item-card';

      const isConfirmed = (booking.status === 'CONFIRMED');

      card.innerHTML = 
        '<div class="booking-item-header">' +
          '<div class="b-pnr-wrap">' +
            '<span class="b-pnr-lbl">PNR:</span>' +
            '<span class="b-pnr-num">' + booking.pnr + '</span>' +
            '<span class="ticket-status-badge status-' + booking.status.toLowerCase() + '">' + booking.status + '</span>' +
          '</div>' +
          '<span class="font-mono text-sm" style="color:var(--color-text-muted);">Ref: ' + booking.bookingRef + '</span>' +
        '</div>' +

        '<div class="booking-item-body">' +
          '<div>' +
            '<div style="font-size:1.125rem; font-weight:800; color:var(--color-text-main);">' + escapeHtml(booking.source) + ' → ' + escapeHtml(booking.destination) + '</div>' +
            '<div style="font-size:0.8125rem; color:var(--color-text-muted); margin-top:0.25rem;">Date: <strong>' + formatDisplayDate(booking.journeyDate) + '</strong> (' + booking.depTime + ')</div>' +
            '<div style="font-size:0.75rem; color:var(--color-text-muted);">Bus: ' + escapeHtml(booking.operator) + ' (' + booking.busNumber + ' · ' + booking.busType + ')</div>' +
          '</div>' +

          '<div>' +
            '<div style="font-size:0.8125rem; font-weight:700; color:var(--color-text-secondary);">Passengers (' + booking.passengers.length + '):</div>' +
            '<div style="font-size:0.8125rem; color:var(--color-text-main); margin-top:0.25rem;">' + 
              booking.passengers.map(function(p){ return escapeHtml(p.name) + ' (' + p.seatLabel + ')'; }).join(', ') + 
            '</div>' +
          '</div>' +

          '<div style="text-align:right;">' +
            '<div style="font-size:0.75rem; color:var(--color-text-muted);">Total Fare</div>' +
            '<div class="b-fare-paid">₹' + booking.totalFare + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="booking-item-footer">' +
          '<span style="font-size:0.75rem; color:var(--color-text-muted);">Booked on: ' + booking.bookedAt + '</span>' +
          '<div class="b-actions">' +
            '<button type="button" class="btn btn-outline btn-sm btn-item-print">Print E-Ticket</button>' +
            (isConfirmed 
              ? '<button type="button" class="btn btn-danger btn-sm btn-item-cancel">Cancel Booking</button>'
              : '<span style="font-size:0.8125rem; color:var(--color-danger); font-weight:600;">Cancelled</span>'
            ) +
          '</div>' +
        '</div>';

      const printBtn = card.querySelector('.btn-item-print');
      if (printBtn) {
        printBtn.addEventListener('click', function () {
          renderConfirmedTicket(booking);
          switchView('ticket');
        });
      }

      const cancelBtn = card.querySelector('.btn-item-cancel');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          promptCancelBooking(booking.pnr);
        });
      }

      el.myBookingsList.appendChild(card);
    });
  }

  function promptCancelBooking(pnr) {
    const booking = state.bookings.find(function (b) {
      return b.pnr === pnr;
    });
    if (!booking) return;

    state.pendingCancellationPnr = pnr;

    if (el.cancelModalPnr) el.cancelModalPnr.textContent = booking.pnr;
    if (el.cancelModalRoute) el.cancelModalRoute.textContent = booking.source + ' → ' + booking.destination;
    if (el.cancelModalDate) el.cancelModalDate.textContent = formatDisplayDate(booking.journeyDate) + ' at ' + booking.depTime;
    if (el.cancelModalSeats) el.cancelModalSeats.textContent = booking.seatLabels.join(', ');

    if (el.cancelConfirmModal) {
      el.cancelConfirmModal.classList.remove('hidden');
    }
  }

  function closeCancelModal() {
    state.pendingCancellationPnr = null;
    if (el.cancelConfirmModal) {
      el.cancelConfirmModal.classList.add('hidden');
    }
  }

  function executeCancellation() {
    const pnr = state.pendingCancellationPnr;
    if (!pnr) return;

    const booking = state.bookings.find(function (b) {
      return b.pnr === pnr;
    });

    if (!booking || booking.status === 'CANCELLED') {
      closeCancelModal();
      return;
    }

    // 1. Release seats from bus occupancy pool
    const busKey = booking.busNumber + '_' + booking.journeyDate;
    if (state.busSeatsOccupancy[busKey]) {
      state.busSeatsOccupancy[busKey] = state.busSeatsOccupancy[busKey].filter(function (seatNum) {
        return booking.seatNumbers.indexOf(seatNum) === -1;
      });
    }

    // 2. Change status to CANCELLED
    booking.status = 'CANCELLED';

    // 3. Save to localStorage
    saveBookingsToStorage();
    closeCancelModal();

    // 4. Update current results view if open
    const matchedBus = state.searchResults.find(function (b) {
      return b.busNumber === booking.busNumber;
    });
    if (matchedBus) {
      matchedBus.bookedSeatNumbers = state.busSeatsOccupancy[busKey];
      matchedBus.availableSeatsCount = Math.max(0, matchedBus.totalSeats - matchedBus.bookedSeatNumbers.length);
    }

    // 5. Re-render affected views
    renderMyBookingsList();
    if (state.currentView === 'pnr') {
      handlePnrSearch();
    }

    showGlobalAlert('Booking PNR ' + pnr + ' has been cancelled. Seats ' + booking.seatLabels.join(', ') + ' are now open for new bookings.', 'info');
  }

  // ---------------------------------------------------------------------------
  // 18. Profile Modal & User Customization
  // ---------------------------------------------------------------------------
  function openProfileModal() {
    if (el.profileNameInput) el.profileNameInput.value = state.profile.name || '';
    if (el.profilePhoneInput) el.profilePhoneInput.value = state.profile.phone || '';
    if (el.profileEmailInput) el.profileEmailInput.value = state.profile.email || '';
    if (el.profileModal) el.profileModal.classList.remove('hidden');
  }

  function closeProfileModal() {
    if (el.profileModal) el.profileModal.classList.add('hidden');
  }

  function handleProfileSave(e) {
    if (e) e.preventDefault();
    state.profile.name = el.profileNameInput ? el.profileNameInput.value.trim() : '';
    state.profile.phone = el.profilePhoneInput ? el.profilePhoneInput.value.trim() : '';
    state.profile.email = el.profileEmailInput ? el.profileEmailInput.value.trim() : '';

    saveProfileToStorage();

    if (el.userDisplayName) {
      el.userDisplayName.textContent = state.profile.name || 'Passenger';
    }

    closeProfileModal();
    showGlobalAlert('Passenger profile saved successfully.', 'success');
  }

  // ---------------------------------------------------------------------------
  // 18.5. Intro Animation & Vande Mataram Audio Controller
  // ---------------------------------------------------------------------------
  function attemptAudioAutoplay() {
    if (!el.vandeMataramAudio) return;

    try {
      el.vandeMataramAudio.currentTime = 0;
      const playPromise = el.vandeMataramAudio.play();

      if (playPromise !== undefined) {
        playPromise
          .then(function () {
            isAudioPlaying = true;
            updateAudioButtonState(true);
          })
          .catch(function () {
            // Autoplay blocked by browser policy or audio file missing/loading
            isAudioPlaying = false;
            updateAudioButtonState(false);
          });
      }
    } catch (e) {
      isAudioPlaying = false;
      updateAudioButtonState(false);
    }
  }

  function updateAudioButtonState(playing) {
    if (!el.startAudioBtn) return;
    if (playing) {
      el.startAudioBtn.classList.add('is-playing');
      if (el.audioBtnIcon) el.audioBtnIcon.textContent = '🔊';
      if (el.audioBtnLabel) el.audioBtnLabel.textContent = 'Pause Music';
    } else {
      el.startAudioBtn.classList.remove('is-playing');
      if (el.audioBtnIcon) el.audioBtnIcon.textContent = '🎵';
      if (el.audioBtnLabel) el.audioBtnLabel.textContent = 'Play Vande Mataram';
    }
  }

  function toggleIntroAudio() {
    if (!el.vandeMataramAudio) return;

    if (isAudioPlaying) {
      try {
        el.vandeMataramAudio.pause();
      } catch (e) {
        // Safe catch
      }
      isAudioPlaying = false;
      updateAudioButtonState(false);
    } else {
      try {
        const playPromise = el.vandeMataramAudio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(function () {
              isAudioPlaying = true;
              updateAudioButtonState(true);
            })
            .catch(function (err) {
              console.warn('Audio playback error (file missing or blocked):', err);
              isAudioPlaying = false;
              updateAudioButtonState(false);
            });
        }
      } catch (e) {
        isAudioPlaying = false;
        updateAudioButtonState(false);
      }
    }
  }

  function startIntroAnimation(isReplay) {
    if (!el.introOverlay) return;

    // Show overlay smoothly
    el.introOverlay.classList.remove('fade-out');
    el.introOverlay.setAttribute('aria-hidden', 'false');

    // Reset progress track
    introProgress = 0;
    if (el.introProgressBar) el.introProgressBar.style.width = '0%';
    if (el.introPercentText) el.introPercentText.textContent = '0%';
    if (el.introStatusText) el.introStatusText.textContent = 'Initializing Route Data & Seat Engine...';

    // Clear any active timer
    if (introTimer) {
      clearInterval(introTimer);
      introTimer = null;
    }

    // Attempt audio playback
    attemptAudioAutoplay();

    // Progression: 0% to 100% in ~3.8s
    const totalDurationMs = 3800;
    const intervalMs = 40;
    const stepIncrement = 100 / (totalDurationMs / intervalMs);

    introTimer = setInterval(function () {
      introProgress += stepIncrement;

      if (introProgress >= 100) {
        introProgress = 100;
        clearInterval(introTimer);
        introTimer = null;

        if (el.introProgressBar) el.introProgressBar.style.width = '100%';
        if (el.introPercentText) el.introPercentText.textContent = '100%';
        if (el.introStatusText) el.introStatusText.textContent = 'Welcome to SANCHAR-VAHAN | संचार-वाहन';

        setTimeout(function () {
          finishIntro();
        }, 400);
        return;
      }

      const displayVal = Math.floor(introProgress);
      if (el.introProgressBar) el.introProgressBar.style.width = introProgress.toFixed(1) + '%';
      if (el.introPercentText) el.introPercentText.textContent = displayVal + '%';

      if (el.introStatusText) {
        if (displayVal < 25) {
          el.introStatusText.textContent = 'Initializing Route Data & Seat Engine...';
        } else if (displayVal < 55) {
          el.introStatusText.textContent = 'Loading Interstate Corridors & Sleeper Decks...';
        } else if (displayVal < 85) {
          el.introStatusText.textContent = 'Applying Ladies, Senior & Divyang Quota Rules...';
        } else {
          el.introStatusText.textContent = 'Finalizing Secure PNR Services...';
        }
      }
    }, intervalMs);
  }

  function finishIntro() {
    if (introTimer) {
      clearInterval(introTimer);
      introTimer = null;
    }
    if (el.introOverlay) {
      el.introOverlay.classList.add('fade-out');
      el.introOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  function replayIntro() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    startIntroAnimation(true);
  }

  // ---------------------------------------------------------------------------
  // 19. Event Listeners Wiring
  // ---------------------------------------------------------------------------
  function attachEventListeners() {
    // Brand Link
    if (el.brandLogo) {
      el.brandLogo.addEventListener('click', function (e) {
        e.preventDefault();
        switchView('home');
      });
    }

    // Nav Buttons
    el.navButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const targetView = btn.getAttribute('data-view');
        switchView(targetView);
      });
    });

    // Theme Toggle
    if (el.themeToggleBtn) {
      el.themeToggleBtn.addEventListener('click', function () {
        const nextTheme = (state.theme === 'dark') ? 'light' : 'dark';
        applyTheme(nextTheme);
      });
    }

    // User Profile
    if (el.userProfileBtn) el.userProfileBtn.addEventListener('click', openProfileModal);
    if (el.btnCloseProfileModal) el.btnCloseProfileModal.addEventListener('click', closeProfileModal);
    if (el.btnDismissProfileModal) el.btnDismissProfileModal.addEventListener('click', closeProfileModal);
    if (el.profileForm) el.profileForm.addEventListener('submit', handleProfileSave);

    // Global Alert Close
    if (el.globalAlertClose) el.globalAlertClose.addEventListener('click', hideGlobalAlert);

    // Search Form & Swap
    if (el.busSearchForm) el.busSearchForm.addEventListener('submit', handleSearchSubmit);
    if (el.swapCitiesBtn) el.swapCitiesBtn.addEventListener('click', swapCities);

    // Popular Route Pills
    if (el.popularRoutesContainer) {
      el.popularRoutesContainer.querySelectorAll('.route-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
          const fromCity = pill.getAttribute('data-from');
          const toCity = pill.getAttribute('data-to');
          if (el.searchFrom) el.searchFrom.value = fromCity;
          if (el.searchTo) el.searchTo.value = toCity;
          if (el.journeyDate && !el.journeyDate.value) {
            el.journeyDate.value = getTodayDateString();
          }
          handleSearchSubmit();
        });
      });
    }

    // Results Modify Search Button
    if (el.btnModifySearch) {
      el.btnModifySearch.addEventListener('click', function () {
        switchView('home');
      });
    }

    // Results Filter Checkboxes
    document.querySelectorAll('.bus-type-filter').forEach(function (cb) {
      cb.addEventListener('change', function () {
        const selectedTypes = [];
        document.querySelectorAll('.bus-type-filter:checked').forEach(function (c) {
          selectedTypes.push(c.value);
        });
        state.activeFilters.busTypes = selectedTypes;
        renderBusList();
      });
    });

    document.querySelectorAll('.dep-time-filter').forEach(function (cb) {
      cb.addEventListener('change', function () {
        const selected = [];
        document.querySelectorAll('.dep-time-filter:checked').forEach(function (c) {
          selected.push(c.value);
        });
        state.activeFilters.depTimes = selected;
        renderBusList();
      });
    });

    document.querySelectorAll('.arr-time-filter').forEach(function (cb) {
      cb.addEventListener('change', function () {
        const selected = [];
        document.querySelectorAll('.arr-time-filter:checked').forEach(function (c) {
          selected.push(c.value);
        });
        state.activeFilters.arrTimes = selected;
        renderBusList();
      });
    });

    if (el.priceRangeSlider) {
      el.priceRangeSlider.addEventListener('input', function () {
        const val = parseInt(el.priceRangeSlider.value, 10);
        state.activeFilters.maxPrice = val;
        if (el.priceRangeValue) el.priceRangeValue.textContent = '₹' + val.toLocaleString('en-IN');
        renderBusList();
      });
    }

    if (el.btnResetFilters) {
      el.btnResetFilters.addEventListener('click', resetFilters);
    }

    // Results Sort Options
    document.querySelectorAll('.sort-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.sort-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.activeSort = btn.getAttribute('data-sort');
        renderBusList();
      });
    });

    // Seat Selection View Actions
    if (el.btnBackToResults) {
      el.btnBackToResults.addEventListener('click', function () {
        switchView('search-results');
      });
    }

    if (el.btnClearSeats) {
      el.btnClearSeats.addEventListener('click', clearSeatSelection);
    }

    if (el.btnProceedToPassengers) {
      el.btnProceedToPassengers.addEventListener('click', function () {
        if (state.selectedSeats.length === 0) return;
        buildPassengerForm();
        switchView('passenger-details');
      });
    }

    // Passenger Form Actions
    if (el.btnBackToSeats) {
      el.btnBackToSeats.addEventListener('click', function () {
        switchView('seat-selection');
      });
    }

    if (el.btnCancelPassengerEntry) {
      el.btnCancelPassengerEntry.addEventListener('click', function () {
        switchView('seat-selection');
      });
    }

    if (el.passengerDetailsForm) {
      el.passengerDetailsForm.addEventListener('submit', validateAndSubmitPassengerForm);
    }

    // Summary View Actions
    if (el.btnBackToPassengers) {
      el.btnBackToPassengers.addEventListener('click', function () {
        switchView('passenger-details');
      });
    }

    if (el.btnSummaryBack) {
      el.btnSummaryBack.addEventListener('click', function () {
        switchView('passenger-details');
      });
    }

    if (el.btnConfirmBooking) {
      el.btnConfirmBooking.addEventListener('click', confirmBookingAndGenerateTicket);
    }

    // Ticket View Actions
    if (el.btnPrintTicket) {
      el.btnPrintTicket.addEventListener('click', function () {
        window.print();
      });
    }

    if (el.btnBookAnother) {
      el.btnBookAnother.addEventListener('click', function () {
        switchView('home');
      });
    }

    if (el.btnGoToMyBookings) {
      el.btnGoToMyBookings.addEventListener('click', function () {
        switchView('my-bookings');
      });
    }

    // PNR Search Form
    if (el.pnrSearchForm) {
      el.pnrSearchForm.addEventListener('submit', handlePnrSearch);
    }

    // My Bookings Action
    if (el.btnBookNewFromMyBookings) {
      el.btnBookNewFromMyBookings.addEventListener('click', function () {
        switchView('home');
      });
    }

    // Cancel Modal Actions
    if (el.btnCloseCancelModal) el.btnCloseCancelModal.addEventListener('click', closeCancelModal);
    if (el.btnDismissCancelModal) el.btnDismissCancelModal.addEventListener('click', closeCancelModal);
    if (el.btnConfirmCancelBooking) el.btnConfirmCancelBooking.addEventListener('click', executeCancellation);

    if (el.cancelConfirmModal) {
      el.cancelConfirmModal.addEventListener('click', function (e) {
        if (e.target === el.cancelConfirmModal) closeCancelModal();
      });
    }

    if (el.profileModal) {
      el.profileModal.addEventListener('click', function (e) {
        if (e.target === el.profileModal) closeProfileModal();
      });
    }

    // Intro & Audio Control Listeners
    if (el.startAudioBtn) {
      el.startAudioBtn.addEventListener('click', toggleIntroAudio);
    }

    if (el.skipIntroBtn) {
      el.skipIntroBtn.addEventListener('click', finishIntro);
    }

    if (el.replayIntroBtn) {
      el.replayIntroBtn.addEventListener('click', replayIntro);
    }

    if (el.vandeMataramAudio) {
      el.vandeMataramAudio.addEventListener('ended', function () {
        isAudioPlaying = false;
        updateAudioButtonState(false);
      });
      el.vandeMataramAudio.addEventListener('error', function () {
        console.warn('Vande Mataram audio file unavailable or format unsupported; portal continues normally.');
        isAudioPlaying = false;
        updateAudioButtonState(false);
      });
    }

    // Global Escape Key listener
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeCancelModal();
        closeProfileModal();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 20. Initialization
  // ---------------------------------------------------------------------------
  function initApp() {
    initDOMElements();
    loadSavedState();

    // Set initial theme
    applyTheme(state.theme);

    // Set minimum date on journey datepicker to today
    const todayStr = getTodayDateString();
    if (el.journeyDate) {
      el.journeyDate.min = todayStr;
      // Pre-set default to tomorrow for immediate pleasant testing
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tmStr = tomorrow.toISOString().split('T')[0];
      el.journeyDate.value = tmStr;
    }

    // Update display name if profile exists
    if (el.userDisplayName && state.profile.name) {
      el.userDisplayName.textContent = state.profile.name;
    }

    updateBookingsBadge();
    attachEventListeners();

    // Start Intro Animation & Vande Mataram Audio flow
    startIntroAnimation(false);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Safe boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

})();
