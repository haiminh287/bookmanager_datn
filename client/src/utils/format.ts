// Dinh dang tien VND: 199000 -> "199.000đ"
export const formatVND = (value: number) =>
  value.toLocaleString('vi-VN') + 'đ';

// Rut gon so luong: 1234 -> "1.2k", 999 -> "999"
export const formatCompact = (value: number) => {
  if (value >= 1000) return (value / 1000).toFixed(1).replace('.0', '') + 'k';
  return String(value);
};

// Gia sau giam
export const finalPrice = (price: number, discount: number) =>
  Math.round((price * (100 - discount)) / 100);
