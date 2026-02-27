import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getStudents = query({
    args: { limit: v.optional(v.number()) },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 10;
        // In a real app, you'd sort by score desc. 
        // For now, we return all and let client filter or assuming db is indexed/sorted.
        const students = await ctx.db.query("leaderboard_students")
            .withIndex("by_score", (q) => q)
            .order("desc")
            .take(limit);

        // Return empty array if no students found
        return students;
    },
});

export const getColleges = query({
    args: { limit: v.optional(v.number()) },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 10;
        const colleges = await ctx.db.query("leaderboard_colleges_global")
            .order("desc")
            .take(limit);

        if (colleges.length === 0) return null;
        return colleges;
    },
});

export const updateUserScore = mutation({
    args: {
        user_id: v.string(),
        name: v.string(),
        score: v.number(),
        university: v.string(),
        avatar: v.optional(v.string()),
        role: v.optional(v.string()),
        department: v.optional(v.string())
    },
    handler: async (ctx, args) => {
        // Check if user exists
        const existing = await ctx.db
            .query("leaderboard_students")
            .withIndex("by_user_id", (q) => q.eq("user_id", args.user_id))
            .first();

        if (existing) {
            // Update
            await ctx.db.patch(existing._id, {
                score: args.score,
                name: args.name,
                role: args.role,
                department: args.department,
                // Only update avatar if provided
                ...(args.avatar ? { avatar: args.avatar } : {})
            });
        } else {
            // Insert
            await ctx.db.insert("leaderboard_students", {
                user_id: args.user_id,
                name: args.name,
                score: args.score,
                university: args.university,
                avatar: args.avatar,
                role: args.role,
                department: args.department,
                rank: 0 // Placeholder, rank is calculated on read usually
            });
        }
    },
});
