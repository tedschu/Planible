import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useState } from "react";

export const downloadSinglePlanAsPDF = async (
  planTitle: string,
  elementId: string
) => {
  try {
    const pdf = new jsPDF("p", "pt", "a4");
    const padding = 20;

    console.log(planTitle, elementId);

    const input = document.getElementById(elementId);

    if (!input) {
      console.error(`Element with id "${elementId}" not found`);
      return;
    }

    // Key fix: Add these options to capture full content
    const canvas = await html2canvas(input, {
      scale: 2, // Scale for better quality
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      height: input.scrollHeight, // Capture full scroll height
      width: input.scrollWidth, // Capture full scroll width
      scrollX: 0,
      scrollY: 0,
      windowWidth: input.scrollWidth,
      windowHeight: input.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdfWidth = pdf.internal.pageSize.getWidth() - padding * 2;
    const pdfHeight = pdf.internal.pageSize.getHeight() - padding * 2;
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = padding;

    // Remove the extra pdf.addPage() - it starts with a page already
    pdf.addImage(imgData, "PNG", padding, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    // Add additional pages if content is longer than one page
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight + padding;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", padding, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(`${planTitle}-travel-plan.pdf`);
  } catch (error) {
    console.error("Error generating PDF:", error);
  }
};

// Alternative approach - Force element to be fully visible before capture
export const downloadSinglePlanAsPDFAlternative = async (
  planTitle: string,
  elementId: string
) => {
  try {
    const pdf = new jsPDF("p", "pt", "a4");
    const padding = 20;

    const input = document.getElementById(elementId);

    if (!input) {
      console.error(`Element with id "${elementId}" not found`);
      return;
    }

    // Store original styles
    const originalStyle = {
      height: input.style.height,
      maxHeight: input.style.maxHeight,
      overflow: input.style.overflow,
    };

    // Temporarily modify styles to show full content
    input.style.height = "auto";
    input.style.maxHeight = "none";
    input.style.overflow = "visible";

    // Wait a moment for layout to update
    await new Promise((resolve) => setTimeout(resolve, 100));

    const canvas = await html2canvas(input, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
    });

    // Restore original styles
    input.style.height = originalStyle.height;
    input.style.maxHeight = originalStyle.maxHeight;
    input.style.overflow = originalStyle.overflow;

    const imgData = canvas.toDataURL("image/png");

    const pdfWidth = pdf.internal.pageSize.getWidth() - padding * 2;
    const pdfHeight = pdf.internal.pageSize.getHeight() - padding * 2;
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = padding;

    pdf.addImage(imgData, "PNG", padding, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight + padding;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", padding, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(`${planTitle}-travel-plan.pdf`);
  } catch (error) {
    console.error("Error generating PDF:", error);
  }
};

// React hook for easier usage
export const usePDFDownload = () => {
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadPDF = async (planTitle: string, elementId: string) => {
    setIsDownloading(true);
    try {
      await downloadSinglePlanAsPDF(planTitle, elementId);
    } finally {
      setIsDownloading(false);
    }
  };

  const downloadPDFAlternative = async (
    planTitle: string,
    elementId: string
  ) => {
    setIsDownloading(true);
    try {
      await downloadSinglePlanAsPDFAlternative(planTitle, elementId);
    } finally {
      setIsDownloading(false);
    }
  };

  return {
    downloadPDF,
    downloadPDFAlternative,
    isDownloading,
  };
};
