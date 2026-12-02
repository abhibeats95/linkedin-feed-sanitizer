(() => {
  let enabled = true;

  function apply() {
    const isFeed = /^\/feed(?:\/(?:foryou|following|network))?\/?$/.test(location.pathname);
    document.documentElement?.toggleAttribute("data-lfh-hidden", enabled && isFeed);
    if (isFeed) {
      // Find the news card by its story links; LinkedIn's class names change.
      const stories = [...document.querySelectorAll('[aria-label="Aside"] a[href*="/news/story/"], aside a[href*="/news/story/"]')];
      if (stories.length) {
        let card = stories[0].parentElement;
        while (card && !stories.every((story) => card.contains(story))) card = card.parentElement;
        if (card && !card.matches('aside, [aria-label="Aside"], body, html')) {
          card.setAttribute("data-lfh-news", "");
        }
      }
    }
  }

  apply();
  // LinkedIn replaces content during navigation without reloading the document.
  new MutationObserver(apply).observe(document, { childList: true, subtree: true });
  window.addEventListener("popstate", apply);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.enabled) {
      enabled = changes.enabled.newValue !== false;
      apply();
    }
  });
  chrome.storage.local.get({ enabled: true }).then((settings) => {
    enabled = settings.enabled !== false;
    apply();
  }).catch(() => {
    enabled = false;
    apply();
  });
})();
