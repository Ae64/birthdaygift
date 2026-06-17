/* =================================================================
   Loads/saves the settings to the device (localStorage) so any
   customization is REMEMBERED next time the site is opened.
   ================================================================= */

const STORE_KEY = "birthdayConfig.v1";

function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

// merge saved values over defaults so new default fields still appear
function deepMerge(base, over) {
  if (Array.isArray(over)) return clone(over); // arrays replaced wholesale
  if (over && typeof over === "object") {
    const out = clone(base && typeof base === "object" ? base : {});
    for (const k of Object.keys(over)) {
      out[k] = deepMerge(base ? base[k] : undefined, over[k]);
    }
    return out;
  }
  return over;
}

function loadConfig() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORE_KEY));
  } catch (e) {
    saved = null;
  }
  window.CONFIG = saved
    ? deepMerge(DEFAULT_CONFIG, saved)
    : clone(DEFAULT_CONFIG);
  return window.CONFIG;
}

function saveConfig(cfg) {
  window.CONFIG = cfg;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(cfg));
  } catch (e) {
    console.warn("Could not save settings:", e);
  }
}

function resetConfig() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch (e) {}
  window.CONFIG = clone(DEFAULT_CONFIG);
}

// set window.CONFIG immediately so other scripts can use it
loadConfig();
