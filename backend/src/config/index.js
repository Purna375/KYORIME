const { supabase, supabaseAdmin } = require('./supabase');
const cloudinary = require('./cloudinary');
const convexClient = require('./convex');

module.exports = {
  supabase,
  supabaseAdmin,
  cloudinary,
  convexClient
};
