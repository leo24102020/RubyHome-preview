// Compatibility for previously cached HTML. Current pages load feature files directly.
(() => {
  const entry = document.currentScript;
  if (!entry || [...document.scripts].some((script) => script.src.includes('/js/navigation.js'))) return;
  const versions = { properties: 1, navigation: 2, reviews: 1, 'form-validation': 1, forms: 2, effects: 2, 'scroll-reveal': 1 };
  Object.entries(versions).forEach(([feature, version]) => {
    const script = document.createElement('script');
    script.src = new URL(`${feature}.js?v=release-${version}`, entry.src).href;
    script.async = false;
    document.head.append(script);
  });
})();
