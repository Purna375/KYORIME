"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  IconMegaphone,
  IconPlus,
  IconSend,
  IconLoader2,
  IconCalendar,
  IconX,
  IconDeviceMobile
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    message: '',
    priority: 'normal'
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchAnnouncements, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await api.getAnnouncements();
      if (response.success) {
        setAnnouncements(response.data.announcements || []);
      }
    } catch (error) {
      console.error("Error fetching announcements:", error);
      setAnnouncements(getDemoAnnouncements());
    } finally {
      setLoading(false);
    }
  };

  const getDemoAnnouncements = () => [
    {
      id: 1,
      title: "New Assessment Available",
      message: "A new AI/ML assessment is now available. Encourage your students to participate!",
      priority: "high",
      created_at: new Date().toISOString(),
      officer_name: "You"
    },
    {
      id: 2,
      title: "Placement Drive Update",
      message: "Campus placement drive scheduled for next month. Prepare your students.",
      priority: "normal",
      created_at: new Date(Date.now() - 86400000).toISOString(),
      officer_name: "You"
    },
    {
      id: 3,
      title: "Workshop Reminder",
      message: "Technical workshop on Data Structures will be conducted tomorrow at 10 AM.",
      priority: "low",
      created_at: new Date(Date.now() - 172800000).toISOString(),
      officer_name: "You"
    }
  ];

  const handleCreateAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.message) {
      toast.warning("Please fill all fields");
      return;
    }

    setSending(true);
    try {
      const response = await api.createAnnouncement(newAnnouncement);
      if (response.success) {
        toast.success("Announcement sent successfully!");
        setShowCreateModal(false);
        setNewAnnouncement({ title: '', message: '', priority: 'normal' });
        fetchAnnouncements();
      }
    } catch (error) {
      toast.error("Failed to send announcement");
    } finally {
      setSending(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'red';
      case 'normal': return 'blue';
      case 'low': return 'gray';
      default: return 'blue';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-950">
        <OfficerSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <IconLoader2 className="animate-spin text-blue-500" size={40} />
            <p className="text-gray-400 font-medium">Loading Announcements...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-950">
      <OfficerSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-black text-white mb-2"
              >
                Announcements
              </motion.h1>
              <p className="text-gray-400">
                Send notifications to all your college students
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all"
            >
              <IconPlus size={18} />
              New Announcement
            </button>
          </div>

          {/* Announcements List */}
          <div className="space-y-4">
            {announcements.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-12 text-center"
              >
                <IconDeviceMobile className="mx-auto text-gray-600 mb-4" size={48} />
                <p className="text-gray-400 text-lg">No announcements yet</p>
                <p className="text-gray-600 text-sm mt-2">Create your first announcement to notify students</p>
              </motion.div>
            ) : (
              announcements.map((announcement, index) => (
                <motion.div
                  key={announcement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-3 bg-${getPriorityColor(announcement.priority)}-600/20 rounded-xl`}>
                        <IconDeviceMobile className={`text-${getPriorityColor(announcement.priority)}-400`} size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">{announcement.title}</h3>
                        <p className="text-gray-400">{announcement.message}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 bg-${getPriorityColor(announcement.priority)}-600/20 text-${getPriorityColor(announcement.priority)}-400 text-xs font-bold uppercase rounded-full`}>
                      {announcement.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <IconCalendar size={14} />
                      {new Date(announcement.created_at).toLocaleDateString()}
                    </div>
                    <div>By {announcement.officer_name}</div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Announcement Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-900 border border-gray-800 rounded-2xl p-6 max-w-2xl w-full"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Create Announcement</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <IconX className="text-gray-400" size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-400 mb-2">Title</label>
                <input
                  type="text"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  placeholder="Enter announcement title"
                  className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-400 mb-2">Message</label>
                <textarea
                  value={newAnnouncement.message}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
                  placeholder="Enter your message"
                  rows={6}
                  className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-400 mb-2">Priority</label>
                <select
                  value={newAnnouncement.priority}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCreateAnnouncement}
                disabled={sending}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all disabled:opacity-50"
              >
                {sending ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <IconSend size={20} />
                    Send Announcement
                  </>
                )}
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
