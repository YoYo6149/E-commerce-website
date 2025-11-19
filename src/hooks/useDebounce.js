import { ref, watch, onUnmounted } from "vue";

/**
 * 防抖函数
 * @param {Function} callback 
 * @param {Number} delay 
 * @returns {Object} 
 */
export const useDebounce = (callback, delay = 300) => {
  const value = ref("");
  let timer = null;

  watch(value, (newVal) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      callback(newVal);
    }, delay);
  });

  const cancel = () => {
    if (timer) clearTimeout(timer);
  };

  onUnmounted(cancel);

  return { value, cancel };
};
