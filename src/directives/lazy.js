const DEFAULT_LOADING =
  "https://cdn.jsdelivr.net/gh/placeholderimg/placeholder@1.0.4/400x300/cccccc/969696&text=Loading...";
const DEFAULT_ERROR =
  "https://cdn.jsdelivr.net/gh/placeholderimg/placeholder@1.0.4/400x300/ff6b6b/ffffff&text=Image+Error";

const loadImage = (el, src) => {
  const image = new Image();
  image.src = src;
  image.onload = () => {
    el.src = src;
  };
  image.onerror = () => {
    el.src = DEFAULT_ERROR;
  };
};

const createObserver = (el, src) => {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    loadImage(el, src);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          loadImage(entry.target, entry.target.dataset.lazySrc);
        }
      });
    },
    {
      rootMargin: "0px 0px 50px 0px",
      threshold: 0.1,
    }
  );

  observer.observe(el);
  el.__lazyObserver = observer;
};

const applyLazyLoad = (el, binding) => {
  const value = binding?.value;
  const options =
    typeof value === "object" && value !== null
      ? value
      : { src: value, loading: DEFAULT_LOADING, error: DEFAULT_ERROR };

  const loadingSrc = options.loading || DEFAULT_LOADING;
  const targetSrc = options.src || options.image || "";
  el.dataset.lazySrc = targetSrc;
  el.src = loadingSrc;

  try {
    el.setAttribute && el.setAttribute("loading", "lazy");
    el.decoding = "async";
  } catch (e) {}

  if (options.ratio) {
    el.style.aspectRatio = options.ratio;
  } else if (options.width && options.height) {
    el.style.aspectRatio = `${options.width}/${options.height}`;
  }

  if (options.width) el.width = options.width;
  if (options.height) el.height = options.height;

  if (el.__lazyObserver) {
    el.__lazyObserver.unobserve(el);
    el.__lazyObserver.disconnect();
  }

  if (targetSrc) {
    createObserver(el, targetSrc);
  } else {
    el.src = DEFAULT_ERROR;
  }
};

export const lazyDirective = {
  mounted(el, binding) {
    applyLazyLoad(el, binding);
  },
  updated(el, binding) {
    if (binding.value !== binding.oldValue) {
      applyLazyLoad(el, binding);
    }
  },
  unmounted(el) {
    if (el.__lazyObserver) {
      el.__lazyObserver.unobserve(el);
      el.__lazyObserver.disconnect();
      delete el.__lazyObserver;
    }
  },
};
