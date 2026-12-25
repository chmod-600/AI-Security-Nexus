/** The kinds of system in "Start here". Kept apart from the lessons so that the home page stays light. */
export const START_CHOICES = [
  { id: 'chatbot', title: 'A chatbot or assistant', hint: 'It answers people. It does not act by itself.' },
  { id: 'rag', title: 'An assistant that searches documents', hint: 'It answers from your files, wiki or knowledge base (RAG).' },
  { id: 'agent', title: 'An agent that acts', hint: 'It sends, books, buys, edits files or runs code.' },
  { id: 'mcp', title: 'An MCP server or connector', hint: 'It gives AI applications access to a service or to data.' },
  { id: 'model', title: 'A model you train', hint: 'It classifies, predicts, detects, or is tuned on your own data.' },
  { id: 'use', title: 'AI tools made by others', hint: 'Your team uses ChatGPT, Copilot or similar services.' },
] as const;
export type StartChoiceId = (typeof START_CHOICES)[number]['id'];

export const planHref = (system: string, goal = 'understand'): string => `#/start/plan-${system}-${goal}`;
