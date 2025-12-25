"use client";
import React, { useState } from "react";
import { IconArrowLeft, IconSend, IconLoader2, IconCheck, IconX } from "@tabler/icons-react";
import { SiRoboflow } from "react-icons/si";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useApi } from "@/utils/api"; // Import the API utility

function CreateCoverLetter() {
  const router = useRouter();
  const { coverLetterApi } = useApi(); // Get the cover letter API methods
  
  const [formData, setFormData] = useState({
    title: "",
    fullName: "",
    email: "",
    phone: "",
    currentPosition: "",
    company: "",
    jobTitle: "",
    hiringManager: "",
    keySkills: "",
    relevantExperience: "",
    jobDescription: "", // Added job description field
    education: "", // Added education field
    achievements: "", // Added achievements field
    customizationNotes: "",
    tone: "professional",
    availabilityDate: "", // Added availability date field
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  // Add saving status and notification
  const [saveStatus, setSaveStatus] = useState(null); // 'success', 'error', or null

  // Initialize the Gemini API
  const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);

  // Function to generate cover letter using Gemini
  const generateCoverLetterWithGemini = async (data) => {
    try {
      // Get the gemini-pro model
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      // Create the prompt
      const prompt = `
      Generate a professional cover letter with the following details:
      
      # PERSONAL INFORMATION
      Full Name: ${data.fullName}
      Current Position: ${data.currentPosition}
      Email: ${data.email}
      Phone: ${data.phone}
      Education: ${data.education || "Not specified"}
      Availability: ${data.availabilityDate || "Immediate"}
      
      # JOB INFORMATION
      Company: ${data.company}
      Job Title: ${data.jobTitle}
      Hiring Manager: ${data.hiringManager || "Hiring Manager"}
      
      # ADDITIONAL INFORMATION
      Key Skills: ${data.keySkills || "Not specified"}
      Relevant Experience: ${data.relevantExperience || "Not specified"}
      Key Achievements: ${data.achievements || "Not specified"}
      Additional Notes: ${data.customizationNotes || "None"}
      
      # JOB DESCRIPTION
      ${data.jobDescription}
      
      # INSTRUCTIONS
      - Tone should be: ${data.tone}
      - Format with proper paragraph breaks
      - Include today's date and addressing
      - Include a proper salutation and closing
      - Keep it concise but compelling
      - Make sure the letter focuses on how the candidate's skills match the job requirements
      - Return the result as HTML with appropriate paragraph breaks (<p> tags)
    `;

      // Generate content
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();

      // Convert plain text to HTML if needed
      if (!text.includes("<p>")) {
        text = text
          .split("\n\n")
          .map((para) => `<p>${para}</p>`)
          .join("");
      }

      return text;
    } catch (error) {
      console.error("Error generating cover letter:", error);
      throw new Error("Failed to generate cover letter with Gemini API");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);
    setSaveStatus(null);

    try {
      // Generate the cover letter using Gemini API
      const generatedLetter = await generateCoverLetterWithGemini(formData);

      // Update the state with the generated content
      setGeneratedContent(generatedLetter);
      setSuccess(true);

      // Scroll to the generated content on mobile
      if (window.innerWidth < 1024) {
        setTimeout(() => {
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
          });
        }, 100);
      }
    } catch (err) {
      setError("Failed to generate cover letter. Please try again.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  // New function to save the cover letter to the backend
  const saveCoverLetter = async () => {
    if (!generatedContent) {
      setError("No cover letter to save. Please generate one first.");
      return;
    }

    setIsSaving(true);
    setSaveStatus(null);
    
    try {
      // Prepare the data to send to the backend
      const coverLetterData = {
        title: formData.title,
        company: formData.company,
        jobTitle: formData.jobTitle,
        content: generatedContent,
        formData: {
          ...formData,
          // Make sure we don't include undefined or null values
          // that might cause issues with JSON.stringify in the backend
          hiringManager: formData.hiringManager || "",
          education: formData.education || "",
          achievements: formData.achievements || "",
          customizationNotes: formData.customizationNotes || "",
          availabilityDate: formData.availabilityDate || ""
        }
      };

      // Send the data to the backend
      const response = await coverLetterApi.createCoverLetter(coverLetterData);
      
      // Handle successful save
      setSaveStatus("success");
      
      // Redirect to the cover letters page after a short delay
      setTimeout(() => {
        router.push("/dashboard/ai-tools/cover-letter-generator");
      }, 1500);
      
    } catch (err) {
      // Handle error
      setSaveStatus("error");
      setError("Failed to save cover letter. Please try again.");
      console.error("Save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedContent) return;

    // Create temporary element to strip HTML tags for clipboard
    const tempElement = document.createElement("div");
    tempElement.innerHTML = generatedContent;
    const textToCopy = tempElement.textContent || tempElement.innerText;

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        // Show a temporary "Copied!" message
        const copyButton = document.getElementById("copy-button");
        const originalText = copyButton.textContent;
        copyButton.textContent = "Copied!";
        setTimeout(() => {
          copyButton.textContent = originalText;
        }, 2000);
      })
      .catch((err) => {
        console.error("Failed to copy: ", err);
      });
  };

  const toneOptions = [
    { value: "professional", label: "Professional" },
    { value: "friendly", label: "Friendly" },
    { value: "enthusiastic", label: "Enthusiastic" },
    { value: "formal", label: "Formal" },
    { value: "confident", label: "Confident" },
    { value: "creative", label: "Creative" },
    { value: "conversational", label: "Conversational" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header Section */}
      <div className="bg-neutral-800 text-white p-6 rounded-xl shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <span className="text-4xl text-cyan-400">
              <SiRoboflow />
            </span>
            <h1 className="text-3xl font-bold ml-3">Create Cover Letter</h1>
          </div>
          <Link
            href="/dashboard/ai-tools/cover-letter-generator"
            className="flex items-center text-cyan-400 hover:text-cyan-300"
          >
            <IconArrowLeft className="w-5 h-5 mr-1" />
            Back to Cover Letters
          </Link>
        </div>
        <p className="text-gray-300 text-lg">
          Fill in the details below to generate a personalized cover letter
          tailored to your application.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-500 text-white p-4 rounded-md flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <IconX className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="bg-green-500 text-white p-4 rounded-md">
          Cover letter successfully generated!
        </div>
      )}

      {/* Form Section */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="bg-neutral-800 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white border-b border-neutral-700 pb-2">
                Cover Letter Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="title" className="block text-gray-300 mb-1">
                    Cover Letter Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="e.g. Marketing Manager - ABC Company"
                  />
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white border-b border-neutral-700 pb-2">
                Your Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-gray-300 mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label
                    htmlFor="currentPosition"
                    className="block text-gray-300 mb-1"
                  >
                    Current Position
                  </label>
                  <input
                    type="text"
                    id="currentPosition"
                    name="currentPosition"
                    value={formData.currentPosition}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Senior Developer"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="john.doe@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-gray-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="(123) 456-7890"
                  />
                </div>

                <div>
                  <label
                    htmlFor="education"
                    className="block text-gray-300 mb-1"
                  >
                    Education
                  </label>
                  <input
                    type="text"
                    id="education"
                    name="education"
                    value={formData.education}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Bachelor's in Computer Science, University of Example"
                  />
                </div>

                <div>
                  <label
                    htmlFor="availabilityDate"
                    className="block text-gray-300 mb-1"
                  >
                    Availability Date
                  </label>
                  <input
                    type="text"
                    id="availabilityDate"
                    name="availabilityDate"
                    value={formData.availabilityDate}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Immediate, 2 weeks notice, specific date, etc."
                  />
                </div>
              </div>
            </div>

            {/* Job Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white border-b border-neutral-700 pb-2">
                Job Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="company" className="block text-gray-300 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    required
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="ABC Company"
                  />
                </div>

                <div>
                  <label
                    htmlFor="jobTitle"
                    className="block text-gray-300 mb-1"
                  >
                    Job Title
                  </label>
                  <input
                    type="text"
                    id="jobTitle"
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    required
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Marketing Manager"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hiringManager"
                    className="block text-gray-300 mb-1"
                  >
                    Hiring Manager Name (if known)
                  </label>
                  <input
                    type="text"
                    id="hiringManager"
                    name="hiringManager"
                    value={formData.hiringManager}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Jane Smith"
                  />
                </div>

                <div>
                  <label htmlFor="tone" className="block text-gray-300 mb-1">
                    Preferred Tone
                  </label>
                  <select
                    id="tone"
                    name="tone"
                    value={formData.tone}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                  >
                    {toneOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="jobDescription"
                    className="block text-gray-300 mb-1"
                  >
                    Job Description{" "}
                    <span className="text-cyan-400">
                      (important for tailoring your letter)
                    </span>
                  </label>
                  <textarea
                    id="jobDescription"
                    name="jobDescription"
                    value={formData.jobDescription}
                    onChange={handleChange}
                    rows="5"
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Paste the full job description here to help AI generate a more tailored cover letter"
                    required
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white border-b border-neutral-700 pb-2">
                Additional Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div>
                  <label
                    htmlFor="keySkills"
                    className="block text-gray-300 mb-1"
                  >
                    Key Skills (separate with commas)
                  </label>
                  <input
                    type="text"
                    id="keySkills"
                    name="keySkills"
                    value={formData.keySkills}
                    onChange={handleChange}
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Project management, SEO, Content strategy, Team leadership"
                  />
                </div>

                <div>
                  <label
                    htmlFor="relevantExperience"
                    className="block text-gray-300 mb-1"
                  >
                    Relevant Experience
                  </label>
                  <textarea
                    id="relevantExperience"
                    name="relevantExperience"
                    value={formData.relevantExperience}
                    onChange={handleChange}
                    rows="4"
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Brief description of your most relevant experience for this position"
                  ></textarea>
                </div>

                <div>
                  <label
                    htmlFor="achievements"
                    className="block text-gray-300 mb-1"
                  >
                    Key Achievements
                  </label>
                  <textarea
                    id="achievements"
                    name="achievements"
                    value={formData.achievements}
                    onChange={handleChange}
                    rows="3"
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="List notable achievements relevant to this role (e.g., 'Increased sales by 30%', 'Led team of 5 developers')"
                  ></textarea>
                </div>

                <div>
                  <label
                    htmlFor="customizationNotes"
                    className="block text-gray-300 mb-1"
                  >
                    Additional Notes
                  </label>
                  <textarea
                    id="customizationNotes"
                    name="customizationNotes"
                    value={formData.customizationNotes}
                    onChange={handleChange}
                    rows="3"
                    className="w-full bg-neutral-700 text-white rounded-md p-2 border border-neutral-600 focus:border-cyan-400 focus:outline-none"
                    placeholder="Any specific points you'd like to highlight or additional context"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-neutral-600 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center transition-colors"
              >
                {isGenerating ? (
                  <>
                    <IconLoader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating Cover Letter...
                  </>
                ) : (
                  <>
                    <IconSend className="w-5 h-5 mr-2" />
                    Generate Cover Letter
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        {/* Cover Letter Display - Right Column */}

        <div className="bg-neutral-800 rounded-xl p-6 lg:w-2/5 sticky top-6 self-start">
          <div className="flex justify-between items-center border-b border-neutral-700 pb-2 mb-4">
            <h2 className="text-xl font-semibold text-white">
              Generated Cover Letter
            </h2>
            <div className="flex space-x-2">
              {generatedContent && (
                <>
                  <button
                    id="copy-button"
                    onClick={copyToClipboard}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1 rounded-md text-sm"
                  >
                    Copy
                  </button>
                  <button
                    onClick={saveCoverLetter}
                    disabled={isSaving || !generatedContent}
                    className="bg-green-600 hover:bg-green-500 disabled:bg-neutral-600 text-white px-3 py-1 rounded-md text-sm flex items-center"
                  >
                    {isSaving ? (
                      <>
                        <IconLoader2 className="w-4 h-4 mr-1 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        {saveStatus === "success" ? (
                          <>
                            <IconCheck className="w-4 h-4 mr-1" />
                            Saved!
                          </>
                        ) : (
                          "Save"
                        )}
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
          {generatedContent ? (
            <div className="bg-neutral-700 p-4 rounded-md text-white overflow-auto max-h-[800px]">
              <div dangerouslySetInnerHTML={{ __html: generatedContent }} />
            </div>
          ) : (
            <div className="bg-neutral-700 p-4 rounded-md text-gray-400 flex items-center justify-center h-[400px]">
              Complete the form and click "Generate Cover Letter" to see your
              personalized letter here.
            </div>
          )}
          
          {/* Save status notification */}
          {saveStatus === "success" && (
            <div className="mt-4 bg-green-500 text-white p-3 rounded-md flex items-center justify-between">
              <span className="flex items-center">
                <IconCheck className="w-5 h-5 mr-2" />
                Cover letter saved successfully! Redirecting...
              </span>
              <button onClick={() => setSaveStatus(null)}>
                <IconX className="w-5 h-5" />
              </button>
            </div>
          )}
          
          {saveStatus === "error" && (
            <div className="mt-4 bg-red-500 text-white p-3 rounded-md flex items-center justify-between">
              <span>Failed to save cover letter. Please try again.</span>
              <button onClick={() => setSaveStatus(null)}>
                <IconX className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateCoverLetter;
