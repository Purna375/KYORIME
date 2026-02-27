"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProfileForm from './ProfileForm';
import { motion, AnimatePresence } from 'framer-motion';
import { IconCheck, IconArrowRight, IconLoader } from '@tabler/icons-react';

const STEPS = [
  { id: 1, name: 'Personal Details' },
  { id: 2, name: 'Academic Info' }
];

export default function OnboardingFlow() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleProfileComplete = async (data) => {
    setProfileData(data);
    await completeOnboarding();
  };

  const completeOnboarding = async () => {
    setIsLoading(true);
    try {
      // Mark onboarding as complete
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/onboarding/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
        }
      });

      if (response.ok) {
        // Redirect to dashboard
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextStep = (data) => {
    setProfileData(prev => ({ ...prev, ...data }));
    setCurrentStep(prev => prev + 1);
  };

  const handleBackStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const renderStepContent = () => {
    return (
      <ProfileForm
        step={currentStep}
        onNext={handleNextStep}
        onBack={handleBackStep}
        onComplete={handleProfileComplete}
        initialData={profileData}
      />
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-white mb-3">Complete Your Profile</h1>
          <p className="text-neutral-400">Please provide your details to personalize your experience.</p>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border transition-all ${currentStep >= step.id
                      ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]'
                      : 'bg-neutral-900 text-neutral-500 border-neutral-800'
                    }`}
                >
                  {currentStep > step.id ? <IconCheck size={16} /> : step.id}
                </div>
                <span className={`text-sm font-medium ${currentStep >= step.id ? 'text-white' : 'text-neutral-500'}`}>
                  {step.name}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`w-12 h-[1px] ${currentStep > step.id ? 'bg-white' : 'bg-neutral-800'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Form Container */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl relative overflow-hidden">
          <div className="p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {isLoading && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[300]">
            <div className="flex flex-col items-center gap-4">
              <IconLoader className="w-10 h-10 text-white animate-spin" />
              <p className="text-white font-medium">Finalizing your profile...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
