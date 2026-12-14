var SENTRY_DSN = "";

!function() {
    if (SENTRY_DSN && "https:" === location.protocol) {
        var e = document.createElement("script");
        e.src = "https://browser.sentry-cdn.com/8.33.1/bundle.min.js", e.crossOrigin = "anonymous", 
        e.onload = function() {
            try {
                Sentry.init({
                    dsn: SENTRY_DSN,
                    environment: "producao",
                    release: "nexum@" + (document.title || "app"),
                    sendDefaultPii: !1,
                    tracesSampleRate: 0,
                    beforeSend: function(e) {
                        return e.user && (e.user = {}), e.request && (delete e.request.cookies, delete e.request.headers), 
                        e;
                    }
                }), Sentry.setTag("sistema", location.pathname.split("/").pop() || "index");
            } catch (e) {
                self.__eng && __eng(e);
            }
        }, document.head.appendChild(e);
    }
}();
