export const format = {
  price: (price) => {
    if (isNaN(price)) return "¥0.00";
    return `¥${Number(price)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  },
  date: (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return (
      [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-") +
      " " +
      [
        String(date.getHours()).padStart(2, "0"),
        String(date.getMinutes()).padStart(2, "0"),
        String(date.getSeconds()).padStart(2, "0"),
      ].join(":")
    );
  },
  count: (count) => (count >= 100 ? "99+" : count),
};
