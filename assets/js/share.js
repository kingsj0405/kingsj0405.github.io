(function () {
    function copiedLabel() {
        return document.documentElement.lang === "ko" ? "링크 복사됨" : "Link copied";
    }

    function flash(button) {
        var label = button.querySelector("[data-i18n]");
        if (!label || button.dataset.flashing) return;
        var original = label.textContent;
        button.dataset.flashing = "1";
        label.textContent = copiedLabel();
        setTimeout(function () {
            label.textContent = original;
            delete button.dataset.flashing;
        }, 1600);
    }

    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            var area = document.createElement("textarea");
            area.value = text;
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            try {
                document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
            } catch (e) {
                reject(e);
            } finally {
                area.remove();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll("[data-share-url]").forEach(function (button) {
            button.addEventListener("click", function () {
                var url = button.dataset.shareUrl;
                var payload = {
                    title: button.dataset.shareTitle || document.title,
                    text: button.dataset.shareText || "",
                    url: url
                };
                if (navigator.share) {
                    navigator.share(payload).catch(function (err) {
                        if (err && err.name !== "AbortError") {
                            copyText(url).then(function () { flash(button); }).catch(function () {});
                        }
                    });
                } else {
                    copyText(url).then(function () { flash(button); }).catch(function () {
                        window.prompt(payload.title, url);
                    });
                }
            });
        });

        // Section permalinks: update the hash and copy the absolute URL,
        // so a heading click gives a link that can be pasted anywhere.
        document.querySelectorAll(".section-permalink").forEach(function (link) {
            link.addEventListener("click", function () {
                var url = new URL(link.getAttribute("href"), window.location.href).toString();
                copyText(url).catch(function () {});
            });
        });
    });
})();
