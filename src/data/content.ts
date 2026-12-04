export interface NavItem {
  label: string;
  href: string;
}

export interface HeroStage {
  id: string;
  index: string;
  label: string;
  eyebrow?: string;
  headline: string;
  supporting: string;
  range: [number, number];
}

export interface DesignCharacteristic {
  id: string;
  title: string;
  description: string;
}

export interface EngineeringHotspot {
  id: string;
  name: string;
  category: string;
  x: number; // Percentage 0-100 across 16:9 E2 frame
  y: number; // Percentage 0-100 across 16:9 E2 frame
  purpose: string;
}

export interface EngineeringFeature {
  number: string;
  title: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Experience', href: '#experience' },
  { label: 'Design', href: '#design' },
  { label: 'Engineering', href: '#engineering' },
  { label: 'Vision', href: '#vision' },
];

export const HERO_STAGES: HeroStage[] = [
  {
    id: 'wake',
    index: '01',
    label: 'The Wake',
    eyebrow: 'NOCTIS',
    headline: 'Beyond the tracks.',
    supporting: 'A new vision for the future of railway mobility.',
    range: [0, 0.22],
  },
  {
    id: 'departure',
    index: '02',
    label: 'The Departure',
    headline: 'Motion. Reimagined.',
    supporting: 'A journey shaped by precision, purpose and progress.',
    range: [0.22, 0.48],
  },
  {
    id: 'corridor',
    index: '03',
    label: 'The Corridor',
    headline: 'Engineered to move forward.',
    supporting: 'Every detail designed around the experience of movement.',
    range: [0.48, 0.74],
  },
  {
    id: 'overlook',
    index: '04',
    label: 'The Overlook',
    headline: 'The future is on track.',
    supporting: 'Precision electric rail, composed for the city ahead.',
    range: [0.74, 1.0],
  },
];

export const DESIGN_CHARACTERISTICS: DesignCharacteristic[] = [
  {
    id: 'aerodynamic-exterior',
    title: 'Aerodynamic exterior',
    description:
      'A tapered forward nose cone and flush surface transitions guide airflow cleanly across the entire body shell.',
  },
  {
    id: 'streamlined-profile',
    title: 'Streamlined body profile',
    description:
      'Continuous longitudinal contours unify the cab, passenger saloon, and roof modules into one cohesive silhouette.',
  },
  {
    id: 'lighting-signature',
    title: 'Integrated lighting signature',
    description:
      'Full-width forward illumination and a crisp signal-red rear light bar establish unmistakable visual presence.',
  },
  {
    id: 'panoramic-windows',
    title: 'Panoramic passenger windows',
    description:
      'Flush dark-tinted side glazing spans the passenger bay, framing uninterrupted views along elevated and urban routes.',
  },
  {
    id: 'passenger-cabin',
    title: 'Modern passenger cabin',
    description:
      'Warm ambient interior illumination reveals an uncluttered seating layout crafted for calm, contemporary rail travel.',
  },
  {
    id: 'precision-exterior',
    title: 'Precision-engineered exterior',
    description:
      'Tight panel tolerances, recessed boarding doors, and shrouded bogie skirts minimize visual and acoustic disruption.',
  },
];

export const ENGINEERING_HOTSPOTS: EngineeringHotspot[] = [
  {
    id: 'roof-assemblies',
    name: 'Roof assemblies',
    category: 'Upper Architecture',
    x: 44,
    y: 15,
    purpose:
      'Low-profile roof pods house climate-control air handling and thermal exchange units while maintaining a clean aerodynamic crown.',
  },
  {
    id: 'passenger-windows',
    name: 'Passenger windows',
    category: 'Cabin Glazing',
    x: 34,
    y: 31,
    purpose:
      'Continuous structural window bands integrate dark acoustic glazing with warm interior perimeter lighting.',
  },
  {
    id: 'aerodynamic-panels',
    name: 'Aerodynamic exterior panels',
    category: 'Body Shell',
    x: 81,
    y: 36,
    purpose:
      'Contoured outer body panels and the swept forward nose fairing enclose the cab structure and direct airflow smoothly along the flanks.',
  },
  {
    id: 'passenger-doors',
    name: 'Passenger doors',
    category: 'Boarding Interface',
    x: 24,
    y: 48,
    purpose:
      'Wide sliding bi-parting doors sit flush with the exterior skin when closed and open cleanly to support rapid station boarding.',
  },
  {
    id: 'interior-seating',
    name: 'Interior seating',
    category: 'Saloon Architecture',
    x: 40,
    y: 47,
    purpose:
      'Rows of contoured passenger seats are mounted to an integrated cabin floor deck beneath warm overhead illumination.',
  },
  {
    id: 'suspension-components',
    name: 'Suspension components',
    category: 'Ride Dynamics',
    x: 54,
    y: 63,
    purpose:
      'Primary coil springs and vertical damping assemblies isolate the passenger carbody from rail irregularities for composed ride quality.',
  },
  {
    id: 'underfloor-equipment',
    name: 'Underfloor electrical and energy equipment',
    category: 'Energy Storage & Power',
    x: 35,
    y: 74,
    purpose:
      'A flat modular underfloor enclosure carries traction energy storage and power electronics connected via shielded high-voltage conduits.',
  },
  {
    id: 'bogie-assemblies',
    name: 'Axles and bogie assemblies',
    category: 'Running Gear',
    x: 51,
    y: 75,
    purpose:
      'Structural bogie frames carry the wheelsets, suspension interfaces, and traction hardware beneath both ends of the coach.',
  },
  {
    id: 'traction-motors',
    name: 'Electric traction motors',
    category: 'Propulsion',
    x: 61,
    y: 77,
    purpose:
      'Compact electric traction motors convert stored electrical energy into smooth, quiet torque delivered directly to the driven axles.',
  },
  {
    id: 'braking-assemblies',
    name: 'Braking assemblies',
    category: 'Deceleration',
    x: 68,
    y: 79,
    purpose:
      'Axle-mounted brake discs and caliper units work alongside regenerative electric braking for controlled, reliable stopping.',
  },
  {
    id: 'steel-wheels',
    name: 'Steel railway wheels',
    category: 'Rail Contact',
    x: 76,
    y: 81,
    purpose:
      'Precision-machined flanged steel railway wheels guide the bogie safely along standard steel rails with low rolling resistance.',
  },
];

export const ENGINEERING_FEATURES: EngineeringFeature[] = [
  {
    number: '01',
    title: 'Electric Propulsion',
    description:
      'Explore the role of electric traction systems in modern railway mobility.',
  },
  {
    number: '02',
    title: 'Aerodynamic Design',
    description:
      'A streamlined exterior designed around the principles of efficient movement.',
  },
  {
    number: '03',
    title: 'Passenger Experience',
    description:
      'A modern interior concept focused on comfort, space and contemporary design.',
  },
  {
    number: '04',
    title: 'Railway Engineering',
    description:
      'An integrated approach to mechanical, electrical and structural railway systems.',
  },
];
