"use client";
import React, { useState } from "react";
import {
  IconArrowLeft,
  IconSend,
  IconLoader2,
  IconCheck,
  IconX,
  IconFileText,
  IconUser,
  IconBriefcase,
  IconMail,
  IconPhone,
  IconSchool,
  IconCalendar,
  IconBuilding,
  IconWriting,
  IconBulb,
  IconSparkles
} from "@tabler/icons-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useApi } from "@/utils/api";
import { motion, AnimatePresence } from "framer-motion";

function CreateCoverLetter() {
  const router = useRouter();
  const { coverLetterApi } = useApi();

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
    jobDescription: "",
    education: "",
    achievements: "",
    customizationNotes: "",
    tone: "professional",
    availabilityDate: "",
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null);

  const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);

  const generateCoverLetterWithGemini = async (data) => {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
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

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();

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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);
    setSaveStatus(null);

    try {
      const generatedLetter = await generateCoverLetterWithGemini(formData);
      setGeneratedContent(generatedLetter);
      setSuccess(true);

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

  const saveCoverLetter = async () => {
    if (!generatedContent) {
      setError("No cover letter to save. Please generate one first.");
      return;
    }

    setIsSaving(true);
    setSaveStatus(null);

    try {
      const coverLetterData = {
        title: formData.title,
        company: formData.company,
        jobTitle: formData.jobTitle,
        content: generatedContent,
        formData: {
          ...formData,
          hiringManager: formData.hiringManager || "",
          education: formData.education || "",
          achievements: formData.achievements || "",
          customizationNotes: formData.customizationNotes || "",
          availabilityDate: formData.availabilityDate || ""
        }
      };

      await coverLetterApi.createCoverLetter(coverLetterData);
      setSaveStatus("success");
      setTimeout(() => {
        router.push("/dashboard/ai-tools/cover-letter-generator");
      }, 1500);

    } catch (err) {
      setSaveStatus("error");
      setError("Failed to save cover letter. Please try again.");
      console.error("Save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedContent) return;
    const tempElement = document.createElement("div");
    tempElement.innerHTML = generatedContent;
    const textToCopy = tempElement.textContent || tempElement.innerText;

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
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

  // UI Components
  const InputField = ({ label, icon: Icon, id, ...props }) => (
    <div className="relative group">
      <label htmlFor={id} className="block text-gray-400 text-sm mb-1 ml-1 group-focus-within:text-cyan-400 transition-colors">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 group-focus-within:text-cyan-400 transition-colors">
          {Icon && <Icon size={18} />}
        </div>
        <input
          id={id}
          className="w-full bg-neutral-900/50 text-white rounded-lg pl-10 pr-4 py-2.5 border border-neutral-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 focus:outline-none transition-all placeholder-gray-600"
          {...props}
        />
      </div>
    </div>
  );

  const TextAreaField = ({ label, icon: Icon, id, ...props }) => (
    <div className="relative group">
      <label htmlFor={id} className="block text-gray-400 text-sm mb-1 ml-1 group-focus-within:text-cyan-400 transition-colors">
        {label}
      </label>
      <div className="relative">
        <div className="absolute top-3 left-3 text-gray-500 group-focus-within:text-cyan-400 transition-colors pointer-events-none">
          {Icon && <Icon size={18} />}
        </div>
        <textarea
          id={id}
          className="w-full bg-neutral-900/50 text-white rounded-lg pl-10 pr-4 py-3 border border-neutral-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 focus:outline-none transition-all placeholder-gray-600 min-h-[100px]"
          {...props}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 p-4 md:p-8 font-sans">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-8"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-gradient-to-r from-neutral-900 to-neutral-800 p-6 rounded-2xl border border-neutral-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div className="flex items-center gap-4 z-10">
            <div className="p-3 bg-neutral-800 rounded-xl border border-neutral-700 shadow-lg">
              <IconWriting className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                Create Cover Letter
              </h1>
              <p className="text-gray-400 mt-1">
                AI-powered personalization for your dream job
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/ai-tools/cover-letter-generator"
            className="flex items-center px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-gray-300 rounded-lg transition-colors border border-neutral-700 hover:border-cyan-500/30 z-10"
          >
            <IconArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1"
          >
            <form onSubmit={handleSubmit} className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-8">

              {/* Cover Letter Details */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <IconFileText className="text-cyan-500" size={20} />
                  <h2 className="text-lg font-semibold text-white">Cover Letter Details</h2>
                </div>
                <div className="grid md:grid-cols-1 gap-4">
                  <InputField
                    label="Cover Letter Title"
                    icon={IconFileText}
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Marketing Manager - ABC Company"
                  />
                </div>
              </section>

              {/* Personal Info */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <IconUser className="text-purple-500" size={20} />
                  <h2 className="text-lg font-semibold text-white">Your Information</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <InputField label="Full Name" icon={IconUser} id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="John Doe" />
                  <InputField label="Current Position" icon={IconBriefcase} id="currentPosition" name="currentPosition" value={formData.currentPosition} onChange={handleChange} placeholder="Senior Developer" />
                  <InputField label="Email" icon={IconMail} type="email" id="email" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" />
                  <InputField label="Phone" icon={IconPhone} type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="(555) 123-4567" />
                  <InputField label="Education" icon={IconSchool} id="education" name="education" value={formData.education} onChange={handleChange} placeholder="Degree & University" />
                  <InputField label="Availability" icon={IconCalendar} id="availabilityDate" name="availabilityDate" value={formData.availabilityDate} onChange={handleChange} placeholder="Immediate / 2 Weeks" />
                </div>
              </section>

              {/* Job Info */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <IconBuilding className="text-blue-500" size={20} />
                  <h2 className="text-lg font-semibold text-white">Job Details</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <InputField label="Company Name" icon={IconBuilding} id="company" name="company" value={formData.company} onChange={handleChange} required placeholder="Acme Corp" />
                  <InputField label="Job Title" icon={IconBriefcase} id="jobTitle" name="jobTitle" value={formData.jobTitle} onChange={handleChange} required placeholder="Product Manager" />
                  <InputField label="Hiring Manager" icon={IconUser} id="hiringManager" name="hiringManager" value={formData.hiringManager} onChange={handleChange} placeholder="Jane Smith" />

                  <div className="relative group">
                    <label htmlFor="tone" className="block text-gray-400 text-sm mb-1 ml-1 group-focus-within:text-cyan-400 transition-colors">
                      Preferred Tone
                    </label>
                    <div className="relative">
                      <IconSparkles className="absolute left-3 top-2.5 text-gray-500 pointer-events-none" size={18} />
                      <select
                        id="tone"
                        name="tone"
                        value={formData.tone}
                        onChange={handleChange}
                        className="w-full bg-neutral-900/50 text-white rounded-lg pl-10 pr-4 py-2.5 border border-neutral-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 focus:outline-none transition-all appearance-none cursor-pointer"
                      >
                        {toneOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <TextAreaField
                      label="Job Description"
                      icon={IconFileText}
                      id="jobDescription"
                      name="jobDescription"
                      value={formData.jobDescription}
                      onChange={handleChange}
                      rows="6"
                      required
                      placeholder="Paste the full job description here. This is crucial for matching keywords!"
                    />
                  </div>
                </div>
              </section>

              {/* Additional Info */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <IconBulb className="text-yellow-500" size={20} />
                  <h2 className="text-lg font-semibold text-white">Why You?</h2>
                </div>
                <div className="grid gap-4">
                  <InputField label="Key Skills (Comma Separated)" icon={IconSparkles} id="keySkills" name="keySkills" value={formData.keySkills} onChange={handleChange} placeholder="e.g. React, Node.js, Agile Leadership" />
                  <TextAreaField label="Relevant Experience Summary" icon={IconBriefcase} id="relevantExperience" name="relevantExperience" value={formData.relevantExperience} onChange={handleChange} rows="3" placeholder="Briefly highlight your most relevant experience..." />
                  <TextAreaField label="Key Achievements" icon={IconCheck} id="achievements" name="achievements" value={formData.achievements} onChange={handleChange} rows="3" placeholder="e.g. Increased sales by 20%..." />
                  <TextAreaField label="Additional Notes" icon={IconWriting} id="customizationNotes" name="customizationNotes" value={formData.customizationNotes} onChange={handleChange} rows="2" placeholder="Any specific context..." />
                </div>
              </section>

              {/* Action Buttons */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isGenerating}
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-neutral-700 disabled:to-neutral-700 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center transition-all shadow-lg shadow-cyan-900/20"
              >
                {isGenerating ? (
                  <>
                    <IconLoader2 className="w-6 h-6 mr-2 animate-spin" />
                    <span className="animate-pulse">Crafting your letter...</span>
                  </>
                ) : (
                  <>
                    <IconSend className="w-6 h-6 mr-2" />
                    Generate Cover Letter
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Preview Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:w-[45%] sticky top-6 self-start space-y-6"
          >
            {/* Notifications */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl flex justify-between items-center"
                >
                  <span className="text-sm">{error}</span>
                  <button onClick={() => setError(null)}><IconX className="w-4 h-4" /></button>
                </motion.div>
              )}
              {saveStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="bg-green-500/10 border border-green-500/50 text-green-200 p-4 rounded-xl flex justify-between items-center"
                >
                  <span className="flex items-center text-sm"><IconCheck className="w-4 h-4 mr-2" /> Saved successfully! Redirecting...</span>
                  <button onClick={() => setSaveStatus(null)}><IconX className="w-4 h-4" /></button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Document Preview */}
            <div className="bg-neutral-800 rounded-2xl p-1 border border-neutral-700 shadow-2xl overflow-hidden relative">
              <div className="bg-neutral-900 p-4 border-b border-neutral-800 flex justify-between items-center">
                <h3 className="font-semibold text-gray-200 flex items-center gap-2">
                  <IconFileText size={18} className="text-cyan-400" />
                  Live Preview
                </h3>
                <div className="flex gap-2">
                  {generatedContent && (
                    <>
                      <button id="copy-button" onClick={copyToClipboard} className="p-2 hover:bg-neutral-800 rounded-lg text-gray-400 hover:text-white transition-colors text-xs font-medium border border-transparent hover:border-neutral-700">
                        Copy
                      </button>
                      <button
                        onClick={saveCoverLetter}
                        disabled={isSaving}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-bold flex items-center shadow-lg shadow-green-900/20 transition-colors"
                      >
                        {isSaving ? <IconLoader2 className="w-3 h-3 animate-spin" /> : "Save Draft"}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-neutral-900/50 p-6 md:p-8 min-h-[600px] flex items-center justify-center relative">
                {generatedContent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white text-gray-900 p-8 md:p-12 w-full h-full min-h-[600px] shadow-xl shadow-black/20 font-serif leading-relaxed text-sm md:text-base selection:bg-cyan-200 selection:text-cyan-900 rounded-sm"
                  >
                    <style jsx>{`
                       .cl-content p { margin-bottom: 1.2em; line-height: 1.6; }
                       .cl-content ul { list-style: disc; margin-left: 1.5em; margin-bottom: 1em; }
                       .cl-content li { margin-bottom: 0.5em; }
                     `}</style>
                    <div className="cl-content" dangerouslySetInnerHTML={{ __html: generatedContent }} />
                  </motion.div>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-neutral-800/50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-neutral-700/50">
                      <IconFileText className="w-10 h-10 text-neutral-600" />
                    </div>
                    <div>
                      <h4 className="text-neutral-400 font-medium">Ready to Write?</h4>
                      <p className="text-neutral-600 text-sm mt-2 max-w-[200px] mx-auto">
                        Fill in the details on the left and watch your cover letter appear here magically.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default CreateCoverLetter;
