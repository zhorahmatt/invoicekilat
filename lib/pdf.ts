/** Render a DOM node to a downloaded multi-page A4 PDF (client-only). */
export async function elementToPdf(el: HTMLElement, filename: string) {
  const [{ default: html2canvas }, jspdf] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);
  const { jsPDF } = jspdf;

  const bg = getComputedStyle(el).backgroundColor || "#ffffff";
  // scale 1.5 keeps text crisp; JPEG + compression shrinks the file a lot vs PNG.
  const canvas = await html2canvas(el, {
    scale: 1.5,
    backgroundColor: bg,
    useCORS: true,
    logging: false,
  });

  const img = canvas.toDataURL("image/jpeg", 0.82);
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  const margin = 24;
  const w = pageW - margin * 2;
  const h = (canvas.height * w) / canvas.width;

  let heightLeft = h;
  let position = margin;
  pdf.addImage(img, "JPEG", margin, position, w, h, undefined, "FAST");
  heightLeft -= pageH - margin * 2;

  while (heightLeft > 0) {
    position = margin - (h - heightLeft);
    pdf.addPage();
    pdf.addImage(img, "JPEG", margin, position, w, h, undefined, "FAST");
    heightLeft -= pageH - margin * 2;
  }

  pdf.save(filename);
}
