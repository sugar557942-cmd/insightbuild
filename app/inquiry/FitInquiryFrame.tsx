'use client';

import { useEffect } from 'react';

export default function FitInquiryFrame() {
  useEffect(() => {
    const frame = window.frameElement;
    const sheet = document.getElementById('inquiry-sheet');
    if (frame?.tagName !== 'IFRAME' || !sheet) return;

    // Grow with wrapped fields, attachment rows and validation feedback.
    const fit = () => { frame.setAttribute('height', String(Math.ceil(sheet.getBoundingClientRect().height))); };
    const observer = new ResizeObserver(fit);
    observer.observe(sheet);
    fit();
    return () => observer.disconnect();
  }, []);
  return null;
}
