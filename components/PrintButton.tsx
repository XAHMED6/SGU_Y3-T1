'use client';
export default function PrintButton() {
  return (
    <button type="button" className="btn gray" onClick={() => window.print()}>
      اطبع / احفظ PDF
    </button>
  );
}
