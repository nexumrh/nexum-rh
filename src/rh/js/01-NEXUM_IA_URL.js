/* IA do NEXUM RH: as chaves ficam guardadas no servidor (Cloudflare), nunca nesta página. */ var NEXUM_IA_URL = "https://nexumrh.wevellenerrera21.workers.dev";

async function iaFetch(r, o) {
    o = o || {};
    var h = Object.assign({}, o.headers || {});
    delete h.Authorization;
    delete h.authorization;
    if (r === "/ia/groq") {
        var k = (localStorage.getItem("nexum:iaKey") || "").trim();
        if (/^gsk_/.test(k)) {
            h.Authorization = "Bearer " + k;
            return fetch("https://api.groq.com/openai/v1/chat/completions", Object.assign({}, o, {
                headers: h
            }));
        }
    }
    try {
        var u = "undefined" != typeof FB && FB && FB.auth && FB.auth.currentUser;
        if (u) h.Authorization = "Bearer " + await u.getIdToken();
    } catch (e) {
        self.__eng && __eng(e);
    }
    return fetch(NEXUM_IA_URL + r, Object.assign({}, o, {
        headers: h
    }));
}
