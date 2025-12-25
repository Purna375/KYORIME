"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProfileForm from './ProfileForm';
import RoleSelection from './RoleSelection';
import Assessment from './Assessment';
import { motion, AnimatePresence } from 'framer-motion';
import { IconCheck, IconArrowRight, IconLoader } from '@tabler/icons-react';

const STEPS = [
  { id: 1, name: 'Profile', component: 'profile' },
  { id: 2, name: 'Role Selection', component: 'role' },
  { id: 3, name: 'Assessment', component: 'assessment' }
];

export default function OnboardingFlow() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleProfileComplete = (data) => {
    setProfileData(data);
    setCurrentStep(2);
  };

  const handleRoleSelect = (role) => {
    // role: { name: string }
    setSelectedRole(role);
    setCurrentStep(3);
  };

  const handleAssessmentComplete = async (results) => {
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

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <ProfileForm onComplete={handleProfileComplete} />;
      case 2:
        return <RoleSelection onSelect={handleRoleSelect} onBack={() => setCurrentStep(1)} />;
      case 3:
        return (
          <Assessment 
            roleName={selectedRole?.name} 
            onComplete={handleAssessmentComplete}
            onBack={() => setCurrentStep(2)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-purple-900 to-neutral-900">
      <div className="container mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center relative">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      currentStep > step.id
                        ? 'bg-green-500 border-green-500'
                        : currentStep === step.id
                        ? 'bg-purple-600 border-purple-500'
                        : 'bg-neutral-800 border-neutral-700'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <IconCheck className="w-6 h-6 text-white" />
                    ) : (
                      <span className="text-white font-semibold">{step.id}</span>
                    )}
                  </motion.div>
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 + 0.1 }}
                    className={`mt-2 text-sm font-medium ${
                      currentStep >= step.id ? 'text-white' : 'text-neutral-500'
                    }`}
                  >
                    {step.name}
                  </motion.p>
                </div>
                {index < STEPS.length - 1 && (
                  <div className="flex-1 h-0.5 mx-4 bg-neutral-700 relative top-[-24px]">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: currentStep > step.id ? '100%' : '0%' }}
                      transition={{ duration: 0.5 }}
                      className="h-full bg-purple-500"
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>

        {isLoading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-neutral-800 rounded-lg p-8 flex flex-col items-center">
              <IconLoader className="w-12 h-12 text-purple-500 animate-spin mb-4" />
              <p className="text-white text-lg">Completing setup...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
