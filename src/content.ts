export const profile = {
  name: 'Ali Hassan Khan',
  role: 'AI & Software Engineer',
  introduction: "I’m a final-year Computer Science student at FAST-NUCES, working across AI systems, software engineering and machine learning research. I’m interested in building intelligent systems and understanding how they work beneath the surface.",
  email: 'alihassan.khann1@gmail.com',
  github: 'https://github.com/ali-hassann-khan',
  linkedin: 'https://www.linkedin.com/in/ali-hassan10/',
  cv: '/Ali-Hassan-Khan-CV.pdf',
};

export type Link = { label: string; href: string };
export type Project = {
  slug: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  status: string;
  links: Link[];
  diagram: string[];
  image?: { src: string; alt: string; caption: string };
  detail: string;
};

const repository = (name: string): Link => ({ label: 'GitHub', href: `https://github.com/ali-hassann-khan/${name}` });

export const projects: Project[] = [
  {
    slug: 'ataraxia', name: 'Ataraxia', category: 'Recommendation systems',
    description: 'A multimodal short-video recommendation system combining semantic and affective video understanding, vector representations, personalized ranking and a mobile application.',
    tags: ['Multimodal AI', 'FastAPI', 'React Native', 'Preference modelling'],
    status: 'Active final-year project · Research prototype',
    links: [repository('Ataraxia')],
    diagram: ['Video & transcript', 'Semantic + affect signals', 'Vector catalogue', 'Recommendation API', 'Mobile feed'],
    detail: 'The repository brings together video annotation, dense text embeddings, a PostgreSQL/pgvector catalogue, preference onboarding and a mobile application. The components support ongoing research into personalized ranking.',
  },
  {
    slug: 'cacherlm', name: 'CacheRLM', category: 'Inference systems',
    description: 'An experimental testbed for recursive language models, prefix-cache reuse and recursive execution with local vLLM inference.',
    tags: ['RLMs', 'vLLM', 'KV cache'],
    status: 'Research & engineering experiment', links: [repository('cacherlm')],
    diagram: ['Root model', 'REPL', 'Child call', 'vLLM'],
    detail: 'Builds on the upstream RLM package to investigate child-response dataflow, execution reliability and stock prefix-cache measurements. Adaptive cache management is a research objective.',
  },
  {
    slug: 'swarmfl', name: 'SwarmFL', category: 'Distributed AI',
    description: 'An experimental open-source framework for cost-aware consultation and collaboration between independently managed specialist models.',
    tags: ['Federated learning', 'Flower', 'Python'],
    status: 'Open source · ICCII 2026 accepted paper',
    links: [repository('SwarmFL'), { label: 'PyPI', href: 'https://pypi.org/project/swarmfl/' }, { label: 'Docs', href: 'https://swarmfl.readthedocs.io/en/latest/' }],
    diagram: ['Specialists', 'Consultation', 'Fusion'],
    detail: 'Maintained with Saad Bin Ather and Muhammad Saif. The framework uses Flower for federated collaboration, consultation and dynamic prediction fusion.',
  },
  {
    slug: 'italix', name: 'ITALIX.ai', category: 'Local AI infrastructure',
    description: 'A local-first AI gateway for engineering workloads, controlled model adaptation, evaluation-gated deployment and model routing.',
    tags: ['MLX', 'LoRA', 'Model routing'],
    status: 'Collaborative prototype', links: [repository('italix.ai')],
    diagram: ['Feedback', 'MLX LoRA', 'Evaluation', 'Routing'],
    detail: 'Original project by Saad Bin Ather. I contributed to the model-learning pipeline, hybrid triage, multi-model inference and dataset audit tooling. Adapters remain experimental and savings are unmeasured.',
  },
  {
    slug: 'causalperturb', name: 'CausalPerturb-Bench', category: 'Computational biology',
    description: 'A benchmark investigating whether causal graph structures improve gene-expression response prediction for unseen genetic perturbations.',
    tags: ['GNNs', 'Causal discovery', 'PyTorch'],
    status: 'Experimental evaluation', links: [repository('CausalPerturb-Bench')],
    diagram: ['Held-out targets', 'Graph / controls', 'Paired evaluation'],
    detail: 'The project adds split preparation, graph discovery, graph and graph-free predictors, and evaluation to upstream SCCVAE (Liu, Zhang and Uhler) and GEARS (Roohani, Huang and Leskovec). Development evidence remains inconclusive.',
  },
  {
    slug: 'escape-city', name: 'Evolving Escape City', category: 'Interactive AI simulation',
    description: 'An interactive stealth simulation with procedurally generated environments and AI agents that navigate, search, coordinate and pursue the player.',
    tags: ['A*', 'Genetic algorithms', 'Behaviour trees', 'React'],
    status: 'Interactive engineering project', links: [repository('AI-Stealth-Game')],
    diagram: ['City generation', 'Perception', 'Agent decisions', 'Pathfinding'],
    image: { src: '/projects/escape-city.jpg', alt: 'Actual gameplay in debug mode showing city blocks, guard patrol paths, vision cones, the player and keycard', caption: 'Gameplay capture · debug view' },
    detail: 'A browser-based simulation combining search, a custom game loop, agent coordination and genetic-algorithm adaptation across rounds.',
  },
];

export type Publication = {
  title: string;
  authors: string[];
  venue: string;
  status: 'Published' | 'Accepted' | 'Submitted';
  detail?: string;
  links: Link[];
};

export const publications: Publication[] = [
  {
    title: 'Do Language Models Feel the Sentiment? Investigating Emotion Vectors',
    authors: ['Ali Hassan Khan', 'Saad Bin Ather', 'Muhammad Saif', 'Maryam Bashir', 'Hajra Waheed'],
    venue: 'ExplAI 2026 · 2nd Workshop on Advanced AI in Explainability and Ethics for the Sustainable Development Goals',
    status: 'Published', detail: 'CEUR Workshop Proceedings, vol. 4346, pp. 299–314 · 1 December 2026',
    links: [{ label: 'Paper', href: 'https://ceur-ws.org/Vol-4346/paper21.pdf' }, { label: 'Preprint', href: 'https://arxiv.org/abs/2611.13744' }],
  },
  {
    title: 'SwarmFL: An Empirical Study of Cost-Aware Specialist Collaboration with Flower',
    authors: ['Muhammad Saif', 'Ali Hassan Khan', 'Saad Bin Ather', 'Manzer Abbas', 'Hajra Waheed', 'Shahzaib Hussain', 'Ghayas Shahid', 'Burhan Shehzad'],
    venue: '2026 International Conference on Computing, Intelligence and Innovation (ICCII 2026)',
    status: 'Accepted', links: [repository('SwarmFL')],
  },
  {
    title: 'A Hybrid Hierarchical 1D-CNN–BiLSTM Framework for Extractive Summarization of Biomedical and Clinical Text',
    authors: ['Saad Bin Ather', 'Muhammad Saif', 'Ali Hassan Khan', 'Manzer Abbas', 'Hajra Waheed'],
    venue: '2026 International Conference on Frontiers of Information Technology (FIT 2026)',
    status: 'Accepted', links: [],
  },
];

export const experience = [
  { role: 'Associate AI Engineer', organization: 'Punjab Information Technology Board (PITB)', date: 'Jun 2026 — Present', description: 'Developing AI-assisted applications, voice interactions, and model evaluation workflows.' },
  { role: 'Research Assistant', organization: 'FAST-NUCES', date: 'Aug 2026 — Present', description: 'Investigating language model representations and reliability, alongside efficient small language models and on-device inference.' },
  { role: 'Teaching Assistant', organization: 'FAST-NUCES', date: 'Aug 2025 — Present', description: 'Supporting Data Analysis and Algorithms through labs, assessments and project mentoring.' },
  { role: 'Full Stack Developer Intern', organization: 'XpertSpot Systems', date: 'Jun — Aug 2025', description: 'Built full-stack applications using React, Node.js, Express, MongoDB and REST APIs.' },
];

export const education = {
  degree: 'BS Computer Science', institution: 'FAST-NUCES, Lahore',
  date: '2023 — 2027', graduation: 'Expected June 2027', cgpa: '3.43/4.00',
  honors: ['Fall 2024', 'Spring 2025', 'Fall 2025'],
};
