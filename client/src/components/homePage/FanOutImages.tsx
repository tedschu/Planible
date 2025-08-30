import tokyo from "../../assets/images/destinations/tokyo.png";
import kauai from "../../assets/images/destinations/kauai.png";
import spain from "../../assets/images/destinations/spain.png";

import { useEffect, useRef, useState, useCallback } from "react";

const FanOutImages = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Throttled scroll handler using requestAnimationFrame
  const handleScroll = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const elementTop = rect.top;
      const elementHeight = rect.height;

      const startPoint = windowHeight;
      const endPoint = windowHeight / 2 - elementHeight / 2;

      if (elementTop <= startPoint && elementTop >= endPoint) {
        const progress = (startPoint - elementTop) / (startPoint - endPoint);
        const smoothProgress = Math.min(Math.max(progress, 0), 1);

        // Only update if there's a meaningful change to reduce rerenders
        setScrollProgress((prev) => {
          const diff = Math.abs(prev - smoothProgress);
          return diff > 0.001 ? smoothProgress : prev;
        });
      } else if (elementTop < endPoint) {
        setScrollProgress(1);
      } else {
        setScrollProgress(0);
      }
    });
  }, []);

  useEffect(() => {
    // Use passive listener for better performance
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial call

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handleScroll]);

  const containerStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    height: isMobile ? "280px" : "300px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: isMobile ? "40px 0" : "60px 0",
    perspective: "1000px",
    // Improve mobile rendering
    willChange: "transform",
    backfaceVisibility: "hidden",
    transform: "translateZ(0)", // Force hardware acceleration
  };

  const getImageStyle = (index: number) => {
    // Responsive sizing
    const imageWidth = isMobile ? 180 : 250;
    const imageHeight = isMobile ? 270 : 370;
    const spreadDistance = isMobile ? 100 : 150; // Reduced spread on mobile
    const rotationAmount = isMobile ? 8 : 15; // Less rotation on mobile

    const baseStyle: React.CSSProperties = {
      position: "absolute",
      width: `${imageWidth}px`,
      height: `${imageHeight}px`,
      borderRadius: "5px",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
      backgroundSize: "cover",
      backgroundPosition: "center",
      // Critical for smooth mobile performance
      willChange: "transform",
      backfaceVisibility: "hidden",
      transform: "translateZ(0)",
      // Remove CSS transitions on mobile for smoother scroll-based animation
      transition: isMobile ? "none" : "all 0.3s ease",
    };

    let translateX = 0;
    let rotateZ = 0;
    let zIndex = 3;

    if (index === 0) {
      translateX = -spreadDistance * scrollProgress;
      rotateZ = -rotationAmount * scrollProgress;
      zIndex = 1;
    } else if (index === 1) {
      translateX = 0;
      rotateZ = 0;
      zIndex = 3;
    } else if (index === 2) {
      translateX = spreadDistance * scrollProgress;
      rotateZ = rotationAmount * scrollProgress;
      zIndex = 2;
    }

    return {
      ...baseStyle,
      transform: `translate3d(${translateX}px, 0, 0) rotateZ(${rotateZ}deg)`,
      zIndex,
    };
  };

  const images = [tokyo, spain, kauai];

  return (
    <div ref={containerRef} style={containerStyle}>
      {images.map((image, index) => (
        <div
          key={index}
          style={{
            ...getImageStyle(index),
            backgroundImage: `url(${image})`,
          }}
          onMouseEnter={(e) => {
            // Disable hover effects on mobile for better performance
            if (!isMobile) {
              const target = e.target as HTMLDivElement;
              target.style.transform += " scale(1.05)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isMobile) {
              const index = parseInt(
                (e.target as HTMLDivElement).getAttribute("data-index") || "0"
              );
              const spreadDistance = 150;
              const rotationAmount = 15;
              let translateX = 0;
              let rotateZ = 0;

              if (index === 0) {
                translateX = -spreadDistance * scrollProgress;
                rotateZ = -rotationAmount * scrollProgress;
              } else if (index === 2) {
                translateX = spreadDistance * scrollProgress;
                rotateZ = rotationAmount * scrollProgress;
              }

              (
                e.target as HTMLDivElement
              ).style.transform = `translate3d(${translateX}px, 0, 0) rotateZ(${rotateZ}deg)`;
            }
          }}
          data-index={index}
        />
      ))}
    </div>
  );
};

export default FanOutImages;
