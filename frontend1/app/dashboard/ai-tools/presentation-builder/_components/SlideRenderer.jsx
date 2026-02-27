"use client";

import React from "react";
import TitleSlide from "./slideTemplates/TitleSlide";
import ContentSlide from "./slideTemplates/ContentSlide";
import ImageSlide from "./slideTemplates/ImageSlide";
import TwoColumnSlide from "./slideTemplates/TwoColumnSlide";
import QuoteSlide from "./slideTemplates/QuoteSlide";
import ComparisonSlide from "./slideTemplates/ComparisonSlide";
import SectionSlide from "./slideTemplates/SectionSlide";
import TimelineSlide from "./slideTemplates/TimelineSlide";
import ThankYouSlide from "./slideTemplates/ThankYouSlide";

const DEFAULT_COLOR_SCHEME = {
  primary: "#06b6d4",
  secondary: "#3b82f6",
  background: "#0a0a0a",
  text: "#ffffff",
  accent: "#8b5cf6"
};

export default function SlideRenderer({ slide, colorScheme = DEFAULT_COLOR_SCHEME, isFullscreen = false }) {
  const content = typeof slide.content === 'string' ? JSON.parse(slide.content) : slide.content;
  
  const props = {
    ...content,
    colorScheme,
    isFullscreen
  };

  const slideType = slide.slide_type || slide.type;

  switch (slideType) {
    case 'title':
      return <TitleSlide {...props} />;
    case 'content':
      return <ContentSlide {...props} />;
    case 'image':
    case 'image-left':
    case 'image-right':
      return <ImageSlide {...props} imagePosition={slideType.includes('left') ? 'left' : 'right'} />;
    case 'two-column':
      return <TwoColumnSlide {...props} />;
    case 'quote':
      return <QuoteSlide {...props} />;
    case 'comparison':
      return <ComparisonSlide {...props} />;
    case 'section':
      return <SectionSlide {...props} />;
    case 'timeline':
      return <TimelineSlide {...props} />;
    case 'thank-you':
      return <ThankYouSlide {...props} />;
    default:
      return <ContentSlide {...props} />;
  }
}
