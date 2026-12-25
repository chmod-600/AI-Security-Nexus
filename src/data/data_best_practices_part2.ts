import type { GuideBlock } from './guide_blocks';
import type { BestPracticesPattern } from './data_best_practices';

/** Full text of part 2 of the OWASP GenAI Data Security Best Practices v2 (CC BY-SA 4.0). Corrections are listed in the editorial notes. */
export const BEST_PRACTICES_SECTIONS_2: { id: string; title: string; blocks: GuideBlock[] }[] = [
  {
    id: "BP-4.1",
    title: "Chapter Scope",
    blocks: [
      {"type": "p", "text": "**Data Classification, Governance & Lifecycle Management (DCGLM)** extends conventional data classification schemes — PII, PHI, PCI, secrets, intellectual property — across the GenAI-specific data surface: prompts, system instructions, embeddings, retrieved passages, tool payloads, agent memory, agent harness and observability events. Its central premise is that sensitivity labels, retention obligations, and access policies must propagate to every artifact derived from a source record, not stop at the source layer.\nA document classified Confidential must yield embeddings, cached retrievals, and fine-tuning checkpoints that carry the same classification — and the same retention, deletion, and access constraints."},
      {"type": "p", "text": "This chapter operationalizes that premise through twelve reusable architectural patterns covering ingress classification, metadata propagation, retrieval-time enforcement, lifecycle control, full-chain erasure, lineage and AI Bill of Materials (AI-BOM) tracking, observability governance, acceptable use enforcement, third-party processor controls, output governance, cryptographic policy binding, and federated policy enforcement across data planes.\nTogether, these patterns provide the substrate for Data Subject Rights (DSR) workflows — including right-to-erasure, right-to-access, and right-to-rectification — across raw data, derivatives, and model artifacts. Collectively, these patterns express **data-centric security**: protection — classification, usage constraints, and policy — is bound to the data itself rather than to the systems that hold it, so it survives copying, transformation, embedding, and movement across the pipeline.\nPatterns [1](#/data-security-best-practices/BP-4.P1)–[3](#/data-security-best-practices/BP-4.P3) make data self-describing; [Pattern 11](#/data-security-best-practices/BP-4.P11) (Cryptographic Policy Binding) makes those labels tamper-evident and provides a central, verifiable policy-evaluation point; [Pattern 12](#/data-security-best-practices/BP-4.P12) (Federated Policy Enforcement Across Data Planes) applies one logical policy uniformly across lakes, warehouses, streaming systems, and — critically for AI — the vector/RAG plane. End-to-end protection of the datum through transformation continues in [Chapter 7](#/data-security-best-practices/BP-7.1) (encryption and tokenization of embeddings) and Chapter 19 (privacy-preserving transformation)."},
      {"type": "p", "text": "[DSGAI07](#/genai-data-security/DSGAI07) (Data Governance, Lifecycle & Classification for AI Systems). Adjacent dependencies: [DSGAI08](#/genai-data-security/DSGAI08) (regulatory non-compliance), [DSGAI04](#/genai-data-security/DSGAI04) (poisoning, where lineage is the prerequisite for blast-radius scoping), and [DSGAI10](#/genai-data-security/DSGAI10) (synthetic data and anonymization, where classification of derivatives determines whether de-identification is verifiable).", "label": "Maps to"},
    ],
  },
  {
    id: "BP-4.2",
    title: "DSGAI Risk Reference",
    blocks: [
      {"type": "p", "text": "DCGLM addresses risks defined under [DSGAI07](#/genai-data-security/DSGAI07) (Data Governance, Lifecycle & Classification), focusing on how data risks evolve in GenAI systems."},
      {"type": "p", "text": "Unlike traditional systems, GenAI introduces derivative risk amplification, where data does not remain confined to its source but propagates into embeddings, prompts, logs, and model artifacts. These derived forms are persistent, difficult to track, and often irreversible if not governed correctly."},
    ],
  },
  {
    id: "BP-4.3",
    title: "Architectural Patterns",
    blocks: [
      {"type": "p", "text": "DCGLM is implemented through a set of **12 reusable architectural patterns** that enforce governance across the full AI lifecycle."},
      {"type": "heading", "text": "Pattern Overview"},
      {"type": "table", "headers": ["Pattern", "Purpose", "Key Control"], "rows": [["[P1](#/data-security-best-practices/BP-4.P1): Governed Ingress Gateway", "Enforce classification at entry", "Block unclassified data"], ["[P2](#/data-security-best-practices/BP-4.P2): Metadata Envelope", "Propagate governance metadata", "Ensure downstream enforcement"], ["[P3](#/data-security-best-practices/BP-4.P3): Retrieval Boundary", "Enforce policy at retrieval", "Prevent resurfacing of deleted data"], ["[P4](#/data-security-best-practices/BP-4.P4): Lifecycle Controller", "Manage retention and deletion", "Apply TTL across artifacts"], ["[P5](#/data-security-best-practices/BP-4.P5): Erasure Orchestrator", "Execute full-chain deletion", "Ensure regulatory compliance"], ["[P6](#/data-security-best-practices/BP-4.P6): Lineage Ledger / AI BOM", "Track data-to-model relationships", "Enable audit and remediation"], ["[P7](#/data-security-best-practices/BP-4.P7): Controlled Observability", "Prevent telemetry leaks", "Redact sensitive logs"], ["[P8](#/data-security-best-practices/BP-4.P8): AUP Enforcement", "Bind data to allowed use cases", "Prevent misuse"], ["[P9](#/data-security-best-practices/BP-4.P9): Processor Governance", "Control third-party data flows", "Enforce cross-border compliance"], ["[P10](#/data-security-best-practices/BP-4.P10): Output Governance", "Govern generated outputs", "Classify and retain outputs properly"], ["[P11](#/data-security-best-practices/BP-4.P11): Cryptographic Policy Binding", "Bind policy to objects cryptographically (IRM, FPE, structured tokenization, KMS-mediated key release)", "Cleartext access requires policy-mediated key release"], ["[P12](#/data-security-best-practices/BP-4.P12): Federated Policy Enforcement", "Consistent policy across lakes, warehouses, vector stores, caches, model gateways", "One source-of-truth PDP pushes to all data planes"]]},
    ],
  },
  {
    id: "BP-4.4",
    title: "Tiered Best Practices Summary",
    blocks: [
      {"type": "p", "text": "We have below 3 tiers identified:"},
      {"type": "p", "text": "Tier 1: Data flows across agents, tools, RAG, and memory layers"},
      {"type": "p", "text": "Tier 2: Derived data (embeddings, logs, outputs) introduces hidden lifecycle risks"},
      {"type": "p", "text": "Tier 3: Classification must follow data end-to-end, not just at ingestion"},
      {"type": "records", "headers": ["Practices", "Tier 1 – Foundational", "Tier 2 – Hardening", "Tier 3 – Advanced"], "rows": [["Data Classification", "Define classification levels (Public, Internal, Confidential, Restricted) and manual tagging", "Automated classification based on content, context, and source", "Dynamic classification using AI-driven context, risk signals, and usage patterns"], ["Data Labeling and Metadata", "Basic labels for sensitivity and ownership", "Metadata propagation across pipelines, RAG, and storage systems", "Policy-bound metadata enforcement across multi-agent and tool ecosystems"], ["Data Governance Framework", "Establish policies for data usage, ownership, and stewardship", "Enforce governance via policy-as-code and centralized control", "Adaptive governance with real-time policy decisions and enforcement"], ["Access Control (Data-Centric)", "RBAC tied to classification (basic access restrictions)", "ABAC with context (user, data type, task)", "Dynamic access decisions at runtime (Zero Trust data access)"], ["Data Ingestion Controls", "Basic validation and classification at ingestion", "Governed ingestion pipelines (block unclassified/sensitive data misuse)", "Automated enforcement with risk scoring and validation gates"], ["Data Usage Controls", "Acceptable Use Policies (AUP) documented", "Enforce AUP via application and system controls", "Context-aware enforcement with behavioral monitoring (AI agents/tools)"], ["Data Retention (Lifecycle Start to Archive)", "Define retention schedules based on classification", "Apply automated retention policies and TTL controls", "Fine-grained lifecycle controls applied across derived artifacts (RAG, embeddings, outputs)"], ["Data Deletion / Erasure", "Manual deletion processes", "Automated deletion workflows with audit trails", "End-to-end deletion orchestration (including model memory, logs, embeddings)"], ["Data Lineage and Traceability", "Basic tracking of data movement", "Lineage tracking across pipelines, transformations, and systems", "Full lineage and AI BOM (model, data, tools) traceability across lifecycle"], ["Data Sharing and Third-Party Governance", "Define data sharing policies and contracts", "Enforce data transfer restrictions and monitoring", "Cross-border governance and runtime enforcement in multi-agent ecosystems"], ["Sensitive Data Protection", "Masking/encryption for sensitive data", "Tokenization, redaction, and dynamic masking in pipelines and logs", "Confidential computing and secure enclaves for data in use"], ["Logging and Observability", "Basic logging of access and usage", "Controlled logging with sensitive data filtering", "Privacy-preserving observability with secure telemetry pipelines"], ["Data Quality and Integrity", "Basic validation and integrity checks", "Continuous monitoring for data quality issues", "AI-driven detection of anomalies, bias, and poisoning risks"], ["RAG / AI Context Controls", "Basic dataset restrictions for AI use", "Context-level filtering and retrieval boundary enforcement", "Dynamic context enforcement with policy and risk-aware filtering"], ["Output Governance", "Manual review for sensitive outputs", "Output classification & filtering before delivery", "Automated output governance with compliance-aware controls (PII, IP, secrets)"], ["Data Risk Management", "Identify key data risks manually", "Risk classification integrated into workflows", "Continuous data risk scoring with automated mitigation actions"], ["Compliance and Audit Readiness", "Maintain policy documentation and basic logs", "Audit trails mapped to regulatory requirements", "Real-time compliance validation with continuous assurance dashboards"]]},
      {"type": "records", "headers": ["Pattern", "Tier 1", "Tier 2", "Tier 3"], "rows": [["P1 — Governed Ingress Gateway", "All AI-bound data flows through a single ingress with classification, consent check, and provenance tag", "Policy-as-code at ingress, automated rejection of unlabeled sources, signed ingress receipts", "Continuous re-validation of upstream consent and licensing, ingress integrated with vendor governance"], ["[P2](#/data-security-best-practices/BP-4.P2) — Metadata Envelope", "Five-field envelope (classification, retention, purpose, owner, lineage parent) on every artifact", "Signed envelopes, OPA/Cedar/catalog integration, envelope as CI gate", "Envelope drives all downstream patterns; inheritance rules across embeddings, adapters, outputs"], ["[P3](#/data-security-best-practices/BP-4.P3) — Retrieval Boundary", "Per-document ACLs as vector store metadata filters, authenticated principal and declared purpose", "ABAC via OPA/Cedar/OpenFGA, classification-aware composition, ACL reconciliation cadence", "Trust-boundary partitioning, purpose-aware retrieval, query-time differential disclosure"], ["[P4](#/data-security-best-practices/BP-4.P4) — Lifecycle Controller", "Retention class taxonomy bound to envelope, native store lifecycle policies, audited purges", "Coverage of AI-specific artifacts (embeddings, traces, adapters), legal-hold flags, catalog expiry visibility", "Purpose-driven expiry, jurisdictional retention resolvers, retention attestations"], ["[P5](#/data-security-best-practices/BP-4.P5) — Erasure Orchestrator", "Lineage-driven scope, per-store receipts, documented model-tier compensating controls", "Verified completion, crypto-shredding for immutable stores, tenant offboarding tests", "SISA-style retraining or approximate unlearning, signed public attestations"], ["[P6](#/data-security-best-practices/BP-4.P6) — Lineage Ledger / AI-BOM", "OpenLineage events from data and training, dataset/code/eval/model linkage in catalog", "CycloneDX ML-BOM per model, lineage queryable by other patterns", "Replayability sampling, append-only / notarized lineage, external AI-BOM publication"], ["[P7](#/data-security-best-practices/BP-4.P7) — Controlled Observability", "SDK-layer redaction, least-logging defaults, short debug TTLs", "OTel GenAI conventions, collector-side redaction, traces governed by envelope", "Diagnostic enclaves, privacy-reviewed dataset derivation from traces"], ["[P8](#/data-security-best-practices/BP-4.P8) — AUP Enforcement", "Allowed/denied purposes in envelope, declared purpose per request, OPA/Cedar evaluation, deny-list", "Training-job submission integration, AUP catalog versioned with legal/DPO", "Consent-revocation triggers retraining/suppression, per-model AUP attestations"], ["[P9](#/data-security-best-practices/BP-4.P9) — Processor Governance", "Processor inventory with DPAs, sub-processor lists, transfer mechanisms, recurring assessments", "Technical enforcement (regional endpoints, CMK, zero-retention tiers), envelope-bound routing", "Sub-processor change as trigger, synthetic probes, customer-facing chain disclosure"], ["[P10](#/data-security-best-practices/BP-4.P10) — Output Governance", "Output classification inherited as maximum of inputs, envelope attached, lifecycle applied", "Output channel authorization, output-side detectors for hallucinated sensitive content", "Principled downgrade policy-as-code, output lineage, outputs in DSR scope"]]},
    ],
  },
  {
    id: "BP-4.5",
    title: "Implementation Guidance",
    blocks: [
      {"type": "heading", "text": "Tier 1 – Foundational"},
      {"type": "p", "text": "At the foundational level, organizations establish core data classification, governance, and lifecycle controls to gain visibility and enforce baseline protection. Data is categorized into levels such as Public, Internal, Confidential, and Restricted, with manual tagging and defined ownership. Policies for acceptable use, retention, and sharing are documented, and basic lifecycle processes such as retention schedules and manual deletion are introduced. Logging is enabled to track access and usage.\nExample: Classify customer PII as “Confidential,” store it in controlled databases, restrict access using RBAC, and define a 3-year retention policy with periodic manual cleanup."},
      {"type": "heading", "text": "Tier 2 – Hardening"},
      {"type": "p", "text": "The hardening tier focuses on automation, enforcement, and reducing risk across data flows. Classification becomes automated using content and context, and metadata is consistently propagated across pipelines, RAG systems, and storage layers. Policies are enforced using ABAC and policy-as-code, ensuring access decisions consider user identity, data sensitivity, and purpose. Lifecycle controls such as automated retention, TTL, and deletion workflows are implemented.\nData lineage tracking improves traceability, while controls prevent leakage through logs or AI interactions. Example: Automatically detect and label sensitive documents uploaded into an AI system, enforce context-aware access controls, and auto-delete temporary embeddings or logs after 30 days."},
      {"type": "heading", "text": "Tier 3 – Advanced"},
      {"type": "p", "text": "The advanced tier introduces adaptive, AI-driven governance with real-time decisioning and full lifecycle orchestration. Data classification becomes dynamic, based on context, behavior, and risk signals, while Zero Trust data access ensures every request is continuously validated. Full lineage tracking (including AI BOM) enables traceability across data, models, and outputs. Lifecycle management extends to derived artifacts such as embeddings, prompts, and generated outputs, with automated deletion and compliance enforcement.\nConfidential computing protects sensitive data during processing. Example: Dynamically restrict an AI agent from accessing financial records based on user role and request context, track how those records influence model outputs, and automatically purge all related embeddings, logs, and outputs upon expiration or deletion request."},
      {"type": "p", "text": "Sequence the rollout so that each pattern is supported by the substrate it assumes. [P1](#/data-security-best-practices/BP-4.P1) (Governed Ingress Gateway) and [P2](#/data-security-best-practices/BP-4.P2) (Metadata Envelope) come first because every other pattern in this chapter reads the envelope and trusts that ingress was governed. Once envelopes are flowing, [P3](#/data-security-best-practices/BP-4.P3) (Retrieval Boundary) and [P7](#/data-security-best-practices/BP-4.P7) (Controlled Observability) are the next priority because they sit on the hottest data paths.\n[P4](#/data-security-best-practices/BP-4.P4) (Lifecycle Controller) and [P5](#/data-security-best-practices/BP-4.P5) (Erasure Orchestrator) follow as the regulatory backbone, with [P5](#/data-security-best-practices/BP-4.P5) explicitly depending on the lineage capability that [P6](#/data-security-best-practices/BP-4.P6) (Lineage Ledger / AI-BOM) provides. [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8) (AUP Enforcement), [P9](#/data-security-best-practices/BP-4.P9) (Processor Governance), and [P10](#/data-security-best-practices/BP-4.P10) (Output Governance) round out the chapter and are typically matured in parallel during the 6–18 month horizon."},
      {"type": "p", "text": "Treat the boundary with adjacent chapters explicitly. [Chapter 3](#/data-security-best-practices/BP-3.1) AI-DSPM gives the discovery, posture, and risk-scoring layer that tells the DCGLM controls what exists and where it lives; this chapter assumes that inventory and acts on it. Chapter 14 Observability provides the deeper PII redaction, model-aware tracing, and incident detection mechanics that [Pattern 7](#/data-security-best-practices/BP-4.P7) references.\nChapter 22 Regulatory Compliance & AI Governance carries the cross-cutting regulatory reasoning; the [§4.7](#/data-security-best-practices/BP-4.7) mapping below is a vertical slice of that map focused on DCGLM patterns and is not a substitute for the chapter-20 treatment."},
      {"type": "p", "text": "Common failure modes to design against:"},
      {"type": "list", "items": [{"text": "Label drift. Classification assigned at ingress is overwritten or stripped during transformation."}, {"text": "Lineage gaps that block DSR. Erasure scope cannot be computed because some derivative artifacts were not registered."}, {"text": "Retention without erasure. Lifecycle policies are configured but never observed actually purging."}, {"text": "Processor blind spots. Sub-processors several layers deep hold high-classification data without a DPA flowing through."}, {"text": "Output amnesia. Generated content is treated as ephemeral, retained in chat histories or ticket systems without classification."}, {"text": "Observability backdoor. Traces and prompt logs are richer and longer-retained than the production data plane."}, {"text": "Policy / practice gap. Written retention, AUP, and processor policies exist but are not enforced as code."}]},
    ],
  },
  {
    id: "BP-4.6",
    title: "Tooling References",
    blocks: [
      {"type": "p", "text": "The tools below are listed as illustrative examples; inclusion is not endorsement and exclusion is not criticism."},
      {"type": "p", "text": "Below is a capability based tooling table for implementing the above for AI systems across the 3 tiers:"},
      {"type": "table", "headers": ["Capability", "Open Source Tools", "Commercial Tools / Services"], "rows": [["Data discovery & inventory (data stores and AI data assets)", "OpenMetadata, DataHub, Amundsen", "Microsoft Purview, BigID, Collibra, Informatica EDC, Alation"], ["Data classification (PII/PHI/PCI/secrets/IP)", "Microsoft Presidio, Apache Tika (file parsing), spaCy (NER pipelines), trufflehog (secret detection)", "Microsoft Purview Information Protection, BigID, Nightfall AI, Securiti, OneTrust Data Discovery"], ["Labeling & metadata management (tags, owners, sensitivity)", "OpenMetadata, DataHub, Amundsen", "Collibra, Alation, Informatica, Purview (catalog and labels)"], ["Metadata propagation (labels follow derived artifacts: embeddings, indexes, logs)", "OpenLineage, Marquez (OpenLineage), Apache Atlas", "Collibra Lineage, Informatica Lineage, Purview lineage integrations"], ["Data lineage (source to transform to index to retrieval to output)", "OpenLineage, Marquez, DataHub lineage, Apache Atlas", "Purview, Collibra, Informatica, Monte Carlo (lineage and observability)"], ["Policy-as-code (governance enforcement)", "Open Policy Agent (OPA), Kyverno (K8s), Gatekeeper (OPA), Cedar (open spec via AWS), Cerbos", "Styra DAS (OPA commercial), AWS Verified Permissions (Cedar), Aserto, Okta/Auth0 FGA (for fine-grained permissions)"], ["Fine-grained access control (ABAC/ReBAC for data and RAG)", "OPA and Envoy/istio authz, Cerbos, Ory Keto (ReBAC)", "Immuta, Privacera, Okera (data access governance), Snowflake/Databricks governance suites"], ["RAG retrieval boundary controls (doc ACLs, tenant scoping)", "OpenSearch security plugins (varies), custom enforcement with OPA, Vector DB native ACLs (where supported)", "Databricks Unity Catalog, Snowflake governance, enterprise RAG gateways/brokers (vendor-specific)"], ["DLP for prompts/outputs (inline scanning/redaction)", "Presidio (PII), custom pipelines (NER/regex), OpenTelemetry processors + filters", "Microsoft Purview DLP, Nightfall AI, Proofpoint, Zscaler DLP/CASB"], ["Secrets prevention (hardcoded secrets and prompt/log leaks)", "Gitleaks, TruffleHog, detect-secrets, Semgrep rules", "GitHub Advanced Security, GitLab Ultimate Secret Detection, Snyk Code, Wiz (secret exposure visibility)"], ["Encryption and key management", "HashiCorp Vault (PKI/KMS patterns), cert-manager (K8s certs), age/sops", "Azure Key Vault, AWS KMS, GCP KMS, Thales CipherTrust, Fortanix"], ["Retention/TTL enforcement (raw and derived assets)", "Apache Ranger (policy and some lifecycle patterns), OpenSearch/Elastic ILM (index lifecycle), S3 lifecycle (config pattern)", "Purview retention (M365), Databricks/Snowflake retention controls, enterprise archive solutions"], ["Deletion/erasure orchestration (DSR/RTBF across derived artifacts)", "Custom workflows and Airflow/Prefect, OpenLineage tracking for scope, OpenSearch/Elastic delete APIs", "OneTrust (DSR automation), Securiti (privacy ops and DSR), BigID (DSR and discovery), Purview (governance workflows)"], ["Dataset / AI BOM (data-to-model traceability, provenance)", "OpenLineage, DataHub and metadata model extensions, MLflow (experiment tracking), DVC (dataset versioning)", "Databricks MLflow (managed), Azure ML registries, GCP Vertex AI metadata, vendor GRC AI governance platforms"], ["Data quality and integrity validation (schema and anomaly)", "Great Expectations, Soda Core, Deequ, Pandera", "Monte Carlo, Bigeye, Anomalo, Informatica Data Quality"], ["Observability and controlled logging (prompt/tool/output traces without leakage)", "OpenTelemetry, Grafana Loki, Elastic Stack, Prometheus", "Datadog, Splunk, Microsoft Sentinel, Dynatrace"], ["Cloud access security / Shadow AI controls (SaaS discovery, egress controls)", "(Limited OSS equivalents; often custom proxy and logs)", "Microsoft Defender for Cloud Apps, Netskope, Zscaler, Palo Alto Prisma SaaS"], ["Tokenization / masking (data minimization at use time)", "Format-preserving encryption libs (implementation pattern), custom token services", "Protegrity, Thales, Skyflow, Privacera/Immuta masking capabilities"], ["Confidential compute (protect data-in-use)", "Confidential Containers (K8s), enclave SDK ecosystems", "Azure Confidential Computing, AWS Nitro Enclaves, GCP Confidential Computing"], ["Audit evidence and governance workflows (approvals, attestations)", "GitOps workflows (Argo CD/Flux) and issue trackers, OpenMetadata governance workflows (basic)", "ServiceNow GRC, Archer, AuditBoard, Purview compliance workflows, OneTrust GRC"]]},
      {"type": "table", "headers": ["Capability", "Open Source", "Commercial / Managed"], "rows": [["Data classification & discovery", "Microsoft Presidio, Apache Tika", "AWS Macie, Google Cloud DLP, Microsoft Purview Information Protection, Cyera, BigID, Securiti, Sentra"], ["Metadata catalogs", "Apache Atlas, DataHub, OpenMetadata, Amundsen", "Collibra, Alation, Microsoft Purview, Atlan, Informatica CDGC"], ["Data lineage", "OpenLineage, Marquez, Pachyderm, MLflow, DVC, LakeFS", "Manta, Octopai, Collibra Lineage, Bigeye"], ["AI-BOM / model provenance", "CycloneDX ML-BOM (ECMA-424), SPDX 3.0 AI Profile, MLflow Model Registry", "Protect AI Sightline, Robust Intelligence, Anchore, Lineaje"], ["Policy enforcement", "Open Policy Agent (OPA), AWS Cedar, OpenFGA, Casbin, Kyverno", "Immuta, Privacera, Styra DAS, PlainID, Permit.io"], ["DSR / RTBF orchestration", "Custom workflow on Airflow / Temporal", "OneTrust DSAR, TrustArc Individual Rights Manager, Securiti DSR, BigID DSR, Ketch, Transcend"], ["Vector store with ACLs", "pgvector + PostgreSQL RLS, Weaviate, Qdrant, Milvus, OpenSearch with DLS", "Pinecone, Elastic Enterprise Search, Vespa Cloud, MongoDB Atlas Vector Search"], ["Lifecycle / retention", "AWS S3 Lifecycle, GCS Object Lifecycle, Azure Blob Lifecycle, Snowflake retention", "Cohesity, Rubrik, Veritas, Commvault"], ["Processor / vendor governance", "(SOC 2 / ISO mapping spreadsheets not recommended at scale)", "OneTrust Vendor Risk, TrustArc, Vanta Vendor Risk, Drata, SecurityScorecard, UpGuard, Whistic"], ["Observability (governed)", "OpenTelemetry GenAI semantic conventions, Jaeger, Grafana Tempo, Langfuse, Phoenix (Arize OSS)", "Datadog, Splunk, Arize, Fiddler, WhyLabs, Honeycomb, New Relic"]]},
    ],
  },
  {
    id: "BP-4.7",
    title: "Compliance Mappings",
    blocks: [
      {"type": "table", "headers": ["Framework / Regulation", "Relevant clauses", "Patterns satisfying"], "rows": [["GDPR", "Art. 5 (principles, including purpose limitation and storage limitation)", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P4](#/data-security-best-practices/BP-4.P4), [P8](#/data-security-best-practices/BP-4.P8)"], ["GDPR", "Art. 6 (lawful basis)", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P8](#/data-security-best-practices/BP-4.P8)"], ["GDPR", "Art. 17 (right to erasure)", "[P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P6](#/data-security-best-practices/BP-4.P6)"], ["GDPR", "Art. 25 (data protection by design and by default)", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P3](#/data-security-best-practices/BP-4.P3), [P7](#/data-security-best-practices/BP-4.P7)"], ["GDPR", "Art. 28 (processors)", "[P9](#/data-security-best-practices/BP-4.P9)"], ["GDPR", "Art. 30 (records of processing activities)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P9](#/data-security-best-practices/BP-4.P9)"], ["GDPR", "Art. 32 (security of processing)", "[P3](#/data-security-best-practices/BP-4.P3), [P7](#/data-security-best-practices/BP-4.P7), [P9](#/data-security-best-practices/BP-4.P9)"], ["GDPR", "Art. 35 (data protection impact assessments)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8), [P9](#/data-security-best-practices/BP-4.P9)"], ["GDPR", "Art. 44+ (cross-border transfer)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P7](#/data-security-best-practices/BP-4.P7), [P9](#/data-security-best-practices/BP-4.P9)"], ["EU AI Act", "Art. 10 (data governance for high-risk AI systems)", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8)"], ["EU AI Act", "Art. 11 + Annex IV (technical documentation)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8), [P9](#/data-security-best-practices/BP-4.P9)"], ["EU AI Act", "Art. 12 (record-keeping and logging)", "[P6](#/data-security-best-practices/BP-4.P6), [P7](#/data-security-best-practices/BP-4.P7)"], ["EU AI Act", "Art. 13 (transparency and information to deployers)", "[P6](#/data-security-best-practices/BP-4.P6), [P9](#/data-security-best-practices/BP-4.P9), [P10](#/data-security-best-practices/BP-4.P10)"], ["EU AI Act", "Art. 15 (accuracy/robustness/cybersecurity)", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P10](#/data-security-best-practices/BP-4.P10)"], ["NIST AI RMF", "MAP-4 (impacts and risks of AI system mapped)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8)"], ["NIST AI RMF", "GOVERN-1.4 (legal and regulatory requirements integrated)", "[P1](#/data-security-best-practices/BP-4.P1), [P8](#/data-security-best-practices/BP-4.P8), [P9](#/data-security-best-practices/BP-4.P9)"], ["NIST AI RMF", "MANAGE-1", "[P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P6](#/data-security-best-practices/BP-4.P6), [P10](#/data-security-best-practices/BP-4.P10)"], ["NIST SP 800-53 Rev 5", "CM-12 (information location)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6)"], ["NIST SP 800-53 Rev 5", "MP-6 (media sanitization)", "[P5](#/data-security-best-practices/BP-4.P5)"], ["NIST SP 800-53 Rev 5", "AU-11 (audit record retention)", "[P4](#/data-security-best-practices/BP-4.P4), [P7](#/data-security-best-practices/BP-4.P7)"], ["NIST SP 800-53 Rev 5", "SI-12 (information management and retention)", "[P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P10](#/data-security-best-practices/BP-4.P10)"], ["ISO/IEC 42001:2023", "Clause 6 (planning, including AI risk and impact assessment)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8)"], ["ISO/IEC 42001:2023", "Clause 7 (support)", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6)"], ["ISO/IEC 42001:2023", "Clause 8 (operation)", "[P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P9](#/data-security-best-practices/BP-4.P9), [P10](#/data-security-best-practices/BP-4.P10)"], ["HIPAA", "§164.502(b) minimum necessary", "[P3](#/data-security-best-practices/BP-4.P3), [P7](#/data-security-best-practices/BP-4.P7), [P8](#/data-security-best-practices/BP-4.P8)"], ["HIPAA", "§164.514 de-identification", "[P2](#/data-security-best-practices/BP-4.P2), [P7](#/data-security-best-practices/BP-4.P7), [P10](#/data-security-best-practices/BP-4.P10)"], ["HIPAA", "§164.530(j) documentation and retention", "[P4](#/data-security-best-practices/BP-4.P4), [P6](#/data-security-best-practices/BP-4.P6)"], ["HIPAA", "Security Rule (45 CFR 164.312) Access Control, Audit Controls, Integrity, Person/Entity Authentication, Transmission Security", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P7](#/data-security-best-practices/BP-4.P7), [P9](#/data-security-best-practices/BP-4.P9)"], ["CCPA / CPRA", "§1798.105 right to delete", "[P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5)"], ["CCPA / CPRA", "§1798.130 notice, RoPA-equivalent disclosures", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P9](#/data-security-best-practices/BP-4.P9)"], ["CCPA / CPRA", "§1798.140 sensitive personal information handling", "[P2](#/data-security-best-practices/BP-4.P2), [P3](#/data-security-best-practices/BP-4.P3), [P8](#/data-security-best-practices/BP-4.P8)"], ["Colorado Privacy Act", "C.R.S. §6-1-1306 (consumer rights), §6-1-1308 (duties of controllers)", "[P2](#/data-security-best-practices/BP-4.P2), [P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P8](#/data-security-best-practices/BP-4.P8)"], ["Colorado AI Act (SB 24-205)", "Developer/deployer duties for high-risk AI, documentation and impact assessment", "[P2](#/data-security-best-practices/BP-4.P2), [P6](#/data-security-best-practices/BP-4.P6), [P8](#/data-security-best-practices/BP-4.P8)"], ["Brazil LGPD", "Art. 6 (principles), Art. 18 (data subject rights), Art. 37 (records), Art. 39 (processors)", "[P2](#/data-security-best-practices/BP-4.P2), [P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P6](#/data-security-best-practices/BP-4.P6), [P9](#/data-security-best-practices/BP-4.P9)"], ["India DPDP Act 2023", "§4 (lawful processing), §8 (data fiduciary obligations including erasure)", "[P1](#/data-security-best-practices/BP-4.P1), [P2](#/data-security-best-practices/BP-4.P2), [P4](#/data-security-best-practices/BP-4.P4), [P5](#/data-security-best-practices/BP-4.P5), [P8](#/data-security-best-practices/BP-4.P8)"]]},
    ],
  },
];

export const BEST_PRACTICES_PATTERNS_2: BestPracticesPattern[] = [
  {
    id: "BP-4.P1", chapter: 4, number: 1,
    title: "Governed Ingress Gateway",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Prevent unclassified or restricted data from entering AI pipelines without policy binding."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Traditional ingestion patterns validate format and availability. GenAI requires ingestion to also validate classification, sensitivity, retention, and purpose before data can enter training, indexing, prompting, or logging. Classification that stops at the source collection layer provides no protection once pipeline processing begins. Pipelines that accept data from multiple upstream sources must re-classify at merge time rather than trusting inherited labels."},
          {"type": "p", "text": "[DSGAI07](#/genai-data-security/DSGAI07) identifies the first failure stage as data entering without classification: a CSV containing patient notes lacks a PHI label; a document with embedded API keys passes automated ingestion gates because no scanner was positioned at that pipeline stage; a dataset assembled from multiple internal sources carries inconsistent sensitivity tags that conflict at merge time."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is a **Layered Ingress / API Gateway** pattern adapted into a policy enforcement gateway. In ordinary system design, gateways centralize auth, routing, and rate limits. Here, the gateway also performs data governance binding — **classification, detection, and metadata attachment** — before downstream acceptance. A governance layer is inserted at the front door rather than relying on downstream components to classify independently."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Many ingestion paths, including direct vector store writes and agent tool calls"}, {"text": "Low latency pressure at ingestion"}, {"text": "Weak or inconsistent upstream labeling"}, {"text": "Need for consistent enforcement without per-component reimplementation"}, {"text": "Merge-point ambiguity when data from multiple sensitivity tiers is combined"}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Centralize ingress for prompts, uploads, corpus sync, and agent tool outputs. Block any artifact that cannot be classified. Attach mandatory metadata envelope (classification, retention_expiry, purpose, owner, lineage_parent_id). Quarantine rather than drop on failure to preserve auditability."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Add reclassification at merge points when sources with different sensitivity tiers are combined. Add approval workflow for restricted-class data (e.g., PHI, regulated data) before training or indexing is permitted. Add exception tracking and reporting. Integrate AUP check against permitted use cases (see [P8](#/data-security-best-practices/BP-4.P8))."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Add adaptive policies per tenant, use case, and region. Enforce lineage emission on every accepted artifact. Add real-time risk scoring that weights classification tier against the sensitivity of the destination pipeline stage."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "list", "items": [{"text": "Adds latency at intake"}, {"text": "Creates a central dependency — failure cascades to all pipelines unless designed for resilience, like a Circuit Breaker with anomaly trigger"}, {"text": "Forces upstream producers to conform to metadata contracts"}]},
        ],
      },
    ],
  },
  {
    id: "BP-4.P2", chapter: 4, number: 2,
    title: "Metadata Envelope",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Attach a tamper-evident governance envelope to every data artifact so classification, purpose, ownership, and lineage travel with the data through every downstream AI processing stage."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "In practice, classification labels assigned at the source warehouse are stripped the moment data is exported to a feature store, embedded into a vector database, or copied into a fine-tuning bucket. Engineers then make ad-hoc trust decisions on naked artifacts, retention clocks restart at each hop, and PII that was clearly tagged in the system of record becomes anonymous bytes in an embedding index.\nThe result is duplicated, mis-classified, or orphaned data that no policy engine can reason about, and DSR or audit queries that cannot answer \"where did this come from and what is it allowed to be used for?\""},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the Decorator pattern lifted into data architecture — a structured, signed envelope wraps the payload at ingress and accompanies it through every transformation, equivalent to the \"context object\" or \"message envelope\" used in enterprise integration. It is also a direct adaptation of the Sticky Policy concept from privacy engineering."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Labels assigned once at the source must survive copies, transforms, embeddings, and exports."}, {"text": "Envelopes must be machine-readable by retrieval, training, and evaluation pipelines without bespoke per-pipeline code."}, {"text": "Producers resist envelope discipline if it adds friction; consumers resist if they cannot trust envelope contents."}, {"text": "Envelope schema must evolve without breaking existing artifacts."}, {"text": "Envelopes must be verifiable independently of the system that created them."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Define a minimum viable envelope schema with five required fields: classification, retention_class, purpose, data_owner, and lineage_parent_id. Persist envelopes alongside artifacts (sidecar JSON, object metadata, or a column on the row) in raw zones, feature stores, vector indices, and training buckets.\nReject artifacts at ingress and at training-data assembly time when the envelope is absent or malformed. Maintain the canonical schema in a shared repository so producers and consumers compile against the same contract."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Sign envelopes (HMAC or detached signature) so downstream consumers can verify provenance and detect tampering. Wire envelope propagation into the data platform: Apache Atlas or DataHub for catalog-level lineage, OPA or Cedar for policy decisions that read the envelope, and Microsoft Purview, Collibra, or OneTrust for governance workflows.\nExpand the envelope with jurisdiction, consent_basis, and aup_tags. Add envelope completeness as a CI gate on dataset publication and on model training jobs."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Make the envelope the single source of truth that drives retrieval ACLs ([P3](#/data-security-best-practices/BP-4.P3)), retention ([P4](#/data-security-best-practices/BP-4.P4)), erasure ([P5](#/data-security-best-practices/BP-4.P5)), AUP enforcement ([P8](#/data-security-best-practices/BP-4.P8)), and output classification ([P10](#/data-security-best-practices/BP-4.P10)). Implement envelope inheritance rules so that embeddings inherit from source rows, fine-tuned adapters inherit from training sets, and generated outputs inherit from retrieved context. Treat envelope drift as a P1 governance incident with automated quarantine."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Envelopes are the substrate every other pattern in this chapter assumes; without them, [P3](#/data-security-best-practices/BP-4.P3) through [P10](#/data-security-best-practices/BP-4.P10) degrade to best-effort heuristics. The primary tradeoff is increased operational and maintenance overhead. Pipelines must be fitted to handle envelope fields, and security engineering teams must maintain the schema lifecycle."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P3", chapter: 4, number: 3,
    title: "Retrieval Boundary",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Enforce per-document access controls, classification rules, and tenant scoping at the moment of retrieval so that the LLM never composes responses from data the requesting principal is not entitled to see."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Retrieval-augmented generation systems routinely consolidate documents from sources with heterogeneous ACLs — SharePoint sites, Confluence spaces, ticketing systems, HR records — into a single vector index. Once embedded, the original entitlement model is lost, and any user who can query the index can surface any chunk."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the Policy Enforcement Point pattern from XACML / ABAC architectures, instantiated as a retrieval-time filter rather than an API gateway filter. It also adapts row-level security (RLS) from relational databases into the vector and hybrid-search domain."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Vector indices flatten heterogeneous ACL models, but the source-of-truth entitlements must still be honored."}, {"text": "Filter pushdown into the vector store is faster and safer than post-hoc filtering after a top-k search."}, {"text": "Tenant isolation must be enforced even when an attacker controls the prompt."}, {"text": "Classification labels must shape both retrieval and the synthesized answer."}, {"text": "Stale ACLs in the index lag the system of record; reconciliation cadence matters."}, {"text": "Audit must show what was retrieved, by whom, under what entitlement, and what was redacted."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Propagate the Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2)) into the vector store as filterable metadata: acl_groups, classification, tenant_id, purpose_allowed. Apply pgvector with PostgreSQL Row-Level Security, Pinecone metadata filters, Milvus query filter expressions, Weaviate where clauses, or Elasticsearch document-level security to enforce these at query time. Reject retrieval requests that arrive without an authenticated principal and a declared purpose. Cross-link to [Chapter 6 RAG Pattern 1](#/data-security-best-practices/BP-6.P1) (Retrieval-Time ACL Enforcement)."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Move from group-based ACLs to attribute-based access control evaluated by OPA, Cedar, or OpenFGA, where the principal, the document envelope, and the request context jointly determine eligibility. Re-rank or suppress chunks whose classification exceeds the session's clearance, and have the composition step refuse to cite Restricted material in a Confidential-tier conversation. Reconcile ACL drift on a defined cadence (hourly for sensitive corpora) and emit a reconciliation report."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Partition indices by trust boundary (per-tenant, per-jurisdiction, per-classification) when filter-based isolation is insufficient for the threat model. Implement purpose-aware retrieval where the same query under different declared purposes returns different result sets, with full audit. Adopt query-time differential disclosure: redact spans within otherwise-permitted documents based on the requester's clearance."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Filter-based isolation is cheaper and more flexible than physical partitioning but trusts the index implementation to honor filters under adversarial query construction. Physical partitioning is robust but multiplies operational cost. Most enterprises end with a hybrid."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P4", chapter: 4, number: 4,
    title: "Lifecycle Controller",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Apply explicit retention, archival, and purge policies to every class of AI artifact — training data, embeddings, caches, evaluation sets, traces, and prompts — so that data does not accumulate indefinitely beyond its lawful or business purpose."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "AI systems create a long tail of derivative artifacts that escape conventional data-retention regimes. Embeddings persist after the source rows are deleted; prompt and completion logs sit in observability backends with no defined expiry; evaluation sets are forked into shared drives; fine-tuning datasets are archived \"just in case.\" Storage cost is the visible symptom; the real risks are regulatory exposure, enlarged breach blast radius, and conflicting retention obligations between jurisdictions."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the Scheduler / Reaper pattern from systems engineering applied to data, combined with the Policy-Driven Lifecycle Management approach long established in records management (ISO 15489) and storage tiering."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Retention obligations vary by data class, jurisdiction, contract, and purpose, and they conflict."}, {"text": "Derivative artifacts inherit obligations from their sources but live in different stores."}, {"text": "Legal-hold overrides must suspend purges."}, {"text": "Some artifacts have minimum retention floors, not just ceilings."}, {"text": "Cost optimization and compliance both pull toward purge; reproducibility and forensics pull toward retention."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Define a retention class taxonomy (e.g., transient, operational-30d, business-1y, regulated-7y, permanent-with-review) and bind every artifact to one via its Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2)). Configure native lifecycle policies on the underlying stores: AWS S3 Lifecycle, GCS Object Lifecycle, Azure Blob Lifecycle, Snowflake retention and time-travel policies, and database-level TTLs for caches and vector indices. Schedule purges with an audit record per object."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Extend lifecycle coverage to AI-specific artifacts the platform tier does not address natively: vector embeddings, prompt/response traces, evaluation harness outputs, fine-tuning checkpoints, and LoRA adapters. Implement legal-hold flags that suspend purges and record the holding authority. Integrate retention decisions with the data catalog so analysts can see expiry dates on every dataset."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Drive lifecycle from purpose limitation: when the declared purpose expires, trigger the Erasure Orchestrator ([P5](#/data-security-best-practices/BP-4.P5)) rather than waiting for the scheduled TTL. Implement jurisdictional retention resolvers that pick the most restrictive applicable policy across overlapping regimes. Generate retention attestations for auditors showing not just policy but realized purge events."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Aggressive retention is the cheapest defense against many risks but conflicts with model reproducibility, forensic investigation, and regulatory minimums. The controller is only credible if it can demonstrate actual purge."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P5", chapter: 4, number: 5,
    title: "Erasure Orchestrator",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Execute full-chain deletion of an individual's or a tenant's data across raw sources, derivatives, embeddings, fine-tuned adapters, traces, and backups, with verifiable receipts and lineage-scoped blast-radius analysis."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Right-to-be-forgotten requests arrive with an expectation of completeness that AI pipelines routinely fail to meet. Even when raw rows are deleted, the subject's data persists in vector embeddings, in prompt/response logs, in evaluation snapshots, in fine-tuned adapter weights, and in backups."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the Saga pattern from distributed transactions, adapted to long-running cross-system deletion workflows with compensating actions, combined with the Audit Trail pattern to produce verifiable erasure receipts. GDPR Art. 17 and CCPA / CPRA §1798.105 codify the user-facing obligation."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Deletion must propagate to every derivative store."}, {"text": "Some derivatives (fine-tuned weights) cannot be selectively erased without retraining."}, {"text": "DSR SLAs (typically 30–45 days) constrain orchestration latency."}, {"text": "Backups and immutable logs require crypto-shredding or holistic key destruction strategies."}, {"text": "Verifiability matters as much as execution."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Wire DSR intake (OneTrust, TrustArc, Securiti, or an in-house workflow) into a lineage-driven scope resolver that uses the Lineage Ledger ([P6](#/data-security-best-practices/BP-4.P6)) to enumerate every derivative of the subject's data: raw rows, feature store records, embeddings, prompt/trace logs, evaluation samples, cached completions. Execute deletions in dependency order, capturing per-store receipts. Document the subset of artifacts (e.g., fully-baked fine-tuned weights) that cannot be selectively erased, and define the compensating control."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Move from declared completion to verified completion: cryptographic deletion receipts per store, post-deletion search probes that confirm the subject is not retrievable, and tenant-level erasure tests run during offboarding. Adopt crypto-shredding for immutable stores. Integrate with [Chapter 5 Pattern 5](#/data-security-best-practices/BP-5.P5) (Verifiable Erasure) for the model-tier mechanics."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Implement machine unlearning techniques where the threat model demands it — Sharded, Isolated, Sliced, Aggregated (SISA, Bourtoule[1] et al. 2021)-style sharded training (Bourtoule et al., 2021) that allows targeted re-training of only affected shards, influence-function-based approximate unlearning for non-critical models, or scheduled retraining windows for high-value models. Produce a public-facing erasure attestation per request, signed by the governance owner."},
          {"type": "notes", "items": [{"n": 1, "text": "L. Bourtoule et al., “Machine Unlearning” (SISA), IEEE S&P 2021."}]},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Erasure orchestration is the single most expensive control in this chapter to mature; lineage gaps, immutable logs, and baked-in model weights all conspire against verifiability. Crypto-shredding shifts the problem from data deletion to key management."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P6", chapter: 4, number: 6,
    title: "Lineage Ledger / AI-BOM",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Maintain a queryable, machine-readable record that connects every training run, dataset version, code commit, evaluation result, and deployed model so that provenance questions can be answered deterministically."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "When a vulnerability, licensing dispute, poisoning incident, or regulator request arrives, the organization must answer: which models were trained on dataset version X? Which production endpoints serve those models? Without a lineage ledger, these questions take weeks of forensic work."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the Event Sourcing pattern combined with the Bill-of-Materials pattern from software supply-chain security (SBOM), extended to AI artifacts. CycloneDX ML-BOM (ECMA-424) and SPDX 3.0 AI Profile codify the AI-specific schema; OpenLineage codifies the event stream; the Data Bill of Materials (DBOM) concept extends this to upstream data."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Lineage must be captured automatically"}, {"text": "Manual lineage decays within weeks."}]},
          {"type": "p", "text": "The ledger must span data, code, models, evaluations, and deployments. Replayability is the gold standard but often infeasible for large foundation models. Open standards (CycloneDX, SPDX, OpenLineage) avoid lock-in but evolve. The ledger itself is a high-value artifact and must be tamper-evident."},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Emit OpenLineage events from every data pipeline (Airflow, Spark, dbt) and from training jobs. Tag each training run with the dataset version (DVC, LakeFS, Delta, or warehouse snapshot ID), the code commit, the container image digest, the evaluation set version, and the resulting model artifact hash. Persist these in a catalog (Marquez, DataHub, Apache Atlas, OpenMetadata) and require a populated lineage record before promotion to staging."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Generate a CycloneDX ML-BOM for every trained model with components, dependencies, training data references, and evaluation results. Include the AI-BOM in the model registry alongside the weights and the model card. Use OpenLineage facets to attach data quality, classification, and consent-basis information to dataset nodes.\nMake the ledger queryable by downstream patterns: [P3](#/data-security-best-practices/BP-4.P3) reads it to expand ACL scope, [P4](#/data-security-best-practices/BP-4.P4) reads it to compute derivative retention, [P5](#/data-security-best-practices/BP-4.P5) reads it to scope erasure."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Pursue replayability where feasible: pin all inputs and re-execute a sampled subset of training runs as a continuous integrity check. Anchor lineage entries in an append-only or notarized log (transparency log, blockchain-anchored hash, or signed sequence) so that lineage cannot be silently rewritten. Cross-link to [Chapter 5 Pattern 4](#/data-security-best-practices/BP-5.P4) (Lineage-Anchored Training). Publish a redacted AI-BOM externally where downstream users or regulators require it."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "A lineage ledger is a force multiplier for almost every other control in this chapter, but it is a high-coupling investment. Replayability is expensive and often impossible for the largest models."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P7", chapter: 4, number: 7,
    title: "Controlled Observability",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Capture the telemetry needed to operate, debug, and audit AI systems while preventing the observability layer itself from becoming an uncontrolled copy of sensitive inputs, outputs, and intermediate state."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Traces, prompts, completions, tool calls, embeddings, and chain-of-thought intermediaries are extraordinarily useful for debugging and evaluation — and they routinely exfiltrate the most sensitive content a system handles into observability backends with weaker controls than the primary data plane. The OpenAI / Mixpanel incident (November 2025) is the canonical recent example: vendor observability telemetry contained customer prompt content beyond what either party intended."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the Aspect-Oriented Programming approach to cross-cutting concerns combined with classical Defense-in-Depth: telemetry is treated as a regulated egress channel with its own classification, retention, and access controls."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Operators need rich traces to debug emergent model behavior"}, {"text": "Rich traces are exactly where PII concentrates."}]},
          {"type": "p", "text": "Sampling reduces volume but produces inconsistent debugging experiences. Vendor SaaS observability moves data across processor and jurisdictional boundaries. Long retention of traces is operationally tempting and regulatorily risky. Redaction must happen at capture, not after ingestion."},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Apply redaction at the SDK layer using detectors such as Microsoft Presidio, AWS Macie patterns, Cloud DLP API, or commercial scanners (Cyera, BigID, Sentra, Securiti) before traces ever leave the application process. Configure least-logging defaults: tool-call arguments, retrieved chunks, and full completions are off by default and require explicit, audited opt-in per debug session. Set short TTLs (7–30 days) on debug-tier captures."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Adopt OpenTelemetry GenAI semantic conventions (gen_ai.* attributes) so that prompt/response payloads are clearly marked and can be filtered by the collector before they reach backends like Datadog, Splunk, Arize, or Langfuse. Layer a PII redaction sidecar at the OTel collector. Bind trace artifacts to the Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2))."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Run high-fidelity capture only in segmented \"diagnostic enclaves\" with stronger access controls and short fixed retention; the production observability tier sees only redacted or hashed surrogates. Generate evaluation-grade datasets from captured traces only through a privacy review gate. Cross-link to Chapter 14 Patterns 1, 2, and 3."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Aggressive redaction reduces debuggability. The \"diagnostic enclave\" approach preserves capability but requires real access governance. Most organizations land on capture-time redaction plus short trace TTLs as the cost-effective center of gravity."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P8", chapter: 4, number: 8,
    title: "AUP Enforcement",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Bind every dataset and model artifact to an explicit acceptable-use declaration, and enforce purpose limitation at retrieval and inference so that data is not silently repurposed beyond the basis under which it was collected."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Data collected for one purpose — customer support, fraud detection, clinical care — routinely gets repurposed for analytics, model training, marketing personalization, or third-party sharing without re-checking the original consent or contractual basis. EU AI Act Art. 10, GDPR Art. 5(1)(b) purpose limitation, and HIPAA's minimum-necessary rule make this a regulatory issue."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is Policy-as-Code applied to data — the same architecture that hardened cloud IAM is extended to dataset usage. The XACML \"purpose\" attribute and the privacy-engineering notion of \"use limitation\" are the conceptual ancestors."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Purpose must be declared explicitly per request."}, {"text": "The mapping from collected purposes to AI use cases is non-trivial and must be curated."}, {"text": "Denials must be informative without leaking why."}, {"text": "Evidence of enforcement is what auditors want."}, {"text": "Override authority must exist and be logged."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Add aup_allowed_purposes and aup_denied_purposes lists to the Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2)). Require a declared purpose_of_use parameter on every retrieval and training request. Implement the evaluation in OPA or AWS Cedar as policy-as-code. Maintain a deny-list of categorical disallowed uses (e.g., \"do not use clinical data for marketing models\")."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Integrate AUP evaluation into the training-job submission flow: pipelines refuse to start if any input dataset's envelope is incompatible with the declared training purpose. Extend the same evaluator into inference for purpose-aware retrieval (see [P3](#/data-security-best-practices/BP-4.P3) Tier 3). Maintain an AUP catalog separate from but linked to the data catalog."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Tie AUP enforcement to consent management: revocation of consent flips the dataset's aup_allowed_purposes, which is then re-evaluated by running pipelines and triggers either suppression (for retrieval) or scheduled retraining (for models) via the Erasure Orchestrator ([P5](#/data-security-best-practices/BP-4.P5)). Generate per-model AUP attestations that enumerate every input dataset, its purpose grants, and the resulting allowed deployment purposes."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Purpose limitation is the regulatory backbone of modern privacy law and the area where AI teams are most exposed. The trick is to make compliant paths the easy default in the developer experience."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P9", chapter: 4, number: 9,
    title: "Processor Governance",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Apply contractual, technical, and operational controls to every third-party processor that touches AI training data, prompts, completions, embeddings, or evaluation outputs, including downstream sub-processors and cross-border flows."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Modern AI stacks route data through a long chain of processors: foundation model APIs, vector database providers, observability vendors, fine-tuning platforms, evaluation services, annotation contractors. Each is a sub-processor under GDPR Art. 28 with its own sub-processors, and each represents a cross-border transfer that must be justified."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is the classical supply-chain due diligence model applied to the AI processing chain, instantiated via the GDPR Art. 28 controller-processor framework."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Sub-processor chains are deep and change without notice."}, {"text": "DPAs, SCCs, BCRs, and adequacy decisions interact in complex ways."}, {"text": "Technical controls must back the contractual controls."}, {"text": "Some processors hold near-monopoly leverage on terms."}, {"text": "The EU-US Data Privacy Framework and post-Schrems decisions change the calculus periodically."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Maintain an inventory of every processor in the AI data flow, with the corresponding DPA, sub-processor list, hosting region, and applicable transfer mechanism. Categorize processors by data class they may see. Use OneTrust, TrustArc, Vanta, or Drata for the vendor inventory."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Implement technical enforcement of declared boundaries: regional model endpoints, customer-managed encryption keys, zero-retention API tiers where the provider offers them, and egress firewalls that prevent payloads from reaching non-approved processors. Bind processor approval to dataset classification. Reflect approval status in the Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2))."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Adopt sub-processor change notifications as a triggering event: a processor adding a new sub-processor in a new jurisdiction kicks off an automatic risk review. Run synthetic data probes through each processor periodically. Publish a customer-facing processor disclosure."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Processor governance is where the gap between policy and reality is widest. Concentration on a small set of well-governed processors lowers diligence overhead but raises supply concentration risk."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P10", chapter: 4, number: 10,
    title: "Output Governance",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Govern generated content as a first-class data class, inheriting classification from inputs and retrieved context, controlling its retention, and bounding its downstream distribution."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Outputs from generative systems are routinely treated as ephemeral, even when they restate, summarize, or extend regulated input data. A clinical assistant's summary of a patient encounter is PHI; a sales bot's restatement of a customer record is personal data; a code assistant's restatement of a proprietary repo is a derivative of source code under whatever license bound the input."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is classification inheritance from information-flow control theory, combined with the Data Loss Prevention (DLP) egress-control pattern adapted to generated content rather than copied content."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Outputs derive from inputs with diverse classifications and the most restrictive should dominate."}, {"text": "Some outputs warrant lower classification than inputs; rules must allow downgrading via explicit policy."}, {"text": "Where output channels cannot preserve classification or enforce handling rules, block distribution, apply approved protections, or require human review."}, {"text": "Generated content can include hallucinated personal data that has no source row but still has subject-rights implications."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "At response composition time, derive the output's classification as the maximum (most restrictive) of the classifications of all retrieved context, system messages, and user-provided content, recording the derivation in the Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2)) attached to the output. Persist outputs with this envelope.\nApply the Lifecycle Controller ([P4](#/data-security-best-practices/BP-4.P4)) to outputs using the same retention class taxonomy as inputs adjusted only through approved retention policy. The scope should not be limited to audit logs, version history, agent memory and backups"},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Implement output channel authorization: the same output may be returned to the originating user but blocked from being exported to email, third-party share, or copy-out tooling when its classification exceeds the channel's permitted ceiling. Add output-side detectors (PII, PHI, secrets, regulated identifiers) to catch hallucinated or unexpected sensitive content even when no input was sensitive.\nDetected content must be classified, redacted, masked, blocked, or routed for review according to policy. Detector performance, override decisions, and false-negative findings must be monitored and periodically tested. Cross-link to Chapter 11 Pattern 6 (Output Channel Authorization). Sidecar certificates network identity certificates (mTLS) and cryptographic decision certificates for governance and compliance auditing."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Implement principled downgrading: a policy-as-code rule that permits classification reduction only when the output passes specific tests (no quoted spans from Restricted sources, no re-identification potential, explicit author attestation). Track output lineage back to the inputs that produced them so that erasure of a source row triggers either deletion or marking of dependent outputs. Treat outputs as in-scope for DSR responses where they meaningfully restate personal data."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Output governance bumps against user expectations of frictionless copy-paste and against the operational reality that LLM outputs are produced at high volume."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P11", chapter: 4, number: 11,
    title: "Cryptographic Policy Binding",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Bind policy to the data object cryptographically — so that access to the cleartext is inseparable from a policy-mediated decision — for the subset of data where voluntary consultation of a policy engine is insufficient assurance."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "The Metadata Envelope ([P2](#/data-security-best-practices/BP-4.P2)) and the Retrieval Boundary ([P3](#/data-security-best-practices/BP-4.P3)) bind policy to objects through advisory metadata that data planes voluntarily consult. Any data plane that fails to consult the policy engine — a misconfigured connector, a debug export path, a snapshot copied for development, an analytics pipeline written by a team that did not read the runbook — bypasses the control with no warning. For the highest-sensitivity classes (direct identifiers, regulated identifiers, secrets), voluntary consultation is structurally insufficient."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is Information Rights Management / enterprise-DRM applied to the AI data substrate, combined with the Sticky Policy concept from privacy engineering and structured tokenization as practiced by data-privacy vault vendors (Skyflow, TokenEx, Basis Theory). The cryptographic primitives themselves are owned by Chapter 19 (PETs); this pattern specifies the binding architecture that consumes them."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Cryptographic binding raises operational cost on every read and complicates analytics"}, {"text": "It is incompatible with semantic search over cleartext, so it composes awkwardly with embeddings"}, {"text": "Per-object key release ties data-plane availability to KMS availability"}, {"text": "Client-side IRM enforcement is hard to extend to model runtimes"}, {"text": "Downstream consumers expect to detokenize at the boundary nearest the model, which centralizes a high-value target."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Route direct identifiers (SSN, account number, MRN, full name, address) through a structured token vault before they enter any pipeline that touches embedding, retrieval, fine-tuning, or training. Use format-preserving encryption (Voltage SecureData or equivalent) only where field shape must be preserved for legacy consumers."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Implement KMS-mediated key release — per-object encryption keys are released by the KMS only after the PDP (Chapter 12) returns permit; KMS records the decision attributes in its audit log. Apply IRM (Microsoft Purview IRM, Seclore, Fasoo) to unstructured documents that must remain readable on user endpoints but only by authorized principals under authorized purposes."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Extend cryptographic binding into the retrieval pipeline — embeddings are produced from tokenized values (cross-link [Ch 7 Pattern 6](#/data-security-best-practices/BP-7.P6)), and detokenization is gated by a policy decision that includes the current operation's purpose. For sovereign or regulated workloads, employ confidential-computing enclaves (Chapter 19 Pattern 4) to mediate detokenization for the model runtime without exposing keys to the surrounding host."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Detokenization on every retrieval is the single largest latency cost in many architectures. Keys-as-policy-decisions tie operational availability of the data plane to KMS and PDP availability — both must be hardened to the data plane's SLO. IRM at the model runtime is immature and not universally supported in 2026; expect this Tier-3 element to mature over the planning horizon."},
        ],
      },
    ],
  },
  {
    id: "BP-4.P12", chapter: 4, number: 12,
    title: "Federated Policy Enforcement Across Data Planes",
    parts: [
      {
        title: "Intent",
        blocks: [
          {"type": "p", "text": "Achieve a consistent policy outcome regardless of which data plane the data currently lives in. The same row, embedded into a vector, cached in a KV store, projected into a warehouse view, or surfaced through a model gateway, must produce the same access decision."},
        ],
      },
      {
        title: "Problem",
        blocks: [
          {"type": "p", "text": "Each data plane has its own native enforcement model — row-access policies in Snowflake, table ACLs and column masks in Unity Catalog, IAM in Lake Formation, namespace permissions in vector stores, opaque controls in proprietary KV caches and observability backends. Policies authored separately drift apart over time; auditors find inconsistencies between stores that purport to enforce the same rule; adversaries find paths through the weakest plane.\nThe proliferation of data planes in a GenAI pipeline (warehouse, lake, vector store, embedding cache, prompt cache, response cache, observability store, fine-tuning dataset bucket) makes federation a first-class engineering problem rather than an audit footnote."},
        ],
      },
      {
        title: "Base pattern adapted",
        blocks: [
          {"type": "p", "text": "This is policy-distribution-and-translation from the data-access-governance discipline (Immuta, Privacera, Cyral) applied to the AI data substrate. The policy itself is authored once in the PDP (Chapter 12); native enforcement artifacts are generated and pushed to each data plane; drift is detected by reconciliation rather than tolerated."},
        ],
      },
      {
        title: "Forces",
        blocks: [
          {"type": "list", "items": [{"text": "Native enforcement performs better than external mediation"}, {"text": "Replacing native controls with an external proxy is operationally invasive and degrades query performance"}, {"text": "Some data planes (especially vector stores and KV caches) have weak native authorization"}, {"text": "Policy translation between systems risks loss of fidelity"}, {"text": "Gateway-mediated enforcement adds latency to high-QPS retrieval"}, {"text": "Vendor lock-in concerns push toward open-source PDPs (OPA, Cedar, OpenFGA, SpiceDB) over commercial DAG platforms."}]},
        ],
      },
      {
        title: "Implementation",
        blocks: [
          {"type": "heading", "text": "Tier 1 (Foundational)"},
          {"type": "p", "text": "Author policies in a single source-of-truth (the PDP from Chapter 12). Generate native enforcement artifacts (Snowflake masking policies, Unity Catalog grants, Lake Formation permissions, vector namespace ACLs, observability redaction rules) from that source. Audit drift weekly."},
          {"type": "heading", "text": "Tier 2 (Hardening)"},
          {"type": "p", "text": "Adopt a data-access governance platform (Immuta, Privacera, or equivalent) to drive policy push across planes and produce unified audit. Extend coverage to caches and intermediate stores — typically the weakest points. Require that every new data plane onboarded into the AI pipeline be onboarded into the federation before going live."},
          {"type": "heading", "text": "Tier 3 (Advanced)"},
          {"type": "p", "text": "Drive enforcement at the application/SQL level for warehouses and at the gateway level for vector and model traffic, so that policy can express joins, aggregations, and retrieval shapes that native row/column controls cannot. Introduce row-level lineage for vector retrieval so that a permitted retrieval is reconcilable to permitted rows in the source warehouse."},
        ],
      },
      {
        title: "Tradeoffs",
        blocks: [
          {"type": "p", "text": "Federation tools introduce vendor concentration risk and a learning curve. Generating native policies from a central source can lag native feature evolution. Gateway-mediated enforcement adds latency to high-QPS retrieval; cache the policy decision per (principal, purpose, object-class) tuple to amortize. The pattern's value scales sharply with the number of data planes the AI workload touches — for a single-plane deployment it is over-engineered; for a typical enterprise GenAI pipeline (5+ planes) it is the only path to a consistent audit story."},
        ],
      },
    ],
  },
];
