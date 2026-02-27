import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // 1. GLOBAL LEADERBOARD: STUDENTS
    leaderboard_students: defineTable({
        user_id: v.optional(v.string()), // Added for unique identification
        name: v.string(),
        score: v.number(),
        university: v.string(),
        avatar: v.optional(v.string()),
        rank: v.number(),
        role: v.optional(v.string()),
        department: v.optional(v.string()) // Added department for detailed view
    })
        .index("by_score", ["score"])
        .index("by_user_id", ["user_id"]),

    // 2. GLOBAL LEADERBOARD: COLLEGES (List of Colleges Globally)
    leaderboard_colleges_global: defineTable({
        name: v.string(), // College Name
        average_score: v.number(),
        student_count: v.number(),
        rank: v.number(),
        top_department: v.optional(v.string())
    }),

    // 3. INTER-COLLEGE LEADERBOARD (Students within A SINGLE College)
    leaderboard_college_internal: defineTable({
        name: v.string(), // Student Name
        college_id: v.string(), // To filter by college
        score: v.number(),
        department: v.string(), // e.g. CSE, ECE
        rank: v.number(),
        avatar: v.optional(v.string())
    }),
});
