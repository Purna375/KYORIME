"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IconCode, IconDatabase, IconBrain, IconCloud, IconDeviceMobile, IconTestPipe, IconPalette, IconArrowRight, IconArrowLeft, IconLoader, IconCheck } from '@tabler/icons-react';

const ROLE_ICONS = {
  'Full Stack Developer': IconCode,
  'Frontend Developer': IconPalette,
  'Backend Developer': IconDatabase,
  'Data Scientist': IconBrain,
  'DevOps Engineer': IconCloud,
  'Mobile Developer': IconDeviceMobile,
  'QA Engineer': IconTestPipe,
  'UI/UX Designer': IconPalette
};

export default function RoleSelection({ onSelect, onBack }) {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [roleName, setRoleName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/roles`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setRoles(data.data.roles || []);
      } else {
        setError('Failed to load roles');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      setError('An error occurred while loading roles');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleSelect = async () => {
    const finalRole = roleName?.trim() || selectedRole?.role_name;
    if (!finalRole) {
      setError('Please enter or select a role');
      return;
    }

    setIsSubmitting(true);
    setError('');

    // No backend role selection necessary; proceed with free-text role
    onSelect({ name: finalRole });
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto bg-neutral-800/50 backdrop-blur-lg rounded-2xl p-8 border border-neutral-700">
        <div className="flex flex-col items-center justify-center py-12">
          <IconLoader className="w-12 h-12 text-purple-500 animate-spin mb-4" />
          <p className="text-neutral-400">Loading available roles...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto"
    >
      <div className="bg-neutral-800/50 backdrop-blur-lg rounded-2xl p-8 border border-neutral-700">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Select Your Target Role</h2>
          <p className="text-neutral-400">
            Enter your target role or pick from suggestions below. We'll tailor your assessment to this role.
          </p>
        </div>

        {/* Free text role input */}
        <div className="mb-6">
          <label className="block text-sm text-neutral-400 mb-2">Your Target Role</label>
          <input
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="e.g., Data Engineer, iOS Developer, AI Researcher"
            className="w-full px-4 py-3 rounded-lg bg-neutral-900 border border-neutral-700 text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500"
          />
          <p className="text-xs text-neutral-500 mt-2">We'll generate a custom assessment when you continue.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Roles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {roles.map((role, index) => {
            const Icon = ROLE_ICONS[role.role_name] || IconCode;
            const isSelected = selectedRole?.id === role.id;

            return (
              <motion.button
                key={role.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedRole(role)}
                className={`relative p-6 rounded-xl border-2 transition-all text-left ${
                  isSelected
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-neutral-700 bg-neutral-900 hover:border-neutral-600'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4">
                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                      <IconCheck className="w-4 h-4 text-white" />
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${
                    isSelected ? 'bg-purple-500' : 'bg-neutral-800'
                  }`}>
                    <Icon className={`w-6 h-6 ${
                      isSelected ? 'text-white' : 'text-purple-400'
                    }`} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {role.role_name}
                    </h3>
                    <p className="text-sm text-neutral-400 mb-3">
                      {role.description}
                    </p>
                    
                    {role.required_skills?.skills && (
                      <div className="flex flex-wrap gap-1">
                        {role.required_skills.skills.slice(0, 3).map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-xs px-2 py-1 bg-neutral-800 text-neutral-300 rounded"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between pt-4 border-t border-neutral-700">
          <button
            onClick={onBack}
            className="px-6 py-3 bg-neutral-700 text-white rounded-lg font-semibold hover:bg-neutral-600 transition-all flex items-center gap-2"
          >
            <IconArrowLeft className="w-5 h-5" />
            Back
          </button>

          <button
            onClick={handleRoleSelect}
            disabled={(roleName.trim() === '' && !selectedRole) || isSubmitting}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <IconLoader className="w-5 h-5 animate-spin" />
                Proceeding...
              </>
            ) : (
              <>
                Continue to Assessment
                <IconArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
