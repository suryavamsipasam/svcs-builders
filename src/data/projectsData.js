// Sri Venkateswara Constructions - Real Brochure & Company Master Data

export const SVCS_COMPANY_INFO = {
  name: 'Sri Venkateswara Constructions',
  brandShort: 'SVCS BUILDERS',
  tagline: 'Discover The Commitment On Excellence, Luxury & Quality',
  subTagline: 'Builders & Developers • Luxury Living • Addanki',
  managingPartner: 'Builders & Developers',
  phone: '+91 99668 57625',
  phoneSecondary: '+91 99496 77625',
  phoneDisplay: '9966857625, 9949677625',
  whatsapp: '919966857625',
  whatsappDisplay: '+91 99668 57625',
  email: 'contact@svcsconstructions.com',
  address: 'Nagulapadu Road, Near Excise Police Station, Addanki, Andhra Pradesh',
  landmark: 'Near Excise Police Station, Nagulapadu Road',
  cityLabel: 'Addanki • Nagulapadu Road',
  workingHoursWeekday: 'Mon – Sat: 9:00 AM – 7:30 PM',
  workingHoursSunday: 'Sunday: 10:00 AM – 5:00 PM',
  experienceYears: '15+',
  projectsCompleted: '24+',
  happyFamilies: '1,800+',
  deliveredSqft: '3.8M+',
  reraRegistration: 'Builders & Developers • Addanki',

  // 40/60 Partnership Specifications
  partnership: {
    model: '40% / 60% Revenue & Area Sharing',
    landownerShare: '40%',
    developerShare: '60%',
    developerCommitment: '100% Investment in Approvals, Architecture, Materials, Construction & Marketing',
    minimumLandSize: '300 Sq. Yards to 10+ Acres',
    idealLocations: 'Addanki, Prakasam District & Prime Growth Corridors in AP',
  },
};

export const PROJECTS_DATA = [
  {
    id: 'svcs-royal-residency',
    title: "SVC's Royal Residency",
    subtitle: '2 & 3 BHK Luxury Residential Apartments',
    location: 'Nagulapadu Road, Near Excise Police Station, Addanki',
    city: 'Addanki',
    mapLocation: {
      address: 'Nagulapadu Road, Near Excise Police Station, Addanki, Andhra Pradesh',
      landmark: "Near Excise Police Station • 40' Wide Approach Road",
      // TODO: add the exact site pin (open Google Maps, long-press the site,
      // copy the two numbers) so directions and the map point to the plot.
      latitude: null,
      longitude: null,
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Nagulapadu+Road+Addanki+Andhra+Pradesh',
      nearbyLandmarks: [
        { name: "40' Wide Approach Road", distance: 'Direct Frontage' },
        { name: 'Excise Police Station', distance: 'Near Site' },
        { name: 'Sri Nagar Colony', distance: '2 mins' },
        { name: 'Addanki Town Center', distance: '5 mins' },
      ],
    },
    price: 'Contact for Price',
    priceNum: 0,
    priceFull: 'Contact for Price*',
    priceNote: 'Registration, GST at extra cost to be borne by the purchaser',
    status: 'Ongoing',
    category: 'Apartments',
    featured: true,
    progressPercent: 75,
    badgeText: "40' Wide Road • Addanki",
    reraId: "40' Wide Road • Addanki",
    possession: 'Contact Office',
    totalTowers: 1,
    totalFloors: 'Stilt + 5 Floors',
    totalUnits: 35,
    openSpace: '809.68 Sft Tot-Lot',
    bhkTypes: ['2 BHK (1164 Sft)', '3 BHK (1632 & 1641 Sft)'],
    heroImage: '/images/royal-residency/02-exterior-elevation.jpg',

    // TODO: put the brochure PDF in public/brochures/ and set e.g.
    // '/brochures/royal-residency.pdf'. While null, the button asks for it on WhatsApp.
    brochurePdfUrl: null,

    // Price & EMI calculator. While pricePerSqft is null, visitors type a rate
    // themselves and see an "Ask current rate" button.
    pricing: {
      pricePerSqft: null,
      defaultDownPaymentPercent: 20,
      defaultInterestRate: 8.5,
      defaultTenureYears: 20,
    },

    // Flat availability chart. Flat numbers are <floor><unit>, e.g. 101 = Floor 1, Unit 1.
    // IMPORTANT: update `statuses` before launch – any flat not listed shows as Available.
    // Example: statuses: { '101': 'sold', '203': 'booked' }
    unitInventory: {
      floors: 5,
      unitsPerFloor: 7,
      lastUpdated: null, // e.g. '19 Dec 2026'
      // Which floor plan each unit position uses (from the typical floor plan)
      unitPlanMap: {
        1: 'royal-1641-sft',
        2: 'royal-1641-sft',
        3: 'royal-1641-sft',
        4: 'royal-1632-sft',
        5: 'royal-1164-sft',
        6: 'royal-1164-sft',
        7: 'royal-1632-sft',
      },
      statuses: {},
    },

    // Dated site photos for the Site Progress tab. Put images in
    // public/images/royal-residency/progress/ and list them newest first:
    // { image: '/images/royal-residency/progress/2026-12-15.jpg', date: '15 Dec 2026', caption: '5th floor slab' }
    progressPhotos: [],

    images: [
      '/images/royal-residency/02-exterior-elevation.jpg',
      '/images/royal-residency/01-cover.jpg',
      '/images/royal-residency/03-typical-floor-plan.jpg',
      '/images/royal-residency/04-car-parking.jpg',
      '/images/royal-residency/05-specifications-map.jpg',
    ],
    brochurePages: [
      {
        key: 'exterior',
        title: '3D Exterior Elevation',
        subtitle: 'Stilt + 5 Floors Architectural Front View',
        image: '/images/royal-residency/02-exterior-elevation.jpg',
      },
      {
        key: 'cover',
        title: 'Official Brochure Cover',
        subtitle: 'Discover The Commitment On Excellence, Luxury & Quality',
        image: '/images/royal-residency/01-cover.jpg',
      },
      {
        key: 'floor-plan',
        title: 'Typical Floor Plan',
        subtitle: "7 Units/Floor • 1164, 1632 & 1641 Sft • 7' Wide Corridor • Tot-Lot 809.68 Sft",
        image: '/images/royal-residency/03-typical-floor-plan.jpg',
      },
      {
        key: 'car-parking',
        title: 'Car Parking Plan',
        subtitle: "40' Wide Road • 3 Entry Gates • Watchman Room 10'0\"x10'0\" • 2 Lifts (5'x6')",
        image: '/images/royal-residency/04-car-parking.jpg',
      },
      {
        key: 'specifications-map',
        title: 'Specifications & Location Map',
        subtitle: '14 Standard Specifications & Addanki Nagulapadu Road Site Map',
        image: '/images/royal-residency/05-specifications-map.jpg',
      },
    ],
    about:
      "SVC's Royal Residency by Sri Venkateswara Constructions is a thoughtfully planned Stilt + 5 Floors apartment community on 40' Wide Nagulapadu Road in Addanki. Featuring 7 spacious flats per floor (1164, 1632 & 1641 Sft), a 7' wide corridor, 809.68 Sft Tot-Lot open area, 2 ARD passenger lifts, and ample stilt car parking with 3 entry gates.",
    specifications: [
      { label: 'Structure', val: 'R.C.C Framed Structure.' },
      { label: 'Walls', val: 'Outside 9 inch wall and interior with 4 ½ thick weight red brick.' },
      { label: 'Plastering', val: 'Two Coats of Plastering with sponge finish both internal & external walls.' },
      { label: 'Main Doors', val: 'Indian BT with Polish.' },
      { label: 'Internal Doors', val: 'Frames: WPVC Shutters. WPVC doors along with necessary Hardware and painted.' },
      { label: 'Windows', val: 'UPVC windows with glass and mesh with safety iron grills (3 racks).' },
      { label: 'Kitchen', val: 'Black granite stone platform and SS sink with dado in glazed tiles to a Height of 4 feet.' },
      { label: 'Toilets', val: 'Taps Parryware and Cera.' },
      { label: 'Flooring', val: 'Vitrified tiles GVT 2X4, Granite in common area.' },
      { label: 'Water Supply', val: 'Bore water for general purpose via sump and overhead tank; provision for Gundlakamma water supply for drinking purpose.' },
      { label: 'Electrification', val: 'Polycab wires and Legrand switches.' },
      { label: 'Painting', val: 'Inner wall 2 coat wall care, Birla wall putty for outside structure (Asian Paints in Royal Shine).' },
      { label: 'Lift', val: 'Lift of 6 passengers capacity of standard make with ARD (2 Lifts).' },
      { label: 'Generator', val: 'Back up power through Generator for Lift, Motor and Common area lighting.' },
    ],
    floorPlans: [
      {
        id: 'royal-1641-sft',
        bhk: '3 BHK • 1641 Sft',
        name: '3 BHK Premium (Units 1, 2 & 3)',
        facing: "Facing 40' Wide Road",
        sqft: 1641,
        unitNumbers: 'Units 1, 2 & 3',
        dimensions: {
          livingRoom: "20'0\" x 13'6\" (Living/Dining)",
          masterBedroom: "15'3\" x 14'8\"",
          bedroom2: "12'0\" x 11'3\"",
          bedroom3: "12'0\" x 10'4\"",
          kitchen: "13'8\" x 13'6\" + Utility 5'11\" x 7'2\"",
          balcony: "14'0\" x 4'8\"",
          toilets: "5'10\" x 4'0\" (2 Nos) & 3'6\" x 6'0\"",
        },
      },
      {
        id: 'royal-1632-sft',
        bhk: '3 BHK • 1632 Sft',
        name: '3 BHK Corner Suite with Pooja (Units 4 & 7)',
        facing: "7' Wide Corridor Access",
        sqft: 1632,
        unitNumbers: 'Units 4 & 7',
        dimensions: {
          livingRoom: "14'0\" x 28'6\" (Living & Dining)",
          masterBedroom: "13'2\" x 13'10\"",
          bedroom2: "12'0\" x 10'0\" (C.Bed Room)",
          bedroom3: "12'0\" x 10'0\" (G.Bed Room)",
          kitchen: "9'3\" x 9'6\" + Pooja + Wo.Wash 4'0\" x 9'8\"",
          balcony: "12'5\" x 4'8\"",
          toilets: "8'6\" x 4'4\", 8'6\" x 3'6\" & 3'0\" x 4'0\"",
        },
      },
      {
        id: 'royal-1164-sft',
        bhk: '2 BHK • 1164 Sft',
        name: '2 BHK Smart Residence (Units 5 & 6)',
        facing: "7' Wide Corridor Access",
        sqft: 1164,
        unitNumbers: 'Units 5 & 6',
        dimensions: {
          livingRoom: "15'10\" x 13'3\"",
          masterBedroom: "11'6\" x 13'3\"",
          bedroom2: "10'3\" x 11'5\"",
          kitchen: "11'9\" x 14'11\" (Kitchen/Dining) + Utility 5'5\" x 6'7\"",
          balcony: "10'8\" x 4'8\"",
          toilets: "5'0\" x 6'0\" & 5'0\" x 7'0\"",
        },
      },
    ],
    drawings: [
      {
        title: 'Typical Floor Plan (Units 1–7)',
        type: '1164, 1632 & 1641 Sft Layouts',
        pages: 'Brochure Sheet 3',
        image: '/images/royal-residency/03-typical-floor-plan.jpg',
      },
      {
        title: 'Stilt Car Parking Layout',
        type: "40' Wide Road • 3 Gates • 2 Lifts",
        pages: 'Brochure Sheet 4',
        image: '/images/royal-residency/04-car-parking.jpg',
      },
      {
        title: 'Specifications & Addanki Site Map',
        type: 'Nagulapadu Road Location Map',
        pages: 'Brochure Sheet 5',
        image: '/images/royal-residency/05-specifications-map.jpg',
      },
    ],
    amenities: [
      { name: 'Stilt Car Parking', desc: "Dedicated covered stilt parking with 3 entry gates from 40' Wide Road" },
      { name: '2 Passenger Lifts (5\'x6\')', desc: 'Two 6-passenger standard lifts with ARD emergency safety' },
      { name: 'Generator Power Backup', desc: 'Backup power for Lift, Motor and Common area lighting' },
      { name: 'Tot-Lot Open Area', desc: 'Dedicated 809.68 Sft open tot-lot play/recreation space' },
      { name: 'Watchman Room & Security', desc: "10'0\" x 10'0\" watchman room with attached 5'6\" x 3'6\" toilet" },
      { name: 'Gundlakamma Water Provision', desc: 'Bore water via sump & overhead tank + Gundlakamma drinking water provision' },
    ],
    constructionProgress: [
      { title: 'Brochure, Floor Plans & Stilt Parking Design', status: 'Completed', percent: 100, date: 'Finalized' },
      { title: 'R.C.C Framed Structure & Brick Masonry', status: 'In Progress', percent: 75, date: 'Active' },
      { title: 'Plastering, GVT 2x4 Flooring & Finishes', status: 'Upcoming', percent: 30, date: 'In Schedule' },
    ],
  },
];
