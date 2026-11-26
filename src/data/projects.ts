import type { CaseStudy, EnvironmentPreset, ProjectCategory, StudioLocation } from '../types';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'WebGL & 3D',
  'AI & Interactive',
  'Brand & Entertainment',
  'Installations',
  'AR / VR',
];

export const ENVIRONMENTS: EnvironmentPreset[] = [
  {
    id: 1,
    code: '01',
    name: 'ABYSSAL TEAL & GOLD',
    subtitle: 'Chrome Sculptural Orb // Volumetric Gold Trails',
    bgHex: '#05090D',
    fogHex: '#09191F',
    primaryHex: '#2DD4BF',
    secondaryHex: '#E5C17B',
    accentHex: '#A970FF',
    wireframe: false,
    latticeMode: false,
  },
  {
    id: 2,
    code: '02',
    name: 'OBSIDIAN VIOLET',
    subtitle: 'Refractive Wireframe Core // Ultraviolet Resonance',
    bgHex: '#0B0B0B',
    fogHex: '#130C1E',
    primaryHex: '#A970FF',
    secondaryHex: '#E5C17B',
    accentHex: '#2DD4BF',
    wireframe: true,
    latticeMode: false,
  },
  {
    id: 3,
    code: '03',
    name: 'HYPER-CYAN MATRIX',
    subtitle: 'Nodal Lattice Architecture // Electric Telemetry',
    bgHex: '#040A12',
    fogHex: '#061524',
    primaryHex: '#00E5FF',
    secondaryHex: '#2DD4BF',
    accentHex: '#A970FF',
    wireframe: true,
    latticeMode: true,
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'cyera-ai-guardian',
    title: 'Cyera AI Guardian',
    client: 'Cyera',
    year: '2026',
    categories: ['AI & Interactive', 'WebGL & 3D'],
    awards: ['Awwwards SOTD', 'Developer Award'],
    summary:
      'Real-time 3D neural defense visualization translating enterprise data-security telemetry into an interactive cosmic threat shield.',
    challenge:
      'Enterprise data security often feels abstract and invisible. Cyera needed a flagship digital experience capable of showing how their AI engine classifies, protects, and heals billions of sensitive cloud records in real time without relying on static diagrams.',
    solution:
      'We engineered a GPU-driven neural defense sphere inside our Dreamwave Engine. Each luminous filament reacts to simulated anomaly waves, letting executives orbit, inspect, and neutralize live threat vectors at a steady 60fps across desktop and mobile.',
    techStack: ['WebGL', 'Custom GLSL', 'Dreamwave Engine', 'Spatial Audio'],
    metrics: [
      { label: 'Frame Stability', value: '60 FPS', context: 'Sustained across 48K GPU particles' },
      { label: 'Avg. Session Depth', value: '4m 42s', context: '3.4× enterprise benchmark' },
      { label: 'Enterprise Demos', value: '+184%', context: 'Quarter following launch' },
    ],
    gallery: [
      {
        title: 'Neural Threat Shield',
        caption: 'Procedural geodesic lattice deflecting live telemetry anomalies in custom GLSL.',
        variant: 0,
      },
      {
        title: 'Data Classification Core',
        caption: 'Real-time volumetric rings isolating sensitive cloud clusters by risk tier.',
        variant: 1,
      },
      {
        title: 'Autonomous Containment',
        caption: 'Interactive scrub timeline visualizing zero-latency incident isolation.',
        variant: 2,
      },
    ],
    palette: ['#07131D', '#00E5FF', '#A970FF'],
    liveUrlLabel: 'guardian.cyera.io',
    moodKeywords: ['ai', 'security', 'tech', 'neural', 'data', 'cyber', 'shield', 'futuristic'],
  },
  {
    slug: 'santioni-spirits',
    title: 'Santioni Spirits',
    client: 'Santioni',
    year: '2026',
    categories: ['WebGL & 3D', 'Brand & Entertainment'],
    awards: ['Awwwards SOTM (Oct 2026)', 'Developer Award'],
    summary:
      'Sensual, high-craft botanical spirit flagship featuring fluid refraction shaders, atmospheric fog, and tactile bottle exploration.',
    challenge:
      'Santioni set out to launch an ultra-luxury Italian botanical aperitivo online while preserving the warmth, glassware caustics, and ritual of an evening lounge in Milan.',
    solution:
      'Using custom physical glass refraction shaders, volumetric mist layers, and subtle spatial foley, we sculpted an interactive bottle showcase where scroll momentum pours golden liquid light through faceted crystal.',
    techStack: ['WebGL', 'Refraction GLSL', 'Dreamwave Engine', 'PBR Materials'],
    metrics: [
      { label: 'Recognition', value: 'SOTM', context: 'Awwwards Site of the Month Oct 2026' },
      { label: 'Bottle Interactions', value: '1.9M', context: 'First 60 days post-launch' },
      { label: 'Flagship Conversion', value: '+68%', context: 'Direct reserve allocations' },
    ],
    gallery: [
      {
        title: 'Crystal Caustics Study',
        caption: 'Real-time light dispersion passing through amber botanical spirits.',
        variant: 0,
      },
      {
        title: 'Botanical Extraction',
        caption: 'Floating suspended citrus peel and alpine herb particle choreography.',
        variant: 1,
      },
      {
        title: 'Velvet Evening Lounge',
        caption: 'Warm golden rim illumination paired with procedural atmospheric fog.',
        variant: 2,
      },
    ],
    palette: ['#181008', '#E5C17B', '#D97736'],
    liveUrlLabel: 'santionispirits.com',
    moodKeywords: ['luxury', 'brand', 'sotm', 'site of the month', 'award', 'craft', 'fluid', 'spirits'],
  },
  {
    slug: 'spotify-wrapped-party',
    title: 'Spotify Wrapped Party',
    client: 'Spotify',
    year: '2026',
    categories: ['Brand & Entertainment', 'AI & Interactive'],
    awards: ['Awwwards SOTD', 'Developer Award'],
    summary:
      'Multiplayer WebGL listening party transforming personal annual audio habits into synchronized kinetic avatars and neon rooms.',
    challenge:
      'Spotify wanted Wrapped to evolve from a solitary recap into a shared cultural celebration where friends could step inside each other’s listening eras simultaneously.',
    solution:
      'We built a low-latency networked WebGL room where every guest’s top genres sculpt their kinetic avatar and color-grade the dancefloor in real time with beat-synced audio shaders.',
    techStack: ['WebGL', 'Multiplayer Sync', 'Web Audio API', 'Generative Shaders'],
    metrics: [
      { label: 'Concurrent Rooms', value: '420K+', context: 'Peak launch week parties' },
      { label: 'Social Shares', value: '14.2M', context: 'Generated avatar reels' },
      { label: 'Party Completion', value: '89%', context: 'Multi-track collaborative sessions' },
    ],
    gallery: [
      {
        title: 'Synchronized Avatar Stage',
        caption: 'Beat-reactive kinetic forms generated directly from listening profiles.',
        variant: 0,
      },
      {
        title: 'Genre Wavelength Tunnel',
        caption: 'Audio-reactive spectrum ribbons pulsing across shared rooms.',
        variant: 1,
      },
      {
        title: 'Encore Snapshot Studio',
        caption: 'Instant high-resolution poster compositor for social sharing.',
        variant: 2,
      },
    ],
    palette: ['#120821', '#A970FF', '#2DD4BF'],
    liveUrlLabel: 'wrappedparty.spotify.com',
    moodKeywords: ['fun', 'music', 'party', 'playful', 'multiplayer', 'social', 'brand', 'ai'],
  },
  {
    slug: 'anduril-industries',
    title: 'Anduril Industries',
    client: 'Anduril',
    year: '2026',
    categories: ['WebGL & 3D', 'AI & Interactive'],
    awards: ['FWA of the Day'],
    summary:
      'Precision aerospace and autonomous systems showcase driven by real-time terrain meshes and tactical HUD choreography.',
    challenge:
      'Communicating autonomous defense systems requires radical clarity, engineering gravitas, and interactive depth that static product brochures cannot achieve.',
    solution:
      'We crafted a high-contrast tactical WebGL viewport featuring real-time elevation topography, autonomous flight-path simulations, and precision monospace telemetry overlays.',
    techStack: ['WebGL', 'Terrain Shaders', 'Custom GLSL', 'Dreamwave Engine'],
    metrics: [
      { label: 'Terrain Fidelity', value: '256K', context: 'Dynamic elevation vertices' },
      { label: 'Load Performance', value: '1.1s', context: 'First interactive frame' },
      { label: 'Engineering Talent', value: '+210%', context: 'Inbound technical applications' },
    ],
    gallery: [
      {
        title: 'Topographic Mesh Sweep',
        caption: 'Real-time LiDAR-inspired contour scanning across arid canyon terrain.',
        variant: 0,
      },
      {
        title: 'Lattice Flight Choreography',
        caption: 'Autonomous multi-agent interception trajectories plotted in 3D space.',
        variant: 1,
      },
      {
        title: 'Optical Sensor Telemetry',
        caption: 'Precision targeting reticle and thermal contrast HUD overlay.',
        variant: 2,
      },
    ],
    palette: ['#070B0E', '#2DD4BF', '#94A3B8'],
    liveUrlLabel: 'anduril.com/lattice',
    moodKeywords: ['tech', 'ai', 'aerospace', 'tactical', 'terrain', 'precision', '3d'],
  },
  {
    slug: 'msi-ai-pc',
    title: 'MSI AI PC',
    client: 'MSI',
    year: '2025',
    categories: ['WebGL & 3D', 'AI & Interactive'],
    awards: ['Awwwards Nominee'],
    summary:
      'Interactive hardware teardown and thermal-flow WebGL demonstrator highlighting next-generation AI silicon architecture.',
    challenge:
      'Hardware specifications rarely convey the visceral engineering beneath a flagship AI workstation chassis. MSI needed users to inspect every thermal chamber and NPU core interactively.',
    solution:
      'We modeled a precision exploded-view hardware showcase with live particle airflow simulations, anisotropic brushed aluminum shaders, and scroll-driven silicon layer reveals.',
    techStack: ['WebGL', 'PBR Anisotropy', 'Fluid Particles', 'Dreamwave Engine'],
    metrics: [
      { label: 'Exploded Layers', value: '14', context: 'Interactive hardware strata' },
      { label: 'Spec Engagement', value: '3.8×', context: 'Longer dwell than standard PDP' },
      { label: 'Global Markets', value: '28', context: 'Localized interactive rollouts' },
    ],
    gallery: [
      {
        title: 'NPU Silicon Architecture',
        caption: 'Micro-etched neural processing pathways illuminated with pulse shaders.',
        variant: 0,
      },
      {
        title: 'Dual-Chamber Thermal Flow',
        caption: 'GPU-simulated airflow streamlines showing real-time cooling efficiency.',
        variant: 1,
      },
      {
        title: 'Chassis Precision Cutaway',
        caption: 'Interactive 360-degree inspection of milled magnesium surfaces.',
        variant: 2,
      },
    ],
    palette: ['#0A0D14', '#00E5FF', '#E5C17B'],
    liveUrlLabel: 'msi.com/ai-pc',
    moodKeywords: ['hardware', 'ai', 'tech', 'silicon', '3d', 'pc', 'thermal'],
  },
  {
    slug: 'google-io',
    title: 'Google I/O World',
    client: 'Google',
    year: '2024',
    categories: ['Brand & Entertainment', 'AR / VR'],
    awards: ['Awwwards SOTD'],
    summary:
      'Persistent multiplayer WebGL festival grounds uniting global developers with live spatial audio stages and mini-games.',
    challenge:
      'Translating the electricity of Shoreline Amphitheatre into an accessible browser-native gathering space for hundreds of thousands of remote developers worldwide.',
    solution:
      'We architected a playful, spatial WebGL adventure campus complete with customizable developer avatars, live keynote amphitheaters, AR photo totems, and collaborative puzzle shrines.',
    techStack: ['WebGL', 'WebXR / AR', 'Spatial Audio', 'Dreamwave Engine'],
    metrics: [
      { label: 'Global Attendees', value: '680K+', context: 'Across 192 countries' },
      { label: 'Mini-Game Plays', value: '3.1M', context: 'Collaborative challenges solved' },
      { label: 'Peak Uptime', value: '99.98%', context: 'Throughout keynote broadcast' },
    ],
    gallery: [
      {
        title: 'Amphitheatre Main Stage',
        caption: 'Synchronized developer crowd avatars gathered around the keynote dome.',
        variant: 0,
      },
      {
        title: 'Spatial Arcade Pavilions',
        caption: 'Interactive code-puzzle beacons scattered across the glowing grounds.',
        variant: 1,
      },
      {
        title: 'AR Companion Portal',
        caption: 'Seamless mobile AR badge unlock bridging desktop and physical space.',
        variant: 2,
      },
    ],
    palette: ['#08141E', '#2DD4BF', '#A970FF'],
    liveUrlLabel: 'io.google/adventure',
    moodKeywords: ['fun', 'playful', 'multiplayer', 'game', 'ar', 'vr', 'festival', 'google'],
  },
  {
    slug: 'welcome-to-hogwarts',
    title: 'Welcome to Hogwarts',
    client: 'Pottermore',
    year: '2023',
    categories: ['WebGL & 3D', 'Brand & Entertainment'],
    awards: ['Awwwards SOTY Nominee'],
    summary:
      'Atmospheric 3D tour of iconic wizarding locations built with volumetric mist, dynamic lighting, and spatial sound.',
    challenge:
      'Fans around the world dreamed of flying over the Scottish Highlands and exploring the castle silhouette directly in a browser without downloading a massive game client.',
    solution:
      'We sculpted a lightweight, atmospheric 3D world with layered volumetric cloud shaders, flickering torchlight emissives, and sweeping spline camera choreography.',
    techStack: ['WebGL', 'Volumetric Fog', 'Spatial Audio', 'Spline Camera'],
    metrics: [
      { label: 'World Explorers', value: '9.4M', context: 'Unique castle journeys' },
      { label: 'Bundle Budget', value: '4.2 MB', context: 'Progressive streamed geometry' },
      { label: 'Recognition', value: 'SOTY Nom', context: 'Awwwards Site of the Year' },
    ],
    gallery: [
      {
        title: 'Highland Twilight Approach',
        caption: 'Volumetric mist rolling across moonlit water and towering spires.',
        variant: 0,
      },
      {
        title: 'Floating Candlelight Hall',
        caption: 'Instanced warm flame emitters reacting to camera drift.',
        variant: 1,
      },
      {
        title: 'Astronomy Tower Vista',
        caption: 'Interactive celestial chart woven into the night sky dome.',
        variant: 2,
      },
    ],
    palette: ['#0B0D17', '#E5C17B', '#60A5FA'],
    liveUrlLabel: 'wizardingworld.com/hogwarts',
    moodKeywords: ['fun', 'magic', 'story', 'world', '3d', 'award', 'entertainment', 'cinematic'],
  },
  {
    slug: 'dreamwave-installation',
    title: 'Dreamwave Spatial Wall',
    client: 'Active Theory Lab',
    year: '2025',
    categories: ['Installations', 'AI & Interactive'],
    awards: ['Featured R&D'],
    summary:
      'Large-scale reactive projection mapping installation translating gallery visitor motion into generative GPU particle architecture.',
    challenge:
      'Bridging browser-born WebGL artistry into physical architectural environments with zero perceptible latency for dozens of simultaneous gallery visitors.',
    solution:
      'Powered by depth-camera tracking and our custom Dreamwave compute pipeline, a 14-meter LED monolith responds to human silhouettes with flowing iridescent ribbons and harmonic resonance.',
    techStack: ['Dreamwave Engine', 'Depth Tracking', 'Compute Shaders', 'Spatial Audio'],
    metrics: [
      { label: 'Display Canvas', value: '14m × 4m', context: '8K real-time LED monolith' },
      { label: 'Motion Latency', value: '< 11ms', context: 'Depth sensor to photon output' },
      { label: 'Exhibition Guests', value: '52,000', context: 'Venice & Amsterdam showcases' },
    ],
    gallery: [
      {
        title: 'Silhouette Ribbon Field',
        caption: 'Real-time human velocity trails rendered as 250K luminous GPU splines.',
        variant: 0,
      },
      {
        title: 'Harmonic Monolith Mode',
        caption: 'Spatial sound transducers synchronized with architectural wave pulses.',
        variant: 1,
      },
      {
        title: 'Gallery Calibration Grid',
        caption: 'Multi-camera depth fusion telemetry ensuring crisp crowd tracking.',
        variant: 2,
      },
    ],
    palette: ['#070A12', '#A970FF', '#00E5FF'],
    liveUrlLabel: 'activetheory.net/lab/dreamwave',
    moodKeywords: ['installation', 'physical', 'gallery', 'exhibition', 'wall', 'projection', 'ai', 'lab'],
  },
];

export const STUDIO_LOCATIONS: StudioLocation[] = [
  {
    id: 'la',
    label: 'LOS ANGELES (HQ)',
    city: 'Venice, California',
    address: '615 Hampton Dr #A311, Venice, CA 90291',
    phone: '+1 310 310 8869',
    timezone: 'America/Los_Angeles',
    coordinates: '33.9936° N, 118.4728° W',
    statusNote: 'Primary Engineering & Creative Direction Studio',
  },
  {
    id: 'ams',
    label: 'AMSTERDAM',
    city: 'Amsterdam, Netherlands',
    address: 'Keizersgracht Creative Hub, 1016 Amsterdam, NL',
    timezone: 'Europe/Amsterdam',
    coordinates: '52.3676° N, 4.9041° E',
    statusNote: 'European Production, Design & Spatial R&D',
  },
];

export const INQUIRY_SCOPES = [
  'WebGL Experience',
  'Brand Campaign',
  'AI Integration',
  'Physical Installation',
  'AR / VR',
];

export const BUDGET_TIERS = ['$30K–$50K', '$50K–$100K', '$100K–$250K', '$250K+'];

export const AI_STARTER_PROMPTS = [
  'Show me a fun project',
  'Have you done AI or tech projects?',
  'Show me physical installations',
  'Which projects won Site of the Month?',
];

export const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    handle: '@active_theory',
    url: 'https://instagram.com/active_theory',
    previewNote: 'Behind-the-scenes GLSL shader experiments, studio reels, and Venice/Amsterdam drops.',
  },
  {
    name: 'X / Twitter',
    handle: '@active_theory',
    url: 'https://x.com/active_theory',
    previewNote: 'Dreamwave Engine releases, WebGL breakthroughs, and project launch threads.',
  },
  {
    name: 'GitHub',
    handle: 'github.com/active-theory',
    url: 'https://github.com/active-theory',
    previewNote: 'Open-source WebGL utilities, shader snippets, and creative technology tooling.',
  },
  {
    name: 'Awwwards',
    handle: 'Active Theory Studio',
    url: 'https://www.awwwards.com/activetheory/',
    previewNote: 'Studio of the Year honoree — 30+ SOTD, Developer Awards, and Site of the Month wins.',
  },
];
