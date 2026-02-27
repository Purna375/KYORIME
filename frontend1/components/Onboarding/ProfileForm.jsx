"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  IconUser,
  IconSchool,
  IconArrowRight,
  IconArrowLeft,
  IconLoader,
  IconCheck
} from '@tabler/icons-react';

export default function ProfileForm({ step, onNext, onBack, onComplete, initialData }) {
  const [formData, setFormData] = useState(initialData || {
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    city: '',
    college_name: '',
    roll_number: '',
    graduation_year: '2025',
    degree: '',
    branch: '',
    cgpa: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [existingProfile, setExistingProfile] = useState(null);

  useEffect(() => {
    if (!initialData) {
      fetchExistingProfile();
    }
  }, []);

  const fetchExistingProfile = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/profile`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data.profile) {
          setExistingProfile(data.data.profile);
          setFormData(prev => ({
            ...prev,
            ...data.data.profile,
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStepSubmit = (e) => {
    e.preventDefault();
    if (step === 1) {
      onNext(formData);
    } else {
      finalizeProfile();
    }
  };

  const finalizeProfile = async () => {
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        onComplete(data.data.profile);
      } else {
        setError(data.message || 'Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      setError('An error occurred while saving your profile');
    } finally {
      setIsLoading(false);
    }
  };

  const isCollegeLocked = existingProfile?.college_locked;

  const inputClasses = "w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-white/30 transition-all";
  const labelClasses = "block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2 ml-1";

  return (
    <form onSubmit={handleStepSubmit} className="space-y-8">
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {step === 1 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 flex items-center gap-3 mb-2">
            <div className="p-2 bg-neutral-800 rounded-lg text-white">
              <IconUser size={20} />
            </div>
            <h3 className="text-xl font-bold text-white">Personal Information</h3>
          </div>

          <div className="md:col-span-2">
            <label className={labelClasses}>Full Name</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name || ''}
              onChange={handleChange}
              required
              className={inputClasses}
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className={labelClasses}>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email || ''}
              onChange={handleChange}
              required
              className={inputClasses}
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className={labelClasses}>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone || ''}
              onChange={handleChange}
              className={inputClasses}
              placeholder="+91 9876543210"
            />
          </div>

          <div>
            <label className={labelClasses}>Date of Birth</label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth || ''}
              onChange={handleChange}
              className={inputClasses}
            />
          </div>

          <div>
            <label className={labelClasses}>Gender</label>
            <select
              name="gender"
              value={formData.gender || ''}
              onChange={handleChange}
              className={inputClasses}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 flex items-center gap-3 mb-2">
            <div className="p-2 bg-neutral-800 rounded-lg text-white">
              <IconSchool size={20} />
            </div>
            <h3 className="text-xl font-bold text-white">Academic Details</h3>
          </div>

          <div className="md:col-span-2">
            <label className={labelClasses}>College Name</label>
            <input
              type="text"
              name="college_name"
              value={formData.college_name || ''}
              onChange={handleChange}
              required
              disabled={isCollegeLocked}
              className={`${inputClasses} ${isCollegeLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
              placeholder="Your institution name"
            />
          </div>

          <div>
            <label className={labelClasses}>Roll Number</label>
            <input
              type="text"
              name="roll_number"
              value={formData.roll_number || ''}
              onChange={handleChange}
              required
              disabled={isCollegeLocked}
              className={`${inputClasses} ${isCollegeLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
              placeholder="e.g. 20CS001"
            />
          </div>

          <div>
            <label className={labelClasses}>Degree</label>
            <input
              type="text"
              name="degree"
              value={formData.degree || ''}
              onChange={handleChange}
              className={inputClasses}
              placeholder="e.g. B.Tech"
            />
          </div>

          <div>
            <label className={labelClasses}>Graduation Year</label>
            <input
              type="number"
              name="graduation_year"
              value={formData.graduation_year || ''}
              onChange={handleChange}
              className={inputClasses}
            />
          </div>

          <div>
            <label className={labelClasses}>CGPA / Percentage</label>
            <input
              type="text"
              name="cgpa"
              value={formData.cgpa || ''}
              onChange={handleChange}
              className={inputClasses}
              placeholder="e.g. 8.5"
            />
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-neutral-800">
        {step > 1 ? (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors py-2 px-4"
          >
            <IconArrowLeft size={18} /> Back
          </button>
        ) : (
          <div />
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="bg-white text-black hover:bg-neutral-200 px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
        >
          {isLoading ? (
            <IconLoader className="animate-spin" size={20} />
          ) : step === 1 ? (
            <>Next Step <IconArrowRight size={20} /></>
          ) : (
            <>Complete Setup <IconCheck size={20} /></>
          )}
        </button>
      </div>
    </form>
  );
}
