const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export const arNum = (n: number) =>
  String(n).split('').map(d => AR_DIGITS[Number(d)] ?? d).join('');
