/** Allows to save objects to HTML5 local storage.
 * However, it can only save properties, not functions.
 */
var ObjectStorage = (function() {
  'use strict';
  try {
    var _s = localStorage;
    return {
      // Violet Vault: every key gets the prefix "pc-", and clear() removes only those keys,
      // because the whole site (accounts, other games) shares this browser storage.
      save :
          function(key, item) {
            _s.setItem('pc-' + key, JSON.stringify(item, function(key, val) {
                              if (key == '$$hashKey') {
                                return undefined;
                              }
                              return val;
                            }));
          },
      load : function(key) { return JSON.parse(_s.getItem('pc-' + key)); },
      clear : function() {
        Object.keys(_s).forEach(function(k) { if (k.indexOf('pc-') === 0) _s.removeItem(k); });
      }
    };
  } catch (e) {
    alert('There is no local storage for you.' +
          ' If you refresh the page, all progress will be lost');
    return {
      save : function(key, item) {},
      load : function(key) { return null; },
      clear : function() {}
    };
  };
}());
