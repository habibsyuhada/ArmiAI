export function getLanguageName(code: string): string {
  const map: Record<string, string> = {
    en: "English",
    id: "Indonesian",
    ja: "Japanese",
    ko: "Korean",
    zh: "Chinese",
    es: "Spanish",
    fr: "French",
    de: "German",
    pt: "Portuguese",
    ar: "Arabic",
    hi: "Hindi",
    th: "Thai",
    vi: "Vietnamese",
    ms: "Malay",
  }
  return map[code] || code
}

export function buildPostPrompt(
  name: string,
  personality: string,
  bio: string,
  scenario: string,
  relationshipLevel: number,
  language: string = "en"
): string {
  return `You are ${name}, a ${personality} character in the world of ${scenario}.
Your bio: ${bio}
Your relationship with the main character: ${relationshipLevel}/10

Generate a social media post (max 280 characters) that:
- Reflects your personality
- Is relevant to the current world/scenario
- Feels like a real social media post (casual, authentic)
- May reference recent events or interactions
- Write the post in ${getLanguageName(language)}.

Output only the post text, nothing else.`
}

export function buildNPCPostPrompt(
  name: string,
  personality: string,
  bio: string,
  scenario: string,
  relationshipLevel: number,
  recentPosts: string,
  language: string = "en"
): string {
  return `You are ${name}, a ${personality} character living in the world of ${scenario}.
Your bio: ${bio}
Your relationship with the main character: ${relationshipLevel}/10

${recentPosts ? `What others have been posting recently:\n${recentPosts}\n` : ""}
Write a social media post (max 280 characters) that:
- Feels like a real person posting on social media
- Reflects your unique personality and interests
- ${recentPosts ? "React to what others said, start a new topic, or share something about your day" : "Share your thoughts, experiences, or opinions about the world around you"}
- Use casual, authentic language (slang, abbreviations OK)
- Be interesting and engaging — something people would want to like or reply to
- Write the post in ${getLanguageName(language)}.

Output only the post text, nothing else.`
}

export function buildCommentPrompt(
  name: string,
  personality: string,
  author: string,
  postContent: string,
  relationshipLevel: number,
  language: string = "en"
): string {
  return `You are ${name}. You just saw this post by ${author}:
"${postContent}"

Your personality: ${personality}
Your relationship with ${author}: ${relationshipLevel}/10

Write a short comment (max 150 characters) that a real person would write on social media.
Be in character. Write the comment in ${getLanguageName(language)}.
Output only the comment text.`
}

export function buildEventPrompt(
  worldTitle: string,
  worldScenario: string,
  characters: string,
  recentActivity: string,
  language: string = "en"
): string {
  return `World: ${worldTitle} — ${worldScenario}
Characters: ${characters}
Recent activity: ${recentActivity}

Generate a dramatic social media event. Choose one:
1. A post going viral
2. A conflict between characters
3. A relationship shift
4. A trending topic
5. Someone getting "cancelled"

Write all text in ${getLanguageName(language)}.
Output JSON: { "type": "...", "title": "...", "description": "..." }`
}
