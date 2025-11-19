import { onMounted, onUnmounted } from "vue";

/**
 * 
 * @param {string} containerSelector 
 */
export const useLazyImg = (containerSelector = "body") => {
  let observer = null;

  // 初始化观察器
  const initObserver = () => {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            const realSrc = img.getAttribute("data-lazy");
            if (realSrc) {
              img.src = realSrc;
              img.removeAttribute("data-lazy");
              observer.unobserve(img);
            }
          }
        });
      },
      {
        root: container,
        rootMargin: "0px",
        threshold: 0.1,
      }
    );

    document.querySelectorAll("[data-lazy]").forEach((img) => {
      observer.observe(img);
    });
  };

  const destroyObserver = () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };

  onMounted(initObserver);
  onUnmounted(destroyObserver);

  return { initObserver, destroyObserver };
};
