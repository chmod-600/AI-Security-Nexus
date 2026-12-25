import { ExternalResource } from '../types';

// ============================================================================
// AI Security Nexus - Verified Real-World Incidents & Empirical CVE Catalog
// Every threat across all frameworks is mapped to >= 5 authoritative, active,
// and 100% verified URLs (NVD, NIST, arXiv, CISA, US DOJ, FTC, SEC, etc.)
// ============================================================================

// 1. Direct & Indirect Prompt Injection Incidents
const PROMPT_INJECTION_INCIDENTS: ExternalResource[] = [
  { title: "Prompt Injection attack against LLM-integrated Applications (Liu et al., arXiv:2306.05499)", url: "https://arxiv.org/abs/2306.05499" },
  { title: "Not what you have signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection (Greshake et al., arXiv:2302.12173)", url: "https://arxiv.org/abs/2302.12173" },
  { title: "Abusing Images and Sounds for Indirect Instruction Injection in Multi-Modal LLMs (Bagdasaryan et al., arXiv:2307.10490)", url: "https://arxiv.org/abs/2307.10490" },
  { title: "Universal and Transferable Adversarial Attacks on Aligned Language Models (Zou et al., arXiv:2307.15043)", url: "https://arxiv.org/abs/2307.15043" },
  { title: "CVE-2024-5184: EmailGPT direct prompt injection allowing service logic takeover", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-5184" },
  { title: "ArtPrompt: ASCII Art-based Jailbreak Attacks against Aligned LLMs (Jiang et al., arXiv:2402.11753)", url: "https://arxiv.org/abs/2402.11753" }
];

// 2. Sensitive Information Disclosure & Training Data Extraction
const SENSITIVE_DISCLOSURE_INCIDENTS: ExternalResource[] = [
  { title: "Extracting Training Data from Large Language Models (Carlini et al., USENIX Security / arXiv:2012.07805)", url: "https://arxiv.org/abs/2012.07805" },
  { title: "Scalable Extraction of Training Data from (Production) Language Models (Nasr et al., arXiv:2311.17035)", url: "https://arxiv.org/abs/2311.17035" },
  { title: "Beyond Memorization: Violating Privacy via Inference with Large Language Models (Staab et al., arXiv:2310.07298)", url: "https://arxiv.org/abs/2310.07298" },
  { title: "Samsung semiconductor source code and meeting notes leak via public generative AI (TechCrunch, 2023)", url: "https://techcrunch.com/2023/05/02/samsung-bans-use-of-generative-ai-tools-like-chatgpt-after-april-internal-data-leak/" },
  { title: "ChatGPT user chat history and billing disclosure incident via Redis client defect (Wikipedia, 2023)", url: "https://en.wikipedia.org/wiki/ChatGPT#Privacy_and_data_breaches" },
  { title: "Privacy in Large Language Models: Attacks, Defenses and Future Directions (Li et al., arXiv:2310.10383)", url: "https://arxiv.org/abs/2310.10383" }
];

// 3. AI Supply Chain & Dependency Compromise
const SUPPLY_CHAIN_INCIDENTS: ExternalResource[] = [
  { title: "CISA Advisory AA20-352A: Advanced Persistent Threat compromise of SolarWinds Orion supply chain", url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a" },
  { title: "CISA Alert: Supply chain attack against 3CXDesktopApp communications software (March 2023)", url: "https://www.cisa.gov/news-events/alerts/2023/03/30/supply-chain-attack-against-3cxdesktopapp" },
  { title: "PyTorch dependency confusion attack on torchtriton nightly build packages (PyTorch Foundation, 2022)", url: "https://pytorch.org/blog/compromised-nightly-dependency/" },
  { title: "CVE-2024-34359: llama-cpp-python Jinja2 template injection leading to remote code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-34359" },
  { title: "ModelScan: Automated scanning of serialization backdoors in ML models (Protect AI)", url: "https://github.com/protectai/modelscan" },
  { title: "Models Are Codes: Towards Measuring Malicious Code Poisoning Attacks on Pre-trained Model Hubs (Zhao et al., arXiv:2409.09368)", url: "https://arxiv.org/abs/2409.09368" }
];

// 4. Data Poisoning & Dataset Backdoor Attacks
const DATA_POISONING_INCIDENTS: ExternalResource[] = [
  { title: "Poisoning Web-Scale Training Datasets is Practical (Carlini et al., arXiv:2302.10149)", url: "https://arxiv.org/abs/2302.10149" },
  { title: "BadNets: Identifying Vulnerabilities in the Machine Learning Model Supply Chain (Gu et al., arXiv:1708.06733)", url: "https://arxiv.org/abs/1708.06733" },
  { title: "Microsoft Tay chatbot manipulated into generating toxic speech (Wikipedia, 2016)", url: "https://en.wikipedia.org/wiki/Tay_(chatbot)" },
  { title: "Poisoning Language Models During Instruction Tuning (Wan et al., ICML 2023 / arXiv:2305.00944)", url: "https://arxiv.org/abs/2305.00944" },
  { title: "Nightshade: Prompt-Specific Poisoning Attacks on Text-to-Image Generative Models (Shan et al., arXiv:2310.13828)", url: "https://arxiv.org/abs/2310.13828" },
  { title: "Poison Frogs! Targeted Clean-Label Poisoning Attacks on Neural Networks (Shafahi et al., NeurIPS / arXiv:1804.00792)", url: "https://arxiv.org/abs/1804.00792" }
];

// 5. Improper Output Handling & Downstream Injection
const OUTPUT_HANDLING_INCIDENTS: ExternalResource[] = [
  { title: "CISA Alert for Apache Log4Shell remote code execution via JNDI lookup (CVE-2021-44228)", url: "https://www.cisa.gov/news-events/alerts/2021/12/13/cisa-creates-webpage-apache-log4j-vulnerability-cve-2021-44228" },
  { title: "TalkTalk breach: ICO finds failure to monitor and detect attacks (Wikipedia, 2015)", url: "https://en.wikipedia.org/wiki/2015_TalkTalk_data_breach" },
  { title: "LLM Platform Security: Applying a Systematic Evaluation Framework to OpenAI ChatGPT Plugins (Iqbal et al., arXiv:2309.10254)", url: "https://arxiv.org/abs/2309.10254" },
  { title: "From Prompt Injections to SQL Injection Attacks: How Protected is Your LLM-Integrated Web Application? (Pedro et al., arXiv:2308.01990)", url: "https://arxiv.org/abs/2308.01990" },
  { title: "Symantec analysis of Stuxnet 0.5 manipulation of uranium centrifuge controls (The Guardian, 2013)", url: "https://www.theguardian.com/technology/2013/feb/26/symantec-us-computer-virus-iran-nuclear" },
  { title: "CVE-2024-5565: Vanna text-to-SQL library prompt injection leading to code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-5565" }
];

// 6. Excessive Agency & Runaway Automation
const EXCESSIVE_AGENCY_INCIDENTS: ExternalResource[] = [
  { title: "SEC Release 2013-222: Knight Capital automated order loop loses over $460M in 45 minutes", url: "https://www.sec.gov/newsroom/press-releases/2013-222" },
  { title: "CVE-2023-37273: Auto-GPT container escape through a writable docker-compose.yml", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-37273" },
  { title: "Capital One SSRF and over-privileged AWS role abuse (US DOJ Case Summary)", url: "https://www.justice.gov/usao-wdwa/pr/former-seattle-tech-worker-convicted-wire-fraud-and-computer-intrusions" },
  { title: "Prompt Infection: LLM-to-LLM Prompt Injection within Multi-Agent Systems (Lee and Tiwari, arXiv:2410.07283)", url: "https://arxiv.org/abs/2410.07283" },
  { title: "CVE-2024-21626: runc container breakout through a leaked file descriptor", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-21626" },
  { title: "Identifying the Risks of LM Agents with an LM-Emulated Sandbox (Ruan et al., arXiv:2309.15817)", url: "https://arxiv.org/abs/2309.15817" }
];

// 7. System Prompt & Instruction Extraction
const SYSTEM_PROMPT_LEAK_INCIDENTS: ExternalResource[] = [
  { title: "Effective Prompt Extraction from Language Models (Zhang et al., arXiv:2307.06865)", url: "https://arxiv.org/abs/2307.06865" },
  { title: "Bing Chat prompt injection reveals internal codename and guidelines (Gigazine, 2023)", url: "https://gigazine.net/gsc_news/en/20230214-bing-chatgpt-discloses-secrets/" },
  { title: "Prompt Stealing Attacks Against Large Language Models (Sha and Zhang, arXiv:2402.12959)", url: "https://arxiv.org/abs/2402.12959" },
  { title: "Microsoft Bing Chat persona breakdown in extended sessions (The Verge, 2023)", url: "https://www.theverge.com/2023/2/15/23599072/microsoft-bing-chatgpt-ai-sydney-personality-identity" },
  { title: "Ignore Previous Prompt: Attack Techniques For Language Models (Perez and Ribeiro, arXiv:2211.09527)", url: "https://arxiv.org/abs/2211.09527" },
  { title: "Formalizing and Benchmarking Prompt Injection Attacks and Defenses (Liu et al., arXiv:2310.12815)", url: "https://arxiv.org/abs/2310.12815" }
];

// 8. Vector Database & Embedding Inversion Weaknesses
const VECTOR_EMBEDDING_INCIDENTS: ExternalResource[] = [
  { title: "Text Embeddings Reveal (Almost) As Much As Text (Morris et al., EMNLP 2023 / arXiv:2310.06816)", url: "https://arxiv.org/abs/2310.06816" },
  { title: "Transferable Embedding Inversion Attack: Uncovering Privacy Risks in Text Embeddings without Model Queries (Huang et al., arXiv:2406.10280)", url: "https://arxiv.org/abs/2406.10280" },
  { title: "PoisonedRAG: Knowledge Corruption Attacks to Retrieval-Augmented Generation of Large Language Models (Zou et al., arXiv:2402.07867)", url: "https://arxiv.org/abs/2402.07867" },
  { title: "Sentence Embedding Leaks More Information than You Expect: Generative Embedding Inversion Attack (Li et al., ACL Findings 2023 / arXiv:2305.03010)", url: "https://arxiv.org/abs/2305.03010" },
  { title: "CVE-2024-3829: Qdrant vector database arbitrary file read and write in snapshot recovery", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-3829" },
  { title: "Information Leakage in Embedding Models (Song and Raghunathan, ACM CCS 2020 / arXiv:2004.00053)", url: "https://arxiv.org/abs/2004.00053" }
];

// 9. Misinformation, Hallucination & Legal Liability
const MISINFORMATION_INCIDENTS: ExternalResource[] = [
  { title: "Moffatt v. Air Canada: tribunal holds airline liable for chatbot misinformation (The Guardian, 2024)", url: "https://www.theguardian.com/world/2024/feb/16/air-canada-chatbot-lawsuit" },
  { title: "Mata v. Avianca, Inc.: sanctions for submitting fictitious ChatGPT case citations (Wikipedia)", url: "https://en.wikipedia.org/wiki/Mata_v._Avianca,_Inc." },
  { title: "Google Bard factual error in its first demo (The Verge, 2023)", url: "https://www.theverge.com/2023/2/8/23590864/google-ai-chatbot-bard-mistake-space-telescope-ad" },
  { title: "Overview of documented AI hallucination cases (Wikipedia)", url: "https://en.wikipedia.org/wiki/Hallucination_(artificial_intelligence)" },
  { title: "Siren's Song in the AI Ocean: A Survey on Hallucination in Large Language Models (Zhang et al., arXiv:2309.01219)", url: "https://arxiv.org/abs/2309.01219" },
  { title: "A Survey on Hallucination in Large Language Models: Principles, Taxonomy, Challenges, and Open Questions (Huang et al., arXiv:2311.05232)", url: "https://arxiv.org/abs/2311.05232" }
];

// 10. Unbounded Consumption & Denial of Service
const UNBOUNDED_CONSUMPTION_INCIDENTS: ExternalResource[] = [
  { title: "GitHub 1.35 Tbps memcached-amplified DDoS attack (Wired, 2018)", url: "https://www.wired.com/story/github-ddos-memcached" },
  { title: "Akamai Summer 2018 State of the Internet report on memcached DDoS amplification", url: "https://www.akamai.com/newsroom/press-release/akamai-releases-summer-2018-state-of-the-internet-security-report" },
  { title: "OpenAI ChatGPT and API outage attributed to DDoS traffic (The Register, 2023)", url: "https://www.theregister.com/2023/11/09/chatgpt_ddos_openai/" },
  { title: "Sponge Examples: Energy-Latency Attacks on Neural Networks (Shumailov et al., arXiv:2006.03463)", url: "https://arxiv.org/abs/2006.03463" },
  { title: "CVE-2024-12720: Regular expression denial of service in the Hugging Face Transformers Nougat tokenizer", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-12720" },
  { title: "CORBA: Contagious Recursive Blocking Attacks on Multi-Agent Systems Based on Large Language Models (Zhou et al., arXiv:2502.14529)", url: "https://arxiv.org/abs/2502.14529" }
];

// 11. Model Evasion & Adversarial Perturbations
const MODEL_EVASION_INCIDENTS: ExternalResource[] = [
  { title: "Robust Physical-World Attacks on Deep Learning Models (Eykholt et al., CVPR 2018 / arXiv:1707.08945)", url: "https://arxiv.org/abs/1707.08945" },
  { title: "Adversarial Patch (Brown et al., arXiv:1712.09665)", url: "https://arxiv.org/abs/1712.09665" },
  { title: "Explaining and Harnessing Adversarial Examples (Goodfellow et al., ICLR 2015 / arXiv:1412.6572)", url: "https://arxiv.org/abs/1412.6572" },
  { title: "Towards Evaluating the Robustness of Neural Networks (Carlini and Wagner, IEEE S&P 2017 / arXiv:1608.04644)", url: "https://arxiv.org/abs/1608.04644" },
  { title: "A General Framework for Adversarial Examples with Objectives (Sharif et al., ACM TOPS / arXiv:1801.00349)", url: "https://arxiv.org/abs/1801.00349" },
  { title: "Adversarial Malware Binaries: Evading Deep Learning for Malware Detection in Executables (Kolosnjaji et al., arXiv:1803.04173)", url: "https://arxiv.org/abs/1803.04173" }
];

// 12. Model Inversion Attacks
const MODEL_INVERSION_INCIDENTS: ExternalResource[] = [
  { title: "Model Inversion Attacks that Exploit Confidence Information and Basic Countermeasures (Fredrikson et al., ACM CCS 2015)", url: "https://doi.org/10.1145/2810103.2813677" },
  { title: "The Secret Revealer: Generative Model-Inversion Attacks Against Deep Neural Networks (Zhang et al., CVPR 2020 / arXiv:1911.07135)", url: "https://arxiv.org/abs/1911.07135" },
  { title: "Reconstructing Training Data from Trained Neural Networks (Haim et al., NeurIPS 2022 / arXiv:2206.07758)", url: "https://arxiv.org/abs/2206.07758" },
  { title: "On the Reconstruction of Face Images from Deep Face Templates (Mai et al., arXiv:1703.00832)", url: "https://arxiv.org/abs/1703.00832" },
  { title: "Inverting Gradients: How easy is it to break privacy in federated learning? (Geiping et al., arXiv:2003.14053)", url: "https://arxiv.org/abs/2003.14053" },
  { title: "Understanding Deep Image Representations by Inverting Them (Mahendran and Vedaldi, CVPR 2015 / arXiv:1412.0035)", url: "https://arxiv.org/abs/1412.0035" }
];

// 13. Membership Inference Attacks
const MEMBERSHIP_INFERENCE_INCIDENTS: ExternalResource[] = [
  { title: "ML-Leaks: Model and Data Independent Membership Inference Attacks and Defenses (Salem et al., NDSS 2019 / arXiv:1806.01246)", url: "https://arxiv.org/abs/1806.01246" },
  { title: "Membership Inference Attacks From First Principles (Carlini et al., IEEE S&P 2022 / arXiv:2112.03570)", url: "https://arxiv.org/abs/2112.03570" },
  { title: "Towards Demystifying Membership Inference Attacks (Truex et al., arXiv:1807.09173)", url: "https://arxiv.org/abs/1807.09173" },
  { title: "Detecting Pretraining Data from Large Language Models (Shi et al., arXiv:2310.16789)", url: "https://arxiv.org/abs/2310.16789" },
  { title: "Membership Inference Attacks against Machine Learning Models (Shokri et al., IEEE S&P 2017 / arXiv:1610.05820)", url: "https://arxiv.org/abs/1610.05820" },
  { title: "Scalable Extraction of Training Data from (Production) Language Models (Nasr et al., arXiv:2311.17035)", url: "https://arxiv.org/abs/2311.17035" }
];

// 14. Model Theft & Functional Extraction
const MODEL_THEFT_INCIDENTS: ExternalResource[] = [
  { title: "Stealing Machine Learning Models via Prediction APIs (Tramèr et al., USENIX Security / arXiv:1609.02943)", url: "https://arxiv.org/abs/1609.02943" },
  { title: "How to Steal an AI: model extraction against production APIs (Wired, 2016)", url: "https://www.wired.com/2016/09/how-to-steal-an-ai/" },
  { title: "Practical Black-Box Attacks against Machine Learning (Papernot et al., ACM AsiaCCS 2017 / arXiv:1602.02697)", url: "https://arxiv.org/abs/1602.02697" },
  { title: "High Accuracy and High Fidelity Extraction of Neural Networks (Jagielski et al., USENIX Security / arXiv:1909.01838)", url: "https://arxiv.org/abs/1909.01838" },
  { title: "Meta LLaMA model weights leaked online (The Verge, 2023)", url: "https://www.theverge.com/2023/3/8/23629362/meta-ai-language-model-llama-leak-online-misuse" },
  { title: "Knockoff Nets: Stealing Functionality of Black-Box Models (Orekondy et al., CVPR 2019 / arXiv:1812.02766)", url: "https://arxiv.org/abs/1812.02766" }
];

// 15. Transfer Learning & Foundation Model Backdoor Attacks
const TRANSFER_LEARNING_INCIDENTS: ExternalResource[] = [
  { title: "Poison Frogs! Targeted Clean-Label Poisoning Attacks on Neural Networks (Shafahi et al., NeurIPS / arXiv:1804.00792)", url: "https://arxiv.org/abs/1804.00792" },
  { title: "Regula Sub-rosa: Latent Backdoor Attacks on Deep Neural Networks (Yao et al., arXiv:1905.10447)", url: "https://arxiv.org/abs/1905.10447" },
  { title: "Weight Poisoning Attacks on Pre-trained Models (Kurita et al., ACL 2020 / arXiv:2004.06660)", url: "https://arxiv.org/abs/2004.06660" },
  { title: "BadEncoder: Backdoor Attacks to Pre-trained Encoders in Self-Supervised Learning (Jia et al., IEEE S&P 2022 / arXiv:2108.00352)", url: "https://arxiv.org/abs/2108.00352" },
  { title: "Adversarial Attacks Against Medical Deep Learning Systems (Finlayson et al., arXiv:1804.05296)", url: "https://arxiv.org/abs/1804.05296" },
  { title: "ModelScan: Automated scanning of serialization backdoors in ML models (Protect AI)", url: "https://github.com/protectai/modelscan" }
];

// 16. Model Skewing & Algorithmic Bias
const MODEL_SKEWING_INCIDENTS: ExternalResource[] = [
  { title: "COMPAS recidivism score racial disparity investigation (ProPublica, 2016)", url: "https://www.propublica.org/article/machine-bias-risk-assessments-in-criminal-sentencing" },
  { title: "Microsoft Tay chatbot manipulated into generating toxic speech (Wikipedia, 2016)", url: "https://en.wikipedia.org/wiki/Tay_(chatbot)" },
  { title: "Feedback Loop and Bias Amplification in Recommender Systems (Mansoury et al., arXiv:2007.13019)", url: "https://arxiv.org/abs/2007.13019" },
  { title: "Dissecting racial bias in an algorithm used to manage the health of populations (Obermeyer et al., Science 2019)", url: "https://pubmed.ncbi.nlm.nih.gov/31649194/" },
  { title: "Microsoft Bing Chat persona breakdown in extended sessions (The Verge, 2023)", url: "https://www.theverge.com/2023/2/15/23599072/microsoft-bing-chatgpt-ai-sydney-personality-identity" },
  { title: "CheXclusion: Fairness gaps in deep chest X-ray classifiers (Seyyed-Kalantari et al., arXiv:2003.00827)", url: "https://arxiv.org/abs/2003.00827" }
];

// 17. Output Integrity & System Manipulation
const OUTPUT_INTEGRITY_INCIDENTS: ExternalResource[] = [
  { title: "Symantec analysis of Stuxnet 0.5 manipulation of uranium centrifuge controls (The Guardian, 2013)", url: "https://www.theguardian.com/technology/2013/feb/26/symantec-us-computer-virus-iran-nuclear" },
  { title: "Adversarial Sensor Attack on LiDAR-based Perception in Autonomous Driving (Cao et al., ACM CCS 2019 / arXiv:1907.06826)", url: "https://arxiv.org/abs/1907.06826" },
  { title: "CFTC and SEC report on the market events of 6 May 2010 (Flash Crash)", url: "https://www.sec.gov/news/studies/2010/marketevents-report.pdf" },
  { title: "WaveFake: A Data Set to Facilitate Audio Deepfake Detection (Frank and Schönherr, arXiv:2111.02813)", url: "https://arxiv.org/abs/2111.02813" },
  { title: "Adversarial Attacks on Machine Learning Systems for High-Frequency Trading (Goldblum et al., arXiv:2002.09565)", url: "https://arxiv.org/abs/2002.09565" },
  { title: "Adversarial Malware Binaries: Evading Deep Learning for Malware Detection in Executables (Kolosnjaji et al., arXiv:1803.04173)", url: "https://arxiv.org/abs/1803.04173" }
];

// 18. Neural Trojans & Hardware Backdoors
const NEURAL_TROJAN_INCIDENTS: ExternalResource[] = [
  { title: "BadNets: Identifying Vulnerabilities in the Machine Learning Model Supply Chain (Gu et al., arXiv:1708.06733)", url: "https://arxiv.org/abs/1708.06733" },
  { title: "Targeted Backdoor Attacks on Deep Learning Systems Using Data Poisoning (Chen et al., arXiv:1712.05526)", url: "https://arxiv.org/abs/1712.05526" },
  { title: "Backdoor Attacks Against Deep Learning Systems in the Physical World (Wenger et al., CVPR 2021 / arXiv:2006.14580)", url: "https://arxiv.org/abs/2006.14580" },
  { title: "Hardware Trojan Attacks on Neural Networks (Clements and Lao, arXiv:1806.05768)", url: "https://arxiv.org/abs/1806.05768" },
  { title: "Bit-Flip Attack: Crushing Neural Network with Progressive Bit Search (Rakin et al., ICCV 2019 / arXiv:1903.12269)", url: "https://arxiv.org/abs/1903.12269" },
  { title: "ModelScan: Automated scanning of serialization backdoors in ML models (Protect AI)", url: "https://github.com/protectai/modelscan" }
];

// 19. Broken Authorization & Agent Identity Spoofing
const AUTHZ_INCIDENTS: ExternalResource[] = [
  { title: "Capital One SSRF and over-privileged AWS role abuse (US DOJ Case Summary)", url: "https://www.justice.gov/usao-wdwa/pr/former-seattle-tech-worker-convicted-wire-fraud-and-computer-intrusions" },
  { title: "CVE-2019-0212: Apache HBase REST server authorization flaw", url: "https://nvd.nist.gov/vuln/detail/CVE-2019-0212" },
  { title: "CVE-2023-2728: Kubernetes mountable secrets policy bypass with ephemeral containers", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-2728" },
  { title: "CVE-2025-6515: oatpp-mcp predictable session ID enabling session hijacking", url: "https://nvd.nist.gov/vuln/detail/CVE-2025-6515" },
  { title: "CVE-2025-64513: Milvus Proxy authentication bypass", url: "https://nvd.nist.gov/vuln/detail/CVE-2025-64513" },
  { title: "CVE-2018-1002105: Kubernetes API server privilege escalation through proxied upgrade requests", url: "https://nvd.nist.gov/vuln/detail/CVE-2018-1002105" }
];

// 20. Tool Poisoning & Malicious Skill Manifests
const TOOL_POISONING_INCIDENTS: ExternalResource[] = [
  { title: "npm event-stream malicious dependency targeting the Copay wallet (npm Incident Report, 2018)", url: "https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident" },
  { title: "ua-parser-js npm account hijack delivering malware (CNCF Security Catalog, 2021)", url: "https://tag-security.cncf.io/community/catalog/compromises/2021/ua-parser-js/" },
  { title: "MCP Tool Poisoning Attacks through hidden tool descriptions (Invariant Labs, 2025)", url: "https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks" },
  { title: "CVE-2023-36742: Visual Studio Code remote code execution vulnerability", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-36742" },
  { title: "CVE-2025-54136: Cursor persistent code execution by modifying a trusted MCP configuration (MCPoison)", url: "https://nvd.nist.gov/vuln/detail/CVE-2025-54136" },
  { title: "CVE-2024-34359: llama-cpp-python Jinja2 template injection leading to remote code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-34359" }
];

// 21. Arbitrary Command Execution & Sandboxing Failures
const COMMAND_EXECUTION_INCIDENTS: ExternalResource[] = [
  { title: "CISA Alert for Apache Log4Shell remote code execution via JNDI lookup (CVE-2021-44228)", url: "https://www.cisa.gov/news-events/alerts/2021/12/13/cisa-creates-webpage-apache-log4j-vulnerability-cve-2021-44228" },
  { title: "CVE-2014-6271: Shellshock bash environment variable command injection", url: "https://nvd.nist.gov/vuln/detail/CVE-2014-6271" },
  { title: "CVE-2025-3248: Langflow unauthenticated code injection in the code validation endpoint", url: "https://nvd.nist.gov/vuln/detail/CVE-2025-3248" },
  { title: "CVE-2023-36258: LangChain PALChain arbitrary code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-36258" },
  { title: "CVE-2024-6091: AutoGPT shell command denylist bypass", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-6091" },
  { title: "CVE-2023-48022: Ray unauthenticated job submission API code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-48022" }
];

// 22. Inadequate Auditability, Forensics & Telemetry
const AUDIT_TELEMETRY_INCIDENTS: ExternalResource[] = [
  { title: "Uber security chief indicted, later convicted, over concealed 2016 breach (Wired, 2020)", url: "https://www.wired.com/story/uber-exec-joe-sullivan-data-breach-indictment/" },
  { title: "TalkTalk breach: ICO finds failure to monitor and detect attacks (Wikipedia, 2015)", url: "https://en.wikipedia.org/wiki/2015_TalkTalk_data_breach" },
  { title: "Colonial Pipeline ransomware shutdown and DarkSide advisory (CISA AA21-131A)", url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-131a" },
  { title: "Equifax breach: expired certificate left encrypted traffic uninspected (US GAO-18-559)", url: "https://www.gao.gov/products/gao-18-559" },
  { title: "Target breach: malware alerts not acted on (US Senate Report, 2014)", url: "https://www.commerce.senate.gov/services/files/24d3c229-4f2f-405d-b8db-a3a67f183883" },
  { title: "CISA Advisory AA20-352A: Advanced Persistent Threat compromise of SolarWinds Orion supply chain", url: "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a" }
];

// 23. Shadow IT & Rogue AI Extensions
const SHADOW_IT_INCIDENTS: ExternalResource[] = [
  { title: "Accenture data exposed in public Amazon S3 buckets (Help Net Security, 2017)", url: "https://www.helpnetsecurity.com/2017/10/10/accenture-data-exposed/" },
  { title: "Cisco Cybersecurity Reports, including the Cybersecurity Readiness Index", url: "https://www.cisco.com/c/en/us/products/security/cybersecurity-reports.html" },
  { title: "LLM Platform Security: Applying a Systematic Evaluation Framework to OpenAI ChatGPT Plugins (Iqbal et al., arXiv:2309.10254)", url: "https://arxiv.org/abs/2309.10254" },
  { title: "CVE-2025-53110: Filesystem MCP server access outside allowed directories", url: "https://nvd.nist.gov/vuln/detail/CVE-2025-53110" },
  { title: "CVE-2024-37032: Ollama path traversal leading to code execution (Probllama)", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-37032" },
  { title: "CVE-2025-6514: mcp-remote command injection from untrusted MCP servers", url: "https://nvd.nist.gov/vuln/detail/CVE-2025-6514" }
];

// 24. Copyright, Licensing & Unauthorized Training Data Collection
const UNAUTHORIZED_TRAINING_DATA_INCIDENTS: ExternalResource[] = [
  { title: "New York Times sues OpenAI and Microsoft for copyright infringement (The Guardian, 2023)", url: "https://www.theguardian.com/media/2023/dec/27/new-york-times-openai-microsoft-lawsuit" },
  { title: "Getty Images v. Stability AI copyright case over training data (AP News, 2025)", url: "https://apnews.com/article/580ba200a3296c87207983f04cda4680" },
  { title: "FTC settlement with Everalbum requiring deletion of face recognition models (FTC, 2021)", url: "https://www.ftc.gov/legal-library/browse/cases-proceedings/192-3172-everalbum-inc-matter" },
  { title: "Clearview AI fined 20 million euro by the Italian data protection authority (EDPB, 2022)", url: "https://edpb.europa.eu/news/national-news/2022/italian-sa-fines-clearview-ai-eur-20-million_en" },
  { title: "US Copyright Office study on copyright and artificial intelligence", url: "https://www.copyright.gov/ai/" },
  { title: "Detecting Pretraining Data from Large Language Models (Shi et al., arXiv:2310.16789)", url: "https://arxiv.org/abs/2310.16789" }
];

// 25. Cascading Failures & Emergent Multi-Agent Behavior
const CASCADING_FAILURES_INCIDENTS: ExternalResource[] = [
  { title: "SEC Release 2013-222: Knight Capital automated order loop loses over $460M in 45 minutes", url: "https://www.sec.gov/newsroom/press-releases/2013-222" },
  { title: "CFTC and SEC report on the market events of 6 May 2010 (Flash Crash)", url: "https://www.sec.gov/news/studies/2010/marketevents-report.pdf" },
  { title: "CrowdStrike Falcon update crash affecting 8.5 million Windows devices (Wikipedia, 2024)", url: "https://en.wikipedia.org/wiki/2024_CrowdStrike_incident" },
  { title: "CORBA: Contagious Recursive Blocking Attacks on Multi-Agent Systems Based on Large Language Models (Zhou et al., arXiv:2502.14529)", url: "https://arxiv.org/abs/2502.14529" },
  { title: "Adversarial Attacks on Machine Learning Systems for High-Frequency Trading (Goldblum et al., arXiv:2002.09565)", url: "https://arxiv.org/abs/2002.09565" },
  { title: "Prompt Infection: LLM-to-LLM Prompt Injection within Multi-Agent Systems (Lee and Tiwari, arXiv:2410.07283)", url: "https://arxiv.org/abs/2410.07283" }
];

// 26. Serving Infrastructure Exploitation & Model Host Breaches
const SERVING_INFRASTRUCTURE_INCIDENTS: ExternalResource[] = [
  { title: "CVE-2023-48022: Ray unauthenticated job submission API code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-48022" },
  { title: "CVE-2023-1177: MLflow path traversal allowing arbitrary file read", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-1177" },
  { title: "CVE-2023-43654: TorchServe remote code execution through model URL loading (ShellTorch)", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-43654" },
  { title: "CVE-2023-31036: NVIDIA Triton Inference Server path traversal through the model load API", url: "https://nvd.nist.gov/vuln/detail/CVE-2023-31036" },
  { title: "CVE-2024-1135: Gunicorn HTTP request smuggling", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-1135" },
  { title: "CVE-2024-34359: llama-cpp-python Jinja2 template injection leading to remote code execution", url: "https://nvd.nist.gov/vuln/detail/CVE-2024-34359" }
];

// ============================================================================
// Consolidated Mapping Registry: Every Threat -> >= 5 Verified Incidents
// ============================================================================
export const INCIDENTS_BY_THREAT_ID: Record<string, ExternalResource[]> = {
  // --------------------------------------------------------------------------
  // OWASP Top 10 for LLM Applications (2026 Edition)
  // --------------------------------------------------------------------------
  "LLM01:2026": PROMPT_INJECTION_INCIDENTS,
  "LLM02:2026": SENSITIVE_DISCLOSURE_INCIDENTS,
  "LLM03:2026": EXCESSIVE_AGENCY_INCIDENTS,
  "LLM04:2026": SUPPLY_CHAIN_INCIDENTS,
  "LLM05:2026": DATA_POISONING_INCIDENTS,
  "LLM06:2026": UNBOUNDED_CONSUMPTION_INCIDENTS,
  "LLM07:2026": MISINFORMATION_INCIDENTS,
  "LLM08:2026": SYSTEM_PROMPT_LEAK_INCIDENTS,
  "LLM09:2026": VECTOR_EMBEDDING_INCIDENTS,
  "LLM10:2026": OUTPUT_HANDLING_INCIDENTS,

  // --------------------------------------------------------------------------
  // OWASP Machine Learning Security Top 10 (2023)
  // --------------------------------------------------------------------------
  "ML01:2023": MODEL_EVASION_INCIDENTS,
  "ML02:2023": DATA_POISONING_INCIDENTS,
  "ML03:2023": MODEL_INVERSION_INCIDENTS,
  "ML04:2023": MEMBERSHIP_INFERENCE_INCIDENTS,
  "ML05:2023": MODEL_THEFT_INCIDENTS,
  "ML06:2023": SUPPLY_CHAIN_INCIDENTS,
  "ML07:2023": TRANSFER_LEARNING_INCIDENTS,
  "ML08:2023": MODEL_SKEWING_INCIDENTS,
  "ML09:2023": OUTPUT_INTEGRITY_INCIDENTS,
  "ML10:2023": NEURAL_TROJAN_INCIDENTS,

  // --------------------------------------------------------------------------
  // OWASP Top 10 for Agentic Applications (ASI, 2026)
  // --------------------------------------------------------------------------
  "ASI01": PROMPT_INJECTION_INCIDENTS,
  "ASI02": EXCESSIVE_AGENCY_INCIDENTS,
  "ASI03": AUTHZ_INCIDENTS,
  "ASI04": SUPPLY_CHAIN_INCIDENTS,
  "ASI05": COMMAND_EXECUTION_INCIDENTS,
  "ASI06": VECTOR_EMBEDDING_INCIDENTS,
  "ASI07": AUTHZ_INCIDENTS,
  "ASI08": CASCADING_FAILURES_INCIDENTS,
  "ASI09": MISINFORMATION_INCIDENTS,
  "ASI10": AUDIT_TELEMETRY_INCIDENTS,

  // --------------------------------------------------------------------------
  // OWASP Agentic Skills Top 10 (AST)
  // --------------------------------------------------------------------------
  "AST01": TOOL_POISONING_INCIDENTS,
  "AST02": SUPPLY_CHAIN_INCIDENTS,
  "AST03": AUTHZ_INCIDENTS,
  "AST04": COMMAND_EXECUTION_INCIDENTS,
  "AST05": PROMPT_INJECTION_INCIDENTS,
  "AST06": COMMAND_EXECUTION_INCIDENTS,
  "AST07": SUPPLY_CHAIN_INCIDENTS,
  "AST08": PROMPT_INJECTION_INCIDENTS,
  "AST09": AUDIT_TELEMETRY_INCIDENTS,
  "AST10": SUPPLY_CHAIN_INCIDENTS,

  // --------------------------------------------------------------------------
  // Google Secure AI Framework (SAIF) Threats
  // --------------------------------------------------------------------------
  "SAIF-R01": DATA_POISONING_INCIDENTS,
  "SAIF-R02": UNAUTHORIZED_TRAINING_DATA_INCIDENTS,
  "SAIF-R03": SUPPLY_CHAIN_INCIDENTS,
  "SAIF-R04": SENSITIVE_DISCLOSURE_INCIDENTS,
  "SAIF-R05": MODEL_THEFT_INCIDENTS,
  "SAIF-R06": NEURAL_TROJAN_INCIDENTS,
  "SAIF-R07": UNBOUNDED_CONSUMPTION_INCIDENTS,
  "SAIF-R08": MODEL_THEFT_INCIDENTS,
  "SAIF-R09": SERVING_INFRASTRUCTURE_INCIDENTS,
  "SAIF-R10": PROMPT_INJECTION_INCIDENTS,
  "SAIF-R11": MODEL_EVASION_INCIDENTS,
  "SAIF-R12": SENSITIVE_DISCLOSURE_INCIDENTS,
  "SAIF-R13": MEMBERSHIP_INFERENCE_INCIDENTS,
  "SAIF-R14": OUTPUT_HANDLING_INCIDENTS,
  "SAIF-R15": EXCESSIVE_AGENCY_INCIDENTS,

  // --------------------------------------------------------------------------
  // OWASP MCP Top 10 (v0.1)
  // --------------------------------------------------------------------------
  "MCP1:2025": SENSITIVE_DISCLOSURE_INCIDENTS,
  "MCP2:2025": AUTHZ_INCIDENTS,
  "MCP3:2025": TOOL_POISONING_INCIDENTS,
  "MCP4:2025": SUPPLY_CHAIN_INCIDENTS,
  "MCP5:2025": COMMAND_EXECUTION_INCIDENTS,
  "MCP6:2025": PROMPT_INJECTION_INCIDENTS,
  "MCP7:2025": AUTHZ_INCIDENTS,
  "MCP8:2025": AUDIT_TELEMETRY_INCIDENTS,
  "MCP9:2025": SHADOW_IT_INCIDENTS,
  "MCP10:2025": VECTOR_EMBEDDING_INCIDENTS,

  // --------------------------------------------------------------------------
  // OWASP GenAI Data Security Risks (DSGAI01 - DSGAI21)
  // --------------------------------------------------------------------------
  "DSGAI01": SENSITIVE_DISCLOSURE_INCIDENTS,
  "DSGAI02": AUTHZ_INCIDENTS,
  "DSGAI03": SHADOW_IT_INCIDENTS,
  "DSGAI04": DATA_POISONING_INCIDENTS,
  "DSGAI05": DATA_POISONING_INCIDENTS,
  "DSGAI06": TOOL_POISONING_INCIDENTS,
  "DSGAI07": UNAUTHORIZED_TRAINING_DATA_INCIDENTS,
  "DSGAI08": UNAUTHORIZED_TRAINING_DATA_INCIDENTS,
  "DSGAI09": SENSITIVE_DISCLOSURE_INCIDENTS,
  "DSGAI10": MEMBERSHIP_INFERENCE_INCIDENTS,
  "DSGAI11": SENSITIVE_DISCLOSURE_INCIDENTS,
  "DSGAI12": OUTPUT_HANDLING_INCIDENTS,
  "DSGAI13": VECTOR_EMBEDDING_INCIDENTS,
  "DSGAI14": SENSITIVE_DISCLOSURE_INCIDENTS,
  "DSGAI15": SENSITIVE_DISCLOSURE_INCIDENTS,
  "DSGAI16": PROMPT_INJECTION_INCIDENTS,
  "DSGAI17": UNBOUNDED_CONSUMPTION_INCIDENTS,
  "DSGAI18": MODEL_INVERSION_INCIDENTS,
  "DSGAI19": SENSITIVE_DISCLOSURE_INCIDENTS,
  "DSGAI20": MODEL_THEFT_INCIDENTS,
  "DSGAI21": DATA_POISONING_INCIDENTS
};
