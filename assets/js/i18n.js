(function () {
    var STORAGE_KEY = "preferred-language";
    var THEME_KEY = "preferred-theme";
    var QUERY_KEY = "lang";
    var SUPPORTED_LANGUAGES = ["ko", "en"];
    var ASSET_VERSION = "20261229-noviews";
    var SITE_META = {
        createdYear: 2020,
        updatedIso: "2026-12-29T02:55:00+09:00"
    };
    var BIBTEX = {
        kexaone2: "@article{lgai2026kexaone2,\n  title={K-EXAONE 2.0 Technical Report},\n  author={{LG AI Research}},\n  journal={arXiv preprint arXiv:2608.04505},\n  year={2026}\n}",
        exaone45: "@article{lgai2026exaone45,\n  title={EXAONE 4.5 Technical Report},\n  author={{LG AI Research}},\n  journal={arXiv preprint arXiv:2604.08644},\n  year={2026}\n}",
        kexaone: "@article{lgai2026kexaone,\n  title={K-EXAONE Technical Report},\n  author={{LG AI Research}},\n  journal={arXiv preprint arXiv:2601.01739},\n  year={2026}\n}",
        kiriko: "@inproceedings{jung2027kiriko,\n  title={Kiriko: Compiling Shell Scripts for Policy-Constrained Execution},\n  author={Jung, Kiung and Jang, Jisoo and Lee, Yongju and Yang, Sejong and Ro, Won Woo and Song, Dokyung and Park, Yongjun},\n  booktitle={IEEE/ACM International Symposium on Code Generation and Optimization (CGO)},\n  year={2027}\n}",
        onlinesam3d: "@inproceedings{bang2026online,\n  title={Online Open-Vocabulary 3D Segmentation by Separating Recognition from Association},\n  author={Bang, Jaehun and Lee, Junhee and Park, Sungjune and Yang, Sejong and Joo, Kyungdon},\n  booktitle={NeurIPS Workshops (VLM4RWD \\& ESR)},\n  year={2026}\n}",
        watermark: "@inproceedings{choi2025watermark,\n  title={Visual Fidelity vs. Robustness: Trade-Off Analysis of Image Adversarial Watermark Mitigated by SSIM Loss},\n  author={Choi, Jiwoo and Kim, Jinwoo and Yang, Sejong and Kim, Seon Joo},\n  booktitle={ICLR Workshop on GenAI Watermarking},\n  year={2025}\n}",
        ifmdm: "@article{yang2024ifmdm,\n  title={IF-MDM: Implicit Face Motion Diffusion Model for High-Fidelity Realtime Talking Head Generation},\n  author={Yang, Sejong and Oh, Seoung Wug and Zhou, Yang and Kim, Seon Joo},\n  journal={arXiv preprint arXiv:2412.04000},\n  year={2024}\n}",
        dife: "@inproceedings{yang2022dife,\n  title={Dense Interspecies Face Embedding},\n  author={Yang, Sejong and Jeon, Subin and Nam, Seonghyeon and Kim, Seon Joo},\n  booktitle={Advances in Neural Information Processing Systems (NeurIPS)},\n  year={2022}\n}",
        srflow: "@inproceedings{jo2021srflowda,\n  title={SRFlow-DA: Super-Resolution Using Normalizing Flow with Deep Convolutional Block},\n  author={Jo, Younghyun and Yang, Sejong and Kim, Seon Joo},\n  booktitle={CVPR Workshops},\n  year={2021}\n}",
        esr: "@inproceedings{jo2020esr,\n  title={Investigating Loss Functions for Extreme Super-Resolution},\n  author={Jo, Younghyun and Yang, Sejong and Kim, Seon Joo},\n  booktitle={CVPR Workshops},\n  year={2020}\n}"
    };
    var currentDictionary = null;

    function revealPage() {
        document.documentElement.removeAttribute("data-i18n-pending");
    }

    function detectPreferredLanguage() {
        try {
            var saved = window.localStorage.getItem(STORAGE_KEY);
            if (SUPPORTED_LANGUAGES.indexOf(saved) !== -1) {
                return saved;
            }
        } catch (e) {}

        return navigator.language && navigator.language.toLowerCase().indexOf("ko") === 0 ? "ko" : "en";
    }

    function getLanguageFromUrl() {
        var params = new URLSearchParams(window.location.search);
        var value = params.get(QUERY_KEY);
        return SUPPORTED_LANGUAGES.indexOf(value) !== -1 ? value : null;
    }

    function resolveLanguage() {
        return getLanguageFromUrl() || detectPreferredLanguage();
    }

    function updateLanguageUrl(language) {
        var url = new URL(window.location.href);
        url.searchParams.set(QUERY_KEY, language);
        window.history.replaceState({}, "", url.toString());
    }

    function getNestedValue(dictionary, key) {
        return key.split(".").reduce(function (value, token) {
            if (!value || typeof value !== "object") {
                return null;
            }
            return value[token];
        }, dictionary);
    }

    function applyTheme(theme) {
        var next = theme === "dark" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", next);
        try {
            window.localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
        document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
            btn.textContent = next === "dark" ? "LIGHT" : "DARK";
            btn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
        });
    }

    function initThemeToggle() {
        var saved = "light";
        try {
            var v = window.localStorage.getItem(THEME_KEY);
            if (v === "dark" || v === "light") {
                saved = v;
            }
        } catch (e) {}
        applyTheme(saved);

        document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var current = document.documentElement.getAttribute("data-theme");
                applyTheme(current === "dark" ? "light" : "dark");
            });
        });
    }

    function initBibtexButtons() {
        document.querySelectorAll("[data-bibtex]").forEach(function (btn) {
            var key = btn.getAttribute("data-bibtex");
            var entry = BIBTEX[key];
            if (!entry) {
                return;
            }
            btn.addEventListener("click", function () {
                var container = btn.closest(".pub");
                if (!container) {
                    return;
                }
                var existing = container.querySelector(".bibtex-box");
                if (existing) {
                    existing.remove();
                    btn.setAttribute("aria-expanded", "false");
                    return;
                }

                var box = document.createElement("div");
                box.className = "bibtex-box";

                var copyBtn = document.createElement("button");
                copyBtn.type = "button";
                copyBtn.className = "bibtex-copy";
                copyBtn.textContent = "Copy";
                copyBtn.addEventListener("click", function () {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(entry).then(function () {
                            copyBtn.textContent = "Copied";
                            setTimeout(function () {
                                copyBtn.textContent = "Copy";
                            }, 1400);
                        });
                    }
                });

                var pre = document.createElement("pre");
                pre.textContent = entry;

                box.appendChild(copyBtn);
                box.appendChild(pre);
                var linksRow = btn.closest(".pub-links-row") || btn.parentElement;
                linksRow.insertAdjacentElement("afterend", box);
                btn.setAttribute("aria-expanded", "true");
            });
        });
    }

    function applyTranslations(dictionary) {
        currentDictionary = dictionary;
        document.documentElement.lang = dictionary.lang || "en";

        document.querySelectorAll("[data-i18n]").forEach(function (node) {
            var value = getNestedValue(dictionary, node.dataset.i18n);
            if (typeof value === "string") {
                node.textContent = value;
            }
        });

        document.querySelectorAll("[data-i18n-html]").forEach(function (node) {
            var value = getNestedValue(dictionary, node.dataset.i18nHtml);
            if (typeof value === "string") {
                node.innerHTML = value;
            }
        });

        var page = document.body.dataset.page;
        if (page) {
            var title = getNestedValue(dictionary, page + ".meta.title");
            var ogTitle = getNestedValue(dictionary, page + ".meta.ogTitle");
            var description = getNestedValue(dictionary, page + ".meta.description");

            if (title) {
                document.title = title;
            }
            if (ogTitle) {
                var ogTitleMeta = document.getElementById("meta-og-title");
                if (ogTitleMeta) {
                    ogTitleMeta.setAttribute("content", ogTitle);
                }
            }
            if (description) {
                var descriptionMeta = document.getElementById("meta-description");
                if (descriptionMeta) {
                    descriptionMeta.setAttribute("content", description);
                }
            }
        }

        updateFooter(dictionary);
        updateLanguageSwitcher(dictionary.lang || "en");
        updateLocalizedLinks(dictionary.lang || "en");
        revealPage();
        restoreHashPosition();
    }

    function restoreHashPosition() {
        if (!window.location.hash) {
            return;
        }
        var targetId = decodeURIComponent(window.location.hash.slice(1));
        var target = document.getElementById(targetId);
        if (!target) {
            return;
        }
        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                target.scrollIntoView({ block: "start" });
            });
        });
    }

    function updateLanguageSwitcher(activeLanguage) {
        document.querySelectorAll("[data-lang-switch]").forEach(function (button) {
            var isActive = button.dataset.langSwitch === activeLanguage;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
    }

    function updateLocalizedLinks(language) {
        var explicitLang = getLanguageFromUrl();
        document.querySelectorAll("[data-localized-link]").forEach(function (link) {
            var href = link.getAttribute("href");
            if (!href || href.indexOf("http") === 0) {
                return;
            }
            var url = new URL(href, window.location.origin);
            if (explicitLang) {
                url.searchParams.set(QUERY_KEY, language);
            } else {
                url.searchParams.delete(QUERY_KEY);
            }
            link.setAttribute("href", url.pathname + url.search + url.hash);
        });
    }

    function formatLastUpdated(dateString, language) {
        var locale = language === "ko" ? "ko-KR" : "en-US";
        return new Date(dateString).toLocaleString(locale, {
            timeZone: "Asia/Seoul",
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function updateFooter(dictionary) {
        var startYearNode = document.getElementById("cr_from");
        if (startYearNode) {
            startYearNode.textContent = String(SITE_META.createdYear);
        }

        var yearNode = document.getElementById("cr_end");
        if (yearNode) {
            yearNode.textContent = String(new Date().getUTCFullYear());
        }

        var titleNode = document.getElementById("cr_title");
        if (titleNode) {
            titleNode.textContent = document.title;
        }

        var lastUpdatedNode = document.getElementById("last_update");
        if (lastUpdatedNode && SITE_META.updatedIso) {
            var label = getNestedValue(dictionary, "common.footer.lastUpdated") || "Last updated";
            lastUpdatedNode.textContent = label + ": " + formatLastUpdated(SITE_META.updatedIso, dictionary.lang || "en");
        }
    }

    function initEmailToggle(dictionary) {
        var button = document.getElementById("iemail");
        var email = document.getElementById("demail");
        if (!button || !email) {
            return;
        }

        var shown = email.dataset.shown === "true";
        button.addEventListener("click", function () {
            shown = !shown;
            email.dataset.shown = shown ? "true" : "false";
            email.textContent = shown ? "angelo.yang@lgresearch.ai" : "";
            email.style.opacity = shown ? "1" : "0";
            var key = shown ? "home.hero.hideEmail" : "home.hero.showEmail";
            var label = getNestedValue(currentDictionary || dictionary, key);
            if (label) {
                button.textContent = label;
            }
        });
    }

    function attachLanguageSwitcher() {
        document.querySelectorAll("[data-lang-switch]").forEach(function (button) {
            button.addEventListener("click", function () {
                var nextLanguage = button.dataset.langSwitch;
                if (SUPPORTED_LANGUAGES.indexOf(nextLanguage) === -1) {
                    return;
                }
                try {
                    window.localStorage.setItem(STORAGE_KEY, nextLanguage);
                } catch (e) {}
                updateLanguageUrl(nextLanguage);
                boot(nextLanguage);
            });
        });
    }

    function boot(language) {
        fetch("/assets/i18n/" + language + ".json?v=" + ASSET_VERSION)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Failed to load i18n dictionary: " + response.status);
                }
                return response.json();
            })
            .then(function (dictionary) {
                applyTranslations(dictionary);
                var button = document.getElementById("iemail");
                var email = document.getElementById("demail");
                if (button && email && email.dataset.shown === "true") {
                    button.textContent = getNestedValue(dictionary, "home.hero.hideEmail") || button.textContent;
                }
            })
            .catch(function () {
                revealPage();
                updateFooter({ lang: language });
            });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initThemeToggle();
        initBibtexButtons();
        attachLanguageSwitcher();
        initEmailToggle({
            home: {
                hero: {
                    showEmail: "Show Email",
                    hideEmail: "Hide Email"
                }
            }
        });
        var language = resolveLanguage();
        try {
            window.localStorage.setItem(STORAGE_KEY, language);
        } catch (e) {}
        boot(language);
        window.addEventListener("load", restoreHashPosition, { once: true });
    });
}());
