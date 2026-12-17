
    (() => {
      const controls = Array.from(document.querySelectorAll('[data-stage2-edit-control]'));
      if (!controls.length) return;
      const status = document.querySelector('[data-stage2-edit-status]');
      let visible = false;
      let firstPlusAt = 0;
      let statusTimer = 0;
      const announce = (message) => {
        if (!status) return;
        window.clearTimeout(statusTimer);
        status.textContent = '';
        window.requestAnimationFrame(() => {
          status.textContent = message;
          statusTimer = window.setTimeout(() => { status.textContent = ''; }, 1800);
        });
      };
      const setVisible = (nextVisible, shouldAnnounce = true) => {
        visible = Boolean(nextVisible);
        controls.forEach((control) => {
          control.hidden = !visible;
          control.setAttribute('aria-hidden', visible ? 'false' : 'true');
        });
        document.documentElement.dataset.stage2EditMode = visible ? 'visible' : 'hidden';
        if (shouldAnnounce) announce(visible ? '编辑工具已显示' : '编辑工具已隐藏');
      };
      const isTypingTarget = (target) => {
        if (!(target instanceof Element)) return false;
        return Boolean(target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]'));
      };
      document.addEventListener('keydown', (event) => {
        if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) {
          firstPlusAt = 0;
          return;
        }
        if (event.key !== '+') {
          firstPlusAt = 0;
          return;
        }
        const now = Date.now();
        if (firstPlusAt && now - firstPlusAt <= 650) {
          event.preventDefault();
          firstPlusAt = 0;
          setVisible(!visible);
          return;
        }
        firstPlusAt = now;
      });
      setVisible(false, false);
    })();(() => {
    document.addEventListener('change', event => {
      if (!event.target.matches('[data-toolkit-lookup-mode]')) return;
      const form = event.target.closest('form');
      if (!form) return;
      const caseMode = event.target.value === 'case';
      form.querySelector('[data-toolkit-case-filter]').hidden = !caseMode;
      form.querySelector('[data-toolkit-catalog-filter]').hidden = caseMode;
    });
    const states = new WeakMap();
    const observedImages = new WeakSet();
    const stateFor = root => {
      if (!states.has(root)) states.set(root, { generation: 0, busy: false });
      return states.get(root);
    };
    document.addEventListener('click', async event => {
      const button = event.target.closest('[data-expansion-more], [data-expansion-collapse]');
      if (!button) return;
      const root = button.closest('[data-toolkit-expansion]');
      if (!root) return;
      event.preventDefault();
      const state = stateFor(root);
      const cards = root.querySelector('[data-expansion-cards]');
      const more = root.querySelector('[data-expansion-more]');
      const collapse = root.querySelector('[data-expansion-collapse]');
      const status = root.querySelector('[data-expansion-status]');
      const initialCount = Math.max(1, Number(root.dataset.expansionInitial || 12));
      const sync = () => {
        const shown = Number(root.dataset.expansionShown);
        const total = Number(root.dataset.expansionTotal);
        const remaining = Math.max(0, total - shown);
        const count = root.querySelector('[data-expansion-count]');
        const fileCount = Number(root.dataset.expansionFileCount || total);
        if (count) { count.hidden = fileCount === total; count.textContent = fileCount + '份资料'; }
        more.hidden = remaining === 0;
        more.disabled = state.busy;
        more.textContent = '展开更多（' + remaining + '）';
        more.setAttribute('aria-expanded', shown > initialCount ? 'true' : 'false');
        collapse.hidden = shown <= initialCount && !state.busy;
        const download = root.querySelector('[data-expansion-download]');
        if (download) {
          const urls = Array.from(cards.querySelectorAll('a[data-material-download-file]')).map(link => link.getAttribute('href'));
          download.dataset.downloadFolderFiles = JSON.stringify(Array.from(new Set(urls.filter(Boolean))));
          download.hidden = urls.length === 0;
          download.textContent = '下载当前资料';
        }
      };
      if (button.hasAttribute('data-expansion-collapse')) {
        const restoreFocus = document.activeElement === button;
        state.generation++;
        state.busy = false;
        Array.from(cards.children).slice(initialCount).forEach(card => card.remove());
        root.dataset.expansionShown = String(cards.children.length);
        status.textContent = '';
        sync();
        if (restoreFocus && !more.hidden && !more.disabled) more.focus({ preventScroll: true });
        return;
      }
      if (state.busy) return;
      state.busy = true;
      const generation = ++state.generation;
      status.textContent = '正在加载…';
      sync();
      try {
        const url = new URL(root.dataset.expansionUrl, location.href);
        if (url.origin !== location.origin || url.pathname !== '/toolkit') throw new Error('invalid_expansion_url');
        url.searchParams.set('offset', root.dataset.expansionShown || '0');
        url.searchParams.set('scope', root.dataset.expansionScope || '');
        let response = await fetch(url.href, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
        let reset = false;
        if (!root.isConnected || state.generation !== generation) return;
        if (response.status === 409) {
          // A new server snapshot cannot be appended to old cards. Restart only
          // this visible group from its initial preview.
          url.searchParams.set('offset', '0'); url.searchParams.delete('scope');
          response = await fetch(url.href, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
          reset = true;
        }
        if (!response.ok || !(response.headers.get('content-type') || '').includes('application/json')) throw new Error('catalog_unavailable');
        const result = await response.json();
        if (!root.isConnected || state.generation !== generation) return;
        if (typeof result.html !== 'string' || typeof result.scope !== 'string' || !Number.isSafeInteger(result.shown) || !Number.isSafeInteger(result.total) || result.shown > result.total || result.total < 0 || result.shown < 0 || result.shown < result.offset || result.offset !== (reset ? 0 : Number(url.searchParams.get('offset'))) || result.shown - result.offset > (reset ? initialCount : 12)) throw new Error('invalid_catalog_response');
        if (result.fileCount !== undefined && (!Number.isSafeInteger(result.fileCount) || result.fileCount < result.total)) throw new Error('invalid_catalog_file_count');
        if (reset) cards.replaceChildren();
        cards.insertAdjacentHTML('beforeend', result.html);
        cards.querySelectorAll('.toolkit-catalog-cover img').forEach(image => {
          if (observedImages.has(image)) return;
          observedImages.add(image);
          const syncCover = () => window.__syncToolkitCoverRatio?.(image);
          if (image.complete) syncCover();
          else image.addEventListener('load', syncCover, { once: true });
        });
        const familyError = root.querySelector('[data-font-family-error]');
        if (familyError) familyError.hidden = result.fontFamilyUnavailable !== true;
        root.dataset.expansionScope = result.scope;
        root.dataset.expansionShown = String(result.shown);
        root.dataset.expansionTotal = String(result.total);
        root.dataset.expansionFileCount = String(result.fileCount ?? result.total);
        status.textContent = reset ? '资料已更新，请继续展开。' : '已加载';
        document.dispatchEvent(new CustomEvent('aoto:catalog-expanded', { detail: { root } }));
      } catch {
        if (root.isConnected && state.generation === generation) status.textContent = '暂未加载成功，已有资料仍可使用，请重试。';
      } finally {
        if (root.isConnected && state.generation === generation) { state.busy = false; sync(); }
      }
    });
  })();

    (() => {
      const cards = Array.from(document.querySelectorAll('[data-public-material-card]'));
      const search = document.querySelector('[data-public-material-search]');
      const count = document.querySelector('[data-public-material-count]');
      const empty = document.querySelector('[data-public-material-empty]');
      const filterRoot = document.querySelector('[data-public-material-filters]');
      const buttons = Array.from(document.querySelectorAll('[data-public-filter]'));
      let activeFilter = filterRoot?.dataset.initialFilter || 'all';
      const normalize = (value) => String(value || '').trim().toLowerCase();
      const setActive = () => {
        buttons.forEach((button) => {
          const value = button.dataset.publicFilter || 'all';
          button.classList.toggle('active', activeFilter === 'all' ? value === 'all' : value === activeFilter);
        });
      };
      const apply = () => {
        const q = normalize(search?.value || '');
        let visible = 0;
        cards.forEach((card) => {
          const tags = normalize(card.dataset.publicTags || '');
          const matchFilter = activeFilter === 'all' || tags.includes(normalize(activeFilter));
          const matchSearch = !q || tags.includes(q);
          const show = matchFilter && matchSearch;
          card.hidden = !show;
          if (show) visible += 1;
        });
        if (count) count.textContent = visible + ' 条';
        if (empty) empty.hidden = visible !== 0;
      };
      buttons.forEach((button) => button.addEventListener('click', () => {
        const next = button.dataset.publicFilter || 'all';
        activeFilter = activeFilter === next ? 'all' : next;
        setActive();
        apply();
      }));
      search?.addEventListener('input', apply);
      // Product and Case directories own their filtering. Case cards are only
      // one server page; generic filtering must not hide that page while typing.
      const genericOwned = (item) => !item.closest('.public-product-shell, .case-portal-layout');
      const genericCards = Array.from(document.querySelectorAll('[data-filter-card]')).filter(genericOwned);
      const genericChips = Array.from(document.querySelectorAll('[data-filter-chip]')).filter(genericOwned);
      const genericSearches = Array.from(document.querySelectorAll('[data-live-search]')).filter(genericOwned);
      const genericSelects = Array.from(document.querySelectorAll('[data-select-filter]')).filter(genericOwned);
      const genericEmpty = Array.from(document.querySelectorAll('[data-filter-empty]')).find(genericOwned);
      let activeChip = 'all';
      const visibleFilterRoot = () => document.querySelector('[data-ui-panel].active:not([hidden])') || document;
      const scoped = (items, root) => items.filter((item) => root === document || root.contains(item));
      const applyGenericFilters = () => {
        if (!genericCards.length) return;
        const root = visibleFilterRoot();
        const rootChips = scoped(genericChips, root);
        activeChip = rootChips.find((chip) => chip.classList.contains('active'))?.dataset.filterChip || 'all';
        const q = normalize(scoped(genericSearches, root)[0]?.value || '');
        const selectTerms = scoped(genericSelects, root)
          .map((select) => select.value || 'all')
          .filter((value) => value !== 'all')
          .map(normalize);
        let visible = 0;
        genericCards.forEach((card) => {
          if (root !== document && !root.contains(card)) return;
          const tags = normalize(card.dataset.filterTags || card.textContent || '');
          const chipOk = !activeChip || activeChip === 'all' || tags.includes(normalize(activeChip));
          const selectOk = selectTerms.every((term) => tags.includes(term));
          const queryOk = !q || tags.includes(q);
          const show = chipOk && selectOk && queryOk;
          card.hidden = !show;
          if (show) visible += 1;
        });
        if (genericEmpty) genericEmpty.classList.toggle('show', genericCards.length > 0 && visible === 0);
      };
      genericChips.forEach((chip) => chip.addEventListener('click', () => {
        activeChip = chip.dataset.filterChip || 'all';
        const root = chip.closest('[data-ui-panel]') || document;
        scoped(genericChips, root).forEach((item) => item.classList.toggle('active', item === chip));
        applyGenericFilters();
      }));
      genericSearches.forEach((input) => input.addEventListener('input', applyGenericFilters));
      genericSelects.forEach((select) => select.addEventListener('change', applyGenericFilters));
      document.querySelectorAll('[data-history-back]').forEach((button) => {
        button.addEventListener('click', (event) => {
          if (button.tagName === 'A') {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
          }
          const returnTo = button.dataset.returnTo;
          if (returnTo && window.__aotoReturnTo) {
            window.__aotoReturnTo(returnTo, button.dataset.fallback || '/toolkit?tab=catalog');
          } else if (returnTo) {
            window.location.assign(window.__aotoCandidateUrl ? window.__aotoCandidateUrl(returnTo) : returnTo);
          } else if (window.__aotoSafeBack) window.__aotoSafeBack(button.dataset.fallback || '');
          else {
            const fallback = button.dataset.fallback || '/';
            window.location.href = window.__aotoCandidateUrl ? window.__aotoCandidateUrl(fallback) : fallback;
          }
        });
      });
      setActive();
      apply();
      applyGenericFilters();
    })();
  
    (() => {
      const modules = Array.from(document.querySelectorAll('[data-reminder-lifecycle]'));
      if (!modules.length) return;
      const sessionDismissals = window.__aotoReminderSessionDismissals || {};
      window.__aotoReminderSessionDismissals = sessionDismissals;
      const parseJson = (value, fallback) => {
        try { return JSON.parse(value || ''); } catch { return fallback; }
      };
      const safeLocalStorage = {
        get(key) {
          try { return key ? window.localStorage.getItem(key) : null; } catch { return null; }
        },
        set(key, value) {
          try { if (key) window.localStorage.setItem(key, value); return true; } catch { return false; }
        },
        remove(key) {
          try { if (key) window.localStorage.removeItem(key); } catch {}
        }
      };
      const readDismissalState = (module) => {
        const key = module.dataset.reminderStaticStorageKey || '';
        const saved = parseJson(safeLocalStorage.get(key), null);
        const source = saved && typeof saved === 'object' ? (saved.dismissals || saved) : {};
        return source && typeof source === 'object' ? source : {};
      };
      const collectionSignature = (module) => module.dataset.reminderCollectionSignature || '';
      const collectionKey = (module) => module.dataset.reminderCollectionKey || '';
      const isCollectionDismissed = (module) => {
        const signature = collectionSignature(module);
        const key = collectionKey(module);
        if (!signature || !key) return false;
        const saved = parseJson(safeLocalStorage.get(key), null);
        if (saved && saved.signature === signature && saved.dismissedAt) return true;
        return Boolean(sessionDismissals['collection:' + key + ':' + signature]);
      };
      const writeCollectionDismissal = (module) => {
        const signature = collectionSignature(module);
        const key = collectionKey(module);
        if (!signature || !key) return false;
        const payload = { signature, dismissedAt: new Date().toISOString() };
        const persisted = safeLocalStorage.set(key, JSON.stringify(payload));
        if (!persisted) sessionDismissals['collection:' + key + ':' + signature] = true;
        return persisted;
      };
      const writeStaticDismissal = (module, item) => {
        const key = module.dataset.reminderStaticStorageKey || '';
        const reminderId = item.dataset.reminderId || '';
        const contentVersion = item.dataset.reminderContentVersion || '';
        const state = readDismissalState(module);
        state[reminderId] = {
          reminderId,
          contentVersion,
          source: 'static',
          dismissedAt: new Date().toISOString()
        };
        const persisted = safeLocalStorage.set(key, JSON.stringify({ dismissals: state, updatedAt: new Date().toISOString() }));
        if (!persisted) sessionDismissals['static:' + reminderId + ':' + contentVersion] = true;
      };
      const clearLegacyState = (module) => {
        const keys = parseJson(module.dataset.reminderLegacyKeys || '[]', []);
        if (Array.isArray(keys)) keys.forEach((key) => safeLocalStorage.remove(key));
      };
      const itemKey = (item) => {
        const source = item.dataset.reminderSource || 'static';
        if (source === 'workflow') return 'workflow:' + (item.dataset.reminderNotificationId || item.dataset.reminderId || '');
        return 'static:' + (item.dataset.reminderId || '') + ':' + (item.dataset.reminderContentVersion || '');
      };
      const isDismissed = (module, item) => {
        const key = itemKey(item);
        if (sessionDismissals[key]) return true;
        if ((item.dataset.reminderSource || 'static') === 'workflow') return item.dataset.reminderServerDismissed === '1';
        const state = readDismissalState(module);
        const entry = state[item.dataset.reminderId || ''];
        return Boolean(entry && entry.dismissedAt && entry.contentVersion === (item.dataset.reminderContentVersion || ''));
      };
      const uniqueVisibleCount = (items) => {
        const ids = new Set();
        items.forEach((item) => {
          if (!item.hidden) ids.add(item.dataset.reminderId || itemKey(item));
        });
        return ids.size;
      };
      const setModuleError = (module, message = '') => {
        const error = module.querySelector('[data-reminder-error]');
        if (!error) return;
        error.textContent = message;
        error.hidden = !message;
      };
      const updateModule = (module) => {
        if (isCollectionDismissed(module)) {
          module.hidden = true;
          return;
        }
        const items = Array.from(module.querySelectorAll('[data-reminder-item]'));
        items.forEach((item) => {
          item.hidden = isDismissed(module, item);
        });
        const visibleCount = uniqueVisibleCount(items);
        const empty = module.querySelector('[data-reminder-empty]');
        const count = module.querySelector('[data-reminder-count]');
        const toggle = module.querySelector('[data-reminder-toggle]');
        const expandedPanel = module.querySelector('[data-reminder-expanded]');
        module.dataset.reminderIsEmpty = visibleCount ? 'false' : 'true';
        module.hidden = visibleCount === 0 && module.dataset.reminderHideWhenEmpty === 'true';
        if (empty) empty.hidden = visibleCount > 0;
        if (count) count.textContent = String(visibleCount);
        if (module.hasAttribute('data-public-reminders')) module.setAttribute('aria-label', '提醒中心，' + visibleCount + ' 条待办');
        if (toggle) {
          toggle.disabled = visibleCount === 0;
          const expanded = module.dataset.reminderState === 'expanded' && visibleCount > 0;
          toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          toggle.textContent = expanded ? '折叠' : '展开';
          toggle.setAttribute('aria-label', expanded ? '折叠提醒中心' : '展开提醒中心');
          if (expandedPanel) expandedPanel.hidden = !expanded;
        }
      };
      const syncAllModules = () => modules.forEach(updateModule);
      const dismissWorkflowItem = async (module, item, button) => {
        const notificationId = item.dataset.reminderNotificationId || '';
        if (!notificationId) {
          sessionDismissals[itemKey(item)] = true;
          syncAllModules();
          return;
        }
        button.disabled = true;
        setModuleError(module, '');
        try {
          const response = await window.fetch('/api/admin/workflows/notifications/read', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ notificationIds: [notificationId], readAt: new Date().toISOString() })
          });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          modules.forEach((candidateModule) => {
            candidateModule.querySelectorAll('[data-reminder-item]').forEach((candidateItem) => {
              if (candidateItem.dataset.reminderNotificationId === notificationId) {
                candidateItem.dataset.reminderServerDismissed = '1';
              }
            });
          });
          sessionDismissals[itemKey(item)] = true;
          syncAllModules();
        } catch {
          setModuleError(module, '提醒关闭失败，请稍后重试。');
        } finally {
          button.disabled = false;
        }
      };
      modules.forEach((module) => {
        clearLegacyState(module);
        module.dataset.reminderState = module.dataset.reminderDefaultState || 'collapsed';
        module.addEventListener('click', (event) => {
          const toggle = event.target.closest('[data-reminder-toggle]');
          if (toggle && module.contains(toggle)) {
            module.dataset.reminderState = module.dataset.reminderState === 'expanded' ? 'collapsed' : 'expanded';
            updateModule(module);
            toggle.focus?.();
            return;
          }
          const button = event.target.closest('[data-reminder-item-dismiss]');
          const panelButton = event.target.closest('[data-reminder-panel-dismiss]');
          if (panelButton && module.contains(panelButton)) {
            writeCollectionDismissal(module);
            module.hidden = true;
            return;
          }
          if (!button || !module.contains(button)) return;
          const item = button.closest('[data-reminder-item]');
          if (!item) return;
          if ((item.dataset.reminderSource || 'static') === 'workflow') {
            dismissWorkflowItem(module, item, button);
            return;
          }
          writeStaticDismissal(module, item);
          syncAllModules();
          const next = module.querySelector('[data-reminder-item]:not([hidden]) [data-reminder-item-dismiss]');
          next?.focus?.();
        });
        updateModule(module);
      });
    })();
  
    (() => {
      const body = document.body;
      if (!window.__aotoSafeBack) {
        window.__aotoSafeBack = (fallback = '/') => {
          const unsafePath = (pathname = '') => {
            const path = String(pathname || '').toLowerCase();
            return !path || path === 'about:blank' || path.includes('/auth/') || path.includes('callback') || path.includes('login');
          };
          const fallbackForPath = () => {
            const path = window.location.pathname || '/';
            const search = window.location.search || '';
            if (fallback && fallback !== '#') return fallback;
            if (path === '/' || path === '/home') return '/';
            if (path.startsWith('/products/') || path.startsWith('/product/')) return '/products?lang=zh';
            if (path.startsWith('/cases/') || path.startsWith('/case/')) return '/cases?lang=zh';
            if (path.startsWith('/toolkit/') || (path === '/toolkit' && search.includes('material='))) return '/toolkit';
            if (path.startsWith('/materials/') || path.startsWith('/material/')) return '/toolkit';
            if (path.startsWith('/search')) return '/';
            if (path.startsWith('/admin/assets/')) return '/admin/assets';
            if (path.startsWith('/admin/people/')) return '/admin/people';
            if (path.startsWith('/admin/categories/')) return '/admin/categories';
            if (path.startsWith('/admin/pages/')) return '/admin/pages/home';
            if (path.startsWith('/admin/analytics')) return '/admin';
            if (path.startsWith('/admin/workflows/')) return '/admin/workflows';
            if (path.startsWith('/admin')) return '/admin';
            return '/';
          };
          let useHistory = false;
          const forceFallback = String(fallback || '').startsWith('/toolkit?tab=catalog')
            && String(window.location.pathname || '').startsWith('/toolkit/material/');
          try {
            const referrerUrl = document.referrer ? new URL(document.referrer, window.location.href) : null;
            useHistory = Boolean(referrerUrl && window.history.length > 1 && referrerUrl.origin === window.location.origin && !unsafePath(referrerUrl.pathname) && referrerUrl.href !== window.location.href);
          } catch (error) {
            useHistory = false;
          }
          if (useHistory && !forceFallback) {
            window.history.back();
            return;
          }
          const fallbackTarget = fallbackForPath();
          window.location.assign(window.__aotoCandidateUrl ? window.__aotoCandidateUrl(fallbackTarget) : fallbackTarget);
        };
      }
      if (!window.__aotoReturnTo) {
        window.__aotoReturnTo = (returnTo = '', fallback = '/') => {
          const unsafePath = (pathname = '') => {
            const path = String(pathname || '').toLowerCase();
            return !path || path === 'about:blank' || path.includes('/auth/') || path.includes('callback') || path.includes('login');
          };
          const resolveSafeTarget = (value) => {
            const raw = String(value || '').trim();
            if (!raw.startsWith('/') || raw.startsWith('//')
              || raw.includes(String.fromCharCode(92))
              || Array.from(raw).some(character => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127)) return null;
            try {
              const target = new URL(raw, window.location.href);
              if (target.origin !== window.location.origin || !/^https?:$/.test(target.protocol)
                || unsafePath(target.pathname)) return null;
              return target;
            } catch {
              return null;
            }
          };
          const target = resolveSafeTarget(returnTo);
          const destination = target || resolveSafeTarget(fallback) || resolveSafeTarget('/');
          if (!destination) return;
          const comparable = (value) => {
            const url = new URL(value, window.location.href);
            if (url.origin !== window.location.origin) return '';
            url.searchParams.delete('aoto_candidate');
            url.searchParams.sort();
            // Referrers omit URL fragments; compare the page identity only.
            return url.pathname + url.search;
          };
          let useHistory = false;
          const forceFallback = String(fallback || '').startsWith('/toolkit?tab=catalog')
            && String(window.location.pathname || '').startsWith('/toolkit/material/');
          try {
            const referrer = document.referrer ? new URL(document.referrer, window.location.href) : null;
            useHistory = Boolean(target && referrer && window.history.length > 1
              && referrer.origin === target.origin && !unsafePath(referrer.pathname)
              && comparable(referrer.href) === comparable(target.href)
              && comparable(target.href) !== comparable(window.location.href));
          } catch {}
          if (useHistory && !forceFallback) {
            window.history.back();
            return;
          }
          const href = destination.pathname + destination.search + destination.hash;
          window.location.assign(window.__aotoCandidateUrl ? window.__aotoCandidateUrl(href) : href);
        };
      }
      // If a native navigation stalls or is cancelled, recover clickability.
      // The class is only a short-lived UI guard, not a navigation state source.
      let navigationResetTimer = null;
      const clear = () => {
        if (navigationResetTimer !== null) window.clearTimeout(navigationResetTimer);
        navigationResetTimer = null;
        body.classList.remove('is-navigating');
      };
      const markNavigating = () => {
        if (navigationResetTimer !== null) window.clearTimeout(navigationResetTimer);
        body.classList.add('is-navigating');
        navigationResetTimer = window.setTimeout(clear, 3000);
      };
      window.addEventListener('pageshow', clear);
      document.addEventListener('click', (event) => {
        const galleryThumb = event.target.closest('[data-case-gallery-thumb]')
          || event.target.closest('[data-case-gallery-reset]');
        if (galleryThumb) {
          event.preventDefault();
          const root = galleryThumb.closest('[data-case-gallery-root]');
          const main = root?.querySelector('[data-case-gallery-main]');
          if (root && main) {
            const nextSrc = galleryThumb.dataset.caseGallerySrc || '';
            const nextLabel = galleryThumb.dataset.caseGalleryLabel || '图库图片';
            const nextDownload = galleryThumb.dataset.caseGalleryDownload || '';
            const fallback = root.querySelector('[data-case-gallery-fallback]');
            if (nextSrc) {
              main.dataset.caseGalleryOriginalSrc = galleryThumb.dataset.caseGalleryOriginalSrc || nextSrc;
              main.src = nextSrc;
              main.hidden = false;
              if (fallback) fallback.hidden = true;
            } else {
              main.removeAttribute('src');
              // Clear the previous image identity so a later error cannot
              // restore an image from a different gallery selection.
              main.dataset.caseGalleryOriginalSrc = '';
              main.hidden = true;
              if (fallback) fallback.hidden = false;
            }
            main.alt = nextLabel;
            main.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            const caption = root.querySelector('[data-case-gallery-caption]');
            if (caption) caption.textContent = nextLabel;
            const download = root.querySelector('a[data-case-gallery-download]');
            if (download) {
              if (nextDownload) {
                download.href = nextDownload;
                download.textContent = '下载' + nextLabel;
                download.hidden = false;
                download.removeAttribute('aria-disabled');
              } else {
                download.removeAttribute('href');
                download.hidden = true;
                download.setAttribute('aria-disabled', 'true');
              }
            }
            root.querySelectorAll('[data-case-gallery-thumb]').forEach((button) => {
              const active = button === galleryThumb;
              button.setAttribute('aria-pressed', active ? 'true' : 'false');
              button.closest('.case-thumb')?.classList.toggle('is-active', active);
            });
            const reset = root.querySelector('[data-case-gallery-reset]');
            if (reset) reset.setAttribute('aria-pressed', galleryThumb === reset ? 'true' : 'false');
          }
          return;
        }
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href]');
        if (!link || link.hasAttribute('download') || link.target === '_blank') return;
        const href = link.getAttribute('href') || '';
        if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
        try {
          const destination = new URL(link.href, location.href);
          if (destination.origin !== location.origin) return;
          markNavigating();
        } catch {}
      });
      document.addEventListener('submit', (event) => {
        if (!event.defaultPrevented) markNavigating();
      });
    })();
  
    (() => {
      const control = document.querySelector('[data-public-share]');
      const button = control?.querySelector('[data-public-share-trigger]');
      const status = control?.querySelector('[data-public-share-status]');
      const backdrop = document.querySelector('[data-public-share-dialog]');
      const dialog = backdrop?.querySelector('[role="dialog"]');
      const closeButton = backdrop?.querySelector('[data-public-share-close]');
      const cancelButton = backdrop?.querySelector('[data-public-share-cancel]');
      const copyButton = backdrop?.querySelector('[data-public-share-copy]');
      const nativeButton = backdrop?.querySelector('[data-public-share-native]');
      const urlInput = backdrop?.querySelector('[data-public-share-url]');
      const pageTitle = backdrop?.querySelector('[data-public-share-page-title]');
      const pageUrl = backdrop?.querySelector('[data-public-share-page-url]');
      const note = backdrop?.querySelector('[data-public-share-note]');
      if (!control || !button || !backdrop || !dialog || control.dataset.ready) return;
      control.dataset.ready = '1';
      let statusTimer = 0;
      let lastFocused = null;
      let currentShareTarget = null;
      const showStatus = (message) => {
        if (!status) return;
        status.textContent = message || '';
        window.clearTimeout(statusTimer);
        if (message) statusTimer = window.setTimeout(() => { status.textContent = ''; }, 2800);
      };
      const cleanShareUrl = () => {
        const url = new URL(window.location.href);
        const local = /^(?:localhost|127\.0\.0\.1|\[::1\])$/i.test(url.hostname);
        if (/^\/(?:admin|api|auth|healthz|__version)(?:\/|$)/i.test(url.pathname)) {
          return { blocked: true, reason: '后台、登录和系统页面不能对外分享。' };
        }
        const blockedKeys = new Set([
          'aoto_v12_preview', 'probe', 'token', 'access_token', 'id_token',
          'secret', 'code', 'state', 'session', 'auth', 'next', 'saved'
        ]);
        Array.from(url.searchParams.keys()).forEach((key) => {
          const normalized = String(key || '').toLowerCase();
          if (blockedKeys.has(normalized) || normalized.startsWith('utm_')) url.searchParams.delete(key);
        });
        return { blocked: false, local, url: url.toString() };
      };
      const copyText = async (value) => {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          return true;
        }
        const input = document.createElement('textarea');
        input.value = value;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.left = '-9999px';
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand('copy');
        input.remove();
        return copied;
      };
      const shareData = () => ({
        title: String(document.title || 'AOTO 资料').replace(/\s*·\s*AOTO\s*资料检索\s*$/i, ''),
        text: 'AOTO 营销资料',
        url: currentShareTarget?.url || window.location.href
      });
      const closeDialog = () => {
        backdrop.hidden = true;
        document.body.classList.remove('public-share-open');
        if (lastFocused?.isConnected && lastFocused.focus) lastFocused.focus();
        else button?.focus();
      };
      const openDialog = () => {
        const shareTarget = cleanShareUrl();
        if (shareTarget.blocked) {
          showStatus(shareTarget.reason);
          return;
        }
        currentShareTarget = shareTarget;
        lastFocused = document.activeElement;
        const data = shareData();
        if (urlInput) urlInput.value = data.url;
        if (pageTitle) pageTitle.textContent = data.title || 'AOTO 营销资料';
        if (pageUrl) pageUrl.textContent = data.url;
        if (note) {
          note.classList.toggle('is-local', Boolean(shareTarget.local));
          note.textContent = shareTarget.local
            ? '当前是本地预览，链接只能在这台电脑访问；上线前不会发送到外部。'
            : '分享链接不会包含预览版本、登录或跟踪参数。';
        }
        if (nativeButton) nativeButton.disabled = Boolean(shareTarget.local);
        backdrop.hidden = false;
        document.body.classList.add('public-share-open');
        window.setTimeout(() => { if (!backdrop.hidden) closeButton?.focus(); }, 0);
      };
      button.addEventListener('click', openDialog);
      closeButton?.addEventListener('click', closeDialog);
      cancelButton?.addEventListener('click', closeDialog);
      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) closeDialog();
      });
      document.addEventListener('keydown', (event) => {
        if (backdrop.hidden) return;
        if (event.key === 'Escape') {
          event.preventDefault();
          closeDialog();
          return;
        }
        if (event.key !== 'Tab') return;
        const controls = Array.from(dialog.querySelectorAll('button:not(:disabled):not([hidden]),input:not(:disabled):not([hidden]),a[href]:not([hidden])'))
          .filter(control => control.getClientRects().length > 0);
        const first = controls[0], last = controls.at(-1);
        if (!first) { event.preventDefault(); closeButton?.focus(); return; }
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !dialog.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      });
      copyButton?.addEventListener('click', async () => {
        if (!currentShareTarget) return;
        copyButton.disabled = true;
        try {
          showStatus(await copyText(currentShareTarget.url) ? '网页链接已复制' : '未能复制链接，请从地址栏复制。');
        } catch (error) {
          showStatus('未能复制链接，请从地址栏复制。');
        } finally {
          copyButton.disabled = false;
        }
      });
      nativeButton?.addEventListener('click', async () => {
        if (!currentShareTarget || currentShareTarget.local) return;
        nativeButton.disabled = true;
        try {
          const data = shareData();
          if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
            await navigator.share(data);
            showStatus('系统分享已打开');
          } else if (await copyText(data.url)) {
            showStatus('当前浏览器不支持系统分享，链接已复制');
          } else {
            showStatus('当前浏览器不支持系统分享');
          }
        } catch (error) {
          if (String(error?.name || '') !== 'AbortError') showStatus('分享未完成，请稍后再试。');
        } finally {
          nativeButton.disabled = false;
        }
      });
    })();