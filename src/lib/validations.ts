import { z } from "zod"

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required").max(50),
})

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export const personaSchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  bio: z.string().min(1, "Bio is required").max(200),
  personality: z.array(z.string()).min(1, "Select at least one trait").max(10),
  avatarUrl: z.string().url().optional().nullable(),
})

export const worldSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  scenario: z.string().min(1, "Scenario is required").max(200),
  fandom: z.string().max(100).optional().nullable(),
  description: z.string().min(1, "Description is required").max(500),
  language: z.string().min(2).max(5).optional().default("en"),
})

export const characterSchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  bio: z.string().min(1, "Bio is required").max(200),
  personality: z.array(z.string()).min(1).max(10),
  avatarUrl: z.string().url().optional().nullable(),
  worldId: z.string().min(1),
})

export const postSchema = z.object({
  content: z.string().min(1, "Content is required").max(500),
  worldId: z.string().min(1, "World ID is required"),
})

export const commentSchema = z.object({
  content: z.string().min(1, "Content is required").max(150),
})

export const aiGenerateSchema = z.object({
  type: z.enum(["generate-npc-posts", "generate-comment", "generate-event"]),
  worldId: z.string().min(1),
  postId: z.string().optional(),
  characterId: z.string().optional(),
})
