export const TRACKS = [
  {
    id: "ai",
    title: "Artificial Intelligence",
    tagline: "Unlocking Artificial Consciousness",
    description: "Delve into the realm of neural architectures, generative models, and autonomous intelligence systems shaping the future.",
    color: "#00f0ff", // Neon Cyan
    details: ["Neural Networks", "Generative AI", "Computer Vision", "Reinforcement Learning"]
  },
  {
    id: "robotics",
    title: "Robotics & Cybernetics",
    tagline: "Forging the Physical-Digital Bridge",
    description: "Witness the convergence of kinetic control, machine intelligence, and advanced sensory feedback in physical automation.",
    color: "#bd00ff", // Neon Purple
    details: ["Autonomous Drones", "Kinematic Chains", "Haptic Systems", "Human-Robot Coexistence"]
  },
  {
    id: "cybersec",
    title: "Cyber Security & Cryptography",
    tagline: "Securing the Decentralized Frontier",
    description: "Explore quantum-resistant cryptography, threat mitigation protocols, and autonomous network defense systems.",
    color: "#ff007a", // Neon Pink/Magenta
    details: ["Zero Trust Architecture", "Quantum Cryptography", "Adversarial Threat Detection", "Web3 Security"]
  },
  {
    id: "biotech",
    title: "Bio-Digital Engineering",
    tagline: "Reprogramming Organic Systems",
    description: "Discover the interface of biological computing, genetic sequence modeling, and synthetic neural scaffolds.",
    color: "#39ff14", // Neon Green
    details: ["DNA Computing", "Neural Interfaces", "Bioinformatics", "Synthetic Organisms"]
  }
];

export const EVENTS = [
  {
    id: "hackathon",
    trackId: "ai",
    title: "Synapse Hackathon",
    tagline: "48-Hour Autonomous AI Build",
    description: "Assemble your squad, train models locally, and deploy autonomous agents capable of collaborative multi-agent problem solving.",
    prize: "$10,000 Pool",
    date: "Oct 12-14, 2026",
    limit: "Max 4 per team"
  },
  {
    id: "robowars",
    trackId: "robotics",
    title: "Iron Core: RoboWars",
    tagline: "Heavyweight Kinetic Combat",
    description: "Custom mechanical titans collide in a high-voltage arena. Complete autonomous navigation and manual override categories.",
    prize: "$15,000 Pool",
    date: "Oct 13, 2026",
    limit: "Open registration"
  },
  {
    id: "ctf",
    trackId: "cybersec",
    title: "NetShield: CTF",
    tagline: "Attack & Defend Quantum Arena",
    description: "Crack custom algorithms, bypass biometric models, and capture the flags in an adversarial hybrid network sandbox.",
    prize: "$8,000 Pool",
    date: "Oct 12, 2026",
    limit: "Solo or Duo"
  },
  {
    id: "biohybrid",
    trackId: "biotech",
    title: "Bio-Synth Challenge",
    tagline: "Bio-Computing Interface Design",
    description: "Design virtual interfaces mapping electrical neural signal patterns to machine executable actions. Starter kits provided.",
    prize: "$12,000 Pool",
    date: "Oct 14, 2026",
    limit: "Max 3 per team"
  }
];

export const TIMELINE = [
  {
    time: "09:00 AM",
    title: "Nexus Initialization",
    subtitle: "Opening Ceremony",
    description: "Keynote on Neural Interfaces and the kick-off of Neuralis 2026."
  },
  {
    time: "11:30 AM",
    title: "Hackathon Start",
    subtitle: "Synapse Hackathon",
    description: "Release of API endpoints, compute credits, and evaluation environments."
  },
  {
    time: "02:00 PM",
    title: "Arena Prep",
    subtitle: "Iron Core RoboWars Scrimmage",
    description: "Safety checks, weight verification, and arena telemetry testing."
  },
  {
    time: "05:00 PM",
    title: "Cyber Combat Base",
    subtitle: "CTF Briefing",
    description: "Release of initial sandbox access vectors and verification keys."
  },
  {
    time: "09:00 PM",
    title: "Midnight Node",
    subtitle: "Developer Pitstop",
    description: "Live synth sets, lightning developer talks, and model checkpoints."
  }
];
