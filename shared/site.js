'use strict';
// Language switching for pages outside the home page. Shares the home page's saved choice.
window.siteLang = 'es';
try { const s = localStorage.getItem('hoi-v2-language'); if (s === 'en' || s === 'es') window.siteLang = s; } catch (e) {}
function applyLanguage() {
    document.documentElement.lang = siteLang;
    document.querySelectorAll('[data-es]').forEach(el => {
        el.dataset.en ??= el.textContent;
        el.textContent = siteLang === 'es' ? el.dataset.es : el.dataset.en;
    });
    document.getElementById('language-toggle').textContent = siteLang === 'es' ? 'EN' : 'ES';
    document.dispatchEvent(new Event('languagechange'));
}
document.getElementById('language-toggle').addEventListener('click', () => {
    siteLang = siteLang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('hoi-v2-language', siteLang); } catch (e) {}
    applyLanguage();
});
applyLanguage();
