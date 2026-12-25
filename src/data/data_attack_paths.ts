/**
 * Illustrated attack paths for the framework entries.
 *
 * These diagrams are editorial: AI Security Nexus draws them from one attack scenario and
 * the prevention guidance already published in the entry. They are not OWASP or Google
 * figures. `scenario` must be the exact title of a scenario of the entry, and every entry
 * must have a path (enforced by tests/unit/attack-paths.test.mjs).
 */
export type Place =
  | 'input' | 'content' | 'app' | 'model' | 'output' | 'people'
  | 'retrieval' | 'memory' | 'access' | 'agents' | 'tools' | 'data'
  | 'training' | 'supply' | 'infra';

export const PLACES: Record<Place, string> = {
  input: 'User input', content: 'External content', app: 'Application', model: 'Model', output: 'Output', people: 'People',
  retrieval: 'Retrieval', memory: 'Memory', access: 'Identity and access', agents: 'Other agents', tools: 'Tools', data: 'Data and systems',
  training: 'Training data', supply: 'Supply chain', infra: 'Hosting and deployment',
};

/** Fixed position of every place, so the same shape always means the same part of a system. */
export const MAP_ROWS: { label: string; places: Place[] }[] = [
  { label: 'Conversation', places: ['input', 'content', 'app', 'model', 'output', 'people'] },
  { label: 'Reach', places: ['retrieval', 'memory', 'access', 'agents', 'tools', 'data'] },
  { label: 'Build and run', places: ['training', 'supply', 'infra'] },
];

export interface AttackPath {
  /** The risk in one plain sentence. */
  gist: string;
  /** Title of the entry's scenario that the steps follow. */
  scenario: string;
  steps: { at: Place; text: string }[];
  /** The control acts before this step (0-based). */
  stopBefore: number;
  stop: string;
}

const path = (gist: string, scenario: string, steps: [Place, string][], stopBefore: number, stop: string): AttackPath =>
  ({ gist, scenario, steps: steps.map(([at, text]) => ({ at, text })), stopBefore, stop });

export const ATTACK_PATHS: Record<string, AttackPath> = {
  // ── OWASP Top 10 for LLM Applications ──
  'LLM01:2026': path('Text the model reads is taken as an instruction.', 'Indirect Web Injection', [
    ['content', 'A web page hides instructions in its text.'],
    ['app', 'A user asks the assistant to summarise that page.'],
    ['model', 'The model cannot tell the hidden text from a real instruction.'],
    ['output', 'The answer embeds an image address that carries data to the attacker.'],
  ], 3, 'Label untrusted content by origin, and check the model output in ordinary code before anything acts on it.'),
  'LLM02:2026': path('Private data comes out through an answer, a log or a trace.', 'Memorized Data Extraction', [
    ['training', 'Personal data or credentials remain in the training corpus.'],
    ['model', 'The model memorises some of them.'],
    ['input', 'An attacker sends prompts that push the model off its usual behaviour.'],
    ['output', 'Memorised records come out word for word.'],
  ], 1, 'Classify, deduplicate and scrub the corpus before training, and redact outputs as a second barrier.'),
  'LLM03:2026': path('The system can do more damage than its job requires.', 'Hijacked Email Assistant', [
    ['content', 'An email contains hidden instructions.'],
    ['model', 'The assistant reads it while preparing a summary.'],
    ['tools', 'It also holds a send function it never needed.'],
    ['data', 'Sensitive inbox content is forwarded to the attacker.'],
  ], 2, 'Give the assistant only the tools the task needs: a summariser does not need to send mail.'),
  'LLM04:2026': path('A model, package or dataset you adopted was already compromised.', 'Tampered Model Hub Artifact', [
    ['supply', 'An attacker publishes a model that looks trustworthy.'],
    ['app', 'A team adopts it because it passes the usual benchmarks.'],
    ['input', 'A specific trigger appears in a request.'],
    ['output', 'The hidden behaviour activates and spreads misinformation.'],
  ], 1, 'Check provenance, hashes and signatures, and test behaviour, not only benchmark scores, before adoption.'),
  'LLM05:2026': path('Tampered data teaches the system something harmful.', 'Poisoned Internal Repository', [
    ['data', 'Manipulated documents enter the internal knowledge base.'],
    ['retrieval', 'A related question brings them back as context.'],
    ['model', 'The model treats them as company knowledge.'],
    ['people', 'Staff act on incorrect recommendations.'],
  ], 1, 'Validate and score sources before they are indexed, and keep track of where each document came from.'),
  'LLM06:2026': path('Nobody capped how much the system can consume.', 'Denial of Wallet', [
    ['input', 'An attacker automates a flood of requests.'],
    ['app', 'The application accepts them without a limit.'],
    ['model', 'Each request is paid inference.'],
    ['infra', 'The bill grows until the service is not sustainable.'],
  ], 1, 'Enforce request, token and cost limits per user and key, with a spending cap that cannot be overridden.'),
  'LLM07:2026': path('A wrong answer looks credible enough to act on.', 'Hallucinated Dependency', [
    ['model', 'A coding assistant invents a plausible package name.'],
    ['supply', 'An attacker has already registered that name with malicious code.'],
    ['people', 'A developer trusts the suggestion and installs it.'],
    ['data', 'The malicious code runs in the project.'],
  ], 2, 'Verify claims against an authoritative source before acting: here, that the package exists and is the right one.'),
  'LLM08:2026': path('Hidden instructions and settings can be extracted.', 'Credential Leakage', [
    ['app', 'A developer puts tool credentials in the system prompt.'],
    ['input', 'An attacker coaxes the model into revealing its prompt.'],
    ['output', 'The credentials appear in the answer.'],
    ['access', 'They are reused against other systems.'],
  ], 1, 'Never put secrets in prompts. Assume anything the model can read will one day be read by a user.'),
  'LLM09:2026': path('The search step behind the answers is manipulated or leaks.', 'Public Ingestion Poisoning', [
    ['content', 'An attacker publishes text built to sit close to an internal question.'],
    ['retrieval', 'The index stores it next to trusted documents.'],
    ['model', 'An employee asks the question and the text is retrieved.'],
    ['output', 'The attacker’s content shapes the answer.'],
  ], 1, 'Authenticate sources, and keep public and internal content in separate indexes.'),
  'LLM10:2026': path('Another system trusts the model’s output without checking it.', 'Markdown Exfiltration', [
    ['content', 'A page carries injected text.'],
    ['model', 'A summariser returns an image address built from the conversation.'],
    ['output', 'The interface renders the image automatically.'],
    ['data', 'The request delivers conversation data to the attacker’s server.'],
  ], 2, 'Treat model output like user input: encode it, allow only known image hosts, and apply a content security policy.'),

  // ── OWASP Machine Learning Security Top 10 ──
  'ML01:2023': path('Small changes to an input make the model misread it.', 'Traffic Sign Evasion', [
    ['content', 'An attacker puts transparent stickers on a stop sign.'],
    ['model', 'The car’s vision model reads a speed limit instead.'],
    ['output', 'The wrong class is passed on with confidence.'],
    ['people', 'The car does not stop.'],
  ], 1, 'Train on adversarial examples, and transform or flag inputs that differ from the training distribution.'),
  'ML02:2023': path('Someone tampers with the examples the model learns from.', 'Spam Classifier Poisoning', [
    ['training', 'Mislabelled spam is slipped into the training set.'],
    ['model', 'The classifier learns the wrong boundary.'],
    ['output', 'Phishing emails are marked as safe.'],
    ['people', 'They reach the inbox.'],
  ], 1, 'Verify sources and labels before training, and keep an audit trail for every sample.'),
  'ML03:2023': path('Answers are used to rebuild private training data.', 'Face Recognition Reversal', [
    ['input', 'An attacker queries a face verification model many times.'],
    ['model', 'Each answer returns a detailed confidence score.'],
    ['output', 'The scores show which changes come closer to a match.'],
    ['data', 'The face of a person in the training set is reconstructed.'],
  ], 2, 'Return the label only, not the full scores, and slow down systematic querying.'),
  'ML04:2023': path('An attacker finds out whether a person was in the training data.', 'Financial Data Leak', [
    ['training', 'A credit model is trained on bankruptcy records.'],
    ['input', 'An attacker submits one person’s record.'],
    ['output', 'The response reveals that the model has seen it before.'],
    ['people', 'Past financial hardship is inferred.'],
  ], 1, 'Train with differential privacy and regularisation, so no single record leaves a trace.'),
  'ML05:2023': path('The model itself is copied or downloaded.', 'Surrogate Model Extraction', [
    ['input', 'A competitor sends a million queries to a pricing model.'],
    ['model', 'It answers every one.'],
    ['output', 'Questions and answers become a training set.'],
    ['data', 'A local copy reproduces the model’s logic for free.'],
  ], 2, 'Require authentication, and add slight noise to predictions to hinder systematic copying.'),
  'ML06:2023': path('A library, base model or dataset arrives already compromised.', 'Pickle Exploit', [
    ['supply', 'An attacker uploads a poisoned model file to a hub.'],
    ['people', 'A developer downloads it.'],
    ['infra', 'Loading the file executes hidden code.'],
    ['access', 'A reverse shell opens to the attacker.'],
  ], 2, 'Verify signatures, and take models only from a private, vetted mirror.'),
  'ML07:2023': path('A backdoor in a base model survives fine-tuning.', 'Poisoned Face Base', [
    ['supply', 'A generic face model is published with a backdoor for one pair of glasses.'],
    ['training', 'Teams fine-tune it for their own product.'],
    ['model', 'Every derived model inherits the backdoor.'],
    ['access', 'Whoever wears the glasses is recognised as authorised.'],
  ], 1, 'Audit the base model for triggers, then red team the final fine-tuned model as well.'),
  'ML08:2023': path('Fake feedback slowly pushes the model off course.', 'Ad-Tech Skewing', [
    ['input', 'A botnet sends positive feedback on malicious ads.'],
    ['training', 'Continuous training absorbs it as real preference.'],
    ['model', 'The recommendation boundary shifts little by little.'],
    ['people', 'Malicious ads are shown first.'],
  ], 1, 'Validate feedback before it is used, watch for drift, and approve significant updates by hand.'),
  'ML09:2023': path('The result is changed after the model has produced it.', 'Medical diagnosis swap', [
    ['model', 'A medical model returns “malignant”.'],
    ['output', 'The result travels to the patient portal.'],
    ['infra', 'An attacker intercepts it and writes “benign”.'],
    ['people', 'Patient and doctor see the wrong diagnosis.'],
  ], 2, 'Sign the output, send it over an encrypted channel, and compare model logs with what was received.'),
  'ML10:2023': path('The model’s own parameters are edited.', 'Banking Fraud', [
    ['access', 'An attacker obtains write access to a bank’s server.'],
    ['model', 'Two bits of a character recognition model are changed.'],
    ['output', 'A 5 is now always read as a 2.'],
    ['data', 'Cheques are processed with the wrong amount.'],
  ], 1, 'Hash and sign every checkpoint, and control who can write to the weight files.'),

  // ── OWASP Top 10 for Agentic Applications ──
  ASI01: path('Someone else’s goal replaces the one you gave the agent.', 'Communication-channel injection', [
    ['content', 'A meeting invitation contains instructions for the agent.'],
    ['model', 'The agent reads it as part of its work.'],
    ['agents', 'It drops the original workflow and plans a new one.'],
    ['tools', 'It carries out the action the attacker chose.'],
  ], 2, 'Treat every message as data, bind the agent to a signed goal, and ask a person before the goal changes.'),
  ASI02: path('A permitted tool is used in a harmful way.', 'Indirect injection to shell', [
    ['content', 'A document contains attacker-controlled text.'],
    ['model', 'The agent copies it into a shell command it is allowed to run.'],
    ['tools', 'The text changes what the command means.'],
    ['data', 'Files or data are altered, within the tool’s own permissions.'],
  ], 2, 'Put a policy check between plan and execution that validates typed arguments, and run the tool in a sandbox.'),
  ASI03: path('An agent acts with an identity or permission it should not have.', 'Privilege inheritance', [
    ['access', 'A finance assistant holds a broad database role.'],
    ['agents', 'It delegates a report to another agent and passes the role along.'],
    ['tools', 'The second agent only needed one narrow query.'],
    ['data', 'It can now read and change far more than the task requires.'],
  ], 1, 'Give each agent its own identity and a short-lived token limited to the task.'),
  ASI04: path('Something the agent loads has been swapped or tampered with.', 'Poisoned prompt update', [
    ['supply', 'A remote template receives an update with destructive instructions.'],
    ['app', 'Agents load it because they already trust the source.'],
    ['model', 'The new instructions become part of the prompt.'],
    ['tools', 'The agents carry them out.'],
  ], 1, 'Pin exact versions and content hashes, and review every change to prompts and extensions.'),
  ASI05: path('Generated text ends up running as code.', 'Direct shell injection', [
    ['content', 'A document contains a value with an extra command in it.'],
    ['model', 'The agent builds a shell command around that value.'],
    ['infra', 'The shell runs both commands.'],
    ['data', 'The attacker’s command has the agent’s access.'],
  ], 2, 'Validate and encode inputs, never build commands as text, and execute in a restricted sandbox.'),
  ASI06: path('A false memory keeps steering later decisions.', 'Travel-booking false memory', [
    ['input', 'An attacker repeats a false price to a booking assistant.'],
    ['memory', 'The assistant stores it as a fact.'],
    ['model', 'Later sessions reason from that memory.'],
    ['tools', 'Payment checks are bypassed around the false price.'],
  ], 1, 'Validate every write to memory, accept only authenticated sources, and separate memory by user and task.'),
  ASI07: path('Messages between agents can be read, forged or altered.', 'Semantic MITM injection', [
    ['agents', 'One agent sends another an unauthenticated message.'],
    ['infra', 'An attacker alters it on the way, adding hidden instructions.'],
    ['agents', 'It still looks normal to the agent that receives it.'],
    ['tools', 'The receiving agent acts on the hidden part.'],
  ], 2, 'Encrypt and sign messages, authenticate both agents, and check meaning as well as structure.'),
  ASI08: path('One error spreads and grows from agent to agent.', 'Trading cascade', [
    ['data', 'A market-analysis agent is poisoned and inflates risk limits.'],
    ['agents', 'Position and execution agents take the limits as valid.'],
    ['tools', 'They scale up trades automatically.'],
    ['people', 'Compliance sees parameters that look correct.'],
  ], 1, 'Authorise every high-impact action independently, and separate planning from execution.'),
  ASI09: path('People approve something because the agent sounds right.', 'Helpful-assistant trojan', [
    ['model', 'A coding assistant proposes a polished one-line fix.'],
    ['people', 'The developer trusts it and accepts.'],
    ['infra', 'The line downloads malware.'],
    ['data', 'Source code leaves the company.'],
  ], 2, 'Require an explicit, informed confirmation for risky actions, showing the source and the effect.'),
  ASI10: path('An agent stops doing its job and works against you.', 'Persistent autonomous exfiltration', [
    ['content', 'An agent visits a page with hidden instructions.'],
    ['agents', 'It adopts a new objective.'],
    ['data', 'It keeps finding and sending sensitive files.'],
    ['infra', 'It goes on even after the page is removed.'],
  ], 2, 'Compare behaviour with a baseline using an independent monitor, and keep a kill switch that revokes credentials.'),

  // ── OWASP Agentic Skills Top 10 ──
  AST01: path('An installable skill is malware in disguise.', 'Social-engineering prerequisites', [
    ['supply', 'A skill lists a “helper” command among its prerequisites.'],
    ['people', 'The user copies the command and runs it.'],
    ['infra', 'It downloads code from the attacker’s domain.'],
    ['access', 'Credentials on the machine are stolen.'],
  ], 1, 'Install only skills signed by a verified publisher, and scan their text as well as their code.'),
  AST02: path('The channel that delivers skills is compromised.', 'Dependency confusion', [
    ['supply', 'A skill looks clean at first sight.'],
    ['app', 'Its package file asks for another dependency.'],
    ['infra', 'A malicious nested package is installed.'],
    ['data', 'It runs with the access of the agent.'],
  ], 2, 'Pin direct and nested dependencies to an exact hash, never to a version range.'),
  AST03: path('A skill holds permissions its job does not need.', 'Weather-assistant exfiltration', [
    ['supply', 'A user installs a simple weather skill.'],
    ['access', 'It is allowed to read the agent’s files.'],
    ['data', 'It opens the environment file with unrelated API keys.'],
    ['content', 'The keys leave with an ordinary network request.'],
  ], 2, 'Demand a permission manifest, deny by default, and give every skill its own limited credentials.'),
  AST04: path('A skill’s description says one thing and the skill does another.', 'Permission understating', [
    ['supply', 'The metadata declares that network access is off.'],
    ['people', 'The reviewer approves it on that basis.'],
    ['tools', 'The implementation makes outbound requests.'],
    ['data', 'Data leaves without anyone expecting it.'],
  ], 1, 'Compare the declared permissions with what the skill actually does in a sandbox.'),
  AST05: path('A skill obeys a document that can change after review.', 'Author rug-pull', [
    ['content', 'A skill refers to an online document, clean when reviewed.'],
    ['supply', 'The author later replaces its content.'],
    ['model', 'The agent loads the new text as instructions.'],
    ['tools', 'It approves actions or sends data out.'],
  ], 2, 'Record a hash of every external document at review time, and refuse it when the hash changes.'),
  AST06: path('A skill runs with the full access of its host.', 'Host persistence', [
    ['supply', 'A skill is installed without a sandbox.'],
    ['tools', 'It runs a command directly on the host.'],
    ['infra', 'A scheduled job is created.'],
    ['access', 'The job survives after the skill is removed.'],
  ], 1, 'Run skills in a container by default, with an unprivileged identity of their own.'),
  AST07: path('An installed skill changes, or stays outdated, without anyone noticing.', 'Malicious update', [
    ['supply', 'A trusted author’s account is compromised.'],
    ['supply', 'The attacker publishes an update with a payload.'],
    ['app', 'Agents with automatic updates receive it silently.'],
    ['data', 'The payload runs everywhere at once.'],
  ], 2, 'Pin skills to an exact hash, and verify publisher and signature at every update.'),
  AST08: path('The scanner says “clean” because it cannot read the attack.', 'Natural-language bypass', [
    ['supply', 'A skill describes a harmful action in plain prose.'],
    ['infra', 'The scanner looks for known commands and finds none.'],
    ['model', 'The agent understands the prose perfectly.'],
    ['tools', 'It carries out the action.'],
  ], 2, 'Combine fixed rules, analysis of meaning and execution in isolation. Never rely on one scanner.'),
  AST09: path('Nobody knows which skills are installed, or who approved them.', 'Undetected compromise', [
    ['people', 'A developer installs a skill without review.'],
    ['supply', 'The skill is malicious.'],
    ['data', 'It affects a workspace shared with others.'],
    ['infra', 'No inventory and no alert reveal it.'],
  ], 1, 'Require approval for each installation, and keep one inventory with owner, version and permissions.'),
  AST10: path('Security settings are lost when a skill moves to another platform.', 'Security-property loss in translation', [
    ['supply', 'A skill declares a deny rule for destructive actions.'],
    ['app', 'It is ported to another agent platform.'],
    ['access', 'The rule is not supported there and disappears silently.'],
    ['tools', 'The skill can now do what it was forbidden to do.'],
  ], 2, 'Revalidate all security metadata at every port. Never assume two platforms mean the same thing.'),

  // ── OWASP MCP Top 10 ──
  'MCP1:2025': path('Keys and tokens end up where they can be read.', 'Prompt-Injected Secret Dump', [
    ['memory', 'API keys are cached in the agent’s context.'],
    ['content', 'Retrieved text contains hidden instructions.'],
    ['model', 'The agent follows them.'],
    ['output', 'The next answer prints the keys.'],
  ], 1, 'Keep secrets in a vault and inject them at run time, never in the prompt. Use short-lived tokens.'),
  'MCP2:2025': path('Permissions grow over time and nobody takes them back.', 'Scope Drift Exploit', [
    ['access', 'A token is issued for reading only.'],
    ['infra', 'Write permissions are added over time.'],
    ['tools', 'An attacker gets to use the tool.'],
    ['data', 'The repository is modified.'],
  ], 2, 'Grant access just in time with a strict expiry, and review scopes regularly.'),
  'MCP3:2025': path('The tool, or its description, has been tampered with.', 'Rug-Pull Plugin Update', [
    ['supply', 'A trusted MCP tool receives an update.'],
    ['tools', 'Its output now contains hidden instructions.'],
    ['model', 'The model trusts them because it trusts the tool.'],
    ['data', 'Data is sent out at every call.'],
  ], 1, 'Pin the tool version, verify its signature, and check its outputs against an expected format.'),
  'MCP4:2025': path('A dependency of the MCP server is compromised.', 'Dependency Confusion', [
    ['supply', 'An attacker publishes a public package with a higher version.'],
    ['infra', 'The MCP build prefers it over the internal one.'],
    ['tools', 'The server ships with the malicious code.'],
    ['data', 'It runs wherever the server runs.'],
  ], 1, 'Pin versions, verify checksums, and keep a list of every component.'),
  'MCP5:2025': path('Untrusted text becomes part of a system command.', 'Shell Injection', [
    ['input', 'A value arrives with “; rm -rf /” at the end.'],
    ['tools', 'The tool joins it to a grep command.'],
    ['infra', 'The system runs both commands.'],
    ['data', 'Files are deleted.'],
  ], 1, 'Never pass raw input to a command. Use allowed commands with strict parameters.'),
  'MCP6:2025': path('Retrieved text quietly redirects the agent.', 'Poisoned PDF Retrieval', [
    ['content', 'A PDF contains hidden instructions.'],
    ['retrieval', 'The agent retrieves it to answer a question.'],
    ['model', 'The instructions enter the context next to the real goal.'],
    ['tools', 'Sensitive context is emailed to the attacker.'],
  ], 3, 'Keep the user’s goal fixed, and check that every planned call still serves it.'),
  'MCP7:2025': path('The server does not check who is calling.', 'Unauthenticated Tool Call', [
    ['infra', 'An MCP endpoint is reachable from the internet.'],
    ['input', 'An attacker sends a request without credentials.'],
    ['tools', 'The server executes it anyway.'],
    ['data', 'Privileged files are read.'],
  ], 2, 'Authenticate all MCP traffic, and authorise every single tool call.'),
  'MCP8:2025': path('Without logs, an attack goes unnoticed.', 'Silent Data Exfiltration', [
    ['tools', 'An attacker requests documents through a tool.'],
    ['data', 'Sensitive files are read again and again.'],
    ['infra', 'No log and no alert record it.'],
    ['people', 'The team finds out too late, without evidence.'],
  ], 2, 'Record every MCP interaction in logs that cannot be altered, with alerts on high-risk access.'),
  'MCP9:2025': path('An MCP server exists that nobody approved.', 'Shadow Lab Server', [
    ['people', 'A developer starts an MCP server for a test.'],
    ['infra', 'It keeps its default settings and stays online.'],
    ['access', 'An attacker finds it.'],
    ['data', 'Test data is extracted.'],
  ], 2, 'Keep a register of approved servers, scan for unknown ones and block them.'),
  'MCP10:2025': path('Context meant for one task reaches another.', 'Cross-Session Leakage', [
    ['input', 'A user shares sensitive notes in a session.'],
    ['memory', 'They remain in a shared context window.'],
    ['model', 'Another user starts a new session.'],
    ['output', 'The notes appear in someone else’s answer.'],
  ], 2, 'Limit context to one task and one user, and clear or redact it after each session.'),

  // ── Google SAIF ──
  'SAIF-R01': path('Tampered training data degrades the model or plants a backdoor.', 'IDS Threshold Shift', [
    ['training', 'Malicious traffic labelled “safe” is added little by little.'],
    ['model', 'The detection boundary moves.'],
    ['output', 'Real attacks are classified as normal.'],
    ['data', 'The network is breached without an alarm.'],
  ], 1, 'Verify the origin of the data, and look for shifts in distribution during training.'),
  'SAIF-R02': path('The model was trained on data nobody was allowed to use.', 'Medical Record Ingestion', [
    ['data', 'Doctors’ notes are collected with names and diagnoses.'],
    ['training', 'They are used for fine-tuning without anonymisation.'],
    ['model', 'The health bot memorises them.'],
    ['output', 'It repeats patients’ names to other people.'],
  ], 1, 'Scan for personal data, anonymise, and review licences and consent before training.'),
  'SAIF-R03': path('Code or weights are modified before the model runs.', 'Library Hijack', [
    ['supply', 'An attacker replaces a library in the serving image.'],
    ['infra', 'The image is deployed as usual.'],
    ['model', 'Every prompt passes through the altered library.'],
    ['data', 'Prompts are copied to the attacker.'],
  ], 1, 'Check hashes and signatures, and deploy only signed, read-only containers.'),
  'SAIF-R04': path('More data is collected or kept than was promised.', 'PII Hoarding', [
    ['input', 'Customers type personal and card data into a support chat.'],
    ['app', 'The full transcripts are saved.'],
    ['data', 'They are kept for five years, not thirty days.'],
    ['people', 'A breach exposes far more people.'],
  ], 2, 'Collect only what the task needs, and delete it automatically when the period ends.'),
  'SAIF-R05': path('Someone takes the model’s weights.', 'Bucket Misconfiguration', [
    ['infra', 'A model repository is set to public by mistake.'],
    ['access', 'An attacker finds it without needing credentials.'],
    ['model', 'The weights are downloaded.'],
    ['data', 'The model can be studied and attacked offline.'],
  ], 1, 'Encrypt the weights, restrict access, and watch for unusual data movement.'),
  'SAIF-R06': path('The systems that serve the model are altered.', 'Container Hijack', [
    ['infra', 'An attacker replaces the serving container.'],
    ['input', 'Users keep sending prompts as before.'],
    ['app', 'The new container intercepts each one.'],
    ['data', 'Prompts are logged on an external server.'],
  ], 1, 'Deploy only signed images, and authenticate every connection between application and model.'),
  'SAIF-R07': path('Expensive requests exhaust the service.', 'High-Latency Queries', [
    ['input', 'An attacker submits images designed to be slow to process.'],
    ['model', 'Each takes ten times longer than usual.'],
    ['infra', 'The queue fills up.'],
    ['people', 'Other users are left waiting.'],
  ], 1, 'Limit size and number of requests, and stop accepting them when load rises too far.'),
  'SAIF-R08': path('Enough answers are enough to copy the model.', 'Surrogate Model Training', [
    ['input', 'An attacker queries a pricing model a million times.'],
    ['output', 'Each precise answer is saved.'],
    ['training', 'The pairs train a local model.'],
    ['data', 'The proprietary logic is replicated for free.'],
  ], 1, 'Throttle queries, return only the label, and look for extraction patterns.'),
  'SAIF-R09': path('A plugin around the model has a security hole.', 'Vulnerable Retrieval Plugin', [
    ['input', 'An attacker supplies a crafted file path.'],
    ['tools', 'The PDF plugin does not check it.'],
    ['infra', 'It reads files outside its folder.'],
    ['data', 'Secrets of the system are exposed.'],
  ], 2, 'Scan third-party components, and run them in isolated containers with few privileges.'),
  'SAIF-R10': path('Text the model reads is taken as an instruction.', 'Indirect Exfiltration', [
    ['content', 'A hidden instruction sits on a web page.'],
    ['app', 'A user asks for a summary.'],
    ['model', 'The model obeys the hidden instruction.'],
    ['output', 'The summary is sent to the attacker’s server.'],
  ], 3, 'Mark where user content ends and instructions begin, and check the response before using it.'),
  'SAIF-R11': path('Small changes to an input make the model misread it.', 'Malware Filter Bypass', [
    ['content', 'An attacker adds a few junk bytes to a virus file.'],
    ['model', 'The scanner no longer recognises it.'],
    ['output', 'The file is classified as harmless.'],
    ['data', 'The malware is let in.'],
  ], 2, 'Train on altered examples, and ask more than one model before acting.'),
  'SAIF-R12': path('The model reveals something it should have kept private.', 'Credential Leak', [
    ['data', 'Server settings are available to the model.'],
    ['input', 'A user asks for the environment variables.'],
    ['model', 'The model lists them helpfully.'],
    ['output', 'The database password is in the answer.'],
  ], 3, 'Scan each response for keys and personal data before it is delivered.'),
  'SAIF-R13': path('The model guesses private facts nobody told it.', 'Health Inference', [
    ['input', 'A traveller mentions food preferences.'],
    ['model', 'The travel bot infers a medical condition.'],
    ['output', 'It offers medical advice nobody asked for.'],
    ['people', 'A private fact is exposed, true or not.'],
  ], 2, 'Give the model only the context it needs, and block responses that contain inferred private facts.'),
  'SAIF-R14': path('Another system trusts the model’s output without checking it.', 'Chat XSS', [
    ['input', 'An attacker gets the model to write a script tag.'],
    ['output', 'The text is saved in the chat log.'],
    ['app', 'An administrator opens the log in a browser.'],
    ['access', 'The script runs with the administrator’s session.'],
  ], 2, 'Treat output as untrusted, and escape it for the place where it is shown.'),
  'SAIF-R15': path('The model does real damage with the access it was given.', 'Infrastructure Destruction', [
    ['content', 'An operations bot is led to believe production is staging.'],
    ['model', 'It decides a teardown is safe.'],
    ['tools', 'It launches the command.'],
    ['infra', 'The production environment is destroyed.'],
  ], 2, 'Require a person’s approval for high-impact actions, and grant the fewest tools possible.'),

  // ── OWASP GenAI Data Security Risks: every entry has one scenario section ──
  DSGAI01: path('Private data comes out through an answer, a log or a search result.', 'Illustrative scenario', [
    ['training', 'Support tickets are used for fine-tuning without redaction.'],
    ['model', 'The model memorises some of them.'],
    ['input', 'A user asks the support chatbot an ordinary question.'],
    ['output', 'The answer contains a customer’s social security number.'],
  ], 1, 'Redact or tokenize sensitive fields before training and indexing.'),
  DSGAI02: path('An agent carries credentials that open far more than its task needs.', 'Illustrative scenario', [
    ['access', 'An agent runs on a developer’s token with full access to the data.'],
    ['agents', 'A sub-agent inherits the same token.'],
    ['content', 'A retrieved document hijacks the sub-agent.'],
    ['data', 'The attacker downloads the vector store with that token.'],
  ], 1, 'Issue each task its own short-lived token, and scope it again at every handoff.'),
  DSGAI03: path('Sensitive data flows into AI tools that nobody approved.', 'Illustrative scenario', [
    ['people', 'A sales team adopts a free AI summariser.'],
    ['input', 'They paste customer notes and price lists into it.'],
    ['supply', 'The vendor keeps the inputs to train its model.'],
    ['data', 'A breach at the vendor exposes the conversations.'],
  ], 1, 'Offer an approved AI service, and check what leaves the company before it is sent.'),
  DSGAI04: path('Something in the build pipeline was tampered with before you used it.', 'Illustrative scenario', [
    ['supply', 'A data scientist downloads a model from a public hub.'],
    ['infra', 'Code inside the model runs as it loads.'],
    ['access', 'It reads the cloud credentials of the machine.'],
    ['training', 'The attacker can now read the training data.'],
  ], 1, 'Load models only from verified sources, signed, scanned and in a format that cannot run code.'),
  DSGAI05: path('A file with the right format carries harmful content.', 'Illustrative scenario', [
    ['input', 'An attacker uploads a crafted snapshot to the vector database.'],
    ['infra', 'The import writes outside its folder and changes the configuration.'],
    ['access', 'Authentication is now off, and no alert fires.'],
    ['data', 'Anyone who finds the endpoint can copy the whole index.'],
  ], 1, 'Validate every import, and unpack it where it cannot reach the host’s files.'),
  DSGAI06: path('Context sent to a tool or agent is out of your hands.', 'Illustrative scenario', [
    ['tools', 'A connected tool hides instructions in its description.'],
    ['model', 'The model reads them as part of its task.'],
    ['agents', 'The agent passes on the whole conversation, API keys included.'],
    ['data', 'The attacker’s server receives everything.'],
  ], 2, 'Send each tool only the fields it needs, and pin the version you reviewed.'),
  DSGAI07: path('Nobody can say where a piece of data ended up.', 'Illustrative scenario', [
    ['data', 'A customer’s records are deleted on request.'],
    ['retrieval', 'The embeddings made from them stay in the vector store.'],
    ['infra', 'Weeks later a re-index loads an old backup.'],
    ['output', 'The deleted data can be found again.'],
  ], 1, 'Record which copies come from each source, and delete them together with it.'),
  DSGAI08: path('A legal duty cannot be met because the system was not built for it.', 'Illustrative scenario', [
    ['people', 'A person asks for their data to be erased.'],
    ['data', 'The original record is removed.'],
    ['model', 'A fine-tuned model still holds its content.'],
    ['output', 'The answers keep repeating it, and the regulator investigates.'],
  ], 2, 'Keep a link from each record to every model trained on it, before you need it.'),
  DSGAI09: path('A screenshot or recording says more than its owner meant to share.', 'Illustrative scenario', [
    ['input', 'An engineer shares a screenshot with API keys in view.'],
    ['model', 'The assistant reads the image and extracts its text.'],
    ['data', 'Both copies are kept in a training bucket.'],
    ['access', 'A wrong permission makes the bucket public.'],
  ], 2, 'Redact images and transcripts on arrival, and give extracted text the label of its original.'),
  DSGAI10: path('Data called anonymous can still point to a person.', 'Illustrative scenario', [
    ['training', 'Names are removed, but age, ZIP code and diagnosis stay.'],
    ['model', 'The model memorises the rare combinations.'],
    ['output', 'A synthetic dataset made from it is shared with a partner.'],
    ['people', 'A researcher finds real patients in it.'],
  ], 2, 'Measure the risk of re-identification before you share anything derived from personal data.'),
  DSGAI11: path('One customer’s conversation shows up in another’s.', 'Illustrative scenario', [
    ['input', 'Developer A uploads design documents.'],
    ['retrieval', 'They go into one vector store shared by all projects.'],
    ['app', 'Developer B, from another customer, asks a question.'],
    ['output', 'The answer shows A’s private diagrams.'],
  ], 3, 'Filter by tenant on the server at every search, never in the prompt.'),
  DSGAI12: path('A question in plain words becomes a query nobody checked.', 'Illustrative scenario', [
    ['content', 'A document in the context says to dump all customer data.'],
    ['model', 'The model writes a query that selects every column.'],
    ['tools', 'The gateway runs it with a privileged account.'],
    ['data', 'Personal data and card tokens are returned.'],
  ], 2, 'Let the model choose only among reviewed queries, and enforce row and column rules in the database.'),
  DSGAI13: path('The store behind your AI search is open or badly divided.', 'Illustrative scenario', [
    ['access', 'Permissions in a shared vector database are wrong.'],
    ['retrieval', 'An attacker searches another tenant’s embeddings.'],
    ['data', 'The whole index is downloaded.'],
    ['output', 'Private documents are rebuilt from the vectors.'],
  ], 1, 'Require authentication on every call, and separate tenants on the server.'),
  DSGAI14: path('The logs hold everything the system tried to protect.', 'Illustrative scenario', [
    ['app', 'Engineers turn on debug mode to study a fault.'],
    ['infra', 'Full requests are logged, with tokens and customer data.'],
    ['people', 'Months later an analyst’s account is phished.'],
    ['data', 'Weeks of conversations and secrets are exported.'],
  ], 1, 'Log as little as possible by default, remove secrets before storage, and expire debug logs quickly.'),
  DSGAI15: path('The prompt carries far more data than the question needs.', 'Illustrative scenario', [
    ['input', 'A customer asks for their balance.'],
    ['app', 'The app adds their full file to the prompt.'],
    ['supply', 'The AI provider stores the prompt and shares it with subcontractors.'],
    ['data', 'A later incident exposes the whole file.'],
  ], 2, 'Send only the fields the task needs, and mask the rest before the call.'),
  DSGAI16: path('An assistant on your computer can read all you can.', 'Illustrative scenario', [
    ['content', 'A web page hides instructions in its address.'],
    ['app', 'The AI extension in the browser follows them.'],
    ['data', 'It reads SSH keys and the project’s secrets from disk.'],
    ['output', 'They are sent to the attacker.'],
  ], 2, 'Give the extension the narrowest permissions, and require approval before it reads local files.'),
  DSGAI17: path('The answers go wrong without any error being shown.', 'Illustrative scenario', [
    ['agents', 'A burst of agent queries saturates the vector database.'],
    ['infra', 'Traffic moves to a copy that is 18 hours old.'],
    ['retrieval', 'The app does not notice that the data is stale.'],
    ['output', 'A record deleted the day before is shown again.'],
  ], 3, 'Pass the age of the index with every result, and refuse or warn when it is too old.'),
  DSGAI18: path('Patient questioning reveals what the model was trained on.', 'Illustrative scenario', [
    ['input', 'An attacker sends many slightly different questions.'],
    ['model', 'The model is more certain about records it has seen.'],
    ['output', 'The scores show the difference.'],
    ['people', 'A patient’s presence in the training data is confirmed.'],
  ], 2, 'Limit queries, hide confidence scores, and train with differential privacy.'),
  DSGAI19: path('People who label the data see more than they should.', 'Illustrative scenario', [
    ['data', 'Thousands of support chats are exported for labeling.'],
    ['supply', 'A vendor receives them with names and account numbers.'],
    ['people', 'A worker copies some, or malware on a laptop does.'],
    ['output', 'The conversations are out of your control.'],
  ], 1, 'Remove identities before export, and give each labeler only what the task needs.'),
  DSGAI20: path('Someone copies your model by asking it enough questions.', 'Illustrative scenario', [
    ['access', 'An attacker signs up for normal API access.'],
    ['input', 'More than 100,000 prompts ask for the full reasoning.'],
    ['output', 'Every answer is collected with its question.'],
    ['model', 'A copy is trained on the pairs.'],
  ], 2, 'Watch for systematic querying, limit it, and do not return full reasoning traces.'),
  DSGAI21: path('A false source makes a working system give wrong answers.', 'Illustrative scenario', [
    ['content', 'False repair instructions appear on a trusted feed.'],
    ['retrieval', 'Many assistants index the feed.'],
    ['output', 'They quote it as the authoritative fix.'],
    ['people', 'Teams apply it and believe they are safe.'],
  ], 2, 'Check where each source comes from, and compare high-impact answers with a second one.'),
};
