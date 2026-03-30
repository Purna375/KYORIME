"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconUser,
  IconMail,
  IconPhone,
  IconMapPin,
  IconBriefcase,
  IconSchool,
  IconCode,
  IconPlus,
  IconTrash,
  IconSparkles,
  IconArrowRight,
  IconLoader2,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from 'react-toastify';

const ResumeInputForm = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);

  // Personal Information
  const [personalInfo, setPersonalInfo] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
  });

  // Experience
  const [experience, setExperience] = useState([
    {
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      achievements: [""],
    },
  ]);

  // Education
  const [education, setEducation] = useState([
    {
      degree: "",
      institution: "",
      location: "",
      startDate: "",
      endDate: "",
      gpa: "",
    },
  ]);

  // Skills
  const [skills, setSkills] = useState({
    technical: [""],
    soft: [""],
  });

  // Custom Sections
  const [customSections, setCustomSections] = useState([]);

  // Add custom section
  const addCustomSection = () => {
    setCustomSections([
      ...customSections,
      {
        id: Date.now(),
        title: "",
        items: [""],
      },
    ]);
  };

  // Add experience entry
  const addExperience = () => {
    setExperience([
      ...experience,
      {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        achievements: [""],
      },
    ]);
  };

  // Add education entry
  const addEducation = () => {
    setEducation([
      ...education,
      {
        degree: "",
        institution: "",
        location: "",
        startDate: "",
        endDate: "",
        gpa: "",
      },
    ]);
  };

  // Generate resume
  const handleGenerateResume = async () => {
    try {
      setIsGenerating(true);

      const resumeData = {
        personalInfo,
        experience: experience.filter((exp) => exp.title || exp.company),
        education: education.filter((edu) => edu.degree || edu.institution),
        skills: {
          technical: skills.technical.filter((s) => s.trim()),
          soft: skills.soft.filter((s) => s.trim()),
        },
        customSections: customSections
          .filter((section) => section.title)
          .map((section) => ({
            title: section.title,
            items: section.items.filter((item) => item.trim()),
          })),
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: user?.id || "guest",
            resumeData,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        // Redirect to preview page
        router.push(`/dashboard/ai-tools/resume-builder/preview/${data.resume.id}`);
      } else {
        toast.error("Failed to generate resume. Please try again.");
      }
    } catch (error) {
      console.error("Error generating resume:", error);
      toast.error("Failed to generate resume. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-white mb-3 flex items-center justify-center">
            <IconSparkles className="mr-3 text-cyan-400" size={36} />
            ATS-Friendly Resume Builder
          </h1>
          <p className="text-gray-400 text-lg">
            Create a professional resume optimized for Applicant Tracking Systems
          </p>
        </motion.div>

        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-neutral-800 p-8 space-y-8"
        >
          {/* Personal Information */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <IconUser className="mr-2 text-cyan-400" size={28} />
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name *"
                value={personalInfo.name}
                onChange={(e) =>
                  setPersonalInfo({ ...personalInfo, name: e.target.value })
                }
                className="px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="email"
                placeholder="Email *"
                value={personalInfo.email}
                onChange={(e) =>
                  setPersonalInfo({ ...personalInfo, email: e.target.value })
                }
                className="px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={personalInfo.phone}
                onChange={(e) =>
                  setPersonalInfo({ ...personalInfo, phone: e.target.value })
                }
                className="px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="text"
                placeholder="Location (City, State)"
                value={personalInfo.location}
                onChange={(e) =>
                  setPersonalInfo({ ...personalInfo, location: e.target.value })
                }
                className="px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <textarea
              placeholder="Professional Summary (2-3 sentences highlighting your key strengths)"
              value={personalInfo.summary}
              onChange={(e) =>
                setPersonalInfo({ ...personalInfo, summary: e.target.value })
              }
              rows={4}
              className="mt-4 w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </section>

          {/* Experience Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <IconBriefcase className="mr-2 text-cyan-400" size={28} />
                Work Experience
              </h2>
              <button
                onClick={addExperience}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg flex items-center text-sm font-medium transition-colors"
              >
                <IconPlus size={18} className="mr-1" />
                Add Experience
              </button>
            </div>
            {experience.map((exp, index) => (
              <ExperienceEntry
                key={index}
                exp={exp}
                index={index}
                experience={experience}
                setExperience={setExperience}
              />
            ))}
          </section>

          {/* Education Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <IconSchool className="mr-2 text-cyan-400" size={28} />
                Education
              </h2>
              <button
                onClick={addEducation}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg flex items-center text-sm font-medium transition-colors"
              >
                <IconPlus size={18} className="mr-1" />
                Add Education
              </button>
            </div>
            {education.map((edu, index) => (
              <EducationEntry
                key={index}
                edu={edu}
                index={index}
                education={education}
                setEducation={setEducation}
              />
            ))}
          </section>

          {/* Skills Section */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <IconCode className="mr-2 text-cyan-400" size={28} />
              Skills
            </h2>
            <div className="space-y-4">
              <SkillsInput
                label="Technical Skills"
                skills={skills.technical}
                setSkills={(newSkills) =>
                  setSkills({ ...skills, technical: newSkills })
                }
              />
              <SkillsInput
                label="Soft Skills"
                skills={skills.soft}
                setSkills={(newSkills) => setSkills({ ...skills, soft: newSkills })}
              />
            </div>
          </section>

          {/* Custom Sections */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <IconPlus className="mr-2 text-cyan-400" size={28} />
                Additional Sections
              </h2>
              <button
                onClick={addCustomSection}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg flex items-center text-sm font-medium transition-colors"
              >
                <IconPlus size={18} className="mr-1" />
                Add Section
              </button>
            </div>
            {customSections.map((section, index) => (
              <CustomSection
                key={section.id}
                section={section}
                index={index}
                customSections={customSections}
                setCustomSections={setCustomSections}
              />
            ))}
          </section>

          {/* Generate Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerateResume}
            disabled={isGenerating || !personalInfo.name || !personalInfo.email}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-700 text-white rounded-xl font-bold text-lg flex items-center justify-center shadow-lg shadow-cyan-500/30 transition-all"
          >
            {isGenerating ? (
              <>
                <IconLoader2 className="mr-2 animate-spin" size={24} />
                Generating Resume...
              </>
            ) : (
              <>
                <IconSparkles className="mr-2" size={24} />
                Generate ATS-Friendly Resume
                <IconArrowRight className="ml-2" size={24} />
              </>
            )}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

// Experience Entry Component
const ExperienceEntry = ({ exp, index, experience, setExperience }) => {
  const updateExperience = (field, value) => {
    const newExperience = [...experience];
    newExperience[index] = { ...newExperience[index], [field]: value };
    setExperience(newExperience);
  };

  const addAchievement = () => {
    const newExperience = [...experience];
    newExperience[index].achievements.push("");
    setExperience(newExperience);
  };

  const updateAchievement = (achIndex, value) => {
    const newExperience = [...experience];
    newExperience[index].achievements[achIndex] = value;
    setExperience(newExperience);
  };

  const removeExperience = () => {
    if (experience.length > 1) {
      setExperience(experience.filter((_, i) => i !== index));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 p-6 bg-neutral-800/50 border border-neutral-700 rounded-xl"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-300">
          Experience #{index + 1}
        </h3>
        {experience.length > 1 && (
          <button
            onClick={removeExperience}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            <IconTrash size={20} />
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <input
          type="text"
          placeholder="Job Title *"
          value={exp.title}
          onChange={(e) => updateExperience("title", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="Company *"
          value={exp.company}
          onChange={(e) => updateExperience("company", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="Location"
          value={exp.location}
          onChange={(e) => updateExperience("location", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Start Date (MM/YYYY)"
            value={exp.startDate}
            onChange={(e) => updateExperience("startDate", e.target.value)}
            className="flex-1 px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <input
            type="text"
            placeholder="End Date"
            value={exp.endDate}
            onChange={(e) => updateExperience("endDate", e.target.value)}
            disabled={exp.current}
            className="flex-1 px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:opacity-50"
          />
        </div>
      </div>
      <label className="flex items-center text-gray-300 mb-4">
        <input
          type="checkbox"
          checked={exp.current}
          onChange={(e) => updateExperience("current", e.target.checked)}
          className="mr-2"
        />
        Currently working here
      </label>
      <div className="space-y-2">
        <label className="text-sm text-gray-400">
          Key Achievements (use action verbs)
        </label>
        {exp.achievements.map((achievement, achIndex) => (
          <input
            key={achIndex}
            type="text"
            placeholder="• Increased sales by 30% through strategic marketing..."
            value={achievement}
            onChange={(e) => updateAchievement(achIndex, e.target.value)}
            className="w-full px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        ))}
        <button
          onClick={addAchievement}
          className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center mt-2"
        >
          <IconPlus size={16} className="mr-1" />
          Add Achievement
        </button>
      </div>
    </motion.div>
  );
};

// Education Entry Component
const EducationEntry = ({ edu, index, education, setEducation }) => {
  const updateEducation = (field, value) => {
    const newEducation = [...education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setEducation(newEducation);
  };

  const removeEducation = () => {
    if (education.length > 1) {
      setEducation(education.filter((_, i) => i !== index));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 p-6 bg-neutral-800/50 border border-neutral-700 rounded-xl"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-300">
          Education #{index + 1}
        </h3>
        {education.length > 1 && (
          <button
            onClick={removeEducation}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            <IconTrash size={20} />
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Degree *"
          value={edu.degree}
          onChange={(e) => updateEducation("degree", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="Institution *"
          value={edu.institution}
          onChange={(e) => updateEducation("institution", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="Location"
          value={edu.location}
          onChange={(e) => updateEducation("location", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="GPA (optional)"
          value={edu.gpa}
          onChange={(e) => updateEducation("gpa", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="Start Date (MM/YYYY)"
          value={edu.startDate}
          onChange={(e) => updateEducation("startDate", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
        <input
          type="text"
          placeholder="End Date (MM/YYYY)"
          value={edu.endDate}
          onChange={(e) => updateEducation("endDate", e.target.value)}
          className="px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        />
      </div>
    </motion.div>
  );
};

// Skills Input Component
const SkillsInput = ({ label, skills, setSkills }) => {
  const addSkill = () => {
    setSkills([...skills, ""]);
  };

  const updateSkill = (index, value) => {
    const newSkills = [...skills];
    newSkills[index] = value;
    setSkills(newSkills);
  };

  const removeSkill = (index) => {
    if (skills.length > 1) {
      setSkills(skills.filter((_, i) => i !== index));
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-2">
        {label}
      </label>
      <div className="space-y-2">
        {skills.map((skill, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              placeholder="Enter skill"
              value={skill}
              onChange={(e) => updateSkill(index, e.target.value)}
              className="flex-1 px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            {skills.length > 1 && (
              <button
                onClick={() => removeSkill(index)}
                className="px-3 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-red-400 hover:text-red-300 transition-colors"
              >
                <IconTrash size={20} />
              </button>
            )}
          </div>
        ))}
        <button
          onClick={addSkill}
          className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center mt-2"
        >
          <IconPlus size={16} className="mr-1" />
          Add Skill
        </button>
      </div>
    </div>
  );
};

// Custom Section Component
const CustomSection = ({ section, index, customSections, setCustomSections }) => {
  const updateSection = (field, value) => {
    const newSections = [...customSections];
    newSections[index] = { ...newSections[index], [field]: value };
    setCustomSections(newSections);
  };

  const addItem = () => {
    const newSections = [...customSections];
    newSections[index].items.push("");
    setCustomSections(newSections);
  };

  const updateItem = (itemIndex, value) => {
    const newSections = [...customSections];
    newSections[index].items[itemIndex] = value;
    setCustomSections(newSections);
  };

  const removeSection = () => {
    setCustomSections(customSections.filter((_, i) => i !== index));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 p-6 bg-neutral-800/50 border border-neutral-700 rounded-xl"
    >
      <div className="flex justify-between items-start mb-4">
        <input
          type="text"
          placeholder="Section Title (e.g., Certifications, Awards, Projects)"
          value={section.title}
          onChange={(e) => updateSection("title", e.target.value)}
          className="flex-1 px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 font-semibold"
        />
        <button
          onClick={removeSection}
          className="ml-4 text-red-400 hover:text-red-300 transition-colors"
        >
          <IconTrash size={20} />
        </button>
      </div>
      <div className="space-y-2">
        {section.items.map((item, itemIndex) => (
          <input
            key={itemIndex}
            type="text"
            placeholder="Enter item"
            value={item}
            onChange={(e) => updateItem(itemIndex, e.target.value)}
            className="w-full px-4 py-3 bg-neutral-900 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        ))}
        <button
          onClick={addItem}
          className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center mt-2"
        >
          <IconPlus size={16} className="mr-1" />
          Add Item
        </button>
      </div>
    </motion.div>
  );
};

export default ResumeInputForm;

