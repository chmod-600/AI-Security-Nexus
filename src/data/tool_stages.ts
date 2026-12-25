/** When in the life of an AI system each tool is used, read from the use case of its own record. The four moments are ours. */
export const TOOL_STAGES = [
  { id: 'D', title: 'Prepare', text: 'Collect data, train the model' },
  { id: 'B', title: 'Build', text: 'Code, dependencies, artifacts' },
  { id: 'T', title: 'Test', text: 'Before release' },
  { id: 'R', title: 'Run', text: 'In production' },
] as const;

const TOOLS_BY_STAGES: Record<string, string[]> = {
  D: [
    'Private AI', 'Google Cloud DLP', 'AWS Macie', 'Diffprivlib', 'Gretel AI', 'Cleanlab', 'Great Expectations', 'Amazon Deequ', 'OpenLineage',
    'DataHub', 'DVC', 'TensorFlow Privacy', 'Opacus', 'DeepChecks', 'OneTrust', 'Privacera', 'BigID',
  ],
  B: [
    'Safetensors', 'PickleScan', 'ModelScan', 'Snyk', 'Sonatype Nexus IQ', 'Dependabot', 'Renovate', 'Trivy', 'Grype', 'Syft', 'OSV-Scanner',
    'Sigstore Cosign', 'in-toto', 'SLSA', 'OWASP CycloneDX', 'OWASP AIBOM Generator', 'OpenSSF Scorecard', 'MLflow', 'OpenAPI Spectral', 'Semgrep',
    'CodeQL', 'ShellCheck', 'Bandit', 'Gitleaks', 'SOPS', 'git-secrets', 'detect-secrets',
  ],
  T: [
    'garak', 'PyRIT', 'promptfoo', 'OpenAI Evals', 'Giskard', 'Prompt Security PS-Fuzz', 'HarmBench', 'EasyJailbreak', 'Inspect AI', 'CyberSecEval',
    'Mindgard', 'Privacy Meter', 'PrivacyRaven', 'IBM Adversarial Robustness Toolbox (ART)', 'BackdoorBench', 'SecML', 'k6', 'Locust',
    'Apache JMeter', 'DeepEval', 'LM Evaluation Harness', 'MarkLLM', 'LlamaIndex Evaluations', 'OWASP ZAP', 'Burp Suite', 'Foolbox', 'AutoAttack',
    'Microsoft Counterfit', 'CleverHans', 'TextAttack', 'RobustBench', 'ML Privacy Meter', 'AFL++', 'libFuzzer',
  ],
  R: [
    'Azure AI Content Safety', 'AWS Bedrock Guardrails', 'Google Cloud Model Armor', 'Protect AI Guardian', 'Aporia AI Guardrails', 'CalypsoAI',
    'Arthur Shield', 'Palo Alto Networks AI Access Security', 'Rebuff', 'NVIDIA NeMo Guardrails', 'Guardrails AI', 'Llama Guard', 'Lakera Guard',
    'OpenAI Moderation API', 'Nightfall AI', 'Microsoft Purview DLP', 'CrypTen', 'Open Policy Agent (OPA)', 'E2B Sandbox', 'Keycloak', 'Permit.io',
    'AgentOps', 'Langfuse', 'AgentOps SDK', 'whylogs', 'Kong Gateway', 'Upstash Rate Limit', 'Cloudflare Rate Limiting', 'AWS WAF',
    'Google Cloud Armor', 'Azure API Management', 'Google DeepMind SynthID', 'C2PA', 'Content Credentials', 'Galileo', 'Pinecone Security Scans',
    'DOMPurify', 'Bleach', 'Evidently', 'Alibi Detect', 'WhyLabs', 'SHAP', 'Captum', 'River', 'HashiCorp Vault', 'SPIFFE/SPIRE', 'Auth0', 'Zitadel',
    'gVisor', 'Firecracker', 'AppArmor', 'SELinux', 'OpenTelemetry', 'Prometheus', 'Grafana', 'Grafana Loki', 'Elastic Stack', 'Datadog', 'Splunk',
    'AWS Secrets Manager', 'Azure Key Vault', 'Google Secret Manager', 'Cloud Custodian', 'Nuclei', 'Wiz', 'AWS Config', 'Nmap',
  ],
  DB: [
    'TruffleHog',
  ],
  DR: [
    'Presidio', 'Cyera', 'TensorFlow Data Validation',
  ],
  BT: [
    'OWASP ASVS',
  ],
  BR: [
    'HiddenLayer AISec Platform', 'OWASP Dependency-Track',
  ],
  TR: [
    'Arize Phoenix', 'Ragas', 'TruLens', 'Fiddler AI', 'Robust Intelligence',
  ],
  DBTR: [
    'NIST AI RMF',
  ],
};

const STAGES_OF_TOOL = new Map(Object.entries(TOOLS_BY_STAGES).flatMap(([stages, names]) => names.map((name) => [name, stages] as const)));
/** Letters of TOOL_STAGES, for example “TR”; undefined for a tool that has not been placed. */
export const toolStages = (name: string): string | undefined => STAGES_OF_TOOL.get(name);
