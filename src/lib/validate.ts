import { z } from "zod";

export const createSubmissionSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  emotion: z.string().trim().min(1).max(40),
  description: z.string().trim().min(20, "Please share a little more (at least 20 characters).").max(5000),
  nickname: z.string().trim().max(60).optional().default(""),
  instagram: z.string().trim().max(60).optional().default(""),
  visibility: z.enum(["private", "public_request"]).optional().default("private"),
  confirmReal: z.boolean().refine((v) => v === true, "Please confirm this really happened to you."),
});

export const messageSchema = z.object({
  content: z.string().trim().min(1, "Message cannot be empty.").max(3000),
});

export const perspectiveSchema = z.object({
  content: z.string().trim().min(5, "Perspective is too short.").max(6000),
});

export const consentSchema = z.object({
  publicText: z.string().trim().min(10, "Public story text is too short.").max(5000),
  caption: z.string().trim().max(2000).optional().default(""),
});
