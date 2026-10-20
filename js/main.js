
(function ($) {
    "use strict";

    // =========================================
    // SPINNER
    // =========================================

    function spinner() {
        setTimeout(function () {
            if ($("#spinner").length > 0) {
                $("#spinner").removeClass("show");
            }
        }, 1);
    }

    spinner();


    // =========================================
    // WOW.JS ANIMATIONS
    // =========================================

    if (typeof WOW !== "undefined") {
        new WOW().init();
    }


    // =========================================
    // STICKY NAVBAR
    // =========================================

    $(window).on("scroll", function () {
        if ($(this).scrollTop() > 300) {
            $(".sticky-top")
                .addClass("shadow-sm")
                .css("top", "0px");
        } else {
            $(".sticky-top")
                .removeClass("shadow-sm")
                .css("top", "-150px");
        }
    });


    // =========================================
    // BACK TO TOP BUTTON
    // =========================================

    $(window).on("scroll", function () {
        if ($(this).scrollTop() > 300) {
            $(".back-to-top").fadeIn("slow");
        } else {
            $(".back-to-top").fadeOut("slow");
        }
    });

    $(".back-to-top").on("click", function () {
        $("html, body").animate(
            { scrollTop: 0 },
            1500,
            "easeInOutExpo"
        );

        return false;
    });


    // =========================================
    // MODAL VIDEO
    // =========================================

    var videoSrc;

    $(".btn-play").on("click", function () {
        videoSrc = $(this).data("src");
    });

    $("#videoModal").on("shown.bs.modal", function () {
        if (videoSrc) {
            $("#video").attr(
                "src",
                videoSrc +
                (videoSrc.includes("?") ? "&" : "?") +
                "autoplay=1&modestbranding=1&showinfo=0"
            );
        }
    });

    $("#videoModal").on("hide.bs.modal", function () {
        $("#video").attr("src", "");
    });


    // =========================================
    // PRODUCT CAROUSEL
    // =========================================

    if ($.fn.owlCarousel && $(".product-carousel").length) {
        $(".product-carousel").owlCarousel({
            autoplay: true,
            smartSpeed: 1000,
            margin: 25,
            loop: true,
            center: true,
            dots: false,
            nav: true,
            navText: [
                '<i class="bi bi-chevron-left"></i>',
                '<i class="bi bi-chevron-right"></i>'
            ],
            responsive: {
                0: {
                    items: 1
                },
                576: {
                    items: 1
                },
                768: {
                    items: 2
                },
                992: {
                    items: 3
                }
            }
        });
    }


    // =========================================
    // TESTIMONIAL CAROUSEL
    // =========================================

    if ($.fn.owlCarousel && $(".testimonial-carousel").length) {
        $(".testimonial-carousel").owlCarousel({
            autoplay: true,
            smartSpeed: 1000,
            items: 1,
            loop: true,
            dots: true,
            nav: false
        });
    }

})(jQuery);


// =========================================
// AUREVA HERBALS WEBSITE SEARCH
// Desktop + Mobile
// =========================================

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const searchButton = document.getElementById("siteSearchButton");
    const searchOverlay = document.getElementById("siteSearchOverlay");
    const closeSearchButton = document.getElementById("closeSiteSearch");
    const searchInput = document.getElementById("siteSearchInput");
    const clearSearchButton = document.getElementById("clearSiteSearch");
    const searchResults = document.getElementById("siteSearchResults");
    const searchStatus = document.getElementById("siteSearchStatus");

    /*
     * Don't stop other website scripts if search markup
     * hasn't been added to a particular page yet.
     */
    if (
        !searchButton ||
        !searchOverlay ||
        !closeSearchButton ||
        !searchInput ||
        !clearSearchButton ||
        !searchResults ||
        !searchStatus
    ) {
        console.warn(
            "Aureva search: one or more required search elements are missing."
        );
        return;
    }

    // Website pages to include in the search.
    const websitePages = [
        { url: "index.html", name: "Home" },
        { url: "about.html", name: "About" },
        { url: "store.html", name: "Store" },
        { url: "contact.html", name: "Contact" },
        { url: "feature.html", name: "Features" },
        { url: "blog.html", name: "Blog" },
        { url: "testimonial.html", name: "Testimonials" }
    ];

    let pageIndex = [];
    let indexingPromise = null;
    let activeSearchTimer = null;

    // =========================================
    // OPEN SEARCH
    // =========================================

    function openSearch() {
        searchOverlay.classList.add("active");
        searchOverlay.setAttribute("aria-hidden", "false");
        searchButton.setAttribute("aria-expanded", "true");

        document.body.style.overflow = "hidden";

        searchStatus.textContent =
            "Start typing to search the website.";

        window.setTimeout(function () {
            searchInput.focus();
        }, 100);

        buildSearchIndex();
    }

    // =========================================
    // CLOSE SEARCH
    // =========================================

    function closeSearchWindow() {
        searchOverlay.classList.remove("active");
        searchOverlay.setAttribute("aria-hidden", "true");
        searchButton.setAttribute("aria-expanded", "false");

        document.body.style.overflow = "";

        searchInput.value = "";
        clearSearchButton.style.display = "none";
        searchResults.innerHTML = "";

        searchStatus.textContent =
            "Start typing to search the website.";

        if (activeSearchTimer) {
            window.clearTimeout(activeSearchTimer);
            activeSearchTimer = null;
        }
    }

    // =========================================
    // INDEX CURRENT PAGE
    // =========================================

    function indexCurrentPage(index) {
        const clone = document.body.cloneNode(true);

        clone.querySelectorAll(
            "script, style, noscript, #siteSearchOverlay"
        ).forEach(function (element) {
            element.remove();
        });

        const text = (clone.innerText || clone.textContent || "")
            .replace(/\s+/g, " ")
            .trim();

        index.push({
            page: document.title || "Home",
            url: window.location.pathname.split("/").pop() || "index.html",
            title: document.title || "Aureva Herbals",
            text: text
        });
    }

    // =========================================
    // BUILD WEBSITE SEARCH INDEX
    // =========================================

    async function buildSearchIndex() {
        if (indexingPromise) {
            return indexingPromise;
        }

        indexingPromise = (async function () {
            searchStatus.textContent = "Preparing website search...";

            const index = [];

            // Index the current page immediately.
            indexCurrentPage(index);

            // Fetch the remaining website pages.
            const currentPageUrl =
                window.location.pathname.split("/").pop() || "index.html";

            for (const page of websitePages) {
                if (page.url === currentPageUrl) {
                    continue;
                }

                try {
                    const response = await fetch(page.url);

                    if (!response.ok) {
                        console.warn(
                            "Aureva search: could not load " + page.url
                        );
                        continue;
                    }

                    const html = await response.text();
                    const parser = new DOMParser();
                    const parsedPage = parser.parseFromString(
                        html,
                        "text/html"
                    );

                    parsedPage.querySelectorAll(
                        "script, style, noscript"
                    ).forEach(function (element) {
                        element.remove();
                    });

                    const bodyText = parsedPage.body
                        ? (
                            parsedPage.body.innerText ||
                            parsedPage.body.textContent ||
                            ""
                        )
                        : "";

                    const cleanText = bodyText
                        .replace(/\s+/g, " ")
                        .trim();

                    if (cleanText) {
                        index.push({
                            page: page.name,
                            url: page.url,
                            title: parsedPage.title || page.name,
                            text: cleanText
                        });
                    }
                } catch (error) {
                    console.warn(
                        "Aureva search: error indexing " + page.url,
                        error
                    );
                }
            }

            pageIndex = index;

            searchStatus.textContent =
                "Search products, pages, tea types and information.";

            return pageIndex;
        })();

        try {
            return await indexingPromise;
        } catch (error) {
            indexingPromise = null;
            throw error;
        }
    }

    // =========================================
    // ESCAPE HTML
    // =========================================

    function escapeHTML(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // =========================================
    // HIGHLIGHT SEARCH TERMS
    // =========================================

    function highlightText(text, query) {
        const safeText = escapeHTML(text);

        const words = query
            .split(/\s+/)
            .filter(Boolean)
            .map(function (word) {
                return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            });

        if (!words.length) {
            return safeText;
        }

        const regex = new RegExp(
            "(" + words.join("|") + ")",
            "gi"
        );

        return safeText.replace(regex, "<mark>$1</mark>");
    }

    // =========================================
    // CREATE SEARCH SNIPPET
    // =========================================

    function createSnippet(text, query) {
        const lowerText = text.toLowerCase();

        const queryWords = query
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        let position = -1;

        for (const word of queryWords) {
            const found = lowerText.indexOf(word);

            if (found !== -1) {
                position = found;
                break;
            }
        }

        if (position === -1) {
            return text.substring(0, 180) +
                (text.length > 180 ? "..." : "");
        }

        const start = Math.max(0, position - 80);
        const end = Math.min(
            text.length,
            position + query.length + 120
        );

        let snippet = text.substring(start, end);

        if (start > 0) {
            snippet = "..." + snippet;
        }

        if (end < text.length) {
            snippet += "...";
        }

        return snippet;
    }

    // =========================================
    // PERFORM SEARCH
    // =========================================

    async function performSearch() {
        const query = searchInput.value.trim();

        clearSearchButton.style.display =
            query.length > 0 ? "inline-block" : "none";

        if (!query) {
            searchResults.innerHTML = "";
            searchStatus.textContent =
                "Start typing to search the website.";
            return;
        }

        searchStatus.textContent = "Searching website...";

        try {
            await buildSearchIndex();
        } catch (error) {
            searchStatus.textContent =
                "Search could not load. Please try again.";
            return;
        }

        // The user may have changed the query while indexing.
        const currentQuery = searchInput.value.trim();

        if (!currentQuery) {
            searchResults.innerHTML = "";
            searchStatus.textContent =
                "Start typing to search the website.";
            return;
        }

        const queryWords = currentQuery
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        const results = pageIndex
            .map(function (item) {
                const title = item.title.toLowerCase();
                const searchableText =
                    (item.title + " " + item.text).toLowerCase();

                let score = 0;

                queryWords.forEach(function (word) {
                    if (searchableText.includes(word)) {
                        score += 1;
                    }

                    if (title.includes(word)) {
                        score += 3;
                    }
                });

                return {
                    ...item,
                    score: score
                };
            })
            .filter(function (item) {
                return item.score > 0;
            })
            .sort(function (a, b) {
                return b.score - a.score;
            });

        if (!results.length) {
            searchStatus.textContent = "No results found.";

            searchResults.innerHTML = `
                <div class="site-search-no-results">
                    <i class="bi bi-search" aria-hidden="true"></i>
                    <h5>No results found</h5>
                    <p>We couldn't find anything matching
                    "<strong>${escapeHTML(currentQuery)}</strong>".</p>
                </div>
            `;

            return;
        }

        searchStatus.textContent =
            results.length +
            (results.length === 1
                ? " result found."
                : " results found.");

        searchResults.innerHTML = results
            .slice(0, 20)
            .map(function (item) {
                const snippet = createSnippet(
                    item.text,
                    currentQuery
                );

                return `
                    <a href="${escapeHTML(item.url)}"
                       class="site-search-result">
                        <div class="site-search-result-title">
                            ${highlightText(item.title, currentQuery)}
                        </div>
                        <div class="site-search-result-page">
                            ${escapeHTML(item.page)}
                        </div>
                        <div class="site-search-result-snippet">
                            ${highlightText(snippet, currentQuery)}
                        </div>
                    </a>
                `;
            })
            .join("");
    }

    // =========================================
    // SEARCH EVENTS
    // =========================================

    searchButton.addEventListener("click", function (event) {
        event.preventDefault();
        openSearch();
    });

    closeSearchButton.addEventListener("click", function (event) {
        event.preventDefault();
        closeSearchWindow();
    });

    searchInput.addEventListener("input", function () {
        if (activeSearchTimer) {
            window.clearTimeout(activeSearchTimer);
        }

        activeSearchTimer = window.setTimeout(function () {
            activeSearchTimer = null;
            performSearch();
        }, 150);
    });

    clearSearchButton.addEventListener("click", function (event) {
        event.preventDefault();

        searchInput.value = "";
        clearSearchButton.style.display = "none";
        searchResults.innerHTML = "";

        searchStatus.textContent =
            "Start typing to search the website.";

        searchInput.focus();
    });

    // Close when the user taps the dark overlay background.
    searchOverlay.addEventListener("click", function (event) {
        if (event.target === searchOverlay) {
            closeSearchWindow();
        }
    });

    // Close with Escape.
    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            searchOverlay.classList.contains("active")
        ) {
            closeSearchWindow();
        }
    });

    // Initial accessibility state.
    searchButton.setAttribute("aria-expanded", "false");
    searchOverlay.setAttribute("aria-hidden", "true");
});

