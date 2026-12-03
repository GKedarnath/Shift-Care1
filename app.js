const $ = (selector) => document.querySelector(selector);
const appMessage = $("#app-message");
let currentState = null;
let lastPlaces = null;
let lastMessage = null;
const notifiedAlerts = new Set();
const languageStorageKey = "shift-care-language";

const translations = {
  en: {
    pageTitle: "Shift Care",
    brandHome: "Shift Care home",
    language: "Language",
    enableReminders: "Enable reminders",
    remindersOn: "Reminders on",
    welcomeEyebrow: "A LITTLE CARE GOES A LONG WAY",
    welcomeTitleFirst: "Your shift.",
    welcomeTitleSecond: "Your pace.",
    welcomeSubtitle: "Gentle reminders to drink, eat and catch your breath while you’re out there.",
    workday: "YOUR WORKDAY",
    todayShift: "Today’s shift",
    shiftNotStarted: "Not started",
    shiftActive: "Shift active",
    timeOnShift: "TIME ON SHIFT",
    ordersLogged: "ORDERS LOGGED",
    pauseIsWork: "A pause is part of the work.",
    startShift: "Start my shift",
    endShift: "End my shift",
    shiftSavedHere: "Your shift stays on this device.",
    careSection: "Hydration and meal reminders",
    hydration: "HYDRATION",
    waterHeading: "Keep your bottle close.",
    waterCopyActive: "A quick water pause after every 5 completed orders.",
    waterCopyInactive: "Log completed orders to get a water reminder after every 5.",
    waterProgress: "Completed orders toward next water reminder",
    waterOrdersRemaining: "{count} {orders} until your next water pause",
    oneOrder: "order",
    manyOrders: "orders",
    logOrder: "Log a completed order",
    mealBreak: "MEAL BREAK",
    mealHeading: "Make time to refuel.",
    mealCopyInactive: "We’ll nudge you to take a meal break during a long shift.",
    remindEvery: "Remind me every",
    threeHours: "3 hours",
    fourHours: "4 hours",
    fiveHours: "5 hours",
    tookMealBreak: "I took a meal break",
    mealReminderChoose: "Choose a reminder after {hours} on shift.",
    mealReminderAfter: "Next meal reminder after about {hours} on shift.",
    mealReminderSent: "Meal reminder sent. Record your break to restart the timer.",
    takeAMoment: "TAKE A MOMENT",
    placesHeading: "A good place to pause.",
    placesIntro: "Find mapped water fountains, food spots and places to rest near you.",
    nearbyStop: "Find a nearby stop",
    locationPrivacy: "Uses your location only when you ask",
    findPlaces: "Find places",
    nearbySource: "Nearby results come from OpenStreetMap.",
    mapData: "Map data ©",
    osmContributors: "OpenStreetMap contributors",
    placeDisclaimer: ". Hours and access can change; please check before heading over.",
    footerTagline: "Built for the people who keep the city moving.",
    footerDisclaimer: "A reminder, not medical or emergency advice.",
    waterAlert: "That’s {count} orders. Take a moment to drink some water.",
    mealAlert: "You’ve been working for a while. Take a meal break when you can.",
    waterNotificationTitle: "Water pause",
    mealNotificationTitle: "Meal break",
    shiftStarted: "Shift started. Take care out there.",
    shiftEnded: "Shift ended. Thanks for looking after yourself.",
    mealBreakRecorded: "Meal break noted. Your next reminder is reset.",
    mealReminderUpdated: "Meal reminder updated.",
    notificationsEnabled: "Notifications enabled. Keep this page open during your shift.",
    notificationsUnavailable: "This browser does not support notifications. Keep the app open to see reminders here.",
    notificationsDenied: "Notifications are off. You can still see reminders while this page is open.",
    errorShiftActive: "A shift is already active.",
    errorNoActiveShift: "There is no active shift.",
    errorStartShiftOrders: "Start your shift before logging an order.",
    errorStartShiftBreak: "Start your shift before recording a break.",
    errorMealInterval: "Choose a meal reminder interval of 3, 4, or 5 hours.",
    errorLocalData: "The local data store is unavailable.",
    errorGeneric: "Something went wrong: {message}",
    languageSaveError: "Your language choice could not be saved on this device.",
    errorCannotReach: "Can’t reach the local app: {message}",
    errorNoGeolocation: "Location is not available in this browser.",
    locationGetting: "Getting your location…",
    locationPermissionDenied: "Location permission was denied. Allow location access to find nearby places.",
    locationTimedOut: "Location lookup timed out. Please try again.",
    locationUnavailable: "Could not get your location. Please try again.",
    placesUnavailable: "The place search service is temporarily unavailable.",
    placesTryAgain: "{message} Please try again later.",
    placesEmpty: "No matching mapped places found within 2.5 km.",
    placesFound: "Showing {count} nearby mapped places, nearest first.",
    placesStatusNoLocation: "Location is not available in this browser.",
    placesStatusDefault: "Nearby results come from OpenStreetMap.",
    drinkingWater: "Drinking water",
    food: "Food",
    shelter: "Shelter",
    restPlace: "Rest place",
    nearbyPlace: "Nearby place",
    directions: "Directions",
    directionsTo: "Walking directions to {name}",
    distanceMeters: "{distance} m",
    distanceKilometers: "{distance} km",
    hoursShort: "h",
    minutesShort: "m",
    hoursMinutes: "{hours}h {minutes}m",
  },
  kn: {
    pageTitle: "ಶಿಫ್ಟ್ ಕೇರ್",
    brandHome: "ಶಿಫ್ಟ್ ಕೇರ್ ಮುಖ್ಯಪುಟ",
    language: "ಭಾಷೆ",
    enableReminders: "ಜ್ಞಾಪನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ",
    remindersOn: "ಜ್ಞಾಪನೆಗಳು ಆನ್",
    welcomeEyebrow: "ಸ್ವಲ್ಪ ಕಾಳಜಿ, ದೊಡ್ಡ ಬದಲಾವಣೆ",
    welcomeTitleFirst: "ನಿಮ್ಮ ಕೆಲಸದ ಪಾಳಿ.",
    welcomeTitleSecond: "ನಿಮ್ಮದೇ ವೇಗದಲ್ಲಿ.",
    welcomeSubtitle: "ಕೆಲಸದ ನಡುವೆ ನೀರು ಕುಡಿಯಲು, ಊಟ ಮಾಡಲು ಮತ್ತು ಸ್ವಲ್ಪ ವಿರಾಮ ಪಡೆಯಲು ಸೌಮ್ಯ ಜ್ಞಾಪನೆಗಳು.",
    workday: "ನಿಮ್ಮ ಕೆಲಸದ ದಿನ",
    todayShift: "ಇಂದಿನ ಪಾಳಿ",
    shiftNotStarted: "ಪ್ರಾರಂಭಿಸಿಲ್ಲ",
    shiftActive: "ಪಾಳಿ ನಡೆಯುತ್ತಿದೆ",
    timeOnShift: "ಪಾಳಿಯಲ್ಲಿ ಕಳೆದ ಸಮಯ",
    ordersLogged: "ದಾಖಲಿಸಿದ ಆರ್ಡರ್‌ಗಳು",
    pauseIsWork: "ವಿರಾಮವೂ ಕೆಲಸದ ಭಾಗವೇ.",
    startShift: "ನನ್ನ ಪಾಳಿ ಪ್ರಾರಂಭಿಸಿ",
    endShift: "ನನ್ನ ಪಾಳಿ ಮುಗಿಸಿ",
    shiftSavedHere: "ನಿಮ್ಮ ಪಾಳಿಯ ಮಾಹಿತಿ ಈ ಸಾಧನದಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.",
    careSection: "ನೀರು ಮತ್ತು ಊಟದ ಜ್ಞಾಪನೆಗಳು",
    hydration: "ನೀರು ಕುಡಿಯಿರಿ",
    waterHeading: "ನೀರಿನ ಬಾಟಲಿಯನ್ನು ಹತ್ತಿರದಲ್ಲಿಡಿ.",
    waterCopyActive: "ಪ್ರತಿ 5 ಪೂರ್ಣಗೊಂಡ ಆರ್ಡರ್‌ಗಳ ನಂತರ ನೀರು ಕುಡಿಯಲು ವಿರಾಮ ಪಡೆಯಿರಿ.",
    waterCopyInactive: "ಪ್ರತಿ 5 ಪೂರ್ಣಗೊಂಡ ಆರ್ಡರ್‌ಗಳ ನಂತರ ನೀರಿನ ಜ್ಞಾಪನೆ ಪಡೆಯಲು ಆರ್ಡರ್ ದಾಖಲಿಸಿ.",
    waterProgress: "ಮುಂದಿನ ನೀರಿನ ಜ್ಞಾಪನೆಗೆ ಪೂರ್ಣಗೊಂಡ ಆರ್ಡರ್‌ಗಳು",
    waterOrdersRemaining: "ಮುಂದಿನ ನೀರಿನ ವಿರಾಮಕ್ಕೆ ಇನ್ನೂ {count} {orders}",
    oneOrder: "ಆರ್ಡರ್",
    manyOrders: "ಆರ್ಡರ್‌ಗಳು",
    logOrder: "ಪೂರ್ಣಗೊಂಡ ಆರ್ಡರ್ ದಾಖಲಿಸಿ",
    mealBreak: "ಊಟದ ವಿರಾಮ",
    mealHeading: "ಊಟಕ್ಕೆ ಸಮಯ ಮಾಡಿಕೊಳ್ಳಿ.",
    mealCopyInactive: "ದೀರ್ಘ ಪಾಳಿಯಲ್ಲಿ ಊಟದ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಲು ನಾವು ನೆನಪಿಸುತ್ತೇವೆ.",
    remindEvery: "ಪ್ರತಿ",
    threeHours: "3 ಗಂಟೆ",
    fourHours: "4 ಗಂಟೆ",
    fiveHours: "5 ಗಂಟೆ",
    tookMealBreak: "ನಾನು ಊಟದ ವಿರಾಮ ತೆಗೆದುಕೊಂಡೆ",
    mealReminderChoose: "ಪಾಳಿ ಪ್ರಾರಂಭವಾದ {hours} ನಂತರ ಜ್ಞಾಪನೆ ನೀಡಿ.",
    mealReminderAfter: "ಪಾಳಿಯಲ್ಲಿ ಸುಮಾರು {hours} ನಂತರ ಮುಂದಿನ ಊಟದ ಜ್ಞಾಪನೆ.",
    mealReminderSent: "ಊಟದ ಜ್ಞಾಪನೆ ಕಳುಹಿಸಲಾಗಿದೆ. ವಿರಾಮ ದಾಖಲಿಸಿದರೆ ಸಮಯ ಮತ್ತೆ ಆರಂಭವಾಗುತ್ತದೆ.",
    takeAMoment: "ಸ್ವಲ್ಪ ವಿರಾಮ ಪಡೆಯಿರಿ",
    placesHeading: "ವಿರಾಮಕ್ಕೆ ಒಳ್ಳೆಯ ಜಾಗ.",
    placesIntro: "ನಿಮ್ಮ ಹತ್ತಿರದ ನೀರಿನ ಕಾರಂಜಿ, ಊಟದ ಸ್ಥಳ ಮತ್ತು ವಿಶ್ರಾಂತಿ ತಾಣಗಳನ್ನು ಹುಡುಕಿ.",
    nearbyStop: "ಹತ್ತಿರದ ಸ್ಥಳ ಹುಡುಕಿ",
    locationPrivacy: "ನೀವು ಕೇಳಿದಾಗ ಮಾತ್ರ ನಿಮ್ಮ ಸ್ಥಳ ಬಳಸಲಾಗುತ್ತದೆ",
    findPlaces: "ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಿ",
    nearbySource: "ಹತ್ತಿರದ ಸ್ಥಳಗಳ ಮಾಹಿತಿ OpenStreetMap‌ನಿಂದ.",
    mapData: "ನಕ್ಷೆ ಮಾಹಿತಿ ©",
    osmContributors: "OpenStreetMap ಕೊಡುಗೆದಾರರು",
    placeDisclaimer: ". ಸ್ಥಳದ ಸಮಯ ಮತ್ತು ಪ್ರವೇಶ ಬದಲಾಗಬಹುದು; ಹೊರಡುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.",
    footerTagline: "ನಗರವನ್ನು ಚಲಿಸುವಂತೆ ಮಾಡುವವರಿಗಾಗಿ.",
    footerDisclaimer: "ಇದು ಜ್ಞಾಪನೆ ಮಾತ್ರ; ವೈದ್ಯಕೀಯ ಅಥವಾ ತುರ್ತು ಸಲಹೆಯಲ್ಲ.",
    waterAlert: "{count} ಆರ್ಡರ್‌ಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ. ಸ್ವಲ್ಪ ನೀರು ಕುಡಿಯಿರಿ.",
    mealAlert: "ನೀವು ಬಹಳ ಹೊತ್ತಿನಿಂದ ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದೀರಿ. ಸಾಧ್ಯವಾದಾಗ ಊಟದ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಿ.",
    waterNotificationTitle: "ನೀರು ಕುಡಿಯುವ ವಿರಾಮ",
    mealNotificationTitle: "ಊಟದ ವಿರಾಮ",
    shiftStarted: "ಪಾಳಿ ಪ್ರಾರಂಭವಾಗಿದೆ. ಸುರಕ್ಷಿತವಾಗಿರಿ.",
    shiftEnded: "ಪಾಳಿ ಮುಗಿದಿದೆ. ನಿಮ್ಮ ಕಾಳಜಿ ವಹಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದ.",
    mealBreakRecorded: "ಊಟದ ವಿರಾಮ ದಾಖಲಿಸಲಾಗಿದೆ. ಮುಂದಿನ ಜ್ಞಾಪನೆ ಸಮಯ ಮರುಹೊಂದಿಸಲಾಗಿದೆ.",
    mealReminderUpdated: "ಊಟದ ಜ್ಞಾಪನೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.",
    notificationsEnabled: "ಜ್ಞಾಪನೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ. ಪಾಳಿಯ ಸಮಯದಲ್ಲಿ ಈ ಪುಟವನ್ನು ತೆರೆದಿಡಿ.",
    notificationsUnavailable: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ. ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಲು ಆಪ್ ತೆರೆದಿಡಿ.",
    notificationsDenied: "ಅಧಿಸೂಚನೆಗಳು ಆಫ್ ಆಗಿವೆ. ಪುಟ ತೆರೆದಿರುವಾಗ ಜ್ಞಾಪನೆಗಳನ್ನು ನೋಡಬಹುದು.",
    errorShiftActive: "ಈಗಾಗಲೇ ಒಂದು ಪಾಳಿ ನಡೆಯುತ್ತಿದೆ.",
    errorNoActiveShift: "ಯಾವುದೇ ಪಾಳಿ ಪ್ರಾರಂಭವಾಗಿಲ್ಲ.",
    errorStartShiftOrders: "ಆರ್ಡರ್ ದಾಖಲಿಸುವ ಮೊದಲು ಪಾಳಿ ಪ್ರಾರಂಭಿಸಿ.",
    errorStartShiftBreak: "ವಿರಾಮ ದಾಖಲಿಸುವ ಮೊದಲು ಪಾಳಿ ಪ್ರಾರಂಭಿಸಿ.",
    errorMealInterval: "3, 4 ಅಥವಾ 5 ಗಂಟೆಗಳ ಊಟದ ಜ್ಞಾಪನೆ ಆಯ್ಕೆಮಾಡಿ.",
    errorLocalData: "ಸ್ಥಳೀಯ ಡೇಟಾ ಸಂಗ್ರಹ ಲಭ್ಯವಿಲ್ಲ.",
    errorGeneric: "ದೋಷ ಸಂಭವಿಸಿದೆ: {message}",
    languageSaveError: "ಈ ಸಾಧನದಲ್ಲಿ ನಿಮ್ಮ ಭಾಷೆಯ ಆಯ್ಕೆಯನ್ನು ಉಳಿಸಲಾಗಲಿಲ್ಲ.",
    errorCannotReach: "ಸ್ಥಳೀಯ ಆಪ್ ಸಂಪರ್ಕವಾಗುತ್ತಿಲ್ಲ: {message}",
    errorNoGeolocation: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
    locationGetting: "ನಿಮ್ಮ ಸ್ಥಳ ಪಡೆಯಲಾಗುತ್ತಿದೆ…",
    locationPermissionDenied: "ಸ್ಥಳ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಲು ಸ್ಥಳ ಪ್ರವೇಶ ಅನುಮತಿಸಿ.",
    locationTimedOut: "ಸ್ಥಳ ಹುಡುಕುವ ಸಮಯ ಮುಗಿದಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    locationUnavailable: "ನಿಮ್ಮ ಸ್ಥಳ ಪಡೆಯಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    placesUnavailable: "ಸ್ಥಳ ಹುಡುಕಾಟ ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.",
    placesTryAgain: "{message} ದಯವಿಟ್ಟು ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    placesEmpty: "2.5 ಕಿ.ಮೀ. ಒಳಗೆ ಹೊಂದುವ ನಕ್ಷೆಯ ಸ್ಥಳಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    placesFound: "ಹತ್ತಿರದ {count} ನಕ್ಷೆಯ ಸ್ಥಳಗಳು, ಮೊದಲು ಅತ್ಯಂತ ಹತ್ತಿರದವು.",
    placesStatusNoLocation: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
    placesStatusDefault: "ಹತ್ತಿರದ ಸ್ಥಳಗಳ ಮಾಹಿತಿ OpenStreetMap‌ನಿಂದ.",
    drinkingWater: "ಕುಡಿಯುವ ನೀರು",
    food: "ಊಟದ ಸ್ಥಳ",
    shelter: "ಆಶ್ರಯ ತಾಣ",
    restPlace: "ವಿಶ್ರಾಂತಿ ಸ್ಥಳ",
    nearbyPlace: "ಹತ್ತಿರದ ಸ್ಥಳ",
    directions: "ದಾರಿ ನೋಡಿ",
    directionsTo: "{name}ಗೆ ನಡೆದು ಹೋಗುವ ದಾರಿ",
    distanceMeters: "{distance} ಮೀ.",
    distanceKilometers: "{distance} ಕಿ.ಮೀ.",
    hoursShort: "ಗಂ",
    minutesShort: "ನಿ",
    hoursMinutes: "{hours}ಗಂ {minutes}ನಿ",
  },
  hi: {
    pageTitle: "शिफ्ट केयर",
    brandHome: "शिफ्ट केयर होम",
    language: "भाषा",
    enableReminders: "रिमाइंडर चालू करें",
    remindersOn: "रिमाइंडर चालू",
    welcomeEyebrow: "थोड़ी-सी देखभाल, बड़ा असर",
    welcomeTitleFirst: "आपकी शिफ्ट।",
    welcomeTitleSecond: "आपकी रफ़्तार।",
    welcomeSubtitle: "काम के दौरान पानी पीने, खाना खाने और थोड़ा आराम करने के लिए आसान रिमाइंडर।",
    workday: "आपका काम का दिन",
    todayShift: "आज की शिफ्ट",
    shiftNotStarted: "शुरू नहीं हुई",
    shiftActive: "शिफ्ट जारी है",
    timeOnShift: "शिफ्ट का समय",
    ordersLogged: "दर्ज किए गए ऑर्डर",
    pauseIsWork: "आराम भी काम का हिस्सा है।",
    startShift: "मेरी शिफ्ट शुरू करें",
    endShift: "मेरी शिफ्ट खत्म करें",
    shiftSavedHere: "आपकी शिफ्ट इसी डिवाइस पर सेव रहती है।",
    careSection: "पानी और खाने के रिमाइंडर",
    hydration: "पानी",
    waterHeading: "पानी की बोतल पास रखें।",
    waterCopyActive: "हर 5 पूरे ऑर्डर के बाद पानी पीने के लिए छोटा विराम लें।",
    waterCopyInactive: "हर 5 पूरे ऑर्डर के बाद पानी का रिमाइंडर पाने के लिए ऑर्डर दर्ज करें।",
    waterProgress: "अगले पानी रिमाइंडर तक पूरे हुए ऑर्डर",
    waterOrdersRemaining: "अगले पानी के विराम तक {count} {orders} बाकी",
    oneOrder: "ऑर्डर",
    manyOrders: "ऑर्डर",
    logOrder: "पूरा हुआ ऑर्डर दर्ज करें",
    mealBreak: "खाने का विराम",
    mealHeading: "खाने के लिए समय निकालें।",
    mealCopyInactive: "लंबी शिफ्ट में हम आपको खाने का विराम लेने की याद दिलाएँगे।",
    remindEvery: "रिमाइंडर दें",
    threeHours: "3 घंटे",
    fourHours: "4 घंटे",
    fiveHours: "5 घंटे",
    tookMealBreak: "मैंने खाने का विराम लिया",
    mealReminderChoose: "शिफ्ट में {hours} बाद रिमाइंडर दें।",
    mealReminderAfter: "शिफ्ट में लगभग {hours} बाद अगला खाने का रिमाइंडर।",
    mealReminderSent: "खाने का रिमाइंडर भेजा गया। विराम दर्ज करें, टाइमर फिर से शुरू होगा।",
    takeAMoment: "थोड़ा विराम लें",
    placesHeading: "विराम के लिए अच्छी जगह।",
    placesIntro: "पास के पानी के नल, खाने की जगहें और आराम करने के स्थान खोजें।",
    nearbyStop: "पास की जगह खोजें",
    locationPrivacy: "आपके कहने पर ही आपकी लोकेशन इस्तेमाल होगी",
    findPlaces: "जगहें खोजें",
    nearbySource: "पास की जगहों की जानकारी OpenStreetMap से है।",
    mapData: "मानचित्र डेटा ©",
    osmContributors: "OpenStreetMap योगदानकर्ता",
    placeDisclaimer: "। समय और प्रवेश की जानकारी बदल सकती है; जाने से पहले जाँच लें।",
    footerTagline: "शहर को चलाने वाले लोगों के लिए।",
    footerDisclaimer: "यह रिमाइंडर है, चिकित्सा या आपातकालीन सलाह नहीं।",
    waterAlert: "{count} ऑर्डर पूरे हुए। थोड़ा पानी पी लें।",
    mealAlert: "आप काफ़ी देर से काम कर रहे हैं। हो सके तो खाने का विराम लें।",
    waterNotificationTitle: "पानी पीने का विराम",
    mealNotificationTitle: "खाने का विराम",
    shiftStarted: "शिफ्ट शुरू हुई। अपना ध्यान रखें।",
    shiftEnded: "शिफ्ट खत्म हुई। अपना ध्यान रखने के लिए धन्यवाद।",
    mealBreakRecorded: "खाने का विराम दर्ज हुआ। अगला रिमाइंडर फिर से सेट किया गया।",
    mealReminderUpdated: "खाने का रिमाइंडर अपडेट हुआ।",
    notificationsEnabled: "नोटिफ़िकेशन चालू हैं। शिफ्ट के दौरान यह पेज खुला रखें।",
    notificationsUnavailable: "इस ब्राउज़र में नोटिफ़िकेशन उपलब्ध नहीं हैं। रिमाइंडर देखने के लिए ऐप खुला रखें।",
    notificationsDenied: "नोटिफ़िकेशन बंद हैं। पेज खुला रहने पर रिमाइंडर दिखेंगे।",
    errorShiftActive: "एक शिफ्ट पहले से जारी है।",
    errorNoActiveShift: "कोई शिफ्ट शुरू नहीं हुई है।",
    errorStartShiftOrders: "ऑर्डर दर्ज करने से पहले शिफ्ट शुरू करें।",
    errorStartShiftBreak: "विराम दर्ज करने से पहले शिफ्ट शुरू करें।",
    errorMealInterval: "3, 4 या 5 घंटे का खाने का रिमाइंडर चुनें।",
    errorLocalData: "स्थानीय डेटा स्टोर उपलब्ध नहीं है।",
    errorGeneric: "कुछ गड़बड़ हुई: {message}",
    languageSaveError: "आपकी भाषा की पसंद इस डिवाइस पर सेव नहीं हो सकी।",
    errorCannotReach: "स्थानीय ऐप से संपर्क नहीं हो पा रहा: {message}",
    errorNoGeolocation: "इस ब्राउज़र में लोकेशन उपलब्ध नहीं है।",
    locationGetting: "आपकी लोकेशन ली जा रही है…",
    locationPermissionDenied: "लोकेशन की अनुमति नहीं मिली। पास की जगहें खोजने के लिए लोकेशन की अनुमति दें।",
    locationTimedOut: "लोकेशन खोजने में समय लगा। फिर से कोशिश करें।",
    locationUnavailable: "आपकी लोकेशन नहीं मिल सकी। फिर से कोशिश करें।",
    placesUnavailable: "जगह खोजने की सेवा अभी उपलब्ध नहीं है।",
    placesTryAgain: "{message} कृपया बाद में फिर कोशिश करें।",
    placesEmpty: "2.5 किमी के अंदर कोई मेल खाती मैप की गई जगह नहीं मिली।",
    placesFound: "पास की {count} मैप की गई जगहें, सबसे नज़दीक पहले।",
    placesStatusNoLocation: "इस ब्राउज़र में लोकेशन उपलब्ध नहीं है।",
    placesStatusDefault: "पास की जगहों की जानकारी OpenStreetMap से है।",
    drinkingWater: "पीने का पानी",
    food: "खाने की जगह",
    shelter: "आश्रय",
    restPlace: "आराम की जगह",
    nearbyPlace: "पास की जगह",
    directions: "रास्ता देखें",
    directionsTo: "{name} तक पैदल जाने का रास्ता",
    distanceMeters: "{distance} मी.",
    distanceKilometers: "{distance} किमी",
    hoursShort: "घं",
    minutesShort: "मि",
    hoursMinutes: "{hours}घं {minutes}मि",
  },
};

const apiErrorKeys = {
  "A shift is already active.": "errorShiftActive",
  "There is no active shift.": "errorNoActiveShift",
  "Start your shift before logging an order.": "errorStartShiftOrders",
  "Start your shift before recording a break.": "errorStartShiftBreak",
  "Choose a meal reminder interval of 3, 4, or 5 hours.": "errorMealInterval",
  "The local data store is unavailable.": "errorLocalData",
};

function readSavedLanguage() {
  try {
    const saved = localStorage.getItem(languageStorageKey);
    return Object.hasOwn(translations, saved) ? saved : "en";
  } catch {
    return "en";
  }
}

let currentLanguage = readSavedLanguage();

function t(key, params = {}) {
  const phrase = translations[currentLanguage][key] || translations.en[key] || key;
  return phrase.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ""));
}

function localizedNumber(value, maximumFractionDigits = 0) {
  return new Intl.NumberFormat(currentLanguage, { maximumFractionDigits }).format(value);
}

function applyTranslations() {
  document.documentElement.lang = currentLanguage;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-aria]")) {
    element.setAttribute("aria-label", t(element.dataset.i18nAria));
  }
  $("#language-select").value = currentLanguage;
  if (currentState) render(currentState);
  renderPlacesFromState();
  if (lastMessage) showMessage(lastMessage.key, lastMessage.params, lastMessage.isError);
  $("#notifications-label").textContent =
    "Notification" in window && Notification.permission === "granted"
      ? t("remindersOn")
      : t("enableReminders");
}

function showMessage(key, params = {}, isError = false) {
  lastMessage = { key, params, isError };
  appMessage.textContent = t(key, params);
  appMessage.classList.toggle("error", isError);
}

function showError(error, fallbackKey = "errorGeneric") {
  const key = apiErrorKeys[error.message] || fallbackKey;
  const params = key === fallbackKey ? { message: error.message } : {};
  showMessage(key, params, true);
}

async function request(path, body) {
  const response = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong.");
  return result;
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return hours
    ? t("hoursMinutes", { hours: localizedNumber(hours), minutes: localizedNumber(remaining) })
    : `${localizedNumber(remaining)}${t("minutesShort")}`;
}

function render(state) {
  currentState = state;
  $("#shift-status").textContent = state.active ? t("shiftActive") : t("shiftNotStarted");
  $("#shift-status").classList.toggle("active", state.active);
  $("#shift-time").textContent = state.active ? formatDuration(state.shift_minutes) : "—";
  $("#order-count").textContent = localizedNumber(state.order_count);
  $("#shift-button").querySelector("span:first-child").textContent = state.active
    ? t("endShift")
    : t("startShift");
  $("#notifications-label").textContent =
    "Notification" in window && Notification.permission === "granted" ? t("remindersOn") : t("enableReminders");
  $("#order-button").disabled = !state.active;
  $("#meal-break-button").disabled = !state.active;
  $("#water-copy").textContent = t(state.active ? "waterCopyActive" : "waterCopyInactive");

  const completedInCycle = state.order_count % 5;
  const progress = $("[role='progressbar']");
  progress.setAttribute("aria-valuenow", String(completedInCycle));
  progress.setAttribute("aria-valuetext", t("waterProgress"));
  $("#water-progress").style.width = `${completedInCycle * 20}%`;
  const ordersRemaining = state.active ? state.orders_until_water_reminder : 5;
  $("#orders-to-water").textContent = t("waterOrdersRemaining", {
    count: localizedNumber(ordersRemaining),
    orders: t(ordersRemaining === 1 ? "oneOrder" : "manyOrders"),
  });

  const intervalLabel = t(
    state.meal_interval_minutes === 180
      ? "threeHours"
      : state.meal_interval_minutes === 300
        ? "fiveHours"
        : "fourHours",
  );
  $("#meal-interval").value = String(state.meal_interval_minutes);
  $("#meal-copy").textContent = state.active
    ? state.meal_reminded
      ? t("mealReminderSent")
      : t("mealReminderAfter", { hours: intervalLabel })
    : t("mealReminderChoose", { hours: intervalLabel });

  for (const alert of state.alerts || []) notify(alert);
}

function notify(alert) {
  const key = alert.kind === "water" ? "waterAlert" : "mealAlert";
  const params = alert.kind === "water" ? { count: localizedNumber(alert.order_count) } : {};
  showMessage(key, params);
  if (notifiedAlerts.has(alert.id)) return;
  notifiedAlerts.add(alert.id);
  if ("vibrate" in navigator) navigator.vibrate([180, 80, 180]);
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(t(alert.kind === "water" ? "waterNotificationTitle" : "mealNotificationTitle"), {
      body: t(key, params),
      tag: `shift-care-${alert.id}`,
    });
  }
}

async function refresh() {
  try {
    render(await request("/api/state"));
  } catch (error) {
    showMessage("errorCannotReach", { message: error.message }, true);
  }
}

async function runAction(path, body, successKey) {
  try {
    render(await request(path, body));
    if (successKey) showMessage(successKey);
  } catch (error) {
    showError(error);
  }
}

$("#shift-button").addEventListener("click", async () => {
  if (!currentState) return;
  const starting = !currentState.active;
  await runAction(
    starting ? "/api/shift/start" : "/api/shift/stop",
    {},
    starting ? "shiftStarted" : "shiftEnded",
  );
});

$("#order-button").addEventListener("click", () => runAction("/api/order", {}));
$("#meal-break-button").addEventListener("click", () =>
  runAction("/api/meal-break", {}, "mealBreakRecorded"),
);

$("#meal-interval").addEventListener("change", (event) => {
  runAction("/api/settings", { meal_interval_minutes: Number(event.target.value) }, "mealReminderUpdated");
});

$("#notifications-button").addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showMessage("notificationsUnavailable", {}, true);
    return;
  }
  const permission = await Notification.requestPermission();
  $("#notifications-label").textContent = permission === "granted" ? t("remindersOn") : t("enableReminders");
  showMessage(
    permission === "granted"
      ? "notificationsEnabled"
      : "notificationsDenied",
    {},
    permission === "denied",
  );
});

$("#language-select").addEventListener("change", (event) => {
  currentLanguage = Object.hasOwn(translations, event.target.value) ? event.target.value : "en";
  let saved = true;
  try {
    localStorage.setItem(languageStorageKey, currentLanguage);
  } catch {
    saved = false;
  }
  lastMessage = null;
  appMessage.textContent = "";
  appMessage.classList.remove("error");
  applyTranslations();
  if (!saved) showMessage("languageSaveError", {}, true);
});

function distanceMeters(fromLat, fromLon, toLat, toLon) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = radians(toLat - fromLat);
  const dLon = radians(toLon - fromLon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(fromLat)) * Math.cos(radians(toLat)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function placeKind(tags) {
  if (tags.amenity === "drinking_water" || tags.drinking_water === "yes") return t("drinkingWater");
  if (["cafe", "restaurant", "fast_food"].includes(tags.amenity)) return t("food");
  if (tags.amenity === "shelter" || tags.social_facility === "shelter") return t("shelter");
  if (tags.amenity === "community_centre" || tags.amenity === "library") return t("restPlace");
  return t("nearbyPlace");
}

function placeCoordinates(element) {
  if (Number.isFinite(element.lat) && Number.isFinite(element.lon)) {
    return [element.lat, element.lon];
  }
  if (element.center && Number.isFinite(element.center.lat) && Number.isFinite(element.center.lon)) {
    return [element.center.lat, element.center.lon];
  }
  return null;
}

function renderPlaces(elements, origin) {
  lastPlaces = { elements, origin };
  const places = elements
    .map((element) => {
      const coordinates = placeCoordinates(element);
      if (!coordinates) return null;
      return {
        name: element.tags.name || placeKind(element.tags),
        kind: placeKind(element.tags),
        lat: coordinates[0],
        lon: coordinates[1],
        distance: distanceMeters(origin.lat, origin.lon, coordinates[0], coordinates[1]),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 10);

  if (places.length === 0) {
    showPlacesStatus("placesEmpty");
    renderPlacesList([]);
    return;
  }

  showPlacesStatus("placesFound", { count: localizedNumber(places.length) });
  renderPlacesList(places, origin);
}

function showPlacesStatus(key, params = {}) {
  $("#places-status").dataset.translationKey = key;
  $("#places-status").dataset.translationParams = JSON.stringify(params);
  $("#places-status").textContent = t(key, params);
}

function renderPlacesFromState() {
  const status = $("#places-status");
  const params = JSON.parse(status.dataset.translationParams || "{}");
  status.textContent = t(status.dataset.translationKey || "placesStatusDefault", params);
  if (!lastPlaces) return;
  const places = lastPlaces.elements
    .map((element) => {
      const coordinates = placeCoordinates(element);
      if (!coordinates) return null;
      return {
        name: element.tags.name || placeKind(element.tags),
        kind: placeKind(element.tags),
        lat: coordinates[0],
        lon: coordinates[1],
        distance: distanceMeters(
          lastPlaces.origin.lat,
          lastPlaces.origin.lon,
          coordinates[0],
          coordinates[1],
        ),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 10);
  renderPlacesList(places, lastPlaces.origin);
}

function renderPlacesList(places, origin) {
  const list = $("#places-list");
  list.replaceChildren();
  for (const place of places) {
    const item = document.createElement("li");
    item.className = "place-item";
    const description = document.createElement("div");
    const name = document.createElement("p");
    name.className = "place-name";
    name.textContent = place.name;
    const detail = document.createElement("p");
    detail.className = "place-detail";
    const distance = place.distance < 1000
      ? t("distanceMeters", { distance: localizedNumber(Math.round(place.distance)) })
      : t("distanceKilometers", { distance: localizedNumber(place.distance / 1000, 1) });
    detail.textContent = `${place.kind} · ${distance}`;
    description.append(name, detail);

    const route = document.createElement("a");
    route.className = "route-link";
    route.textContent = t("directions");
    route.href = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lon}&destination=${place.lat},${place.lon}&travelmode=walking`;
    route.target = "_blank";
    route.rel = "noopener noreferrer";
    route.setAttribute("aria-label", t("directionsTo", { name: place.name }));
    item.append(description, route);
    list.append(item);
  }
}

$("#places-button").addEventListener("click", () => {
  if (!navigator.geolocation) {
    showPlacesStatus("placesStatusNoLocation");
    return;
  }
  const button = $("#places-button");
  button.disabled = true;
  showPlacesStatus("locationGetting");
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        const lat = coords.latitude;
        const lon = coords.longitude;
        const query = `[out:json][timeout:20];(node["amenity"~"^(drinking_water|cafe|restaurant|fast_food|shelter|community_centre|library)$"](around:2500,${lat},${lon});way["amenity"~"^(drinking_water|cafe|restaurant|fast_food|shelter|community_centre|library)$"](around:2500,${lat},${lon});relation["amenity"~"^(drinking_water|cafe|restaurant|fast_food|shelter|community_centre|library)$"](around:2500,${lat},${lon});node["drinking_water"="yes"](around:2500,${lat},${lon}););out center tags;`;
        const response = await fetch(
          `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
          { headers: { Accept: "application/json" } },
        );
        if (!response.ok) throw new Error("The place search service is temporarily unavailable.");
        const data = await response.json();
        renderPlaces(data.elements || [], { lat, lon });
      } catch (error) {
        showPlacesStatus("placesTryAgain", {
          message: error.message === "The place search service is temporarily unavailable."
            ? t("placesUnavailable")
            : error.message,
        });
      } finally {
        button.disabled = false;
      }
    },
    (error) => {
      const key = error.code === error.PERMISSION_DENIED
        ? "locationPermissionDenied"
        : error.code === error.TIMEOUT
          ? "locationTimedOut"
          : "locationUnavailable";
      showPlacesStatus(key);
      button.disabled = false;
    },
    { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 },
  );
});

applyTranslations();
refresh();
window.setInterval(() => {
  if (document.visibilityState === "visible") refresh();
}, 30000);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") refresh();
});
