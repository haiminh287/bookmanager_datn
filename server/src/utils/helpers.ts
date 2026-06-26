// Tao slug tu ten (bo dau tieng Viet)
export const slugify = (str: string): string =>
  str
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Gia sau giam cua 1 cuon sach
export const finalPrice = (price: number, discount: number): number =>
  Math.round((price * (100 - discount)) / 100);

// Ma don hang dang DH + ngay + 4 so ngau nhien
export const genOrderCode = (): string => {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
    d.getDate()
  ).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DH${ymd}${rand}`;
};
