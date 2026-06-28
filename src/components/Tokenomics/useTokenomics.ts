"use client";

import { useState, useEffect, useRef } from 'react';

export const useTokenomics = () => {
  const [isVisible, setIsVisible] = useState(false);
  const tokenomicsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the section becomes visible in the viewport
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Once we've seen it, no need to keep observing
          if (tokenomicsRef.current) {
            observer.unobserve(tokenomicsRef.current);
          }
        }
      },
      {
        // Start animations when section is 20% visible
        threshold: 0.2,
        rootMargin: '0px'
      }
    );

    if (tokenomicsRef.current) {
      observer.observe(tokenomicsRef.current);
    }

    // Capture the ref value inside the effect to avoid stale ref in cleanup
    const currentRef = tokenomicsRef.current;
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  return {
    isVisible,
    tokenomicsRef
  };
};
