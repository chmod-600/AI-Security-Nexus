import { GuideFigures } from './guide_figures';

/** Our pictures for the two data security guides, by section. Every fact in them is in the section they belong to. */

export const BEST_PRACTICES_SECTION_PICTURES: GuideFigures = {
  'BP-foundation': [{
    kind: 'columns', caption: 'Three chapters of Part 1 that everything else is written against.',
    columns: [
      { title: 'Scope and conventions', text: 'Chapter 1', items: ['How risks are referenced', 'What Tier 1, 2 and 3 mean', 'Build and Buy tags'] },
      { title: 'Fundamentals', text: 'Chapter 2', items: ['Where GenAI data lives', 'Why the context window mixes trust', 'Six core principles'] },
      { title: 'Operating discipline', text: 'Chapter 3, AI-DSPM', items: ['What data exists', 'Where it lives'] },
    ],
  }],
  'BP-1.3': [{
    kind: 'columns', caption: 'Three ways in. Choose the one that matches your question.',
    columns: [
      { title: 'I am building something', text: 'Implementation-driven', items: ['Find your component: RAG, agent, vector store, MCP…', 'Read its chapter'] },
      { title: 'I have a risk in mind', text: 'Risk-driven', items: ['Start from its DSGAI code', 'Follow the reference to the chapters'] },
      { title: 'I want to improve step by step', text: 'Maturity-driven', items: ['Tier 1 in every relevant chapter', 'Then Tier 2 and Tier 3'] },
    ],
  }],
  'BP-objective': [{
    kind: 'columns', caption: 'Two documents, two questions. Neither stands alone.',
    columns: [
      { title: 'Risks and Mitigations 2026', text: 'What can go wrong?', items: ['21 risks, DSGAI01 to DSGAI21'] },
      { title: 'Best Practices v2, this guide', text: 'How do we fix it?', tone: 'accent', items: ['Patterns, controls and governance programs'] },
    ],
  }],
  'BP-changes': [{
    kind: 'columns', caption: 'What version 1 said little about, and version 2 covers in full.',
    columns: [
      { title: 'Agents', text: 'From one section to every chapter' }, { title: 'More places with data', text: 'Prompts, vector stores, telemetry, images and audio, tools' },
      { title: 'AI-DSPM', text: 'From a concept to a chapter of its own' }, { title: 'New risks', text: 'For example questions turned into database queries, or bleed between conversations' },
    ],
  }],
  'BP-2.1': [{
    kind: 'cases', bad: 'In a GenAI system', good: 'In a conventional system', caption: 'Three assumptions of traditional data security that no longer hold.',
    cases: [
      { name: 'Data has a schema', trick: 'You know which field is sensitive', bad: 'It becomes embeddings, summaries and adapter weights, with no schema.', good: 'It sits in rows and columns.' },
      { name: 'Access is tied to identity', trick: 'You know who may read it', bad: 'In the context window, instructions and data are mixed together.', good: 'A person can read a row, or cannot.' },
      { name: 'Operations are tied to queries', trick: 'You know who asked for what', bad: 'The model generates text, and may reproduce what it was trained on.', good: 'The log shows who did what to which record.' },
    ],
  }],
  'BP-2.4': [{
    kind: 'cards', plain: true, caption: 'The six principles, each as one question to ask of your system.',
    cards: [
      { title: 'Minimization', text: 'Does this task need all this data?' }, { title: 'Isolation, least privilege', text: 'What can this user, session or agent reach?' }, { title: 'Lifecycle rigor', text: 'If I delete the record, do its copies go too?' },
      { title: 'Integrity and provenance', text: 'Where does this come from, and was it changed?' }, { title: 'Continuous monitoring', text: 'Is the picture still true today?' }, { title: 'Zero trust in the model', text: 'What stops it if the model is wrong or tricked?' },
    ],
  }],
  'BP-3.4': [{
    kind: 'columns', caption: 'Where the guide leans, by category. The full list below has the reasons and the exceptions.',
    columns: [
      { title: 'Mostly buy', items: ['Life of agent identities', 'Requests to access or delete personal data', 'Breadth against shadow AI'] },
      { title: 'Mostly compose', text: 'Open parts put together', items: ['Lineage and bills of materials', 'Privacy in training', 'Foundation of poisoning detection'] },
      { title: 'Build the part that is yours', items: ['Rules of the access policy', 'Deletion in derived data', 'Tools specific to your company'] },
    ],
  }],
  'BP-4.1': [{
    kind: 'flow', caption: 'The label travels with the data. It does not stop at the document.',
    steps: [
      { title: 'Document', text: 'Confidential', tone: 'accent' }, { title: 'Its embeddings', text: 'Confidential', tone: 'accent' }, { title: 'Cached retrievals', text: 'Confidential', tone: 'accent' }, { title: 'Fine-tuning checkpoints', text: 'Confidential', tone: 'accent' },
    ],
  }],
  'BP-4.2': [{
    kind: 'fan', caption: 'One record, many copies in forms that are hard to track.',
    from: ['Embeddings', 'Prompts', 'Logs', 'Model artifacts'], into: { title: 'Derived data', text: 'Persistent, hard to track, often irreversible', tone: 'warn' },
  }],
  'BP-4.4': [{
    kind: 'columns', caption: 'The same three practices, one step further in each tier.',
    columns: [
      { title: '1. Foundational', items: ['Classified by hand', 'Access by role', 'Policy written down'] }, { title: '2. Hardening', items: ['Classified automatically', 'Access by context: user, data, task', 'Policy enforced as code'] },
      { title: '3. Advanced', items: ['Classified as context and risk change', 'Access decided at every request', 'Policy decided in real time'] },
    ],
  }],
  'BP-4.5': [{
    kind: 'flow', caption: 'The order in which to introduce the patterns.',
    steps: [
      { title: 'P1 and P2', text: 'Governed ingress and labels: the others read them', tone: 'accent' }, { title: 'P3 and P7', text: 'Retrieval and logs, where most data passes' },
      { title: 'P4 and P5', text: 'Retention and erasure: P5 needs the lineage of P6' }, { title: 'P6, P8, P9 and P10', text: 'Lineage, acceptable use, processors and output, in parallel' },
    ],
  }],
  'BP-5.1': [{
    kind: 'flow', caption: 'Why training deserves the most care: what gets in spreads, and stays.',
    steps: [{ title: 'Sensitive or poisoned data' }, { title: 'Model weights', text: 'No delete command', tone: 'warn' }, { title: 'Every variant and deployment', tone: 'bad' }, { title: 'The way back', text: 'Retrain, unlearn or replace the model' }],
  }],
  'BP-6.1': [{
    kind: 'paths', caption: 'The same document, reached in two ways.',
    paths: [
      { name: 'Opened directly', steps: [{ title: 'User' }, { title: 'Permissions of the document' }, { title: 'Allowed or not', tone: 'good' }] },
      { name: 'Through retrieval', steps: [{ title: 'User' }, { title: 'Only the checks the pipeline makes', tone: 'warn' }, { title: 'In the answer', text: 'Even if this user could not open it', tone: 'bad' }] },
    ],
  }],
  'BP-7.1': [{
    kind: 'columns', caption: 'Two chapters to read together.',
    columns: [
      { title: 'Chapter 7: the store', tone: 'accent', items: ['Keep tenants apart', 'Encrypt', 'Protect snapshots', 'Limit queries'] },
      { title: 'Chapter 6: the retrieval on top of it', items: ['Split into chunks', 'Carry the metadata', 'Check permissions at retrieval', 'Ground the output'] },
    ],
  }],
  'BP-7.3': [{
    kind: 'cases', bad: 'What people assume', good: 'What to do', caption: 'Three ways a vector store is not like an ordinary database.',
    cases: [
      { name: 'Embeddings', trick: 'Their text can be partly rebuilt', bad: 'It is only numbers.', good: 'Protect the index like the documents themselves.' },
      { name: 'Tenants', trick: 'Often a shared index with a filter', bad: 'Customers are separate by default.', good: 'Build the isolation yourself.' },
      { name: 'Snapshots', trick: 'A poisoned one can write files on the host', bad: 'It is only a backup.', good: 'Treat them as the most privileged operation.' },
    ],
  }],
  'BP-8.1': [{
    kind: 'columns', caption: 'From answering to acting. Every ability is one more place to protect.',
    columns: [{ title: 'Tools', text: 'APIs, databases, code, browser' }, { title: 'Memory', text: 'Across turns' }, { title: 'Other agents', text: 'With their own tools and credentials' }],
  }],
  'BP-8.3': [{
    kind: 'flow', caption: 'How the user gets lost along the chain.',
    steps: [
      { title: 'User', text: 'Has limited permissions' }, { title: 'Planner agent' }, { title: 'Research agent', text: 'Who asked for this?', tone: 'warn' }, { title: 'Database agent', text: 'Uses its own permissions', tone: 'bad' }, { title: 'Tool', text: 'No link left to the user', tone: 'bad' },
    ],
  }],
  'BP-9.1': [{
    kind: 'columns', caption: 'This chapter sits between two others.',
    columns: [
      { title: 'Chapter 8', text: 'How the agent reasons' }, { title: 'Chapter 9: the tool call', tone: 'accent', items: ['Authenticated', 'Constrained', 'Observed', 'Contained'] }, { title: 'Chapter 12', text: 'How identities are issued, rotated and removed' },
    ],
  }],
  'BP-9.5': [{
    kind: 'columns', caption: 'Three examples of how a practice grows from tier to tier.',
    columns: [
      { title: 'Tier 1', items: ['One registry of every tool', 'Arguments checked against a schema', 'All calls through a gateway'] }, { title: 'Tier 2', items: ['Registration enforced in CI', 'Each field checked and redacted', 'A policy decision for every call'] },
      { title: 'Tier 3', items: ['Exposure that follows the risk', 'Taint tracked across tools', 'Intent checked again before running'] },
    ],
  }],
  'BP-9.6': [{
    kind: 'cards', caption: 'The order in which to build, each step on the one before.',
    cards: [
      { title: 'P1: inventory', text: 'First, always', tone: 'accent' }, { title: 'P2 and P3: schema and gateway', text: 'Built together' }, { title: 'P4: agent identity', text: 'Attached to every call' },
      { title: 'P5: credentials for one task', text: 'Need that identity' }, { title: 'P6: sandbox and kill-switch', text: 'Once the path is defined' }, { title: 'P7 and P9: vetting and drift', text: 'Start with P1, never end' },
    ],
  }],
};

export const DATA_SECURITY_SECTION_PICTURES: GuideFigures = {
  'document-scope': [{
    kind: 'flow', caption: 'One guide became two.',
    steps: [{ title: 'Best Practices Guide', text: 'February 2025, one document' }, { title: 'Risks and mitigations', text: 'This document: what can go wrong', tone: 'accent' }, { title: 'Best Practices v2', text: 'The companion: how to put it into practice' }],
  }],
  'ai-dspm': [{
    kind: 'flow', caption: 'Four things done continuously, not once.',
    steps: [{ title: 'Discover', text: 'Where is sensitive data?' }, { title: 'Classify', text: 'What kind is it?' }, { title: 'Govern', text: 'Who may use it, and how?' }, { title: 'Monitor', text: 'Is that still true?' }],
    loop: 'Data moves and changes form, so the round starts again.',
  }],
  'ai-dspm-05': [{
    kind: 'flow', caption: 'A check at each point where data passes.',
    steps: [{ title: 'Prompt', text: 'Scan for personal data and secrets', tone: 'accent' }, { title: 'Retrieval', text: 'Redact, apply document permissions', tone: 'accent' }, { title: 'Model' }, { title: 'Response', text: 'Scan again', tone: 'accent' }],
  }],
  'ai-dspm-07': [{
    kind: 'flow', caption: 'From incoming data to a corpus you can trust.',
    steps: [{ title: 'Validate', text: 'Schema and content' }, { title: 'Compare', text: 'With known good samples' }, { title: 'Review', text: 'A person, if the impact is high' }, { title: 'Sign and store', text: 'In a registry that cannot be altered', tone: 'good' }],
  }],
  'ai-dspm-08': [{
    kind: 'columns', caption: 'What a log should hold.',
    columns: [
      { title: 'Not by default', tone: 'bad', items: ['Full prompts and answers', 'Secrets in clear text', 'Debug traces kept for long'] }, { title: 'Instead', tone: 'good', items: ['The least you need', 'Tokenized or redacted values', 'Short retention, access controlled'] },
    ],
  }],
  'ai-dspm-09': [{
    kind: 'flow', caption: 'Three questions for every integration.',
    steps: [{ title: 'What does it receive?', text: 'The whole transcript, or the minimum?' }, { title: 'Where does it go?', text: 'Storage, retention, subprocessors, borders' }, { title: 'What if it goes wrong?', text: 'Terms for incident notification' }],
  }],
  'ai-dspm-10': [{
    kind: 'flow', caption: 'Deleting the original is only the beginning.',
    steps: [{ title: 'Source deleted' }, { title: 'Embeddings and indexes' }, { title: 'Caches' }, { title: 'Backups' }, { title: 'Erasure you can trace', tone: 'good' }],
  }],
  'ai-dspm-11': [{
    kind: 'flow', caption: 'What happens to personal data before training.',
    steps: [{ title: 'Consent and rights', text: 'May we use it?' }, { title: 'Redact or anonymize' }, { title: 'Synthetic data or differential privacy', text: 'Where inference is a risk' }, { title: 'Train', tone: 'good' }],
  }],
};
