import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const downloadSinglePlanAsPDF = async (
  planTitle: string,
  elementIds: string
) => {
  const pdf = new jsPDF("p", "pt", "a4"); // 'p' for portrait, 'pt' for points, 'a4' for size
  const padding = 20; // Example padding

  console.log(planTitle, elementIds);

  for (let i = 0; i < elementIds.length; i++) {
    const id = elementIds[i];
    const input = document.getElementById(id);

    if (input) {
      const canvas = await html2canvas(input, { scale: 2 }); // Scale for better quality
      const imgData = canvas.toDataURL("image/png");

      const imgWidth = pdf.internal.pageSize.getWidth() - padding * 2; // Subtract padding for width
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add a new page if it's not the first div
      if (i > 0) {
        pdf.addPage();
      }

      pdf.addImage(imgData, "PNG", padding, padding, imgWidth, imgHeight); // Add padding to x and y coordinates
    }
  }

  pdf.save(`${planTitle}-travel-plan.pdf`);
};
