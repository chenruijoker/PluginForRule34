window.onload = function () {
  console.log("Content script loaded on:", window.location.href);

  window.open = function () {
    console.log("拦截 window.open:", [...arguments]);
    return { closed: true, focus: () => {} }; // 假对象防报错
  };

  // 2. 全局捕获拦截所有点击广告
  document.addEventListener(
    "click",
    (e) => {
      // 检查是否触发了新开页逻辑
      if (e.defaultPrevented || e.target.closest('a[target="_blank"]')) {
        e.stopImmediatePropagation();
        e.preventDefault();
        console.log("拦截点击广告:", e.target);
      }
    },
    true,
  ); // 必须 true（捕获阶段）

  // 3. 禁止动态创建 script/iframe 加载广告
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      m.addedNodes.forEach((n) => {
        if (n.tagName === "SCRIPT" && n.src?.includes("ad")) {
          n.remove();
          console.log("移除广告脚本:", n.src);
        }
        if (n.tagName === "IFRAME" && n.src?.match(/ad|pop/)) {
          n.remove();
        }
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
};
