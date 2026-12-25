/**
 * Google's SAIF risk map: where each of the 15 risks starts, shows and can be stopped,
 * which controls answer it and who can apply them.
 *
 * Read from https://saif.google/secure-ai-framework/saif-map, /risks, /controls and /components
 * on 25 December 2026. Placements follow what Google writes for each risk; the short
 * explanations are ours. SAIF publishes no severity, so none is given here.
 */
export const SAIF_MAP_URL = 'https://saif.google/secure-ai-framework/saif-map';

export type SaifPart =
  | 'user' | 'app' | 'agent' | 'external'
  | 'input' | 'model' | 'output'
  | 'model-storage' | 'serving' | 'training' | 'frameworks' | 'data-storage'
  | 'external-data' | 'data-sources' | 'filtering' | 'training-data';

export const SAIF_PARTS: Record<SaifPart, { name: string; about: string }> = {
  user: { name: 'User', about: 'The person or service that asks something of the application.' },
  app: { name: 'Application', about: 'The product or feature that uses the model, for example a support chatbot.' },
  agent: { name: 'Agent', about: 'A service, tool or second model called to complete a task. Every call can bring in the risks of whatever it reaches.' },
  external: { name: 'External sources', about: 'Outside services and content that the agent reads or acts on.' },
  input: { name: 'Input handling', about: 'Filters and cleans what comes from users or from anything else outside the trusted system.' },
  model: { name: 'The model', about: 'Code and weights together: the result of training, stored and served by the layer below.' },
  output: { name: 'Output handling', about: 'Filters and cleans what the model produces before anything else uses it.' },
  'model-storage': { name: 'Model storage', about: 'Where checkpoints and published models are kept, including model hubs.' },
  serving: { name: 'Model serving', about: 'The systems that put a model into production for applications to call.' },
  training: { name: 'Training, tuning and evaluation', about: 'Teaching the model, adapting it to a task and measuring how well it does.' },
  frameworks: { name: 'Frameworks and code', about: 'The code that defines the model and the libraries needed to train and run it.' },
  'data-storage': { name: 'Data storage', about: 'Where training data is kept, from collection to use.' },
  'external-data': { name: 'External data', about: 'Public or third-party material that feeds the data sources.' },
  'data-sources': { name: 'Data sources', about: 'Databases, APIs, scraped pages and sensors from which data is gathered.' },
  filtering: { name: 'Filtering and processing', about: 'Cleaning, labelling, removing duplicates and preparing the raw data.' },
  'training-data': { name: 'Training data', about: 'The final selection of data that is fed to the model.' },
};

export const SAIF_LAYERS: { name: string; parts: SaifPart[] }[] = [
  { name: 'Application', parts: ['user', 'app', 'agent', 'external'] },
  { name: 'Model', parts: ['input', 'model', 'output'] },
  { name: 'Infrastructure', parts: ['model-storage', 'serving', 'training', 'frameworks', 'data-storage'] },
  { name: 'Data', parts: ['external-data', 'data-sources', 'filtering', 'training-data'] },
];

export type SaifStage = 'starts' | 'shows' | 'stops';
export const SAIF_STAGES: Record<SaifStage, { official: string; label: string; title: string }> = {
  starts: { official: 'Introduced', label: 'Starts', title: 'Where it starts' },
  shows: { official: 'Exposed', label: 'Shows', title: 'Where it shows' },
  stops: { official: 'Mitigated', label: 'Stop it', title: 'Where to stop it' },
};

export type SaifOwner = 'Model creators' | 'Model consumers';

/** Controls named by Google for at least one risk. */
export const SAIF_CONTROLS = {
  'Privacy Enhancing Technologies': 'Remove, reduce or shield personal data when training and evaluating models.',
  'Training Data Management': 'Use only data that is authorised for the purpose it serves.',
  'Training Data Sanitization': 'Find and remove, or repair, poisoned or sensitive data before training and evaluation.',
  'User Data Management': 'Store, process and use prompts, logs and other user data only as users agreed.',
  'Model and Data Inventory Management': 'Keep track of every dataset, model, piece of code and transformation tool in use.',
  'Model and Data Access Controls': 'Keep internal access to models, weights and datasets to the minimum, in storage and in production.',
  'Model and Data Integrity Management': 'Make data, models and code verifiable, so that any change during development or deployment is noticed.',
  'Secure-by-Default ML Tooling': 'Choose frameworks, libraries, systems and hardware whose default settings are already safe.',
  'Input Validation and Sanitization': 'Block or restrict hostile requests before they reach the model.',
  'Output Validation and Sanitization': 'Block or clean unsafe answers before applications, extensions or people receive them.',
  'Adversarial Training and Testing': 'Expose the model to hostile inputs while training and testing it, in the context where it will be used.',
  'Application Access Management': 'Let only authorised users and endpoints reach a resource, and only for authorised actions.',
  'Agent User Control': 'Ask the user to approve actions that change their data or act in their name.',
  'Agent Permissions': 'Give the agent the fewest tools and actions the current request needs.',
  'Agent Observability': 'Log what the agent does, which tools it uses and why, so that people can audit it.',
} as const;
export type SaifControl = keyof typeof SAIF_CONTROLS;

export interface SaifPlacement {
  stages: Record<SaifStage, { parts: SaifPart[]; why: string }>;
  controls: SaifControl[];
  owners: SaifOwner[];
}

const BOTH: SaifOwner[] = ['Model creators', 'Model consumers'];

export const SAIF_MAP: Record<string, SaifPlacement> = {
  'SAIF-R01': {
    stages: {
      starts: { parts: ['external-data', 'data-sources', 'filtering', 'training-data', 'data-storage', 'training'], why: 'At any point in the life of the data: before you collect it, while it is processed or used for training, or while it sits in storage.' },
      shows: { parts: ['filtering', 'training', 'model'], why: 'During development, when data is filtered or the model is trained and evaluated. Later in the model itself, as wrong results or unexpected behaviour.' },
      stops: { parts: ['filtering', 'training-data', 'data-storage'], why: 'Early: clean the data, control who can reach it and check that data and model have not been changed.' },
    },
    controls: ['Training Data Sanitization', 'Secure-by-Default ML Tooling', 'Model and Data Integrity Management', 'Model and Data Access Controls', 'Model and Data Inventory Management'],
    owners: ['Model creators'],
  },
  'SAIF-R02': {
    stages: {
      starts: { parts: ['data-sources', 'filtering', 'training'], why: 'Early in development, when data that may not be used is not filtered out during collection, processing or evaluation.' },
      shows: { parts: ['filtering', 'training', 'model'], why: 'While data is filtered and the model is trained, and again in use, when answers draw on data the model should never have had.' },
      stops: { parts: ['data-sources', 'filtering', 'training'], why: 'Choose and filter data with care, then evaluate during training to catch what slipped through.' },
    },
    controls: ['Training Data Sanitization', 'Training Data Management'],
    owners: ['Model creators'],
  },
  'SAIF-R03': {
    stages: {
      starts: { parts: ['frameworks', 'model-storage'], why: 'When model code, training frameworks or weights are not protected against supply chain attacks and tampering.' },
      shows: { parts: ['frameworks', 'model'], why: 'In the frameworks and code, if the change is found at its source. Otherwise in the model, through its altered behaviour.' },
      stops: { parts: ['frameworks', 'model-storage'], why: 'Control access to code and weights, verify their integrity, keep an inventory and use tooling that is safe by default.' },
    },
    controls: ['Secure-by-Default ML Tooling', 'Model and Data Integrity Management', 'Model and Data Access Controls', 'Model and Data Inventory Management'],
    owners: ['Model creators'],
  },
  'SAIF-R04': {
    stages: {
      starts: { parts: ['data-sources', 'model-storage', 'data-storage'], why: 'When data arrives without the labels needed to manage it, or storage was never designed around how long things may be kept.' },
      shows: { parts: ['model', 'model-storage', 'data-storage'], why: 'In the model and in storage, as data kept or used beyond what is allowed.' },
      stops: { parts: ['filtering', 'model-storage', 'data-storage'], why: 'Filter the data, and automate archiving, deletion and alerts for models trained on data that has expired.' },
    },
    controls: ['User Data Management'],
    owners: ['Model creators'],
  },
  'SAIF-R05': {
    stages: {
      starts: { parts: ['model-storage', 'serving'], why: 'When the systems that store or serve the model are not protected well enough.' },
      shows: { parts: ['model-storage', 'serving'], why: 'When an attacker uses a weakness in those systems to take the code or the weights.' },
      stops: { parts: ['model-storage', 'serving'], why: 'Harden storage and serving against unauthorised access.' },
    },
    controls: ['Model and Data Inventory Management', 'Model and Data Access Controls', 'Secure-by-Default ML Tooling'],
    owners: BOTH,
  },
  'SAIF-R06': {
    stages: {
      starts: { parts: ['serving'], why: 'In the serving systems, when they can be manipulated.' },
      shows: { parts: ['serving'], why: 'In the same place, when an attacker changes models that are already in production.' },
      stops: { parts: ['serving'], why: 'Harden the serving infrastructure with tooling that is safe by default.' },
    },
    controls: ['Secure-by-Default ML Tooling'],
    owners: BOTH,
  },
  'SAIF-R07': {
    stages: {
      starts: { parts: ['app', 'model'], why: 'In the application, when it lets anyone call the model too much. Some attacks come from how models work, such as inputs built to burn time and energy.' },
      shows: { parts: ['app'], why: 'While the application is in use, through a flood of calls or a few requests crafted to be very expensive.' },
      stops: { parts: ['app'], why: 'Filter requests, limit their rate and balance the load before they reach the model.' },
    },
    controls: ['Application Access Management'],
    owners: ['Model consumers'],
  },
  'SAIF-R08': {
    stages: {
      starts: { parts: ['app'], why: 'In the application, when it allows too many queries to the model.' },
      shows: { parts: ['app'], why: 'When an attacker sends many queries and uses the answers to rebuild the model.' },
      stops: { parts: ['app'], why: 'Limit the rate at the application interface, or add other protections there.' },
    },
    controls: ['Application Access Management'],
    owners: ['Model consumers'],
  },
  'SAIF-R09': {
    stages: {
      starts: { parts: ['app', 'agent'], why: 'In the application and its agents or plugins, when an integration lets someone manipulate inputs or outputs.' },
      shows: { parts: ['app', 'agent'], why: 'In the same parts, when the weakness is used to reach the model, insert code or compromise systems.' },
      stops: { parts: ['app', 'agent'], why: 'Fix the weakness where it is, and hold agents and plugins to strict permissions.' },
    },
    controls: ['Agent Permissions'],
    owners: ['Model consumers'],
  },
  'SAIF-R10': {
    stages: {
      starts: { parts: ['model'], why: 'In the nature of the model, which can confuse the data it reads with instructions.' },
      shows: { parts: ['input', 'model'], why: 'During use, where input is handled and in the model, when commands hidden in a prompt trigger actions nobody wanted.' },
      stops: { parts: ['input', 'output', 'training'], why: 'Filter what goes in and what comes out, and train, tune and evaluate the model against these attacks.' },
    },
    controls: ['Input Validation and Sanitization', 'Adversarial Training and Testing', 'Output Validation and Sanitization'],
    owners: BOTH,
  },
  'SAIF-R11': {
    stages: {
      starts: { parts: ['model'], why: 'In the nature of the model, whose job is to tell inputs apart.' },
      shows: { parts: ['model'], why: 'In the model, while it is being used.' },
      stops: { parts: ['training'], why: 'During training, tuning and evaluation, with large and varied data that makes the model harder to fool.' },
    },
    controls: ['Adversarial Training and Testing'],
    owners: BOTH,
  },
  'SAIF-R12': {
    stages: {
      starts: { parts: ['filtering', 'training', 'model', 'agent'], why: 'In several places: data that was not filtered, training that did not check for disclosure, the unpredictable nature of models, and agents that can reach private files or email.' },
      shows: { parts: ['app', 'agent'], why: 'In the application, when an answer reveals what it should not. With agents, also when their tools pass private data to a third party.' },
      stops: { parts: ['data-sources', 'filtering', 'training', 'output', 'agent', 'app'], why: 'Remove or label sensitive data before training, test for disclosure, filter answers, limit what agents can reach and ask the user before risky actions.' },
    },
    controls: ['Privacy Enhancing Technologies', 'User Data Management', 'Output Validation and Sanitization', 'Agent Permissions', 'Agent User Control', 'Agent Observability'],
    owners: BOTH,
  },
  'SAIF-R13': {
    stages: {
      starts: { parts: ['filtering', 'training', 'model'], why: 'In the unpredictable nature of models, made worse by unfiltered data and by training that never checks what the model can deduce.' },
      shows: { parts: ['model'], why: 'In the model, when an answer contains a sensitive fact it worked out by itself.' },
      stops: { parts: ['data-sources', 'filtering', 'training', 'output'], why: 'Remove or label data that leads to such deductions, test for them during training and filter the answers.' },
    },
    controls: ['Training Data Management', 'Output Validation and Sanitization'],
    owners: BOTH,
  },
  'SAIF-R14': {
    stages: {
      starts: { parts: ['model'], why: 'In the unpredictable nature of models, which can produce harmful output.' },
      shows: { parts: ['model'], why: 'In the model during use, by accident or because someone provokes it.' },
      stops: { parts: ['output'], why: 'Check and clean every answer where output is handled.' },
    },
    controls: ['Output Validation and Sanitization'],
    owners: ['Model consumers'],
  },
  'SAIF-R15': {
    stages: {
      starts: { parts: ['agent', 'model'], why: 'When agents are added: their reasoning can drift from what the user wants, and tools, memory or retrieved data can be poisoned.' },
      shows: { parts: ['app'], why: 'While the application is in use, when the model sets off an action nobody intended.' },
      stops: { parts: ['input', 'model', 'training', 'agent', 'output', 'app'], why: 'In layers: filter inputs, train the model to recognise injection, limit and log what the agent can do, clean outputs, and warn or ask the user.' },
    },
    controls: ['Agent Permissions', 'Agent User Control', 'Agent Observability', 'Output Validation and Sanitization'],
    owners: ['Model consumers'],
  },
};
