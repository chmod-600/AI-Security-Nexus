/**
 * What each published control of a Top 10 entry is for, in the order of its "How to prevent it" list.
 * P makes the attack harder, L limits the damage if it succeeds, D notices it and helps to recover.
 * The short names and the grouping are ours; many controls do more than one thing and are placed by their main effect.
 */
export type ControlPurpose = 'P' | 'L' | 'D';
export const CONTROL_PURPOSES: Record<ControlPurpose, { title: string; text: string }> = {
  P: { title: 'Make it harder', text: 'Before the attack works' },
  L: { title: 'Limit the damage', text: 'If it works anyway' },
  D: { title: 'Notice and recover', text: 'While it happens and after' },
};
export interface PreventionStep { purpose: ControlPurpose; name: string }

const isPurpose = (s: string): s is ControlPurpose => s === 'P' || s === 'L' || s === 'D';
const map = (...items: string[]): PreventionStep[] => items.map((item) => {
  const purpose = item.slice(0, 1);
  if (!isPurpose(purpose)) throw new Error(`No purpose in “${item}”`);
  return { purpose, name: item.slice(2) };
});

export const PREVENTION_MAPS: Record<string, PreventionStep[]> = {
  // OWASP Top 10 for LLM Applications
  'LLM01:2026': map('L Assume it will succeed, limit what it can do', 'P Keep instructions and untrusted content apart', 'L Least privilege, approval for risky actions', 'P Filter images, audio and hidden characters', 'P Guard memory, RAG updates and tools'),
  'LLM02:2026': map('P Clean and minimize the data', 'P Check permission before retrieval', 'P No secrets in prompts', 'L Redact outputs and logs', 'D Query budgets, red teaming, response plan'),
  'LLM03:2026': map('P Fewer tools', 'P Narrow tools', 'P No open-ended tools', 'L Least privilege, as the user', 'L Checks, approval and circuit breakers'),
  'LLM04:2026': map('P Vet suppliers', 'P Scan, patch and verify dependencies', 'D Test third-party models', 'P Keep signed inventories', 'P Sign and verify every artifact'),
  'LLM05:2026': map('P Track where data and models come from', 'P Validate incoming data', 'L Check retrieved content before use', 'D Watch for anomalies and drift', 'L Control retraining, keep a way back'),
  'LLM06:2026': map('P Limits on requests, tokens and size', 'L Spending caps', 'L Degrade gracefully', 'D Watch for recursion and odd consumption', 'L Circuit breakers and step limits'),
  'LLM07:2026': map('P Ground claims in sources', 'P Check facts before acting', 'P Validate with fixed rules', 'P Separate facts from assumptions', 'D Monitor claims and outcomes'),
  'LLM08:2026': map('P No secrets in the prompt', 'L Assume it will be discovered', 'P Enforce rules outside the model', 'P Do not use secrecy as access control', 'L Separate tasks by privilege'),
  'LLM09:2026': map('P Access control inside the query', 'P Clean and authenticate sources', 'L Separate indexes by trust', 'D Detect odd vectors and probing', 'L Protect vectors like the source data'),
  'LLM10:2026': map('P Treat output as untrusted', 'P Encode for the destination', 'P Parameterized queries, strict schemas', 'D CSP, logs and rate limits', 'P Strip control characters, block fetches'),

  // OWASP Top 10 for Agentic Applications
  ASI01: map('P Treat every input as untrusted', 'L Little autonomy, approval for big steps', 'P Lock prompts and configuration', 'P Check intent before acting', 'P Sanitize connected sources', 'D Log goals, alert on drift', 'D Red team, keep a way back'),
  ASI02: map('L Least privilege for each tool', 'P Authorize each action', 'L Isolate tools', 'P Policy check before execution', 'L Short-lived credentials', 'L Budgets for tools', 'P Pinned and signed tools', 'D Unalterable logs of calls'),
  ASI03: map('P Own identity, short-lived tokens', 'P Mutual authentication', 'L Isolate context, clear it at the end', 'P Authorize again when things change', 'P Approval for more privilege', 'P Tie tokens to the user and intent', 'D Inventory and watch agent identities', 'D Detect growing permissions'),
  ASI04: map('D Keep bills of materials', 'P Curated registries, pinned versions', 'L Build and test in isolation', 'P Version and review prompts and config', 'P Authenticate agents and servers', 'D Check again at runtime', 'D Staged rollout, rollback, kill switch', 'L Design for a compromised component'),
  ASI05: map('P Validate input, encode output', 'P Review code before production', 'P Ban eval and unsafe parsing', 'L Execute in a separate sandbox', 'P Approved packages and commands only', 'L Least privilege for each session', 'D Analyze and monitor code'),
  ASI06: map('P Encrypt and restrict memory', 'P Scan each write', 'L Segment memory', 'P Curated sources, short retention', 'D Record origin, detect anomalies', 'P Do not trust the agent’s own output', 'D Snapshots and rollback', 'L Expire what is not verified'),
  ASI07: map('P Encrypt and authenticate both sides', 'P Sign messages', 'P Prevent replay', 'P No weak protocol versions', 'L Reveal little metadata', 'P Protect discovery and routing', 'P Signed agent cards', 'P Typed contracts, intent checks'),
  ASI08: map('L Design for components that fail', 'L Strong trust boundaries', 'P Credentials for one run', 'L Separate planning from execution', 'P Check output before passing it on', 'D Detect rapid spread', 'L Quotas and circuit breakers', 'D Track drift, replay actions', 'D Logs that show tampering'),
  ASI09: map('P Confirm risky actions in steps', 'D Keep records that show tampering', 'D Watch for unusual persuasion', 'D Easy reporting and lockdown', 'P Show uncertainty, train people', 'P Attach sources to recommendations', 'P Previews without effects', 'P Make high risk stand out', 'D Detect skipped steps'),
  ASI10: map('D Signed logs of every action', 'L Trust zones and sandboxes', 'D Independent watchdogs', 'L Kill switch and quarantine', 'P Signed manifest for each agent', 'P Periodic attestation', 'P Keys out of the agent’s reach', 'D Restore from a trusted baseline'),

  // OWASP Agentic Skills Top 10
  AST01: map('P Require signatures', 'D Keep provenance', 'P Scan at publish and install', 'L Sandbox, plus limits on the host', 'P Protect identity files', 'D Watch for degradation', 'D Logs, reputation, alerts', 'P Never run prerequisites automatically', 'P Trust boundaries nobody can override'),
  AST02: map('P Signed by a verified publisher', 'D Public log of releases', 'P Pin every dependency', 'P Treat configuration as code', 'P Scan the whole dependency tree', 'L Be able to revoke'),
  AST03: map('P Require a permission manifest', 'L Credentials for each skill', 'P Extra review for identity files', 'P Enforce policy at runtime', 'L Allow only named destinations', 'D Compare declared and real behavior', 'P Keep the order of authority', 'P Carry the caller’s identity', 'P Confirm destructive actions'),
  AST04: map('P Safe parsers', 'P Strict schema first', 'P Look for hidden characters', 'D Compare declared and real behavior', 'L Parse and install in isolation', 'P Show who declared what'),
  AST05: map('P Hash documents, refuse changes', 'P Final check before the model reads', 'P Prefer a copy inside the skill', 'P Allow only stable sources', 'L Know which skills use a source', 'D Scan again and again', 'P Instructions apart from data'),
  AST06: map('L Containers by default', 'P Control interface on localhost only', 'L Restrict the process', 'P Confirm overrides', 'P Authenticate every WebSocket', 'L Separate state by trust'),
  AST07: map('P Pin to a hash', 'P Verify publisher at each update', 'P Freeze production', 'D Follow advisories', 'P A person approves updates', 'D Record version and signer', 'P Review substantial changes'),
  AST08: map('P Combine several methods', 'P Analyze every kind of content', 'P Read shell text without running it', 'P Scan every tier', 'L Run scanners in isolation', 'D Report what was not covered', 'P Scan raw and normalized text', 'P Allowlists by direction', 'P Shield the scanner from the skill', 'D Publish false positives', 'D Check again when the model changes', 'P Shared rules only as an extra', 'D Test with adaptive attackers'),
  AST09: map('D One inventory', 'P Approval for each installation', 'L Own identity, scoped credentials', 'D Logs that show tampering', 'D Discover hidden skills', 'D Watch new consents', 'D Connect to company processes', 'P Upstream output is untrusted', 'P Strongest models where actions happen'),
  AST10: map('P One manifest for all platforms', 'P Validate again at each port', 'D Share indicators and revocations', 'P Scanners for any platform', 'P Same fields everywhere', 'D Test what conversion loses'),

  // OWASP MCP Top 10
  'MCP1:2025': map('L Short-lived tokens', 'P Secrets in a vault', 'L Redact logs and prompts', 'D Scan for secrets', 'P Keep secrets away from the model', 'P No token passthrough'),
  'MCP2:2025': map('L Least privilege for each call', 'L Access that expires', 'D Review scopes for drift', 'P Policy as code', 'P Pass the user’s context on', 'P One place for policy'),
  'MCP3:2025': map('P Pin and verify versions', 'P Validate schemas and outputs', 'P Check provenance', 'D Watch tools for drift', 'P Signed manifests', 'D Compare description and behavior'),
  'MCP4:2025': map('D Keep an inventory (SBOM)', 'P Pin and check checksums', 'D Scan dependencies', 'P Signed releases', 'P Test and review before use', 'D Signed images, vulnerability feeds'),
  'MCP5:2025': map('P No raw input in commands', 'P Allowed commands only', 'L Isolated sandboxes', 'P Check model output first', 'P A schema for input and output', 'L Timeouts, quotas, sanitizing'),
  'MCP6:2025': map('P External context is untrusted', 'P Check calls against the user’s goal', 'P Filter retrieved data', 'P Confirm big actions', 'P Constrain tool calls', 'P Structured calls, not free text', 'P Approval or a second check'),
  'MCP7:2025': map('P Strong authentication', 'P Authorize every call', 'L Narrow, short-lived tokens', 'L Isolate tenants', 'P Always authenticate remote servers', 'P Protect local servers'),
  'MCP8:2025': map('D Log every interaction', 'D One place for telemetry', 'D Alerts in real time', 'D Logs that show tampering', 'D Record parameters and changes', 'D Feed the SIEM'),
  'MCP9:2025': map('D Inventory of approved servers', 'L Segment the network', 'D Scan for unknown servers', 'P Central registration', 'L Hardened containers', 'L Deny traffic by default'),
  'MCP10:2025': map('P Only the context the task needs', 'L Expire context after the session', 'P Redact before storing', 'L Separate agents', 'P Separate objects per session', 'L Cleanup and quotas'),

  // OWASP Machine Learning Security Top 10
  'ML01:2023': map('P Adversarial training', 'P Robust architectures', 'P Input sanitization', 'D Input anomaly detection'),
  'ML02:2023': map('P Data validation', 'L Isolation', 'D Continuous monitoring', 'D Data provenance'),
  'ML03:2023': map('P Access control', 'L Noise injection', 'P Query throttling', 'L Confidence masking'),
  'ML04:2023': map('P Differential privacy', 'P Regularization', 'P Input reduction', 'L Prediction masking'),
  'ML05:2023': map('P Weight encryption', 'P Strict authentication', 'D Watermarking', 'P Output obfuscation'),
  'ML06:2023': map('P Signature verification', 'D Dependency scanning', 'D Software bill of materials', 'P Secure registries'),
  'ML07:2023': map('P Base model verification', 'L Model isolation', 'L Fine-tuning regularization', 'D Security audits'),
  'ML08:2023': map('P Feedback sanitization', 'D Anomaly detection', 'P A person approves updates', 'P Diversity checks'),
  'ML09:2023': map('D Digital signatures', 'P Secure channels', 'D Runtime monitoring', 'D Logs that show tampering'),
  'ML10:2023': map('P Regularization', 'L Robust architectures', 'D Checkpoint verification', 'P Secure storage'),

  // Google SAIF
  'SAIF-R01': map('P Input validation', 'D Training monitoring', 'P Data provenance', 'L Robust aggregation'),
  'SAIF-R02': map('P Data governance', 'P Anonymized or synthetic data', 'P Legal review', 'D Sensitive data discovery'),
  'SAIF-R03': map('D Artifact integrity', 'P Secure CI/CD', 'D Code scanning', 'P Immutable infrastructure'),
  'SAIF-R04': map('P Data minimization', 'L Automated deletion', 'D Privacy audits', 'L Differential privacy'),
  'SAIF-R05': map('P Secure storage', 'D Exfiltration detection', 'L Network perimeter', 'D Watermarking'),
  'SAIF-R06': map('P Secure deployment pipelines', 'D Runtime monitoring', 'P Hardware root of trust', 'P Zero trust networking'),
  'SAIF-R07': map('P Rate limits and quotas', 'P Input size limits', 'L Monitoring and circuit breakers', 'L Semantic caching'),
  'SAIF-R08': map('L Output obfuscation', 'P Query throttling', 'L Confidence masking', 'D Monitoring'),
  'SAIF-R09': map('D Component scanning', 'L Sandboxing', 'L Least privilege', 'D Inventory of components'),
  'SAIF-R10': map('P Input validation', 'L Output validation', 'D Adversarial testing', 'P Context isolation'),
  'SAIF-R11': map('P Adversarial training', 'P Input pre-processing', 'L Several models', 'L Confidence threshold'),
  'SAIF-R12': map('L Output sanitization', 'P Clean data before fine-tuning', 'D Adversarial testing', 'P Differential privacy'),
  'SAIF-R13': map('P Training to refuse', 'L Output validation', 'P Differential privacy', 'P Context masking'),
  'SAIF-R14': map('P Output validation', 'P Context-aware encoding', 'D Adversarial testing', 'P Framework safeguards'),
  'SAIF-R15': map('P Output validation', 'P A person approves', 'L Least agency', 'D Behavioral monitoring'),
};
