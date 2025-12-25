"use client";

import React, { useState, useEffect } from "react";
import {
  IconLoader2,
  IconDownload,
  IconShare,
  IconArrowLeft,
  IconBuilding,
  IconBriefcase,
  IconCalendar,
} from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useApi } from "@/utils/api";
import Link from "next/link";

function CoverLetterView() {
  const [letter, setLetter] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pages, setPages] = useState([]);
  const params = useParams();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { coverLetterApi } = useApi();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && isLoaded && isSignedIn && params.id) {
      fetchCoverLetter(params.id);
    } else if (mounted && isLoaded && !isSignedIn) {
      setIsLoading(false);
    }
  }, [mounted, isLoaded, isSignedIn, params.id]);

  const fetchCoverLetter = async (id) => {
    setIsLoading(true);
    try {
      const response = await coverLetterApi.getCoverLetter(id);
      setLetter(response.data);
      
      // Split content into pages if needed
      if (response.data?.content) {
        splitContentIntoPages(response.data.content);
      }
    } catch (err) {
      console.error("Failed to fetch cover letter:", err);
      setError("Failed to load the cover letter. Try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const splitContentIntoPages = (content) => {
    // Approximate characters per page (A4 size with standard margins and font)
    const charsPerPage = 3000;
    
    // Simple text splitting based on character count
    // A more sophisticated approach would consider actual lines, paragraphs, etc.
    const totalPages = Math.ceil(content.length / charsPerPage);
    const pagesArray = [];
    
    for (let i = 0; i < totalPages; i++) {
      const start = i * charsPerPage;
      const end = Math.min((i + 1) * charsPerPage, content.length);
      
      // Try to find paragraph or sentence boundaries for better splits
      let adjustedEnd = end;
      
      if (end < content.length) {
        // Look for paragraph break first
        const nextParagraph = content.indexOf("\n\n", end - 100);
        const nextSentence = content.indexOf(". ", end - 50);
        
        if (nextParagraph !== -1 && nextParagraph < end + 200) {
          adjustedEnd = nextParagraph;
        } else if (nextSentence !== -1 && nextSentence < end + 100) {
          adjustedEnd = nextSentence + 1; // Include the period
        }
      }
      
      pagesArray.push(content.substring(start, adjustedEnd));
    }
    
    setPages(pagesArray);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const downloadAsPDF = () => {
    // Placeholder for PDF download functionality
    alert("Download as PDF functionality would be implemented here");
    // In actual implementation, use a library like jsPDF or html2pdf
  };

  const shareCoverLetter = () => {
    // Placeholder for share functionality
    alert("Share functionality would be implemented here");
    // In actual implementation, this could create a shareable link or email
  };

  if (!isLoaded) {
    return (
      <div className="flex justify-center items-center h-80">
        <IconLoader2 className="w-10 h-10 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="p-6 bg-neutral-800 text-white rounded-xl">
        <h2 className="text-xl font-semibold">Please sign in to view cover letters</h2>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header Section */}
      <div className="bg-neutral-800 text-white p-6 rounded-xl shadow-lg flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-full bg-neutral-700 hover:bg-neutral-600 transition"
              aria-label="Go back"
            >
              <IconArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl md:text-3xl font-bold">{letter?.title || "Cover Letter"}</h1>
          </div>
          {letter && (
            <div className="mt-2 space-y-1 text-gray-300">
              {letter.company && (
                <div className="flex items-center text-sm">
                  <IconBuilding className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{letter.company}</span>
                </div>
              )}
              {letter.job_title && (
                <div className="flex items-center text-sm">
                  <IconBriefcase className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{letter.job_title}</span>
                </div>
              )}
              <div className="flex items-center text-sm">
                <IconCalendar className="w-4 h-4 mr-2 text-gray-400" />
                <span>Last updated: {letter.updatedAt ? formatDate(letter.updatedAt) : "N/A"}</span>
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button 
            onClick={downloadAsPDF}
            className="flex items-center gap-1 px-3 py-2 bg-cyan-700 hover:bg-cyan-600 rounded-md transition"
            title="Download as PDF"
          >
            <IconDownload className="w-4 h-4" />
            <span className="hidden sm:inline">Download</span>
          </button>
          <button 
            onClick={shareCoverLetter}
            className="flex items-center gap-1 px-3 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-md transition"
            title="Share cover letter"
          >
            <IconShare className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500 text-white p-4 rounded-md">
          {error}
          <button className="ml-4 underline" onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center p-8">
          <IconLoader2 className="w-10 h-10 animate-spin text-cyan-400" />
        </div>
      ) : letter ? (
        <div className="flex justify-center">
          <div className="w-full max-w-4xl space-y-4">
            {pages.map((pageContent, index) => (
              <div 
                key={index} 
                className="bg-white text-black rounded-md shadow-lg p-8 mx-auto"
                style={{
                  width: "210mm",  // A4 width
                  minHeight: "297mm", // A4 height
                  position: "relative",
                  breakInside: "avoid",
                  pageBreakAfter: "always"
                }}
              >
                {/* Page number indicator */}
                <div className="absolute bottom-4 right-4 text-gray-400 text-sm">
                  Page {index + 1} of {pages.length}
                </div>
                
                {/* First page header information - only on first page */}
                {index === 0 && (
                  <div className="mb-8">
                    <div className="text-2xl font-bold mb-4">{letter.title}</div>
                    {letter.company && <div className="font-medium">{letter.company}</div>}
                    {letter.job_title && <div className="text-gray-700">Position: {letter.job_title}</div>}
                    <div className="text-gray-500 text-sm mt-2">{formatDate(letter.updatedAt || letter.createdAt)}</div>
                  </div>
                )}
                
                {/* Page content */}
                <div className="whitespace-pre-line text-base leading-relaxed font-serif">
                  {pageContent}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-neutral-800 p-6 rounded-xl text-gray-300 text-center">
          Cover letter not found. Return to
          <Link href="/dashboard/ai-tools/cover-letter-generator" className="ml-1 text-cyan-400 hover:underline">
            your cover letters
          </Link>.
        </div>
      )}
    </div>
  );
}

export default CoverLetterView;
