export const money = (n: number) => '₦' + Number(n || 0).toLocaleString();

export const day = (t: any) => {
  if (!t) return '';
  const d = t._seconds ? new Date(t._seconds * 1000) : new Date(t);
  return d.toLocaleDateString();
};
