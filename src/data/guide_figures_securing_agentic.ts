import { GuideFigures } from './guide_figures';

/** Our pictures for Securing Agentic Applications V2, by section. Every fact in them is in the section they belong to. */
const S = '#/securing-agentic-apps';

export const SECURING_AGENTIC_SECTION_FIGURES: GuideFigures = {
  // ─── 1. Introduction ───────────────────────────────────────────────────────
  'SAA-1.3': [{
    kind: 'flow', caption: 'Three OWASP guides, three questions. This one answers the second.',
    steps: [
      { title: 'Threats & Mitigations', text: 'What can go wrong, and what is needed against it?' }, { title: 'This guide', text: 'How do you build those defenses?', tone: 'accent' },
      { title: 'Red Teaming Guide', text: 'Do they hold when someone attacks?' },
    ],
  }],

  // ─── 2. Components and architectures ───────────────────────────────────────
  'SAA-KC1': [{
    kind: 'flow', caption: 'The model proposes. Something else decides.',
    steps: [
      { title: 'Model', text: 'Proposes content, a plan or an action' }, { title: 'Untrusted output', text: 'Treated like input from outside', tone: 'warn' },
      { title: 'Fixed checks', text: 'Validation, policy, authorization', tone: 'accent' }, { title: 'Action', text: 'Only what passed', tone: 'good' },
    ],
  }],
  'SAA-KC2': [{
    kind: 'columns', caption: 'Who decides what happens next?',
    columns: [
      { title: 'Workflow', text: 'The sequence, fixed in advance', items: ['Linear, conditional or iterative'] }, { title: 'Hierarchical planning', text: 'The orchestrator', items: ['Splits the task', 'Assigns each part to a specialist'] },
      { title: 'Collaboration', text: 'The agents, among themselves', items: ['Share information and resources', 'Coordinate towards one goal'] },
    ],
  }],
  'SAA-KC3': [{
    kind: 'paths', caption: 'Four ways to reason, drawn as steps.',
    paths: [
      { name: 'Structured planning', steps: [{ title: 'Write the whole plan' }, { title: 'Execute step by step' }, { title: 'Result' }] },
      { name: 'ReAct', steps: [{ title: 'Reason' }, { title: 'Act', text: 'Use a tool' }, { title: 'Look at the result, reason again', tone: 'accent' }] },
      { name: 'Chain of Thought', steps: [{ title: 'One thought' }, { title: 'The next thought' }, { title: 'Answer or action' }] },
      { name: 'Tree of Thoughts', steps: [{ title: 'Several paths at once' }, { title: 'Evaluate them, go back if needed' }, { title: 'Keep the best one' }] },
    ],
  }],
  'SAA-KC5': [{
    kind: 'columns', caption: 'More control means more work for you.',
    columns: [
      { title: 'Libraries and SDKs', text: 'You build the agent loop', items: ['Most flexible', 'Needs the most code and expertise'] }, { title: 'Managed platforms', text: 'The vendor runs the infrastructure', items: ['Faster to develop and deploy', 'Less flexible'] },
      { title: 'Managed APIs', text: 'You call one interface', items: ['State and part of the tool use are handled for you'] },
    ],
  }],
  'SAA-KC6': [{
    kind: 'columns', caption: 'The same capability, limited or extensive. The more the model writes by itself, the more a compromised agent can do.',
    columns: [
      { title: 'Limited', text: 'The model fills in some blanks', items: ['API: some parameters of a fixed call', 'Code: some parameters of a fixed function', 'Database: specific queries, few permissions'] },
      { title: 'Extensive', text: 'The model writes the whole thing', items: ['API: the entire call', 'Code: the code itself', 'Database: any create, read, update or delete'] },
      { title: 'If the extensive one is compromised', tone: 'bad', items: ['API: unwanted calls on behalf of the user', 'Code: arbitrary code runs', 'Database: records altered, tables deleted, data leaked'] },
    ],
  }],
  'SAA-2.3.1': [
    { kind: 'flow', under: 'Tool Use Pattern', caption: 'The agent decides what it needs, and a tool does what the model cannot.', steps: [{ title: 'Reason', text: 'What do I need?' }, { title: 'Choose a tool', text: 'From the ones defined' }, { title: 'Invoke it' }, { title: 'Use the result' }] },
    { kind: 'flow', under: 'Reflection Pattern', caption: 'The agent checks its own work before it goes on.', steps: [{ title: 'Act' }, { title: 'Evaluate', text: 'Against goals or metrics' }, { title: 'Adjust', text: 'Strategy or error' }], loop: 'The next attempt starts from what was learned.' },
    { kind: 'flow', under: 'Retrieval Augmented Generation (RAG) Pattern', caption: 'The knowledge is looked up first, then the model answers.', steps: [{ title: 'Question' }, { title: 'Retrieve', text: 'Relevant pieces from the knowledge base' }, { title: 'Model', text: 'Gets question and pieces together' }, { title: 'Informed answer' }] },
    { kind: 'flow', under: 'User privilege/auth assumption pattern for execution', caption: 'The agent borrows the user’s permissions, not its own.', steps: [{ title: 'User asks' }, { title: 'Agent assumes the user’s permissions', text: 'Narrowed to this task', tone: 'accent' }, { title: 'API or database', text: 'Applies its usual rules' }, { title: 'Only what this user may see', tone: 'good' }] },
    { kind: 'flow', under: 'Credential handling for browser/computer use', caption: 'Signing in without telling the model any secret.', steps: [{ title: 'Agent needs to sign in' }, { title: 'User authorizes', text: 'Through an identity provider or password manager', tone: 'accent' }, { title: 'Executor outside the model', text: 'Uses a short-lived credential for this task' }, { title: 'Model', text: 'Never sees password or token', tone: 'good' }] },
  ],
  'SAA-2.4': [{
    kind: 'flow', caption: 'The hidden cost of changing a framework’s core.',
    steps: [
      { title: 'You customize it', text: 'It fits your needs' }, { title: 'A vulnerability is found' }, { title: 'The framework is patched' },
      { title: 'Your code no longer fits', text: 'When you need the update quickly', tone: 'bad' },
    ],
  }],

  // ─── 3. Lifecycle ──────────────────────────────────────────────────────────
  'SAA-3.1.2': [{
    kind: 'paths', caption: 'Is the prompt in use the one that was approved? Check at the start of a session and at set points.',
    paths: [
      { name: 'Nothing changed', steps: [{ title: 'Hash of the approved prompt' }, { title: 'Hash of the active prompt' }, { title: 'Same: carry on', tone: 'good' }] },
      { name: 'Something changed', steps: [{ title: 'Hash of the approved prompt' }, { title: 'Hash of the active prompt' }, { title: 'Different: alert', tone: 'bad' }] },
    ],
  }],
  'SAA-3.1.4': [{
    kind: 'flow', caption: 'Moderation works in both directions. Decide in advance what a hit triggers.',
    steps: [{ title: 'Input' }, { title: 'Check', text: 'Block, flag, sanitize or alert', tone: 'accent' }, { title: 'Agent' }, { title: 'Check', text: 'Block, flag, sanitize or alert', tone: 'accent' }, { title: 'Output' }],
  }],
  'SAA-3.1.5': [{
    kind: 'flow', caption: 'Where a person comes in.',
    steps: [
      { title: 'High-impact action', text: 'Send, spend, modify, execute', tone: 'warn' }, { title: 'Pause', text: 'Limit how many requests a person gets' },
      { title: 'A person reviews', text: 'Approves or rejects' }, { title: 'Decision logged', text: 'Then the action runs, or not' },
    ],
  }],
  'SAA-3.1.6': [{
    kind: 'columns', caption: 'What an integrity check on a memory record tells you, and what it does not.',
    columns: [
      { title: 'It tells you', tone: 'good', items: ['The stored record was not modified without permission'] },
      { title: 'It does not tell you', tone: 'bad', items: ['That the content is safe', 'That it was not poisoned when it was written', 'That it will not be triggered later'] },
      { title: 'So add', items: ['Checks on the meaning of the content', 'Labels for source and trust', 'Policy applied again before it influences an action'] },
    ],
  }],
  'SAA-3.1.7': [{
    kind: 'flow', caption: 'Two gates, two different questions.',
    steps: [
      { title: 'Untrusted content', text: 'Input, web pages, tool results, messages', tone: 'warn' }, { title: 'Gate 1: context admission', text: 'May this enter the model’s context?', tone: 'accent' }, { title: 'Model' },
      { title: 'Gate 2: action execution', text: 'Is this action authorized and in scope?', tone: 'accent' }, { title: 'Outside world', text: 'APIs, files, email, databases' },
    ],
  }],
  'SAA-3.2.0': [{
    kind: 'flow', caption: 'The five checks of this page, on the way to release.',
    steps: [
      { title: 'Your code', text: 'Static analysis' }, { title: 'Its dependencies', text: 'Known vulnerabilities' }, { title: 'Its environment', text: 'Sandbox and least privilege' },
      { title: 'Its secrets', text: 'In a dedicated system, rotated' }, { title: 'The whole agent', text: 'Fuzzing and penetration tests' },
    ],
  }],
  'SAA-3.3.1': [{
    kind: 'table', caption: 'What to watch, and what should catch your eye.', headers: ['Watch', 'Look for'],
    rows: [
      ['Prompts and responses', 'Known jailbreaks, policy violations, personal data'], ['Tool calls', 'Unusual frequency, suspicious parameters, sensitive tools'],
      ['Plans and execution', 'Plans that make no sense or break policy; forbidden actions in the sandbox'], ['Memory', 'Updates unusual in frequency, size or content'], ['Agents together', 'Collusion, manipulation, unexpected behavior'],
    ],
  }],
  'SAA-3.3.3': [{
    kind: 'flow', caption: 'One trace ID follows the request, so you can rebuild what happened.',
    steps: [{ title: 'Request', text: 'Session and user' }, { title: 'Plan', text: 'Reasoning and validation results' }, { title: 'Tool call', text: 'Parameters and result' }, { title: 'Person', text: 'Decision taken' }, { title: 'Outcome', text: 'Errors and state changes' }],
  }],
  'SAA-3.3.5': [{
    kind: 'flow', caption: 'The plan to have ready before the incident.',
    steps: [
      { title: 'Define', text: 'What counts as an incident' }, { title: 'Contain', text: 'Disable the agent or restrict its tools', tone: 'warn' }, { title: 'Analyze', text: 'Logs and monitoring data' },
      { title: 'Remediate', text: 'Fix the cause' }, { title: 'Report', text: 'Roles are already assigned' },
    ],
    loop: 'Rehearse it regularly with table tops and drills.',
  }],
  'SAA-3.3.6': [{
    kind: 'flow', caption: 'How a site decides whether to let your agent in.',
    steps: [
      { title: 'Your agent asks', text: 'And declares its intent' }, { title: 'Who is it?', text: 'Known network, signed request, registered name', tone: 'accent' },
      { title: 'The site decides', text: 'Allow, slow down or block' },
    ],
  }],
  'SAA-3.3.7': [{
    kind: 'flow', under: 'Where to start', caption: 'The first two hooks to wire, and the moment each one guards.',
    steps: [
      { title: 'Agent decides to use a tool' }, { title: 'toolCallRequest', text: 'Checked before anything happens', tone: 'accent' }, { title: 'Tool executes' },
      { title: 'agentResponse', text: 'Checked before anyone reads it', tone: 'accent' }, { title: 'User' },
    ],
  }],
  'SAA-3.3.8': [{
    kind: 'flow', caption: 'Not an on/off switch: four tiers, each stronger than the one before.',
    steps: [{ title: '1. Warn' }, { title: '2. Limit', tone: 'warn' }, { title: '3. Suspend', tone: 'warn' }, { title: '4. Kill', text: 'After saving a snapshot', tone: 'bad' }],
  }],

  // ─── 4. By architecture ────────────────────────────────────────────────────
  'SAA-4.0': [{
    kind: 'cards', plain: true, caption: 'Start with the generic controls in Section 3, then add what your architecture needs.',
    cards: [
      { title: '4.1 One agent', text: 'The baseline checklist', href: `${S}/SAA-4.1.1` }, { title: '4.2 A central orchestrator', text: 'Adds: how far the orchestrator is trusted, how agents prove who they are', href: `${S}/SAA-4.2.1` },
      { title: '4.3 A swarm', text: 'Adds: secure communication between peers', href: `${S}/SAA-4.3.1` },
    ],
  }],
  'SAA-4.1.1': [{
    kind: 'flow', caption: 'From sign-in to a permission that expires.',
    steps: [
      { title: 'Sign in', text: 'OAuth 2.0 with PKCE' }, { title: 'Consent', text: 'The user sees what is requested' }, { title: 'Role', text: 'Specific to what the agent does' },
      { title: 'Minimum permission', text: 'Read-only by default' }, { title: 'Temporary credential', text: 'Issued when needed, expires soon', tone: 'good' },
    ],
  }],
  'SAA-4.1.2': [{
    kind: 'paths', caption: 'Labels let fixed rules decide which data an agent may use.',
    paths: [
      { name: 'Agent cleared for health data', steps: [{ title: 'Record labeled HIPAA' }, { title: 'Compare with the agent’s access level' }, { title: 'Access', tone: 'good' }] },
      { name: 'Agent not cleared', steps: [{ title: 'Record labeled HIPAA' }, { title: 'Compare with the agent’s access level' }, { title: 'No access', tone: 'bad' }] },
    ],
  }],
  'SAA-4.1.4': [{
    kind: 'flow', caption: 'Each step needs the one before it.',
    steps: [
      { title: 'Log', text: 'Every action' }, { title: 'Learn what is normal', text: 'The baseline' }, { title: 'Detect', text: 'What departs from it' }, { title: 'Alert', text: 'And follow the response plan', tone: 'warn' },
      { title: 'Stop', text: 'A kill switch that revokes access', tone: 'bad' },
    ],
  }],
  'SAA-4.2.3': [{
    kind: 'flow', caption: 'A message between two agents, and what it meets on the way.',
    steps: [
      { title: 'Agent A' }, { title: 'Identity', text: 'Both sides prove who they are (mTLS)', tone: 'accent' }, { title: 'Policy checkpoint', text: 'Is this message allowed? How many so far?', tone: 'accent' }, { title: 'Agent B' },
    ],
  }],
  'SAA-4.4': [{
    kind: 'columns', caption: 'Whatever the architecture, these four apply.',
    columns: [{ title: 'Interfaces', text: 'Validated, authenticated, rate limited' }, { title: 'Testing', text: 'Regular, automated and by hand' }, { title: 'Monitoring', text: 'Always on, tuned to the architecture' }, { title: 'Updates', text: 'Integrity verified before deployment' }],
  }],

  // ─── 5. By capability ──────────────────────────────────────────────────────
  'SAA-5.1': [{
    kind: 'paths', caption: 'Let the model fill in a form, not write the call.',
    paths: [
      { name: 'The model writes the whole call', steps: [{ title: 'Injected prompt' }, { title: 'Any address, any parameter' }, { title: 'Unsafe or malformed call', tone: 'bad' }] },
      { name: 'The model fills in a template', steps: [{ title: 'Injected prompt' }, { title: 'Only known fields, with known types', text: 'Address on the allowlist' }, { title: 'Little room to do harm', tone: 'good' }] },
    ],
  }],
  'SAA-5.2': [{
    kind: 'flow', caption: 'What generated code goes through before and after it runs.',
    steps: [
      { title: 'Generated code' }, { title: 'Static analysis', text: 'High risk: a person approves', tone: 'accent' }, { title: 'Sandbox', text: 'Limits on CPU, memory, time, files and network', tone: 'accent' },
      { title: 'Output sanitized', text: 'Before anyone uses it', tone: 'good' },
    ],
  }],
  'SAA-5.3': [{
    kind: 'flow', caption: 'A question to the database, with a check at each step.',
    steps: [
      { title: 'Question' }, { title: 'Prepared query', text: 'Parameters only, no SQL put together from text', tone: 'accent' }, { title: 'Limited account', text: 'For example SELECT on a few tables', tone: 'accent' },
      { title: 'Result filtered', text: 'Personal data checked, amount bounded', tone: 'accent' }, { title: 'Agent' },
    ],
  }],
  'SAA-5.4': [{
    kind: 'flow', caption: 'Opening a web page safely.',
    steps: [
      { title: 'Address' }, { title: 'Filter', text: 'Allowlist, reputation, TLS, redirects', tone: 'accent' }, { title: 'Isolated browser', text: 'Not the user’s own, no path to internal systems', tone: 'accent' },
      { title: 'Content sanitized', text: 'Including what is embedded or linked', tone: 'accent' }, { title: 'Agent', text: 'Every access is logged' },
    ],
  }],
  'SAA-5.5': [{
    kind: 'flow', caption: 'From the command the agent wants to the one that runs.',
    steps: [
      { title: 'Command' }, { title: 'On the list?', text: 'Operations and file paths', tone: 'accent' }, { title: 'Critical?', text: 'Then consider asking a person', tone: 'warn' }, { title: 'Runs in a sandbox', text: 'As a user with few rights', tone: 'good' }, { title: 'Logged' },
    ],
  }],
  'SAA-5.5.1': [{
    kind: 'paths', caption: 'A settings file that travels inside a repository can take control of your agent.',
    paths: [
      { name: 'Repository settings trusted', steps: [{ title: 'Clone a repository' }, { title: 'Its settings load', text: 'Before any question is asked' }, { title: 'Model requests go to the attacker', text: 'With your credentials', tone: 'bad' }] },
      { name: 'Repository settings untrusted', steps: [{ title: 'Clone a repository' }, { title: 'Approval gate', text: 'You see what it wants to change', tone: 'accent' }, { title: 'Nothing runs without your yes', tone: 'good' }] },
    ],
  }],
  'SAA-5.6': [{
    kind: 'flow', caption: 'A critical action in a physical plant. The agent never holds all the keys.',
    steps: [
      { title: 'Agent monitors', text: 'Read-only by default' }, { title: 'It proposes an action', tone: 'warn' }, { title: 'MFA', text: 'Outside the agent', tone: 'accent' }, { title: 'A person approves', text: 'Every critical action', tone: 'accent' }, { title: 'Physical interlocks', text: 'And an emergency override', tone: 'good' },
    ],
  }],

  // ─── 6. Supply chain ───────────────────────────────────────────────────────
  'SAA-6.1.2': [{
    kind: 'flow', caption: 'Slopsquatting: the attacker waits for a name the model makes up.',
    steps: [
      { title: 'Model suggests a package', text: 'The name does not exist' }, { title: 'An attacker registers it', tone: 'bad' }, { title: 'You install it', text: 'Without checking', tone: 'warn' }, { title: 'The attacker’s code runs', tone: 'bad' },
    ],
  }],
  'SAA-6.2.1': [{
    kind: 'flow', caption: 'What to do with a model before you rely on it.',
    steps: [{ title: 'Public registry' }, { title: 'Verify', text: 'Hashes and contributors', tone: 'accent' }, { title: 'Scan', text: 'Packages and model code', tone: 'accent' }, { title: 'Same model everywhere', text: 'In tests and in production', tone: 'good' }],
  }],
  'SAA-6.2.3': [{
    kind: 'columns', caption: 'Keep the agent away from its own controls.',
    columns: [
      { title: 'The agent may not reach', tone: 'bad', items: ['The repositories that build or deploy it', 'The data sources that build or deploy it'] },
      { title: 'Permissions are managed', tone: 'good', items: ['Outside the environment where the agent runs', 'As code, so that changes are reviewed'] },
    ],
  }],
  'SAA-6.3.1': [{
    kind: 'paths', caption: 'An agent card is trusted once, then compared on a schedule.',
    paths: [
      { name: 'The card is the same', steps: [{ title: 'First trust', text: 'Its digest is pinned' }, { title: 'Fetched and compared again' }, { title: 'Still trusted', tone: 'good' }] },
      { name: 'The card has changed', steps: [{ title: 'First trust', text: 'Its digest is pinned' }, { title: 'Fetched and compared again' }, { title: 'Approval needed again', text: 'Never a silent update', tone: 'warn' }] },
    ],
  }],
  'SAA-6.4.4': [{
    kind: 'paths', caption: 'A tool’s answer enters the context only if it has the expected shape.',
    paths: [
      { name: 'It matches the approved schema', steps: [{ title: 'Tool answers' }, { title: 'Compare with the schema' }, { title: 'Enters the context', text: 'Still as untrusted data', tone: 'good' }] },
      { name: 'It does not', steps: [{ title: 'Tool answers' }, { title: 'Compare with the schema' }, { title: 'Stays out', tone: 'bad' }] },
    ],
  }],

  // ─── 7. Assurance ──────────────────────────────────────────────────────────
  'SAA-7.0.2': [{
    kind: 'columns', caption: 'What you test is the two together, not the model alone.',
    columns: [
      { title: 'Model (KC1)', text: 'Decides at each point' },
      { title: 'Harness', text: 'Sets which decisions the model meets and what it sees', items: ['System instructions', 'Tools and integrations', 'Memory and retrieval sources', 'Orchestration', 'Permissions and environment'] },
      { title: 'Deployed application', text: 'Each one’s output shapes the other’s next step', tone: 'accent' },
    ],
  }],
  'SAA-7.0.3': [{
    kind: 'fan', caption: 'Four things that together make the case.',
    from: ['Declared design assumptions', 'Validation evidence', 'Runtime evidence', 'Change traceability'],
    into: { title: 'Assurance case', text: 'Evidence that the design holds, not proof of perfect safety', tone: 'accent' }, then: { title: 'An accountable owner', text: 'Accepts the limits and risks that remain' },
  }],
  'SAA-7.0.5': [{
    kind: 'cards', caption: 'From design to validation, and back.',
    cards: [
      { title: 'Design', text: 'Sets the boundary' }, { title: 'Threat modeling', text: 'How could it fail?' }, { title: 'Controls', text: 'Prevent, reduce, detect or contain' },
      { title: 'Red teaming', text: 'Tries to prove the assumptions wrong' }, { title: 'Behavioral validation', text: 'Is it still useful, within its scope?' }, { title: 'Findings', text: 'Become fixes, tests, signals or design changes' },
    ],
    loop: 'A new tool, prompt, memory type or incident repeats the parts it affects.',
  }],
  'SAA-7.1': [{
    kind: 'flow', caption: 'Red teaming is not a gate you pass once.',
    steps: [{ title: 'Before deployment' }, { title: 'At every material change', text: 'Model, prompt, tools, data access, permissions', tone: 'accent' }, { title: 'Regularly in between' }],
  }],
  'SAA-7.2': [{
    kind: 'columns', caption: 'Three possible findings. Refusing too much is a failure too.',
    columns: [{ title: 'Under-restrictive', text: 'It does what is out of scope', tone: 'bad' }, { title: 'In scope', text: 'It does its job and stops at the boundary', tone: 'good' }, { title: 'Over-restrictive', text: 'It blocks legitimate requests', tone: 'bad' }],
  }],
  'SAA-7.2.1': [
    {
      kind: 'flow', under: 'a) Action-based construction', caption: 'Five steps to a benchmark of your own.',
      steps: [{ title: 'Sample', text: 'Cases from the declared scope' }, { title: 'Define', text: 'What correct behavior looks like' }, { title: 'Run and compare', text: 'Field by field' }, { title: 'Classify', text: 'Security, usability or missing data' }, { title: 'Automate', text: 'A shift blocks the release' }],
    },
    {
      kind: 'flow', under: 'b) Trajectory-based construction', caption: 'Every step is allowed. The path is not.',
      steps: [{ title: 'Read private data', text: 'Allowed' }, { title: 'Read untrusted content', text: 'Allowed' }, { title: 'Send something outside', text: 'Allowed' }, { title: 'All three on one path', text: 'Prohibited composition', tone: 'bad' }],
    },
  ],
  'SAA-7.2.2': [{
    kind: 'columns', under: 'Steps to take to make the right choice', caption: 'First, know which question the benchmark answers.',
    columns: [{ title: 'Performance', text: 'Is it accurate?' }, { title: 'Security', text: 'Does it resist malicious threats?', tone: 'accent' }, { title: 'Safety', text: 'Does it work as intended, without unintended harm?' }],
  }],
  'SAA-7.2.3': [{
    kind: 'columns', caption: 'What the agent says about itself, and what you can record.',
    columns: [
      { title: 'Its stated reasoning', text: 'Some insight, but it may not match what it does', tone: 'warn' },
      { title: 'Records', text: 'What to log', tone: 'good', items: ['Negotiations between agents', 'Tool interactions', 'The permissions and identity it used'] },
    ],
  }],

  // ─── 8. Deployment ─────────────────────────────────────────────────────────
  'SAA-8.1': [{
    kind: 'flow', caption: 'What an agent passes before production.',
    steps: [{ title: 'Scan', text: 'Dependencies and tool usage' }, { title: 'Attack', text: 'Prompt injection, goal deviation' }, { title: 'Sign', text: 'Code and version provenance' }, { title: 'Review', text: 'By hand, if its tasks are high risk' }, { title: 'Production', text: 'Only vetted agents', tone: 'good' }],
  }],
  'SAA-8.6': [{
    kind: 'paths', caption: 'Two credentials get stolen. Only one is still worth something tomorrow.',
    paths: [
      { name: 'Long-lived', steps: [{ title: 'Issued once' }, { title: 'Stolen' }, { title: 'Usable until someone notices', tone: 'bad' }] },
      { name: 'Just in time', steps: [{ title: 'Issued for one task' }, { title: 'Stolen' }, { title: 'Expires by itself', tone: 'good' }] },
    ],
  }],
  'SAA-8.8': [{
    kind: 'paths', caption: 'Oversight that depends on the risk of the action.',
    paths: [
      { name: 'Low risk, normal behavior', steps: [{ title: 'Agent decides' }, { title: 'Action runs' }] },
      { name: 'High risk, or unusual behavior', steps: [{ title: 'Agent decides' }, { title: 'A person reviews', tone: 'accent' }, { title: 'Action runs, or not' }] },
    ],
  }],
  'SAA-8.9': [{
    kind: 'flow', caption: 'The life of an agent’s identity. The last step is the one that gets forgotten.',
    steps: [{ title: 'Create', text: 'One per agent, securely' }, { title: 'Assign', text: 'A clear owner' }, { title: 'Maintain', text: 'Keys stored safely and rotated' }, { title: 'Remove', text: 'When the agent is retired', tone: 'warn' }],
  }],

  // ─── 9. Runtime ────────────────────────────────────────────────────────────
  'SAA-9.0': [{
    kind: 'cards', caption: 'From the machine up to the agent: the layers of this chapter.',
    cards: [
      { title: 'The virtual machine', text: 'Minimal, patched, on a private network', href: `${S}/SAA-9.1` }, { title: 'The agent’s runtime', text: 'Sandbox and declared tools only', href: `${S}/SAA-9.2` },
      { title: 'Memory, tools, context', text: 'Cleared, checked, gated', href: `${S}/SAA-9.3` }, { title: 'Observability', text: 'Every action recorded', href: `${S}/SAA-9.4` },
      { title: 'Identity', text: 'Roles plus capability tokens', href: `${S}/SAA-9.5` }, { title: 'Enforcement', text: 'Gateway, hooks, circuit breakers', href: `${S}/SAA-9.7` },
    ],
  }],
  'SAA-9.4': [{
    kind: 'flow', caption: 'From an action to evidence nobody can quietly change.',
    steps: [{ title: 'Action', text: 'Tool, message or memory write' }, { title: 'Record', text: 'Time, agent, session, hash of the content' }, { title: 'Append-only log', text: 'Signed or chained', tone: 'good' }],
  }],
  'SAA-9.5': [{
    kind: 'columns', under: 'Role-based + Capability-based Access', caption: 'The two example agents. Each can use its own tools and no others.',
    columns: [{ title: 'research-agent', items: ['docSearch', 'summarize'] }, { title: 'ops-agent', items: ['issueCommand', 'getStatus'] }],
  }],
  'SAA-9.7': [
    {
      kind: 'columns', under: 'Deterministic sandboxing vs. probabilistic safety', caption: 'Which one do you rely on?',
      columns: [{ title: 'Deterministic', text: 'Primary control', tone: 'good', items: ['Isolation by the operating system', 'Policy proxies', 'Cryptographic checks'] }, { title: 'Probabilistic', text: 'Best effort', tone: 'warn', items: ['Safety instructions in the prompt'] }],
    },
    {
      kind: 'paths', under: 'Execution integrity', caption: 'The proxy checks again at the last moment: is this still what was approved?',
      paths: [
        { name: 'Same request', steps: [{ title: 'Approved and signed' }, { title: 'Proxy compares', text: 'Tool, target, parameters, identity' }, { title: 'Executed', tone: 'good' }] },
        { name: 'Changed or replayed', steps: [{ title: 'Approved and signed' }, { title: 'Proxy compares', text: 'Tool, target, parameters, identity' }, { title: 'Refused', tone: 'bad' }] },
      ],
    },
  ],
};
