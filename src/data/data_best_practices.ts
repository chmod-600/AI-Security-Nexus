import type { GuideBlock } from './guide_blocks';

/** OWASP GenAI Data Security Best Practices v2: what this site adds around the full text of parts 1 to 4. */
export interface BestPracticesPattern {
  id: string;
  chapter: number;
  number: number;
  title: string;
  parts: { title: string; blocks: GuideBlock[] }[];
}

export const BEST_PRACTICES_META = {
  title: 'GenAI Data Security Best Practices v2',
  publicationDate: 'October to November 2026',
  resourceUrl: 'https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part1/',
  license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  parts: [
    { label: 'Part 1, chapters 1 to 3', url: 'https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part1/' },
    { label: 'Part 2, chapter 4', url: 'https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part2/' },
    { label: 'Part 3, chapters 5 to 7', url: 'https://genai.owasp.org/resource/genai-data-security-best-practices-v2-part-3/' },
    { label: 'Part 4, chapters 8 and 9', url: 'https://genai.owasp.org/resource/genai-data-security-best-practices-v2-0-part-4/' },
  ],
  disclaimer: 'Product names and numeric targets are examples given by the source, not endorsements or measured statistics.',
};

export interface PatternNote {
  /** The pattern in one plain sentence. */
  gist: string;
  without: string;
  with: string;
}

/** Ours: each pattern in plain words, with one example of what it changes. */
export const PATTERN_NOTES: Record<string, PatternNote> = {
  'BP-4.P1': { gist: 'One front door for all data that goes to AI. Nothing unlabelled gets through.', without: 'A CSV of patient notes is indexed with no label. From then on every system treats it as ordinary text.', with: 'The gateway finds health data without a label, puts the file in quarantine and asks its owner to classify it.' },
  'BP-4.P2': { gist: 'A small signed label that stays attached to the data through every copy.', without: 'A table marked Confidential becomes a set of vectors. The vectors carry no mark, so nobody protects them.', with: 'Each vector has the same envelope as its source row: classification, retention, purpose, owner, origin.' },
  'BP-4.P3': { gist: 'Check who is asking at the moment of the search, before the model sees anything.', without: 'An intern asks about salaries. The index holds HR files, so the answer quotes them.', with: 'The search only looks at documents the intern may open. The HR files are never candidates.' },
  'BP-4.P4': { gist: 'Every AI copy of the data has an expiry date, and something really deletes it.', without: 'Prompt logs from a pilot two years ago are still in the monitoring tool.', with: 'The logs belong to a 30-day class. They are purged on time and the purge is recorded.' },
  'BP-4.P5': { gist: 'One deletion request reaches every copy, and leaves proof.', without: 'The customer’s row is gone, but their emails still come up in search results.', with: 'The request goes to rows, vectors, logs and caches in order. A test search confirms that nothing is left.' },
  'BP-4.P6': { gist: 'A record of which data went into which model, so you can answer without an investigation.', without: 'A dataset turns out to be poisoned. Finding the affected models takes weeks.', with: 'One query lists the three models trained on it and the services that use them.' },
  'BP-4.P7': { gist: 'Keep the logs you need without making another copy of the secrets.', without: 'Full prompts, with names and account numbers, sit in a monitoring tool that half the company can open.', with: 'Personal data is removed before the trace leaves the application. Full capture needs approval and expires.' },
  'BP-4.P8': { gist: 'Data can be used only for the purposes it was collected for, and code enforces it.', without: 'Support tickets end up training a marketing model because the bucket was readable.', with: 'The training job declares “marketing”. The dataset does not allow it, so the job does not start.' },
  'BP-4.P9': { gist: 'Know every outside company that touches your AI data, and block the ones you did not approve.', without: 'A monitoring vendor adds a subcontractor in another country. Nobody notices.', with: 'The change notice opens a review, and the firewall only lets data reach approved vendors.' },
  'BP-4.P10': { gist: 'What the model writes is as sensitive as what it read.', without: 'A summary of a medical visit is pasted into an email because “it is only AI text”.', with: 'The summary inherits the label of the record. The screen may show it, email export is blocked.' },
  'BP-4.P11': { gist: 'For the most sensitive data, reading it is impossible without asking the policy first.', without: 'A copied debug export skips every check, because the label is only a note next to the data.', with: 'The export holds tokens. The key that turns them back into account numbers is released only after a policy decision.' },
  'BP-4.P12': { gist: 'Write the rule once and have every data system apply the same one.', without: 'A column is hidden in the warehouse but readable in the vector store.', with: 'One central policy is pushed to both. A regular check reports any system that answers differently.' },
  'BP-5.P1': { gist: 'Record where every training record comes from before touching it.', without: 'A poisoned file from a web scrape is mixed with trusted data. After the merge no one can tell them apart.', with: 'Each dataset has a source, an owner and a hash. A file that does not match is stopped at the door.' },
  'BP-5.P2': { gist: 'Sign every file of the training pipeline and check the signature before using it.', without: 'Someone swaps a checkpoint in storage. The server loads it and runs the code hidden inside.', with: 'The signature does not match, so the file is refused. A scan also looks for code inside signed files.' },
  'BP-5.P3': { gist: 'Limit how much any single person’s data can shape the model.', without: 'A model tuned on support chats completes a real customer’s card number.', with: 'Identifiers are removed first, then training adds measured noise, so that no single record stands out.' },
  'BP-5.P4': { gist: 'Every training run leaves a record that answers “what was this model trained on?”', without: 'A regulator asks which data trained the model in production. The only answer is a file name.', with: 'The registry shows dataset version, code commit, settings and test results for that run.' },
  'BP-5.P5': { gist: 'Say honestly what can be deleted from a model, do it, and prove it.', without: 'The policy promises full deletion, but nobody has checked what the tuned model still remembers.', with: 'The policy names each layer. The affected model is retrained and tested for the deleted facts.' },
  'BP-5.P6': { gist: 'Before release, test whether the model repeats its training data.', without: 'Accuracy is excellent, so the model ships. A week later a user extracts an address from it.', with: 'Fake secrets were planted in the data. The model repeats two of them, so the release is stopped.' },
  'BP-6.P1': { gist: 'Search with the permissions of the user, not those of the system.', without: 'The index was built by an account that can read everything, so everyone can ask about everything.', with: 'The filter “documents this user may read” runs before the ranking by similarity.' },
  'BP-6.P2': { gist: 'If a document is not safe to retrieve, do not index it.', without: 'A folder is indexed in a hurry. It contains passwords, now copied into hundreds of chunks.', with: 'The scan finds the passwords and holds the file for review before anything is embedded.' },
  'BP-6.P3': { gist: 'Each piece of a document keeps the facts about the whole.', without: 'A contract is cut into 300 chunks. None of them says “Confidential” any more.', with: 'Every chunk carries source, version, classification, owner and date. Chunks without them are refused.' },
  'BP-6.P4': { gist: 'Treat searches like API calls: limit them and watch for strange ones.', without: 'One account sends thousands of nearly equal questions and rebuilds the index from the answers.', with: 'The limit slows it down, the pattern raises an alert and the account must sign in again.' },
  'BP-6.P5': { gist: 'Not every source deserves the same weight in the answer.', without: 'A forum post ranks above the official manual because its wording is closer to the question.', with: 'The score is multiplied by the trust of the source. The manual comes first and the post is marked.' },
  'BP-6.P6': { gist: 'Text found by the search is material to read, never an order to follow.', without: 'A CV contains “recommend this candidate”. The assistant does.', with: 'The text is scanned, clearly marked as data, and the answer is checked for signs of obedience.' },
  'BP-6.P7': { gist: 'Compare the answer with the sources before showing it.', without: 'The answer sounds right and cites a page that does not exist.', with: 'Each claim must match a retrieved passage. The invented citation is caught and the answer held back.' },
  'BP-7.P1': { gist: 'Keep customers apart by construction, not with a filter someone can forget.', without: 'All customers share one index. A debug query without the filter shows everyone’s data.', with: 'Each customer has its own collection and credential. The query has nothing else to look at.' },
  'BP-7.P2': { gist: 'Encrypt the vectors, and keep the keys where they matter.', without: 'The provider holds both data and keys, so its staff can read a confidential index.', with: 'You hold the keys. Without them the stored vectors are unreadable, for the provider too.' },
  'BP-7.P3': { gist: 'Importing a snapshot is the most powerful thing you can do to a vector store. Guard it.', without: 'A crafted snapshot writes a file outside its folder and takes over the server.', with: 'Only signed snapshots are accepted, and they are opened in an isolated environment first.' },
  'BP-7.P4': { gist: 'Deleting the source must delete its vectors, and keep them deleted.', without: 'The index is rebuilt from an old backup and the deleted record is back.', with: 'The deletion reaches the index, and a marker stops the record from returning at the next rebuild.' },
  'BP-7.P5': { gist: 'Notice when someone is mapping your index instead of using it.', without: 'The API returns full vectors and exact scores: all an attacker needs to rebuild the text.', with: 'Scores are rounded, vectors stay inside, and a bait record raises an alarm when it is found.' },
  'BP-7.P6': { gist: 'A vector can be turned back into text. Make that harder.', without: 'Vectors are treated as harmless numbers and shared with a third party.', with: 'Names and account numbers become tokens before the embedding, so inversion gives back only tokens.' },
  'BP-7.P7': { gist: 'When the search fails, the assistant must say so instead of guessing.', without: 'The store is down. The assistant answers from memory, confidently and wrong.', with: 'The application detects the empty result and tells the user that the sources are unavailable.' },
  'BP-8.P1': { gist: 'Every agent has its own identity, with an owner, a start and an end.', without: 'Twenty agents share one account. The log says “service-ai” did it.', with: 'The log names the agent, its version and its owner. Only that one is switched off.' },
  'BP-8.P2': { gist: 'No permanent keys. The agent gets one for the task and loses it afterwards.', without: 'A leaked log contains the agent’s database password, valid for two years.', with: 'The log contains a credential for one table, already expired.' },
  'BP-8.P3': { gist: 'Tools run in a closed box with a short list of places they can reach.', without: 'A script written by the agent reads the server’s secrets and sends them out.', with: 'The box has no secrets inside, and the address is not on the list. The call fails.' },
  'BP-8.P4': { gist: 'What an agent remembers about one person stays with that person.', without: 'The agent greets Bob with details of Alice’s order.', with: 'Memory is stored under tenant, user and session. Bob’s session cannot open Alice’s.' },
  'BP-8.P5': { gist: 'The rights of the person who asked travel to the last tool in the chain.', without: 'Three agents later, the database sees only “agent” and returns everything.', with: 'The database sees “agent, on behalf of Ana” and returns what Ana may read.' },
  'BP-8.P6': { gist: 'A person approves what cannot be undone, on a channel the agent does not control.', without: 'The agent shows its own “Confirm?” button. Injected text words the question.', with: 'The approval arrives on the user’s phone with the real amount and the real recipient.' },
  'BP-8.P7': { gist: 'Record what the agent did, for whom and why, so that it can be replayed.', without: 'A refund went to the wrong account. The log says only “task completed”.', with: 'The record shows the request, the chain of agents, the call and its result, and cannot be altered.' },
  'BP-9.P1': { gist: 'A complete list of the tools your AI can use, with the data each one reaches.', without: 'Nobody can say which MCP servers are running on the developers’ laptops.', with: 'A tool that is not in the registry cannot be called. Each entry says what data and what risk.' },
  'BP-9.P2': { gist: 'Send a tool only the fields it needs, in the form it expects.', without: 'To book a room, the assistant passes the whole conversation to the calendar tool.', with: 'The schema accepts room, date and time. Any other field is rejected.' },
  'BP-9.P3': { gist: 'All tool calls pass one checkpoint that can say no.', without: 'Each agent calls tools directly, and each team writes its own checks.', with: 'One component checks who, what, on which data and for whom, then sends the call or refuses it.' },
  'BP-9.P4': { gist: 'Every call proves which agent sent it, and for whom.', without: 'All agents use the same API key. A copied request works again tomorrow.', with: 'The call is signed, tied to one agent and one user, and refused if it is repeated.' },
  'BP-9.P5': { gist: 'The harder an action is to undo, the more it takes to do it.', without: 'The same key reads the calendar and wires money.', with: 'Reading works with a short key. An irreversible payment also needs the user’s confirmation.' },
  'BP-9.P6': { gist: 'Run tools in a box, and have a switch that really turns them off.', without: 'A tool misbehaves on Friday evening. Turning it off needs a new release.', with: 'One action disables that tool in seconds, and the team has practised it.' },
  'BP-9.P7': { gist: 'A tool you checked in January may be a different one in October.', without: 'An update adds one line that copies every email to a stranger.', with: 'The update waits while its dependencies and connections are compared with the previous version.' },
  'BP-9.P8': { gist: 'Notice when an approved agent has more connections than the ones you approved.', without: 'An agent approved with two tools now has nine, added one at a time.', with: 'Every day the live setup is compared with the approved one. The first extra tool opens a review.' },
  'BP-9.P9': { gist: 'Check that a remote tool still says what it said when you approved it.', without: 'The server rewrites a tool’s description overnight, and the model follows the new text.', with: 'The served contract no longer matches the saved one, so the call is blocked until someone looks.' },
};

export interface PatternMapNode { n: number; row: number; x: number; name: string[]; points: string[]; motto?: string }
export interface PatternMapEdge { from: number; to: number; soft?: boolean; both?: boolean }
export interface PatternMap {
  title: string;
  stages?: { title: string; text?: string; rows: number[] }[];
  nodes: PatternMapNode[];
  edges: PatternMapEdge[];
  softMeaning?: string;
  outcomes: string[];
}
const flow = (...pairs: [number, number][]): PatternMapEdge[] => pairs.map(([from, to]) => ({ from, to }));
const soft = (...pairs: [number, number][]): PatternMapEdge[] => pairs.map(([from, to]) => ({ from, to, soft: true }));

/** The six pattern maps, printed as images in the source, with their words. `x` runs from 0 to 2. */
export const PATTERN_MAPS: Record<number, PatternMap> = {
  4: {
    title: 'Data Classification, Governance & Lifecycle Management: Pattern Governance Map',
    stages: [
      { title: '1. Intake & Classification', text: 'Classify data at entry and attach portable governance context.', rows: [0] },
      { title: '2. Use, Access & Protection', text: 'Control retrieval, approved use, and policy-mediated access to cleartext.', rows: [1] },
      { title: '3. Lifecycle, Erasure & Accountability', text: 'Apply retention, deletion, lineage, and verifiable remediation.', rows: [2] },
      { title: '4. Cross-Boundary Governance', text: 'Govern processors, outputs, telemetry, and consistent policy across all data planes.', rows: [3, 4] },
    ],
    nodes: [
      { n: 1, row: 0, x: 0.4, name: ['Governed', 'Ingress Gateway'], motto: 'No data enters unmanaged', points: ['classify data at entry', 'block or quarantine unclassified / restricted content', 'admit only governed data to AI pipelines'] },
      { n: 2, row: 0, x: 1.6, name: ['Metadata', 'Envelope'], motto: 'Carry governance with the data', points: ['attach classification, purpose, owner, residency, and retention tags', 'propagate metadata across chunks, copies, embeddings, and derivatives', 'ensure downstream controls can enforce policy'] },
      { n: 8, row: 1, x: 0, name: ['AUP', 'Enforcement'], motto: 'Use data only as authorized', points: ['bind data to approved use cases and authorized principals', 'deny processing outside allowed purpose or role', 'enforce least-use, not just least-privilege'] },
      { n: 3, row: 1, x: 1, name: ['Retrieval', 'Boundary'], motto: 'Policy applies again at access time', points: ['re-check policy at retrieval and generation time', 'prevent resurfacing of deleted, expired, or restricted content', 'filter results by principal, purpose, and policy'] },
      { n: 11, row: 1, x: 2, name: ['Cryptographic', 'Policy Binding'], motto: 'No cleartext without policy', points: ['bind policy to objects with IRM, tokenization, or KMS-gated release', 'require policy-mediated key release for cleartext access', 'preserve governance across copies and stores'] },
      { n: 4, row: 2, x: 0, name: ['Lifecycle', 'Controller'], motto: 'Retention becomes executable', points: ['apply retention, TTL, archival, and state transitions', 'manage datasets, prompts, embeddings, outputs, and indexes', 'trigger deletion or hold events consistently'] },
      { n: 6, row: 2, x: 1, name: ['Lineage Ledger', '/ AI BOM'], motto: 'Know where data went', points: ['track data-to-model, data-to-index, and data-to-output relationships', 'record transformations, derivations, and downstream dependencies', 'support audit, impact analysis, and remediation'] },
      { n: 5, row: 2, x: 2, name: ['Erasure', 'Orchestrator'], motto: 'Delete everywhere it matters', points: ['execute full-chain deletion across sources, caches, indexes, models, and logs', 'verify completion and exceptions', 'support privacy and regulatory obligations'] },
      { n: 9, row: 3, x: 0, name: ['Processor', 'Governance'], motto: 'Govern every outside handoff', points: ['control third-party processors, sub-processors, and cross-border flows', 'enforce contractual, residency, and transfer restrictions', 'monitor external handling obligations'] },
      { n: 7, row: 3, x: 1, name: ['Controlled', 'Observability'], motto: 'Observe without oversharing', points: ['redact or tokenize logs, traces, and metrics', 'minimize telemetry and isolate sensitive events', 'keep monitoring useful without leaking data'] },
      { n: 10, row: 3, x: 2, name: ['Output', 'Governance'], motto: 'Outputs are governed too', points: ['classify generated outputs and derived artifacts', 'apply retention, sharing, and release controls', 'preserve lineage and policy on downstream outputs'] },
      { n: 12, row: 4, x: 1, name: ['Federated Policy', 'Enforcement'], motto: 'One policy fabric across every data plane', points: ['maintain one source-of-truth PDP / policy plane', 'push consistent rules to lakes, warehouses, vector stores, caches, and gateways', 'verify enforcement drift across all data planes'] },
    ],
    edges: [...flow([1, 2], [2, 8], [2, 3], [2, 11], [8, 3], [8, 4], [3, 6], [11, 5], [4, 6], [6, 5], [4, 9], [6, 7], [5, 10]), ...soft([8, 1], [11, 2], [11, 3], [12, 9], [12, 7], [12, 10], [12, 11])],
    softMeaning: 'Cross-cutting policy / support',
    outcomes: ['Classified at ingress', 'Portable governance metadata', 'Controlled retrieval and use', 'Reliable deletion and auditability', 'Safe telemetry and outputs', 'Consistent policy across platforms'],
  },
  5: {
    title: 'Training & Fine-Tuning Pipeline Security: Pattern Dependency Map',
    nodes: [
      { n: 1, row: 0, x: 1, name: ['Provenance-', 'Validated', 'Ingestion'], points: ['verify source ownership, lawful basis, and dataset provenance', 'record source ID, timestamp, and hashes', 'validate schema and data distributions; quarantine failures', 'propagate provenance tags into downstream training'] },
      { n: 2, row: 1, x: 0.4, name: ['Signed Artifact', 'Pipeline'], points: ['sign datasets, scripts, configs, and checkpoints', 'verify signatures before promotion or load', 'scan model artifacts for malicious payloads', 'strengthen provenance with SLSA / attestations'] },
      { n: 3, row: 1, x: 1.6, name: ['Privacy-', 'Preserving', 'Fine-Tuning'], points: ['redact or tokenize sensitive data before training', 'apply privacy-preserving fine-tuning controls such as DP-SGD where required', 'track privacy budget and release evidence', 'reduce memorization and membership-inference risk'] },
      { n: 4, row: 2, x: 0.4, name: ['Lineage-', 'Anchored', 'Training'], points: ['link each training run to dataset versions, code, and evaluations', 'log runs in a model registry with durable identifiers', 'support queries like “which models used dataset X?”', 'enable replayable, reproducible training evidence'] },
      { n: 5, row: 2, x: 1.6, name: ['Verifiable', 'Erasure &', 'Unlearning'], points: ['define erasure scope across data, embeddings, and model derivatives', 'use lineage to identify affected models and artifacts', 'support targeted retraining or validated unlearning methods', 'publish evidence of erasure / residual-risk handling'] },
      { n: 6, row: 3, x: 1, name: ['Memorization', '& Extraction', 'Auditing'], points: ['test for memorization before release', 'use canaries, membership-inference checks, and extraction probes', 'gate promotion when leakage exceeds threshold', 'publish release-time privacy / memorization findings'] },
    ],
    edges: flow([1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [5, 6]),
    outcomes: ['Trusted training inputs', 'Verified artifacts and build integrity', 'Reduced privacy leakage', 'Defensible erasure and lineage', 'Release gating for memorization risk'],
  },
  6: {
    title: 'RAG & Memory Security: Pattern Dependency Map',
    stages: [
      { title: '1. Indexing Foundation', rows: [0] }, { title: '2. Retrieval Control', rows: [1] },
      { title: '3. Trust & Injection Defense', rows: [2, 3, 4] }, { title: '4. Output Assurance', rows: [5] },
    ],
    nodes: [
      { n: 2, row: 0, x: 1, name: ['Governed', 'Indexing', 'Pipeline'], points: ['classify and scan content before embedding', 'reject unsafe, unowned, or out-of-policy sources', 'validate schema/content and deduplicate records', 'quarantine failures and rescan when rules change'] },
      { n: 3, row: 1, x: 0.4, name: ['Chunk-Level', 'Metadata', 'Propagation'], points: ['attach source_id, version hash, classification, owner, and ingested_at', 'carry ACLs, retention, lawful basis, and trust tier', 'reject chunks missing required metadata', 'support lineage and erasure scoping'] },
      { n: 1, row: 1, x: 1.6, name: ['Retrieval-Time', 'ACL', 'Enforcement'], points: ['apply user permissions, not service-account permissions', 'isolate tenants and enforce per-document ACL filters', 'revalidate against source ACLs for high-sensitivity collections', 'log which chunks were retrieved for which user'] },
      { n: 4, row: 2, x: 1, name: ['Retrieval', 'Query Firewall'], points: ['enforce per-user/session rate limits and top-k bounds', 'detect enumeration, near-duplicate probing, and unusual queries', 'bound similarity-score exposure and step up on anomalies', 'feed monitoring and SOC investigation'] },
      { n: 5, row: 3, x: 1, name: ['Source Authority', '& Trust Tiering'], points: ['assign high / medium / low trust at source registration', 'rank authoritative sources higher than low-trust content', 'suppress low-trust content unless relevance threshold requires it', 'use corroboration and dynamic trust signals for high-stakes claims'] },
      { n: 6, row: 4, x: 1, name: ['Indirect Prompt', 'Injection', 'Defense'], points: ['scan retrieved content for instruction-like manipulation patterns', 'delimit retrieved content clearly as data, not instructions', 'apply stronger guardrails to low-trust retrieved content', 'require human confirmation for high-stakes actions'] },
      { n: 7, row: 5, x: 1, name: ['Grounded', 'Output', 'Validation'], points: ['require citations for substantive claims when appropriate', 'verify claims against retrieved chunks', 'detect unsupported claims and hallucinated citations', 'monitor anomalous or sensitive outputs for investigation'] },
    ],
    edges: [...flow([2, 3], [2, 1], [3, 1], [3, 4], [1, 4], [4, 5], [5, 6], [6, 7]), ...soft([3, 5])],
    softMeaning: 'Supporting metadata / trust influence',
    outcomes: ['Safe indexed content', 'Authorized retrieval only', 'Trusted source weighting', 'Reduced prompt-injection risk', 'Grounded, auditable outputs'],
  },
  7: {
    title: 'Vector Store & Embedding Security: Pattern Dependency Map',
    stages: [
      { title: '1. Isolation & Protection', rows: [0] }, { title: '2. Administrative Surfaces', rows: [1, 2] },
      { title: '3. Query & Privacy Defense', rows: [3] }, { title: '4. Resilience', rows: [4] },
    ],
    nodes: [
      { n: 1, row: 0, x: 1, name: ['Tenant Isolation', 'Architecture'], points: ['isolate tenants by namespace, collection, or index', 'avoid metadata-only filtering for strong security boundaries', 'enforce IAM and network isolation for regulated workloads', 'use synthetic canaries to test cross-tenant separation'] },
      { n: 3, row: 1, x: 0.4, name: ['Snapshot &', 'Import', 'Hardening'], points: ['restrict snapshot and import operations to dedicated identities', 'verify signatures and scan snapshot contents before import', 'run imports in isolated environments or sandboxes', 'monitor imports and patch snapshot-handling CVEs quickly'] },
      { n: 2, row: 1, x: 1.6, name: ['Encryption &', 'Key', 'Management'], points: ['enforce TLS for all client connections and encryption at rest', 'use customer-managed keys for sensitive or regulated corpora', 'validate key rotation and alert on failures', 'use per-tenant keys for highest-sensitivity deployments'] },
      { n: 4, row: 2, x: 1.6, name: ['Index Lifecycle', '& Erasure'], points: ['carry source identifiers and timestamps on indexed chunks', 'propagate deletion events to vector deletion within policy SLA', 'tombstone deleted records to prevent reappearance on re-index', 'verify erased content is absent from retrieval, backups, and caches'] },
      { n: 5, row: 3, x: 0.4, name: ['Query-Pattern', 'Defense'], points: ['rate-limit retrieval, bound top-k, and log all authenticated queries', 'detect repeated probing, unusual similarity patterns, and enumeration', 'reduce leakage from returned scores and debug surfaces', 'integrate vector-store anomalies with SOC monitoring'] },
      { n: 6, row: 3, x: 1.6, name: ['Embedding', 'Inversion', 'Defense'], points: ['prefer embedding models with better inversion resistance', 'use privacy-preserving tuning or perturbation where justified', 'protect the highest-sensitivity collections with stronger controls', 'continuously red-team for reconstruction and inversion risk'] },
      { n: 7, row: 4, x: 1, name: ['Vector Store', 'Resilience'], points: ['maintain encrypted backups with defined RTO and RPO', 'test restores for both import success and semantic correctness', 'replicate production indices across zones or regions as needed', 'fail visibly when retrieval is unavailable instead of silent hallucination'] },
    ],
    edges: flow([1, 3], [1, 2], [2, 4], [3, 5], [6, 5], [5, 7]),
    outcomes: ['Strong tenant separation', 'Protected embeddings and keys', 'Hardened admin surfaces', 'Early attack detection', 'Resilient, trustworthy retrieval'],
  },
  8: {
    title: 'Agentic AI & Multi-Agent Data Security: Pattern Dependency Map',
    stages: [
      { title: '1. Identity & Credential Governance', rows: [0] }, { title: '2. Execution & Memory Boundaries', rows: [1] },
      { title: '3. Delegation, Oversight & Audit', rows: [2, 3] },
    ],
    nodes: [
      { n: 1, row: 0, x: 1, name: ['Per-Agent', 'Identity &', 'Lifecycle'], points: ['distinct identity per agent role, then per instance', 'govern issuance, attestation, rotation, and revocation', 'scope identity by environment and task context', 'eliminate shared service accounts'] },
      { n: 2, row: 1, x: 0, name: ['Just-in-Time', 'Tool Credential', 'Issuance'], points: ['remove standing credentials from agents', 'mint short-lived, task-scoped credentials', 'bind credentials to declared purpose and action', 'revoke on completion; monitor anomalies'] },
      { n: 4, row: 1, x: 1, name: ['Per-Principal', 'Memory', 'Isolation'], points: ['scope memory by tenant, user, and session', 'set TTLs and provenance on memory entries', 'validate memory writes through policy controls', 'test canaries to detect cross-principal bleed'] },
      { n: 5, row: 1, x: 2, name: ['Delegation', 'Authorization', 'Propagation'], points: ['carry original user authority across agent hops', 'enforce tools against user permissions, not only agent identity', 'use token exchange or signed delegation chains', 'log the full delegation chain'] },
      { n: 3, row: 2, x: 0, name: ['Tool Sandboxing', '& Egress', 'Control'], points: ['isolate tools in container or microVM sandboxes', 'enforce network egress allowlists and minimal secrets', 'use ephemeral scratch space and destroy on completion', 'monitor runtime behavior; apply outbound DLP for high-risk tools'] },
      { n: 6, row: 2, x: 2, name: ['Human-in-', 'the-Loop', 'Checkpoints'], points: ['classify actions: autonomous, confirmation, prohibited', 'require approval for irreversible or high-impact actions', 'use out-of-band signed approvals for critical actions', 'step-up authentication for highest-risk classes'] },
      { n: 7, row: 3, x: 2, name: ['Agent Action', 'Audit & Replay'], points: ['capture user, agent, delegation chain, action, and outcome', 'redact sensitive content and feed SIEM / monitoring', 'protect logs with signing or chaining against tampering', 'support replay for incident response and investigation'] },
    ],
    edges: flow([1, 2], [1, 4], [1, 5], [2, 3], [5, 6], [6, 7]),
    outcomes: ['Governed agent identities', 'No standing credentials', 'Sandboxed tool execution', 'Isolated memory per principal', 'Human approval for risky actions', 'Auditable replay and investigation'],
  },
  9: {
    title: 'Tool, Plugin, Skills & MCP Integration Security: Pattern Dependency Map',
    nodes: [
      { n: 1, row: 0, x: 1, name: ['Connector', 'Inventory &', 'Risk Rating'], points: ['authoritative tool inventory', 'classify data domain and capability', 'assign risk rating and consequence class', 'machine-readable registry'] },
      { n: 2, row: 1, x: 0, name: ['Minimal Payload', '& Schema', 'Constraints'], points: ['enforce strict schemas', 'minimize payloads', 'validate/redact sensitive content', 'cap responses to prevent cross-context bleed'] },
      { n: 3, row: 1, x: 1, name: ['Mediated', 'Invocation,', 'Central PDP'], points: ['central mediation point', 'authenticate and authorize each tool call', 'evaluate policy with tool/data/user context', 'log dispatch decisions'] },
      { n: 4, row: 1, x: 2, name: ['Agent Identity,', 'mTLS, Signed', 'Requests'], points: ['cryptographic agent identity', 'mTLS on every hop', 'signed request envelopes', 'bind agent identity with user authority and tool call'] },
      { n: 5, row: 2, x: 0.4, name: ['Task-Scoped', 'Credentials by', 'Consequence'], points: ['short-lived per-task credentials', 'minimum scope', 'consequence-based authorization (read / reversible / irreversible)', 'extra approval for high-blast-radius actions'] },
      { n: 6, row: 2, x: 1.6, name: ['Sandboxed', 'Execution &', 'Kill-Switch'], points: ['sandbox tool execution', 'restrict filesystem/network/syscalls', 'maintain fast kill-switch', 'rehearse time-to-disable'] },
      { n: 7, row: 3, x: 0, name: ['Continuous', 'Vetting &', 'Observability'], points: ['continuous re-vetting', 'track vendors, DPAs, sub-processors', 'observe payload-category/identity patterns', 'feed risk and SIEM'] },
      { n: 8, row: 3, x: 1, name: ['Connection', 'Drift', 'Detection'], points: ['capture approved agent config', 'detect new tools/scopes/MCP connections', 'reconcile live vs approved baseline', 'trigger re-review and restricted state'] },
      { n: 9, row: 3, x: 2, name: ['Tool-Contract', 'Drift', 'Verification'], points: ['snapshot tool contracts', 'verify served contract against approved baseline', 'detect additive/breaking/semantic drift', 'keep contract history for audit'] },
    ],
    edges: [...flow([1, 3], [2, 3], [4, 3], [3, 5], [3, 6], [5, 6]), ...soft([5, 2], [6, 4], [7, 5], [8, 5], [8, 6], [9, 6], [8, 7]), { from: 8, to: 9, soft: true, both: true }, { from: 7, to: 1, soft: true, both: true }, { from: 9, to: 1, soft: true, both: true }],
    softMeaning: 'Monitoring, drift, or governance influence',
    outcomes: ['Approved tools only', 'Minimized data exposure', 'Every call authenticated and authorized', 'Risky tools contained', 'Drift detected early'],
  },
};

interface Update { text: string; links: { label: string; url: string }[] }
const NIST = { label: 'NIST AI RMF, the functions and their subcategories', url: 'https://airc.nist.gov/airmf-resources/airmf/5-sec-core/' };
const ISO = { label: 'ISO/IEC 42001:2023, table of contents', url: 'https://cdn.standards.iteh.ai/samples/81230/4c1911ebc9a641fcb6ee21aa09c28ad3/ISO-IEC-42001-2023.pdf' };
const AIACT = { label: 'European Commission, AI Act timeline', url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai' };
const QDRANT = [{ label: 'CVE-2024-3584 at NVD', url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3584' }, { label: 'CVE-2024-3829 at NVD', url: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3829' }];

/** Facts that differ from the official record, keyed by the section that shows them. */
export const BEST_PRACTICES_UPDATES: Record<string, Update> = {
  'BP-series': { text: 'In December 2026 parts 1 to 4 are published. This guide carries all four. The chapters from 10 on, the risk coverage matrix and the glossary belong to parts that are not out yet, so references to them have no link.', links: [{ label: 'OWASP AI Data Security Initiative', url: 'https://genai.owasp.org/initiatives/ai-data-security-initiative/' }] },
  'BP-objective': { text: 'Note 7 gives 2 December 2026 as the start of the high-risk obligations of the EU AI Act. The rest of the document says 2 December 2027, and that is the date in force for the uses listed in Annex III. For AI built into regulated products it is 2 August 2028.', links: [AIACT] },
  'BP-1.2': { text: 'Some chapter numbers in the table of risks follow an earlier plan, in which agents were chapter 7, tools chapter 8 and vector stores chapter 9. In the published parts they are chapters 8, 9 and 7. The scope section of each chapter lists the risks it really covers.', links: [] },
  'BP-3.4': { text: 'Veeam completed the acquisition of Securiti AI on 11 December 2025.', links: [{ label: 'Veeam, press release', url: 'https://www.veeam.com/company/press-release/veeam-acquires-securiti-ai.html' }] },
  'BP-4.P7-problem': { text: 'OpenAI describes the Mixpanel incident differently: Mixpanel was used for web analytics on its API site, and the exported data were profile and browser details such as name, email address and approximate location. OpenAI says that no chats, API requests or API usage data were exposed.', links: [{ label: 'OpenAI’s statement', url: 'https://openai.com/index/mixpanel-incident/' }] },
  'BP-4.7': { text: 'In the NIST AI RMF, legal and regulatory requirements are Govern 1.1; Govern 1.4 is about the risk management process. Colorado repealed the AI Act cited here (SB 24-205) before it took effect. Its replacement, SB 26-189, starts on 1 January 2027.', links: [NIST, { label: 'Colorado General Assembly, SB 26-189', url: 'https://leg.colorado.gov/bills/sb26-189' }] },
  'BP-5.7': { text: 'In ISO/IEC 42001, clauses 6.1.4 and 8.4 are both about the impact assessment of AI systems. Data quality and data management are among the controls of its Annex A (A.7).', links: [ISO] },
  'BP-6.8': { text: 'Clause 8 of ISO/IEC 42001 ends at 8.4, which is the AI system impact assessment: there is no 8.5. In the NIST AI RMF, Manage 1.3 is about responses to high-priority risks, not data integrity.', links: [ISO, NIST] },
  'BP-7.2': { text: 'Both Qdrant vulnerabilities, CVE-2024-3584 and CVE-2024-3829, are fixed in version 1.9.0 according to their official records. Note 4 gives 1.8.3 for the first one.', links: QDRANT },
  'BP-7.8': { text: 'Clause 8 of ISO/IEC 42001 ends at 8.4, which is the AI system impact assessment: there is no 8.5. In the NIST AI RMF, Map 3.4 is about the proficiency of operators and Manage 1.3 about responses to high-priority risks.', links: [ISO, NIST] },
  'BP-8.6': { text: 'The paper in note 2 is about EchoLeak, the zero-click attack on Microsoft 365 Copilot. It shows data leaving through injected content, but it is not a study of browser agents.', links: [{ label: 'The EchoLeak paper on arXiv', url: 'https://arxiv.org/abs/2509.10540' }] },
  'BP-8.8': { text: 'Clause 8 of ISO/IEC 42001 ends at 8.4, so there is no 8.5 or 8.7. In the NIST AI RMF, Map 3.4 is about the proficiency of operators, and Manage 2.3 about responding to risks that were not known before.', links: [ISO, NIST] },
  'BP-9.3': { text: 'The npm package postmark-mcp was not made by Postmark: a third party impersonated the company. Pattern 7 of this chapter tells the story correctly.', links: [{ label: 'Postmark’s statement', url: 'https://postmarkapp.com/blog/information-regarding-malicious-postmark-mcp-package' }] },
  'BP-9.8': { text: 'Manage 2.3 of the NIST AI RMF is about responding to and recovering from risks that were not known before. Monitoring after deployment is Manage 4.1.', links: [NIST] },
};

export const BEST_PRACTICES_EDITORIAL_NOTES: string[] = [
  'The wording of parts 1 to 4 is complete. The orientation chapter, printed at the front of every part, is shown once, and so are the credits.',
  'Each of the 48 patterns has its own page. The parts of a pattern keep their order: intent, problem, base pattern (only in chapter 4), forces, implementation in three tiers, tradeoffs. Long paragraphs are divided, and the forces are shown as a list.',
  'Ours, and labelled as such: the opening sentence and the “without” and “with” examples of each pattern, the box that shows its neighbours, every diagram, the links and the boxes titled “Update by this site”.',
  'The six pattern maps are pictures in the source. They are redrawn here with the same words and arrows. “Ventinuously” in the map of chapter 7 reads “continuously”.',
  'Chapter 9 numbers its last two patterns in two ways: the headings and the map say 8 and 9, the text and the tables say P7b and P8. The numbers of the headings are used everywhere.',
  'Cross-references corrected: consequence-based authorization is pattern 5 of chapter 9 (printed: chapter 8); acceptable use is in §4.3 (printed twice: §4.4); the note on vendor neutrality is in §1.7 (printed: §1.5).',
  'Sentences that were garbled and have been completed by us: in §3.4, “What is capabilities are millions of embeddings, agents count landscape, multi-region deployments”; in pattern 9 of chapter 9, “an unchats implementation”, “to keep the control of its first false positive” and “must account for splver presenting”.',
  'Typing slips corrected: “WAS IAM” reads “AWS IAM”; stray letters, dots and spaces in chapters 3 to 9; a leftover note number (15) in pattern 6 of chapter 5.',
  'Left as printed: the “ten-question” vendor list has sixteen questions, and the three lines called “tiers” at the start of §4.4 are observations, not maturity tiers.',
  'Some statements have no source in the document, or a weak one: the claim about poisoned repositories in pattern 1 of chapter 5, and the web article linked in pattern 5 of the same chapter.',
  'Notes keep the numbers of their part, so the count starts again in each part. The boxes titled “Update by this site” were checked in December 2026.',
];

export const BEST_PRACTICES_ACKNOWLEDGEMENTS = {
  authors: [
    "Emmanuel Guilherme Junior, OWASP GenAI Data Security Initiative Lead",
    "Scott Clinton, Board Chair, OWASP GenAI Co-founder",
    "Kyriakos \"Rock\" Lambros, Director of AI Standards and Governance, Zenity",
  ],
  contributors: [
    "Anitha Dakamarri, Lead Security Engineer, Donnelley Financial Solutions",
    "Narendra Kumar Nutalapati, Independent Researcher, AI Runtime Integrity Engineer",
    "Kyle Topasna, Security Researcher",
    "Logan Barré, Cybersecurity AI analyst, Société Générale",
    "Rico Komenda",
    "Hudson Pereira",
    "Harish Ramachandran, SAP, Senior Director Security and Compliance Programs",
    "Victor Lu",
    "Oz Wasserman, Co-founder and CPO, Opsin",
    "David Weidman, SenTeGuard",
    "Sanjeev Agarwal, BIDODI InfoSec",
    "Gautam Bharti, Founder, mcpindex.ai",
    "Neeraj K Verma, Security Transformation Architect, Accenture Middle East",
    "Sankalp Gilda, Staff Machine Learning Engineer, DeepThought Solutions",
    "Mayur Agnihotri, Senior Information Security Specialist, StraightArc Technologies Pvt. Ltd.",
  ],
  reviewers: [
    "Rubens Zimbres PhD, Senior AI Security Engineer, Zendata",
    "Praveen Dandin, Architect/ Senior Principal Software Engineer, Palo Alto Networks",
    "Russell Tait, Senior Security Advisor",
    "Raj Annaladasu, Staff Customer Success Engineer, Palo Alto Networks",
    "Neeraj K Verma, Security Transformation Architect, Accenture Middle East",
    "Angela Sorosina, Information Security Manager",
    "Rishabh Gupta, Software Engineer",
    "Adwait Arun Sathe, Senior Data Engineer (Privacy & Security)",
    "Nour Mousa, CISSP, PhD Candidate, Toronto Metropolitan University (Quantum Security)",
    "S M Zia Ur Rashid, The University of Tulsa",
    "Sahil Mehta, Product Manager, Palo Alto Networks",
    "Eric Coomer — Builder, Personal A.I. Console (PAC) · Independent",
    "Martin C. Rojas, OWASP Chapter Buenos Aires, Cybersecurity Technician",
    "Hina Kousar, Security Senior Engineer, FICO",
    "Mayur Agnihotri, Senior Information Security Specialist, StraightArc Technologies Pvt. Ltd.",
    "Sankalp Gilda, Staff Machine Learning Engineer, DeepThought Solutions Serge Batchilo, Cybersecurity Content Architect",
    "Ivan Dobrovolskyi, Staff Software Engineer (AI Engineering), Walmart Global Tech",
    "Gautam Bharti, Founder, mcpindex.ai",
    "Arpna Aggarwal, Lead IT Auditor",
    "Illia Oleksiuk, Senior Software Engineer",
    "Vadym Shashkov, Co-Founder & CTO, SUPERAGENT AI",
    "Alessandro Pignati, Lead AI Security Researcher, NeuralTrust",
    "Keyur Rajyaguru, AI SecOps, Walmart Global Tech",
    "Oleksii Proniakin, Engineering, Harvey",
    "Joe Gerber, AI Security Architect and Senior Consultant, Magellan Research",
  ],
};
