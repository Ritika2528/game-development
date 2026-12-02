/* ==========================================================================
   G0291 - CONSTRUCTION SITE SIMULATOR
   Game Data: Characters, Workers, Materials, Machines, 4 Levels, Events, Badges
   ========================================================================== */

const GAME_DATA = {
  characters: [
    {
      id: 'rex',
      iconKey: 'charRex',
      name: 'Rex "Hardhat" Vance',
      perkId: 'speed',
      perkText: '+15% Faster Crew Work',
      bio: 'A fearless leader who keeps every hammer swinging in rhythm!'
    },
    {
      id: 'maya',
      iconKey: 'charMaya',
      name: 'Maya "Blueprint" Lin',
      perkId: 'budget',
      perkText: '+12% Starting Budget',
      bio: 'Master planner who squeezes maximum quality from every dollar.'
    },
    {
      id: 'barnaby',
      iconKey: 'charBarnaby',
      name: 'Barnaby "Gear" Cole',
      perkId: 'machine',
      perkText: '+25% Machine Power & Fast Repair',
      bio: 'Can fix a grumpy concrete mixer with one wrench tap!'
    },
    {
      id: 'sunny',
      iconKey: 'charSunny',
      name: 'Sunny "Zero-Waste" Cruz',
      perkId: 'score',
      perkText: '+15% Bonus Score Multiplier',
      bio: 'Turns eco-smart building into record-breaking medal runs.'
    }
  ],

  materials: {
    cement: { id: 'cement', name: 'Cement', iconKey: 'cement', unitCost: 22, color: '#90a4ae' },
    sand: { id: 'sand', name: 'Sand', iconKey: 'sand', unitCost: 14, color: '#ffd54f' },
    bricks: { id: 'bricks', name: 'Bricks', iconKey: 'bricks', unitCost: 18, color: '#e57373' },
    steel: { id: 'steel', name: 'Steel', iconKey: 'steel', unitCost: 35, color: '#64b5f6' }
  },

  workers: {
    excavator_crew: {
      id: 'excavator_crew',
      name: 'Digger Dan',
      role: 'Foundation Crew',
      specialty: 'foundation',
      iconKey: 'wExcavator',
      hireCost: 120,
      speedBoost: 1.5,
      quote: '"Dirt today, dream house tomorrow!"'
    },
    bricklayer: {
      id: 'bricklayer',
      name: 'BrickBoss Bob',
      role: 'Master Bricklayer',
      specialty: 'walls',
      iconKey: 'wBrick',
      hireCost: 150,
      speedBoost: 1.7,
      quote: '"Every brick straight as a laser!"'
    },
    helper: {
      id: 'helper',
      name: 'Zippy Pip',
      role: 'Site Helper',
      specialty: 'any',
      iconKey: 'wHelper',
      hireCost: 95,
      speedBoost: 1.25,
      quote: '"Need mortar? I am already running!"'
    },
    steel_fixer: {
      id: 'steel_fixer',
      name: 'Steel Clara',
      role: 'Steel & Rebar Pro',
      specialty: 'steel',
      iconKey: 'wSteel',
      hireCost: 165,
      speedBoost: 1.75,
      quote: '"Strong bones make strong buildings!"'
    },
    roofer: {
      id: 'roofer',
      name: 'Skyline Sam',
      role: 'Roof Specialist',
      specialty: 'roof',
      iconKey: 'wRoofer',
      hireCost: 180,
      speedBoost: 1.85,
      quote: '"Best view in town up here!"'
    },
    finisher: {
      id: 'finisher',
      name: 'Sparky Mia',
      role: 'Dream Finisher',
      specialty: 'finish',
      iconKey: 'wFinisher',
      hireCost: 190,
      speedBoost: 1.9,
      quote: '"Making this skyline shine!"'
    }
  },

  machines: {
    crane: {
      id: 'crane',
      name: 'Tower Crane',
      iconKey: 'crane',
      operateCost: 45,
      repairCost: 60,
      effectText: 'Lifts heavy steel & speeds ALL zones +45%!',
      duration: 14
    },
    mixer: {
      id: 'mixer',
      name: 'Concrete Mixer',
      iconKey: 'mixer',
      operateCost: 35,
      repairCost: 50,
      effectText: 'Pours rapid concrete (+35% progress & +3 Cement)!',
      duration: 12
    },
    truck: {
      id: 'truck',
      name: 'Dump Truck',
      iconKey: 'truck',
      operateCost: 40,
      repairCost: 55,
      effectText: 'Delivers bonus Sand, Bricks & Steel straight to stock!',
      duration: 10
    }
  },

  levels: [
    {
      id: 1,
      title: 'Build Your Foundation',
      shortName: 'Foundation',
      difficulty: 'Easy',
      themeClass: 'level-theme-1',
      cardTheme: 'theme-1',
      iconKey: 'lvl1',
      bgLabel: 'Morning Blueprint Yard',
      description: 'Explore the site, hire foundation workers, and drag Cement, Sand, Bricks & Steel to pour a rock-solid base!',
      timeLimit: 135,
      budget: 1100,
      initialInventory: { cement: 14, sand: 14, bricks: 10, steel: 8 },
      availableWorkers: ['excavator_crew', 'steel_fixer', 'helper'],
      availableMachines: [],
      bonusChallenge: {
        id: 'no_waste',
        text: 'Zero Waste: Do not over-deliver materials to any zone!',
        rewardScore: 350,
        rewardCoins: 90
      },
      hints: [
        'Start by hiring Digger Dan or Steel Clara in the Crew panel, then click a Foundation Zone to assign them!',
        'Use the "Exact" batch button in the Materials panel so you drop the exact needed materials with zero waste.',
        'All 3 foundation zones (Excavation, Steel Rebar Grid, Main Concrete Pad) must reach 100% before the timer ends!'
      ],
      zones: [
        {
          id: 'z1_trench',
          name: 'Excavation & Footing',
          iconKey: 'lvl1',
          specialty: 'foundation',
          requiredMaterials: { sand: 6, bricks: 5 },
          workNeeded: 100
        },
        {
          id: 'z1_rebar',
          name: 'Steel Rebar Grid',
          iconKey: 'steel',
          specialty: 'steel',
          requiredMaterials: { steel: 6, cement: 4 },
          workNeeded: 100
        },
        {
          id: 'z1_slab',
          name: 'Main Concrete Pad',
          iconKey: 'cement',
          specialty: 'foundation',
          requiredMaterials: { cement: 8, sand: 6 },
          workNeeded: 100
        }
      ]
    },
    {
      id: 2,
      title: 'Build the Walls',
      shortName: 'Walls',
      difficulty: 'Easy - Medium',
      themeClass: 'level-theme-2',
      cardTheme: 'theme-2',
      iconKey: 'lvl2',
      bgLabel: 'Sunny Framing Site',
      description: 'Assign bricklayers & helpers across 3 wall sections, watch worker stamina, and race the deadline!',
      timeLimit: 145,
      budget: 1350,
      initialInventory: { cement: 12, sand: 10, bricks: 22, steel: 4 },
      availableWorkers: ['bricklayer', 'helper', 'steel_fixer'],
      availableMachines: [],
      bonusChallenge: {
        id: 'time_left_35',
        text: 'Speed Builder: Finish with 35+ seconds remaining!',
        rewardScore: 350,
        rewardCoins: 110
      },
      hints: [
        'BrickBoss Bob builds walls super fast! Assign him to a wall and move him once that wall hits 100%.',
        'Workers get tired over time (check their stamina bar). Click the Rest/Coffee Boost button when stamina drops!',
        'If you run low on Bricks or Cement, switch to the Supply Shop tab to buy extra stock.'
      ],
      zones: [
        {
          id: 'z2_west',
          name: 'West Brick Wall',
          iconKey: 'bricks',
          specialty: 'walls',
          requiredMaterials: { bricks: 8, cement: 5, sand: 4 },
          workNeeded: 110
        },
        {
          id: 'z2_front',
          name: 'Front Entrance Wall',
          iconKey: 'lvl2',
          specialty: 'walls',
          requiredMaterials: { bricks: 10, cement: 5, steel: 4 },
          workNeeded: 120
        },
        {
          id: 'z2_east',
          name: 'East Support Wall',
          iconKey: 'bricks',
          specialty: 'walls',
          requiredMaterials: { bricks: 8, cement: 4, sand: 4 },
          workNeeded: 110
        }
      ]
    },
    {
      id: 3,
      title: 'Roof & Machine Management',
      shortName: 'Roof & Machines',
      difficulty: 'Medium',
      themeClass: 'level-theme-3',
      cardTheme: 'theme-3',
      iconKey: 'lvl3',
      bgLabel: 'Afternoon High-Rise Deck',
      description: 'Operate the Tower Crane, Concrete Mixer & Dump Truck! Repair sudden breakdowns and seal the roof!',
      timeLimit: 155,
      budget: 1650,
      initialInventory: { cement: 10, sand: 8, bricks: 8, steel: 14 },
      availableWorkers: ['roofer', 'steel_fixer', 'helper', 'bricklayer'],
      availableMachines: ['crane', 'mixer', 'truck'],
      bonusChallenge: {
        id: 'operate_all_machines',
        text: 'Machine Maestro: Operate all 3 machines at least once!',
        rewardScore: 400,
        rewardCoins: 130
      },
      hints: [
        'Open the Machines tab! Click "Operate" on the Crane to boost all roof work by 45%!',
        'Use the Dump Truck to haul free Sand, Bricks & Steel instead of buying everything from the shop.',
        'When a machine sparks and shows BROKEN, click "Repair" immediately (or click the machine on the site canvas)!'
      ],
      zones: [
        {
          id: 'z3_truss',
          name: 'Steel Roof Trusses',
          iconKey: 'steel',
          specialty: 'steel',
          requiredMaterials: { steel: 10, cement: 4 },
          workNeeded: 125
        },
        {
          id: 'z3_deck',
          name: 'Concrete Roof Deck',
          iconKey: 'cement',
          specialty: 'roof',
          requiredMaterials: { cement: 9, sand: 6, steel: 5 },
          workNeeded: 130
        },
        {
          id: 'z3_tiles',
          name: 'Shingles & Solar Trim',
          iconKey: 'lvl3',
          specialty: 'roof',
          requiredMaterials: { bricks: 8, steel: 4 },
          workNeeded: 120
        }
      ]
    },
    {
      id: 4,
      title: 'Complete the Dream Building',
      shortName: 'Dream Building',
      difficulty: 'Medium - Hard',
      themeClass: 'level-theme-4',
      cardTheme: 'theme-4',
      iconKey: 'lvl4',
      bgLabel: 'Sunset Grand Cityscape',
      description: 'The grand finale! Manage all crew, machines, tight budgets, and surprise storms to finish the Dream Building!',
      timeLimit: 175,
      budget: 2000,
      initialInventory: { cement: 12, sand: 10, bricks: 12, steel: 12 },
      availableWorkers: ['excavator_crew', 'bricklayer', 'steel_fixer', 'roofer', 'finisher', 'helper'],
      availableMachines: ['crane', 'mixer', 'truck'],
      bonusChallenge: {
        id: 'budget_saver_400',
        text: 'Budget Boss: Finish with $400+ remaining in your budget!',
        rewardScore: 500,
        rewardCoins: 180
      },
      hints: [
        'Keep at least $400 unspent to hit the Budget Boss bonus - rely on your Dump Truck & Concrete Mixer for extra stock!',
        'Respond quickly to orange Surprise Event banners at the top of the site to avoid delays or earn bonus coins.',
        'Assign Sparky Mia to the Glass Facade & Eco Plaza for massive finishing speed!'
      ],
      zones: [
        {
          id: 'z4_facade',
          name: 'Glass & Brick Facade',
          iconKey: 'lvl4',
          specialty: 'finish',
          requiredMaterials: { bricks: 10, steel: 7, cement: 6 },
          workNeeded: 135
        },
        {
          id: 'z4_penthouse',
          name: 'Skyline Spire & Roof',
          iconKey: 'star',
          specialty: 'roof',
          requiredMaterials: { steel: 9, cement: 6 },
          workNeeded: 140
        },
        {
          id: 'z4_plaza',
          name: 'Fountain & Eco Plaza',
          iconKey: 'sand',
          specialty: 'finish',
          requiredMaterials: { sand: 8, bricks: 6, cement: 5 },
          workNeeded: 125
        }
      ]
    }
  ],

  surpriseEvents: [
    {
      id: 'flash_sale',
      iconKey: 'truck',
      title: 'Flash Supply Delivery!',
      desc: 'Local depot dropped bonus bricks & cement!',
      actionText: 'Claim +4 Bricks & +3 Cement',
      type: 'good',
      effect: { addMat: { bricks: 4, cement: 3 }, score: 100 }
    },
    {
      id: 'rain_shower',
      iconKey: 'warn',
      title: 'Sudden Rain Squall!',
      desc: 'Cover the fresh cement quickly to prevent quality loss!',
      actionText: 'Deploy Tarp (-$45)',
      type: 'challenge',
      cost: 45,
      penaltyScore: -80,
      rewardScore: 110
    },
    {
      id: 'vip_inspector',
      iconKey: 'check',
      title: 'Surprise Safety Inspector!',
      desc: 'Show off your helmet-wearing crew for an instant safety bonus!',
      actionText: 'Pass Inspection!',
      type: 'good',
      effect: { coins: 60, score: 140 }
    },
    {
      id: 'coffee_truck',
      iconKey: 'bolt',
      title: 'Snack & Coffee Cart Arrived!',
      desc: 'Treat your crew to refresh everyone stamina to 100%!',
      actionText: 'Treat Crew (-$35)',
      type: 'choice',
      cost: 35,
      effect: { restoreAllStamina: true, score: 90 }
    },
    {
      id: 'wind_gust',
      iconKey: 'warn',
      title: 'Strong Wind Gust!',
      desc: 'Secure loose scaffolding right away to keep progress rolling!',
      actionText: 'Secure Bolts!',
      type: 'challenge',
      cost: 0,
      penaltyScore: -70,
      rewardScore: 95
    }
  ],

  achievements: [
    { id: 'first_hire', iconKey: 'helmet', title: 'First Hire', desc: 'Hire your very first construction worker.' },
    { id: 'foundation_done', iconKey: 'lvl1', title: 'Solid Ground', desc: 'Complete Level 1: Build Your Foundation.' },
    { id: 'walls_done', iconKey: 'lvl2', title: 'Wall Master', desc: 'Complete Level 2: Build the Walls.' },
    { id: 'roof_done', iconKey: 'lvl3', title: 'Skyline Rigger', desc: 'Complete Level 3: Roof & Machine Management.' },
    { id: 'dream_done', iconKey: 'lvl4', title: 'Dream Architect', desc: 'Complete Level 4: Complete the Dream Building.' },
    { id: 'zero_waste', iconKey: 'check', title: 'Zero Waste Hero', desc: 'Finish a level without wasting any materials.' },
    { id: 'speed_demon', iconKey: 'bolt', title: 'Speed Foreman', desc: 'Finish any level with 40+ seconds left on the clock.' },
    { id: 'mechanic_pro', iconKey: 'wrench', title: 'Master Mechanic', desc: 'Repair a broken construction machine during work.' },
    { id: 'diamond_rank', iconKey: 'diamond', title: 'Diamond Manager', desc: 'Earn a Diamond Medal (2,500+ pts) on any level.' },
    { id: 'budget_king', iconKey: 'cash', title: 'Budget Boss', desc: 'Complete a level with $400+ unspent budget.' }
  ],

  defaultLeaderboard: [
    { name: 'Master Maya', iconKey: 'charMaya', score: 9420, medalKey: 'diamond' },
    { name: 'Hardhat Rex', iconKey: 'charRex', score: 8150, medalKey: 'gold' },
    { name: 'Steel Clara', iconKey: 'wSteel', score: 6890, medalKey: 'gold' },
    { name: 'Zippy Pip', iconKey: 'wHelper', score: 5400, medalKey: 'silver' }
  ]
};
