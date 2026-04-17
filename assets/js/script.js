jQuery(function ($) {
    initAnimate();
    initSidebar();
    initSidebarDropdown();
    initNavLink();
    initCounterCount();
    initHeaderScroll();
    initCatalogReturnHistory();
    initPaginationScrollTop();
    initProductGallery();
    initPendulumImageLayout();
});

/* =====================
   Animate on Scroll �������أ�https://www.bootstrapmb.com 
===================== */
function initAnimate() {
    var $elements = $('[data-animate]');

    var observer = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                var $el = $(entry.target);
                var delay = $el.attr('data-delay') || 0;

                setTimeout(function () {
                    $el.addClass($el.attr('data-animate'));
                    $el.css('opacity', 1);
                    observer.unobserve(entry.target);
                }, delay);
            }
        });
    }, { threshold: 0.1 });

    $elements.each(function () {
        observer.observe(this);
    });
}

/* =====================
   Sidebar
===================== */
function initSidebar() {
    var $sidebar = $('.sidebar');
    var $overlay = $('.sidebar-overlay');

    $(document).on('click', '.nav-btn', function () {
        $overlay.addClass('active');
        setTimeout(function () {
            $sidebar.addClass('active');
        }, 200);
    });

    $(document).on('click', '.close-btn, .sidebar-overlay', function () {
        $sidebar.removeClass('active');
        setTimeout(function () {
            $overlay.removeClass('active');
        }, 200);
    });
}

/* =====================
   Sidebar Dropdown
===================== */
function initSidebarDropdown() {
    $(document).on('click', '.sidebar-dropdown-btn', function () {
        var $dropdownMenu = $(this)
            .parent()
            .next('.sidebar-dropdown-menu');

        var isOpen = $dropdownMenu.hasClass('active');

        $('.sidebar-dropdown-menu').not($dropdownMenu).removeClass('active');
        $dropdownMenu.toggleClass('active', !isOpen);
    });
}

/* =====================
   Counter
===================== */
function initCounterCount() {
    var $counters = $('.counter');

    function formatCount(num) {
        if (num >= 1000000)
            return (num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 1) + 'M';
        if (num >= 1000)
            return (num / 1000).toFixed(num % 1000 === 0 ? 0 : 1) + 'K';
        return num;
    }

    function updateCount($counter) {
        var target = $counter.data('target');
        var current = $counter.data('current') || 0;

        var duration = 1500;
        var steps = 30;
        var increment = Math.max(1, Math.ceil(target / steps));

        var nextCount = Math.min(target, current + increment);
        $counter.data('current', nextCount);
        $counter.text(formatCount(nextCount));

        if (nextCount < target) {
            setTimeout(function () {
                updateCount($counter);
            }, duration / steps);
        }
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting && !$(entry.target).data('counted')) {
                var $counter = $(entry.target);
                $counter.data('counted', true);
                updateCount($counter);
            }
        });
    }, { threshold: 0.5 });

    $counters.each(function () {
        $(this).data({
            counted: false,
            current: 0
        });
        observer.observe(this);
    });
}

/* =====================
   Active Nav Link
===================== */
function initNavLink() {
    var $navLinks = $('.navbar-nav .nav-link');

    // Set active on click
    $navLinks.on('click', function () {
        $navLinks.removeClass('active');
        $(this).addClass('active');
    });

    // Scroll spy using IntersectionObserver
    var sections = [];
    $navLinks.each(function () {
        var href = $(this).attr('href');
        if (href && href.startsWith('#')) {
            var $section = $(href);
            if ($section.length) {
                sections.push({ link: this, section: $section[0] });
            }
        }
    });

    if (sections.length === 0) return;

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                var targetId = '#' + entry.target.id;
                $navLinks.removeClass('active');
                $navLinks.filter('[href="' + targetId + '"]').addClass('active');
            }
        });
    }, {
        threshold: 0,
        rootMargin: '-40% 0px -55% 0px'
    });

    sections.forEach(function (item) {
        observer.observe(item.section);
    });
}

/* =====================
   Header Scroll
===================== */
function initHeaderScroll() {
    var $header = $('.header-container');
    var scrollThreshold = 50;

    function handleScroll() {
        $header.toggleClass('scrolled', $(window).scrollTop() > scrollThreshold);
    }

    handleScroll();
    $(window).on('scroll', handleScroll);
}

/* =====================
   Catalog Return History
===================== */
function initCatalogReturnHistory() {
    var stateKey = 'catalogReturnState';

    function isBackForwardNavigation(event) {
        if (event && event.persisted) return true;
        if (!window.performance || typeof window.performance.getEntriesByType !== 'function') return false;

        var entries = window.performance.getEntriesByType('navigation');
        if (!entries || !entries.length) return false;

        return entries[0].type === 'back_forward';
    }

    function readState() {
        try {
            var raw = window.sessionStorage.getItem(stateKey);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    function writeState(state) {
        try {
            window.sessionStorage.setItem(stateKey, JSON.stringify(state));
        } catch (error) {
            // Ignore storage failures.
        }
    }

    function clearState() {
        try {
            window.sessionStorage.removeItem(stateKey);
        } catch (error) {
            // Ignore storage failures.
        }
    }

    function getActivePageNumber(pager) {
        if (!pager) return 1;

        var active = pager.querySelector('.wall-page-btn.active');
        if (!active) return 1;

        var page = parseInt((active.textContent || '').trim(), 10);
        return Number.isFinite(page) ? page : 1;
    }

    function getCategoryLinkData(link) {
        if (!link) return null;

        var href = link.getAttribute('href');
        if (!href || href.charAt(0) === '#') return null;
        if (/^(mailto:|tel:|javascript:)/i.test(href)) return null;

        var url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return null;
        if (!/\.html?$/i.test(url.pathname)) return null;

        var card = link.closest('.wall-product-card');
        if (!card) return null;

        return {
            href: url.pathname,
            card: card
        };
    }

    function revealStoredCard(state) {
        var grid = document.getElementById('wall-products-grid');
        if (!grid) return;

        var cards = Array.prototype.slice.call(grid.querySelectorAll('.wall-product-card'));
        if (!cards.length) return;

        var targetCard = null;
        cards.forEach(function (card) {
            if (targetCard) return;
            var links = card.querySelectorAll('.wall-product-image-link, .wall-product-title-link');
            Array.prototype.forEach.call(links, function (link) {
                if (targetCard) return;
                var info = getCategoryLinkData(link);
                if (info && info.href === state.productPath) {
                    targetCard = card;
                }
            });
        });

        if (!targetCard) return;

        var pager = document.getElementById('wall-pagination');
        if (!pager || targetCard.style.display !== 'none') return;

        var numericButtons = Array.prototype.slice.call(pager.querySelectorAll('.wall-page-btn')).filter(function (btn) {
            return /^\d+$/.test((btn.textContent || '').trim());
        });

        if (!numericButtons.length) return;

        var desiredPage = state.pageNumber;
        if (!Number.isFinite(desiredPage) || desiredPage < 1) {
            var cardIndex = Number.isFinite(state.cardIndex) ? state.cardIndex : cards.indexOf(targetCard);
            var itemsPerPage = Math.max(1, Math.ceil(cards.length / numericButtons.length));
            desiredPage = Math.floor(cardIndex / itemsPerPage) + 1;
        }

        if (numericButtons[desiredPage - 1]) {
            numericButtons[desiredPage - 1].click();
        }
    }

    function restoreCategoryState(event) {
        var state = readState();
        if (!state) return;
        if (state.pagePath !== window.location.pathname) return;
        if (!isBackForwardNavigation(event)) return;
        if (Date.now() - state.savedAt > 1800000) {
            clearState();
            return;
        }

        var attempts = 0;

        function applyRestore() {
            attempts += 1;
            revealStoredCard(state);
            window.scrollTo(state.scrollX || 0, state.scrollY || 0);

            if (attempts < 8 && Math.abs(window.scrollY - (state.scrollY || 0)) > 4) {
                window.requestAnimationFrame(applyRestore);
                return;
            }

            clearState();
        }

        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(applyRestore);
        });
    }

    document.addEventListener('click', function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        var link = event.target.closest('.wall-product-image-link, .wall-product-title-link');
        var info = getCategoryLinkData(link);
        if (!info) return;

        var grid = document.getElementById('wall-products-grid');
        var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.wall-product-card')) : [];
        var pager = document.getElementById('wall-pagination');

        writeState({
            pagePath: window.location.pathname,
            productPath: info.href,
            scrollX: window.pageXOffset || window.scrollX || 0,
            scrollY: window.pageYOffset || window.scrollY || 0,
            pageNumber: getActivePageNumber(pager),
            cardIndex: cards.indexOf(info.card),
            savedAt: Date.now()
        });
    }, true);

    window.addEventListener('pageshow', restoreCategoryState);
}

/* =====================
   Pagination Scroll Top
===================== */
function initPaginationScrollTop() {
    function scrollToFirstVisibleCard(section) {
        var scope = section || document;
        var grid = scope.querySelector('#wall-products-grid, .wall-products-grid');
        if (!grid) return;

        var cards = Array.prototype.slice.call(grid.querySelectorAll('.wall-product-card'));
        if (!cards.length) return;

        var firstVisibleCard = null;
        cards.some(function (card) {
            if (window.getComputedStyle(card).display === 'none') return false;
            firstVisibleCard = card;
            return true;
        });

        if (!firstVisibleCard) return;

        var header = document.querySelector('.header-container.scrolled .header-navbar-fixed') || document.querySelector('.header-navbar-fixed');
        var headerHeight = header ? header.offsetHeight : 0;
        var cardTop = firstVisibleCard.getBoundingClientRect().top + (window.pageYOffset || window.scrollY || 0);
        var targetTop = Math.max(cardTop - headerHeight - 16, 0);
        var docEl = document.documentElement;
        var body = document.body;
        var previousDocScrollBehavior = docEl ? docEl.style.scrollBehavior : '';
        var previousBodyScrollBehavior = body ? body.style.scrollBehavior : '';

        if (docEl) docEl.style.scrollBehavior = 'auto';
        if (body) body.style.scrollBehavior = 'auto';

        window.scrollTo(0, targetTop);

        window.requestAnimationFrame(function () {
            if (docEl) docEl.style.scrollBehavior = previousDocScrollBehavior;
            if (body) body.style.scrollBehavior = previousBodyScrollBehavior;
        });
    }

    document.addEventListener('click', function (event) {
        var button = event.target.closest('.wall-page-btn');
        if (!button) return;
        if (event.isTrusted === false) return;
        if (button.closest('[data-local-pagination="true"]')) return;

        var section = button.closest('.wall-products-section');

        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                scrollToFirstVisibleCard(section);
            });
        });
    }, true);
}

/* =====================
   Product Gallery
===================== */
function initProductGallery() {
    var galleries = document.querySelectorAll('.product-showcase-media');
    if (!galleries.length) return;

    function normalizeColorToken(input) {
        var value = (input || '').toLowerCase().trim();
        if (!value) return 'black';
        if (value.indexOf('white/black') >= 0 || value.indexOf('white black') >= 0 || value.indexOf('black/white') >= 0 || value.indexOf('black white') >= 0) return 'white-black';
        if (value.indexOf('natural aluminum') >= 0) return 'natural-aluminum';
        if (value.indexOf('silver') >= 0 || value.indexOf('aluminum') >= 0 || value.indexOf('aluminium') >= 0) return 'silver';
        if (value.indexOf('white') >= 0) return 'white';
        if (value.indexOf('champagne') >= 0) return 'champagne';
        if (value.indexOf('gold') >= 0) return 'gold';
        if (value.indexOf('walnut') >= 0) return 'walnut';
        if (value.indexOf('frosted glass natural color') >= 0) return 'frosted-glass-natural';
        if (value.indexOf('transfer print wood color') >= 0) return 'transfer-print-wood';
        if (value.indexOf('light brown wood') >= 0) return 'light-brown-wood';
        if (value.indexOf('dark brown wood') >= 0) return 'dark-brown-wood';
        if (value.indexOf('red brown wood') >= 0) return 'red-brown-wood';
        if (value.indexOf('natural wood') >= 0 || value.indexOf('wood color') >= 0 || value.indexOf(' wood') >= 0 || value.indexOf('wood ') === 0 || value.indexOf('sanded') >= 0 || value.indexOf('print') >= 0) return 'natural-wood';
        if (value.indexOf('taupe') >= 0) return 'taupe';
        if (value.indexOf('charcoal gray') >= 0 || value.indexOf('charcoal grey') >= 0) return 'charcoal-gray';
        if (value.indexOf('dark teal') >= 0 || value.indexOf('teal') >= 0) return 'dark-teal';
        if (value.indexOf('pastel green') >= 0 || value.indexOf('light mint') >= 0) return 'pastel-green';
        if (value.indexOf('mint') >= 0) return 'mint-green';
        if (value.indexOf('sage green') >= 0 || value.indexOf('sage') >= 0) return 'sage-green';
        if (value.indexOf('light green') >= 0) return 'light-green';
        if (value.indexOf('bright green') >= 0) return 'bright-green';
        if (value.indexOf('pale blue') >= 0) return 'pale-blue';
        if (value.indexOf('sapphire blue') >= 0) return 'sapphire-blue';
        if (value.indexOf('burgundy purple') >= 0 || value.indexOf('wine purple') >= 0 || value.indexOf('burgundy') >= 0 || value.indexOf('wine') >= 0) return 'burgundy-purple';
        if (value.indexOf('red brown') >= 0) return 'red-brown';
        if (value.indexOf('dark brown') >= 0) return 'dark-brown';
        if (value.indexOf('light brown') >= 0) return 'light-brown';
        if (value.indexOf('brown') >= 0 || value.indexOf('coffee') >= 0) return 'brown';
        if (value.indexOf('gray') >= 0 || value.indexOf('grey') >= 0) return 'gray';
        if (value.indexOf('green') >= 0) return 'green';
        if (value.indexOf('blue') >= 0) return 'blue';
        if (value.indexOf('red') >= 0) return 'red';
        if (value.indexOf('purple') >= 0) return 'purple';
        if (value.indexOf('pastel yellow') >= 0 || value.indexOf('beige yellow') >= 0) return 'pastel-yellow';
        if (value.indexOf('yellow') >= 0) return 'yellow';
        if (value.indexOf('beige') >= 0) return 'beige';
        return 'black';
    }

    function collectColorSpecs(gallery, mainAlt) {
        var specs = [];
        var seen = {};
        var layout = gallery.closest('.product-showcase-layout');
        if (layout) {
            var rows = layout.querySelectorAll('.accordion-colour-table tr');
            rows.forEach(function (row) {
                var cells = row.querySelectorAll('td');
                if (!cells.length) return;
                var sku = (cells[0] && cells[0].textContent ? cells[0].textContent : '').trim();
                var color = (cells[cells.length - 1] && cells[cells.length - 1].textContent ? cells[cells.length - 1].textContent : '').trim();
                if (!color || color === '.') return;
                var key = (sku + '|' + color).toLowerCase();
                if (seen[key]) return;
                seen[key] = true;
                specs.push({
                    sku: sku,
                    color: color,
                    token: normalizeColorToken(color)
                });
            });

            if (!specs.length) {
                var selectedValue = '';
                var labels = layout.querySelectorAll('.product-meta-row .meta-label');
                labels.forEach(function (labelEl) {
                    var text = (labelEl.textContent || '').toLowerCase();
                    if (text.indexOf('selected color') >= 0) {
                        var next = labelEl.nextElementSibling;
                        if (next && next.classList.contains('meta-value')) {
                            selectedValue = (next.textContent || '').trim();
                        }
                    }
                });
                if (selectedValue) {
                    specs.push({
                        sku: '',
                        color: selectedValue,
                        token: normalizeColorToken(selectedValue)
                    });
                }
            }
        }

        if (!specs.length) {
            var fallbackColor = 'Black';
            var loweredAlt = (mainAlt || '').toLowerCase();
            if (loweredAlt.indexOf('silver') >= 0) fallbackColor = 'Silver';
            else if (loweredAlt.indexOf('white') >= 0) fallbackColor = 'White';
            else if (loweredAlt.indexOf('gold') >= 0) fallbackColor = 'Gold';
            else if (loweredAlt.indexOf('walnut') >= 0 || loweredAlt.indexOf('oak') >= 0 || loweredAlt.indexOf('wood') >= 0 || loweredAlt.indexOf('brown') >= 0) fallbackColor = 'Walnut';
            specs.push({
                sku: '',
                color: fallbackColor,
                token: normalizeColorToken(fallbackColor)
            });
        }

        return specs;
    }

    galleries.forEach(function (gallery) {
        gallery.classList.add('product-gallery');

        var imageContainer = gallery.querySelector('.product-showcase-image');
        if (!imageContainer) return;

        var allImgs = Array.prototype.slice.call(gallery.querySelectorAll('.image-container img'));
        var sourceSet = {};
        var imageSources = [];
        allImgs.forEach(function (img) {
            var src = img.getAttribute('src');
            if (!src || sourceSet[src]) return;
            sourceSet[src] = true;
            imageSources.push(src);
        });

        var extraContainers = Array.prototype.slice.call(gallery.querySelectorAll('.image-container'));
        extraContainers.forEach(function (el, idx) {
            if (idx > 0) el.style.display = 'none';
        });

        var main = gallery.querySelector('.product-gallery-main');
        if (!main) {
            main = imageContainer.querySelector('img');
            if (main) main.classList.add('product-gallery-main');
        }
        if (!main) return;

        var thumbsWrap = gallery.querySelector('.product-gallery-thumbs');
        if (!thumbsWrap) {
            thumbsWrap = document.createElement('div');
            thumbsWrap.className = 'product-gallery-thumbs';
            thumbsWrap.setAttribute('aria-label', 'Product detail thumbnails');
            imageContainer.insertAdjacentElement('afterend', thumbsWrap);
        }

        var swatchWrap = gallery.querySelector('.product-color-swatches');
        if (!swatchWrap) {
            swatchWrap = document.createElement('div');
            swatchWrap.className = 'product-color-swatches';
            swatchWrap.setAttribute('aria-label', 'Product color options');
            thumbsWrap.insertAdjacentElement('afterend', swatchWrap);
        }

        var swatchButtons = Array.prototype.slice.call(gallery.querySelectorAll('.product-color-btn'));
        if (swatchButtons.length === 0) {
            var specs = collectColorSpecs(gallery, main.getAttribute('alt') || '');
            specs.forEach(function (spec, idx) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'product-color-btn' + (idx === 0 ? ' active' : '');
                btn.setAttribute('data-color', spec.token);
                btn.setAttribute('aria-label', spec.color);
                if (spec.sku) btn.setAttribute('data-product-no', spec.sku);
                if (imageSources.length) btn.setAttribute('data-images', imageSources.join('|'));
                swatchWrap.appendChild(btn);
            });
            swatchButtons = Array.prototype.slice.call(gallery.querySelectorAll('.product-color-btn'));
        } else {
            swatchButtons.forEach(function (btn) {
                var token = normalizeColorToken(btn.getAttribute('aria-label') || btn.getAttribute('title') || btn.getAttribute('data-color') || '');
                btn.setAttribute('data-color', token);
                if (!btn.getAttribute('data-images') && imageSources.length) {
                    btn.setAttribute('data-images', imageSources.join('|'));
                }
            });
        }
        if (swatchButtons.length === 0) return;

        var baseSrc = main.getAttribute('src');
        var altText = main.getAttribute('alt') || '';
        var defaultColor = 'black';
        var loweredAlt = altText.toLowerCase();
        if (loweredAlt.indexOf('silver') >= 0) defaultColor = 'silver';
        else if (loweredAlt.indexOf('white') >= 0) defaultColor = 'white';
        else if (loweredAlt.indexOf('gold') >= 0) defaultColor = 'gold';
        else if (loweredAlt.indexOf('walnut') >= 0 || loweredAlt.indexOf('oak') >= 0) defaultColor = 'walnut';

        var cache = {};
        var selectedColor = defaultColor;
        var selectedIndex = 0;
        var currentSequences = [];

        var activePreset = swatchButtons.find(function (btn) { return btn.classList.contains('active'); });
        if (activePreset) {
            defaultColor = activePreset.getAttribute('data-color') || defaultColor;
        } else if (swatchButtons[0]) {
            defaultColor = swatchButtons[0].getAttribute('data-color') || defaultColor;
        }

        var prevBtn = gallery.querySelector('.product-gallery-nav.prev');
        if (!prevBtn) {
            prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'product-gallery-nav prev';
            prevBtn.setAttribute('aria-label', 'Previous image');
            prevBtn.innerHTML = '&#8249;';
            imageContainer.appendChild(prevBtn);
        }

        var nextBtn = gallery.querySelector('.product-gallery-nav.next');
        if (!nextBtn) {
            nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'product-gallery-nav next';
            nextBtn.setAttribute('aria-label', 'Next image');
            nextBtn.innerHTML = '&#8250;';
            imageContainer.appendChild(nextBtn);
        }

        function splitSrc(src) {
            var qIndex = src.indexOf('?');
            var clean = qIndex >= 0 ? src.slice(0, qIndex) : src;
            var slash = clean.lastIndexOf('/');
            var dot = clean.lastIndexOf('.');
            var dir = slash >= 0 ? clean.slice(0, slash) : '';
            var file = slash >= 0 ? clean.slice(slash + 1) : clean;
            var ext = dot >= 0 ? clean.slice(dot) : '';
            var name = dot >= 0 ? file.slice(0, file.lastIndexOf('.')) : file;
            return { dir: dir, name: name, ext: ext };
        }

        function setImageWithFallback(img, candidates, fallback) {
            var index = 0;

            function tryNext() {
                if (index >= candidates.length) {
                    img.onerror = null;
                    img.src = fallback;
                    return;
                }

                img.onerror = tryNext;
                img.src = candidates[index];
                index += 1;
            }

            tryNext();
        }

        function buildSequence(color, activeBtn) {
            if (activeBtn) {
                var explicit = activeBtn.getAttribute('data-images');
                if (explicit) {
                    var list = explicit.split('|').map(function (item) {
                        return item.trim();
                    }).filter(Boolean);
                    if (list.length) {
                        return list.map(function (src) {
                            return [src];
                        });
                    }
                }
            }

            if (cache[color]) return cache[color];

            var parts = splitSrc(baseSrc);
            var baseNoColor = parts.name.replace(/-(black|silver|white|gold|walnut|natural-wood|wood|brown|oak)$/i, '');
            var prefix = parts.dir ? parts.dir + '/' : '';

            var sequence = [1, 2, 3, 4].map(function (n) {
                var candidates = [];

                if (n === 1) {
                    candidates.push(prefix + baseNoColor + '-' + color + parts.ext);
                    candidates.push(prefix + baseNoColor + '_' + color + parts.ext);
                }

                candidates.push(prefix + baseNoColor + '-' + color + '-' + n + parts.ext);
                candidates.push(prefix + baseNoColor + '_' + color + '_' + n + parts.ext);
                candidates.push(prefix + parts.name + '-' + color + '-' + n + parts.ext);
                candidates.push(prefix + parts.name + '_' + color + '_' + n + parts.ext);

                return candidates;
            });

            cache[color] = sequence;
            return sequence;
        }

        function setMainByIndex(index) {
            if (!currentSequences.length) return;
            selectedIndex = index;
            var candidates = currentSequences[selectedIndex] || [];
            setImageWithFallback(main, candidates.slice(), baseSrc);
            Array.prototype.slice.call(thumbsWrap.querySelectorAll('.product-thumb-btn')).forEach(function (el, idx) {
                el.classList.toggle('active', idx === selectedIndex);
            });
        }

        function renderThumbs(sequences) {
            thumbsWrap.innerHTML = '';

            sequences.forEach(function (candidates, index) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'product-thumb-btn' + (index === selectedIndex ? ' active' : '');
                btn.setAttribute('aria-label', 'Show image ' + (index + 1));

                var img = document.createElement('img');
                img.alt = altText + ' thumbnail ' + (index + 1);
                setImageWithFallback(img, candidates.slice(), baseSrc);
                btn.appendChild(img);

                btn.addEventListener('click', function () {
                    setMainByIndex(index);
                });

                thumbsWrap.appendChild(btn);
            });
        }

        function renderColor(color) {
            selectedColor = color;
            selectedIndex = 0;
            gallery.setAttribute('data-active-color', color);

            var activeBtn = null;
            swatchButtons.forEach(function (btn) {
                var isActive = btn.getAttribute('data-color') === color;
                btn.classList.toggle('active', isActive);
                if (isActive) activeBtn = btn;
            });

            var sequences = buildSequence(color, activeBtn);
            currentSequences = sequences;
            setMainByIndex(0);
            renderThumbs(sequences);

            var layout = gallery.closest('.product-showcase-layout');
            if (layout) {
                var colorDisplay = layout.querySelector('.selected-color-display');
                var skuDisplay = layout.querySelector('.selected-sku-display');
                if (colorDisplay) {
                    colorDisplay.textContent = color.charAt(0).toUpperCase() + color.slice(1);
                }
                if (skuDisplay && activeBtn) {
                    var productNo = activeBtn.getAttribute('data-product-no') || '–';
                    skuDisplay.textContent = productNo;
                }
            }
        }

        var currentPageKey = '';
        if (window && window.location && window.location.pathname) {
            currentPageKey = window.location.pathname.split('/').pop().replace(/\.html$/i, '').toUpperCase();
        }

        swatchButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var targetProductNo = (btn.getAttribute('data-product-no') || '').trim();
                if (targetProductNo) {
                    var targetKey = targetProductNo.toUpperCase();
                    if (targetKey !== currentPageKey) {
                        // Keep history clean so browser back returns to category listing, not prior color page.
                        window.location.replace(targetProductNo + '.html');
                        return;
                    }
                }

                var color = btn.getAttribute('data-color');
                renderColor(color);
            });
        });

        prevBtn.addEventListener('click', function () {
            if (!currentSequences.length) return;
            var nextIndex = (selectedIndex - 1 + currentSequences.length) % currentSequences.length;
            setMainByIndex(nextIndex);
        });

        nextBtn.addEventListener('click', function () {
            if (!currentSequences.length) return;
            var nextIndex = (selectedIndex + 1) % currentSequences.length;
            setMainByIndex(nextIndex);
        });

        renderColor(defaultColor);
    });
}

function initPendulumImageLayout() {
    var sections = document.querySelectorAll('.product-showcase-section');
    if (!sections.length) return;

    sections.forEach(function (section) {
        var layout = section.querySelector('.product-showcase-layout');
        if (!layout) return;

        var labels = layout.querySelectorAll('.product-meta-row .meta-label');
        var isPendulum = false;

        labels.forEach(function (labelEl) {
            if (isPendulum) return;

            var labelText = (labelEl.textContent || '').toLowerCase();
            if (labelText.indexOf('category') === -1) return;

            var valueEl = labelEl.nextElementSibling;
            if (!valueEl || !valueEl.classList.contains('meta-value')) return;

            var valueText = (valueEl.textContent || '').toLowerCase();
            if (valueText.indexOf('pendulum') >= 0) {
                isPendulum = true;
            }
        });

        if (isPendulum) {
            section.classList.add('pendulum-product-page');
        }
    });
}