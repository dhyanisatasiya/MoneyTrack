export const defaultPreferences = {
  theme: "Dark",
  language: "English",
  dateFormat: "DD/MM/YYYY",
};

export const PREFERENCES_STORAGE_KEY = "moneytrack_preferences";

export const getStoredPreferences = () => {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return defaultPreferences;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme || defaultPreferences.theme,
      language: parsed?.language || defaultPreferences.language,
      dateFormat: parsed?.dateFormat || defaultPreferences.dateFormat,
    };
  } catch {
    return defaultPreferences;
  }
};

export const formatDateByPreference = (
  dateValue,
  dateFormat = getStoredPreferences().dateFormat
) => {
  if (!dateValue) return "N/A";
  const parsedDate = new Date(dateValue);
  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  const day = String(parsedDate.getDate()).padStart(2, "0");
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const year = parsedDate.getFullYear();

  if (dateFormat === "MM/DD/YYYY") {
    return `${month}/${day}/${year}`;
  }
  if (dateFormat === "YYYY-MM-DD") {
    return `${year}-${month}-${day}`;
  }
  return `${day}/${month}/${year}`;
};

export const translations = {
  English: {
    "MAIN MENU": "MAIN MENU",
    PREFERENCES: "PREFERENCES",
    Dashboard: "Dashboard",
    "Manage Users": "Manage Users",
    Transactions: "Transactions",
    Categories: "Categories",
    Settings: "Settings",
    Logout: "Logout",
    "Admin Panel": "Admin Panel",
    "Admin Profile": "Admin Profile",
    "Personal information": "Personal information",
    Preferences: "Preferences",
    "Application settings": "Application settings",
    "Application Preferences": "Application Preferences",
    "Customize your MoneyTrack application experience.":
      "Customize your MoneyTrack application experience.",
    Theme: "Theme",
    "Choose your preferred appearance.": "Choose your preferred appearance.",
    "Dark Mode": "Dark Mode",
    "Dark appearance": "Dark appearance",
    "Light Mode": "Light Mode",
    "Light appearance": "Light appearance",
    Language: "Language",
    "Choose your preferred language.": "Choose your preferred language.",
    "Date Format": "Date Format",
    "Choose how dates are displayed.": "Choose how dates are displayed.",
    "Preferences Summary": "Preferences Summary",
    "Save Changes": "Save Changes",
    "Saving...": "Saving...",
    Reset: "Reset",
    "Manage your admin profile and application preferences.":
      "Manage your admin profile and application preferences.",
    "Admin Dashboard": "Admin Dashboard",
    "Total Users": "Total Users",
    "Total Income": "Total Income",
    "Total Expense": "Total Expense",
    "Net Balance": "Net Balance",
    "Total Transactions": "Total Transactions",
    "Recent Transactions": "Recent Transactions",
    "Recent Users": "Recent Users",
    "Refresh Data": "Refresh Data",
    "Loading Dashboard...": "Loading Dashboard...",
    "Add User": "Add User",
    "Search users...": "Search users...",
    "Add Category": "Add Category",
    "Search categories...": "Search categories...",
    "Search transactions...": "Search transactions...",
    Date: "Date",
    Amount: "Amount",
    Category: "Category",
    Status: "Status",
    Actions: "Actions",
    User: "User",
    Type: "Type",
    Income: "Income",
    Expense: "Expense",
    Active: "Active",
    Inactive: "Inactive",
  },
  Gujarati: {
    "MAIN MENU": "મુખ્ય મેનુ",
    PREFERENCES: "પસંદગીઓ",
    Dashboard: "ડેશબોર્ડ",
    "Manage Users": "વપરાશકર્તાઓ મેનેજ કરો",
    Transactions: "વ્યવહારો",
    Categories: "શ્રેણીઓ",
    Settings: "સેટિંગ્સ",
    Logout: "લૉગ આઉટ",
    "Admin Panel": "એડમિન પેનલ",
    "Admin Profile": "એડમિન પ્રોફાઇલ",
    "Personal information": "વ્યક્તિગત માહિતી",
    Preferences: "પસંદગીઓ",
    "Application settings": "એપ્લિકેશન સેટિંગ્સ",
    "Application Preferences": "એપ્લિકેશન પસંદગીઓ",
    "Customize your MoneyTrack application experience.":
      "તમારા MoneyTrack એપ્લિકેશન અનુભવને કસ્ટમાઇઝ કરો.",
    Theme: "થીમ",
    "Choose your preferred appearance.": "તમારી પસંદગીનો દેખાવ પસંદ કરો.",
    "Dark Mode": "ડાર્ક મોડ",
    "Dark appearance": "ડાર્ક દેખાવ",
    "Light Mode": "લાઇટ મોડ",
    "Light appearance": "લાઇટ દેખાવ",
    Language: "ભાષા",
    "Choose your preferred language.": "તમારી પસંદગીની ભાષા પસંદ કરો.",
    "Date Format": "તારીખ ફોર્મેટ",
    "Choose how dates are displayed.": "તારીખ કેવી રીતે દેખાય તે પસંદ કરો.",
    "Preferences Summary": "પસંદગીઓનો સારાંશ",
    "Save Changes": "ફેરફારો સાચવો",
    "Saving...": "સાચવી રહ્યું છે...",
    Reset: "રીસેટ કરો",
    "Manage your admin profile and application preferences.":
      "તમારી એડમિન પ્રોફાઇલ અને એપ્લિકેશન પસંદગીઓ મેનેજ કરો.",
    "Admin Dashboard": "એડમિન ડેશબોર્ડ",
    "Total Users": "કુલ વપરાશકર્તાઓ",
    "Total Income": "કુલ આવક",
    "Total Expense": "કુલ ખર્ચ",
    "Net Balance": "ચોખ્ખું બેલેન્સ",
    "Total Transactions": "કુલ વ્યવહારો",
    "Recent Transactions": "તાજેતરના વ્યવહારો",
    "Recent Users": "તાજેતરના વપરાશકર્તાઓ",
    "Refresh Data": "ડેટા રિફ્રેશ કરો",
    "Loading Dashboard...": "ડેશબોર્ડ લોડ થઈ રહ્યું છે...",
    "Add User": "વપરાશકર્તા ઉમેરો",
    "Search users...": "વપરાશકર્તાઓ શોધો...",
    "Add Category": "શ્રેણી ઉમેરો",
    "Search categories...": "શ્રેણીઓ શોધો...",
    "Search transactions...": "વ્યવહારો શોધો...",
    Date: "તારીખ",
    Amount: "રકમ",
    Category: "શ્રેણી",
    Status: "સ્થિતિ",
    Actions: "ક્રિયાઓ",
    User: "વપરાશકર્તા",
    Type: "પ્રકાર",
    Income: "આવક",
    Expense: "ખર્ચ",
    Active: "સક્રિય",
    Inactive: "નિષ્ક્રિય",
  },
  Hindi: {
    "MAIN MENU": "मुख्य मेनू",
    PREFERENCES: "प्राथमिकताएं",
    Dashboard: "डैशबोर्ड",
    "Manage Users": "उपयोगकर्ता प्रबंधन",
    Transactions: "लेन-देन",
    Categories: "श्रेणियाँ",
    Settings: "सेटिंग्स",
    Logout: "लॉग आउट",
    "Admin Panel": "एडमिन पैनल",
    "Admin Profile": "एडमिन प्रोफ़ाइल",
    "Personal information": "व्यक्तिगत जानकारी",
    Preferences: "प्राथमिकताएं",
    "Application settings": "एप्लिकेशन सेटिंग्स",
    "Application Preferences": "एप्लिकेशन प्राथमिकताएं",
    "Customize your MoneyTrack application experience.":
      "अपने MoneyTrack एप्लिकेशन अनुभव को कस्टमाइज़ करें।",
    Theme: "थीम",
    "Choose your preferred appearance.": "अपनी पसंदीदा थीम चुनें।",
    "Dark Mode": "डार्क मोड",
    "Dark appearance": "डार्क रूप",
    "Light Mode": "लाइट मोड",
    "Light appearance": "लाइट रूप",
    Language: "भाषा",
    "Choose your preferred language.": "अपनी पसंदीदा भाषा चुनें।",
    "Date Format": "तिथि प्रारूप",
    "Choose how dates are displayed.": "चुनें कि तिथियां कैसे दिखाई जाएं।",
    "Preferences Summary": "प्राथमिकता सारांश",
    "Save Changes": "परिवर्तन सहेजें",
    "Saving...": "सहेजा जा रहा है...",
    Reset: "रीसेट करें",
    "Manage your admin profile and application preferences.":
      "अपनी एडमिन प्रोफ़ाइल और एप्लिकेशन प्राथमिकताएं प्रबंधित करें।",
    "Admin Dashboard": "एडमिन डैशबोर्ड",
    "Total Users": "कुल उपयोगकर्ता",
    "Total Income": "कुल आय",
    "Total Expense": "कुल व्यय",
    "Net Balance": "शुद्ध शेष",
    "Total Transactions": "कुल लेन-देन",
    "Recent Transactions": "हाल के लेन-देन",
    "Recent Users": "हाल के उपयोगकर्ता",
    "Refresh Data": "डेटा रीफ्रेश करें",
    "Loading Dashboard...": "डैशबोर्ड लोड हो रहा है...",
    "Add User": "उपयोगकर्ता जोड़ें",
    "Search users...": "उपयोगकर्ता खोजें...",
    "Add Category": "श्रेणी जोड़ें",
    "Search categories...": "श्रेणियाँ खोजें...",
    "Search transactions...": "लेन-देन खोजें...",
    Date: "तिथि",
    Amount: "राशि",
    Category: "श्रेणी",
    Status: "स्थिति",
    Actions: "कार्रवाई",
    User: "उपयोगकर्ता",
    Type: "प्रकार",
    Income: "आय",
    Expense: "व्यय",
    Active: "सक्रिय",
    Inactive: "निष्क्रिय",
  },
};

export const translateText = (key, language = "English") => {
  return translations[language]?.[key] || translations.English[key] || key;
};
