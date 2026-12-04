/* globals window,FroalaEditor:false */
(function (FE) {
    "use strict";

    // Froala 4.5 runs encodeURI over every inserted link url, so an already encoded url is encoded twice
    // (%20 -> %2520). Revert that on the links the insert changed.
    if (FE.PLUGINS.link) {
        var link = FE.PLUGINS.link;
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
    }
})(FroalaEditor);
