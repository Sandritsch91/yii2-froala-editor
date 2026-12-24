/* globals window */
(function () {
    "use strict";

    // Froala 4.5 runs encodeURI over every inserted link url, so an already encoded url is encoded twice
    // (%20 -> %2520). Revert that on the links the insert changed.
    // The widget calls this before it creates an editor: this file may be loaded before froala and its link plugin.
    window.froalaLinkEncoding = function (FE) {
        var link = FE.PLUGINS.link;
        if (!link || link.keepsEncoding) {
            return;
        }

        FE.PLUGINS.link = function (editor) {
            var plugin = new link(editor);

            ['insert', 'insertCallback'].forEach(function (method) {
                var original = plugin[method];
                plugin[method] = function () {
                    var hrefs = new Map();
                    editor.el.querySelectorAll('a').forEach(function (a) {
                        hrefs.set(a, a.getAttribute('href'));
                    });

                    var result = original.apply(this, arguments);

                    editor.el.querySelectorAll('a[href]').forEach(function (a) {
                        var href = a.getAttribute('href');
                        if (hrefs.get(a) !== href) {
                            a.setAttribute('href', href.replace(/%25([0-9A-Fa-f]{2})/g, '%$1'));
                        }
                    });

                    return result;
                };
            });

            return plugin;
        };
        FE.PLUGINS.link.keepsEncoding = true;
    };
})();
