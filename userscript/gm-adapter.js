/*
 * Gemini Quotas — Userscript GM_* Storage & Runtime Adapter
 * Provides a scoped chrome.storage / chrome.runtime shim backed by GM_getValue/GM_setValue
 * (with localStorage fallback) so src/shared/* and src/content/* run unmodified.
 */
var GQ_USERSCRIPT_VERSION = typeof __GQ_VERSION__ === 'string' ? __GQ_VERSION__ : '1.0.0';

var chrome = (function () {
  'use strict';

  var STORAGE_PREFIX = 'gq_us_';
  var changeListeners = [];

  function gmRead(key) {
    try {
      if (typeof GM_getValue === 'function') {
        var val = GM_getValue(STORAGE_PREFIX + key, null);
        if (val === null || val === undefined) return undefined;
        return typeof val === 'string' ? JSON.parse(val) : val;
      }
    } catch (_) {
      // Fall through to localStorage
    }
    try {
      var raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw ? JSON.parse(raw) : undefined;
    } catch (_) {
      return undefined;
    }
  }

  function gmWrite(key, value) {
    var serialized = JSON.stringify(value);
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(STORAGE_PREFIX + key, serialized);
        return;
      }
    } catch (_) {
      // Fall through to localStorage
    }
    try {
      localStorage.setItem(STORAGE_PREFIX + key, serialized);
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function cloneVal(v) {
    if (v === undefined) return undefined;
    try {
      return JSON.parse(JSON.stringify(v));
    } catch (_) {
      return v;
    }
  }

  function notifyChange(changes, areaName) {
    if (!changes || !Object.keys(changes).length) return;
    changeListeners.forEach(function (fn) {
      try {
        fn(changes, areaName);
      } catch (_) {
        // Ignore listener errors
      }
    });
  }

  function createArea(areaName) {
    return {
      get: function (keys, callback) {
        var list = Array.isArray(keys) ? keys : (typeof keys === 'string' ? [keys] : []);
        var result = {};
        for (var i = 0; i < list.length; i++) {
          var k = list[i];
          var val = gmRead(k);
          if (val !== undefined) result[k] = val;
        }
        if (typeof callback === 'function') callback(result);
      },
      set: function (items, callback) {
        var changes = {};
        var keys = Object.keys(items || {});
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          var oldVal = gmRead(k);
          var newVal = cloneVal(items[k]);
          gmWrite(k, newVal);
          changes[k] = { oldValue: oldVal, newValue: newVal };
        }
        notifyChange(changes, areaName);
        if (typeof callback === 'function') callback();
      }
    };
  }

  return {
    runtime: {
      id: 'quota-hud-userscript',
      lastError: null,
      getManifest: function () {
        return { version: GQ_USERSCRIPT_VERSION };
      }
    },
    storage: {
      local: createArea('local'),
      sync: createArea('sync'),
      onChanged: {
        addListener: function (fn) {
          if (typeof fn === 'function' && changeListeners.indexOf(fn) === -1) {
            changeListeners.push(fn);
          }
        }
      }
    }
  };
})();
