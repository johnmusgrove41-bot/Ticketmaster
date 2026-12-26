/* ==========================================================================
   TICKETMASTER UI REPLICA — EVENT DATA & SEAT MAP CATALOG
   ========================================================================== */

const TICKET_DATA = {
  categories: [
    {
      name: "Concerts",
      countLabel: "420+ Live Shows",
      image: "assets/images/concert-stadium.jpg"
    },
    {
      name: "Sports",
      countLabel: "185+ Games & Matches",
      image: "assets/images/basketball-arena.jpg"
    },
    {
      name: "Arts & Theater",
      countLabel: "130+ Broadway & Tours",
      image: "assets/images/theater-broadway.jpg"
    },
    {
      name: "Family",
      countLabel: "75+ Arena Spectacles",
      image: "assets/images/family-cirque.jpg"
    }
  ],

  cities: [
    { name: "New York, NY", count: "482 events", image: "assets/images/city-ny.jpg" },
    { name: "Los Angeles, CA", count: "419 events", image: "assets/images/city-la.jpg" },
    { name: "Chicago, IL", count: "264 events", image: "assets/images/city-chicago.jpg" },
    { name: "Austin, TX", count: "198 events", image: "assets/images/city-austin.jpg" },
    { name: "Las Vegas, NV", count: "312 events", image: "assets/images/city-vegas.jpg" },
    { name: "London, UK", count: "356 events", image: "assets/images/city-london.jpg" }
  ],

  events: [
    {
      id: "evt-nova-tour",
      title: "NOVA: Eclipse Stadium World Tour",
      subtitle: "With Special Guest The Midnight Pulse — Full 360° Production",
      category: "Concerts",
      city: "New York, NY",
      venue: "MetLife Stadium",
      venueType: "stadium",
      dateISO: "2027-01-16",
      dateDisplay: "SAT • JAN 16",
      timeDisplay: "7:30 PM",
      dateBucket: "month",
      badge: "PRESALE HAPPENING NOW",
      badgeType: "presale",
      trending: true,
      featured: true,
      image: "assets/images/concert-stadium.jpg",
      listings: [
        { id: "l1", section: "FLOOR A", row: "4", seats: "11-16", price: 345, type: "platinum", perk: "Front Stage Pit Access" },
        { id: "l2", section: "FLOOR B", row: "12", seats: "5-10", price: 245, type: "standard", perk: "Clear Sightline" },
        { id: "l3", section: "112", row: "F", seats: "1-6", price: 189, type: "standard", perk: "Lower Sideline • Aisle" },
        { id: "l4", section: "114", row: "K", seats: "8-14", price: 210, type: "resale", perk: "Verified Fan Resale" },
        { id: "l5", section: "126", row: "D", seats: "3-8", price: 175, type: "standard", perk: "Lower Bowl" },
        { id: "l6", section: "212", row: "B", seats: "4-9", price: 142, type: "resale", perk: "Club Level Lounge" },
        { id: "l7", section: "226", row: "E", seats: "1-6", price: 135, type: "standard", perk: "Club Mezzanine" },
        { id: "l8", section: "314", row: "H", seats: "10-16", price: 89, type: "standard", perk: "Upper Bowl Value" },
        { id: "l9", section: "326", row: "M", seats: "2-8", price: 79, type: "resale", perk: "Lowest Price" }
      ]
    },
    {
      id: "evt-nba-rivals",
      title: "New York Knicks vs. Boston Celtics",
      subtitle: "Eastern Conference Prime-Time Showdown",
      category: "Sports",
      city: "New York, NY",
      venue: "Madison Square Garden",
      venueType: "arena",
      dateISO: "2027-01-02",
      dateDisplay: "SAT • JAN 02",
      timeDisplay: "8:00 PM",
      dateBucket: "weekend",
      badge: "LOW TICKETS",
      badgeType: "low",
      trending: true,
      featured: true,
      image: "assets/images/basketball-arena.jpg",
      listings: [
        { id: "k1", section: "FLOOR", row: "2", seats: "3-6", price: 580, type: "platinum", perk: "Courtside VIP Lounge" },
        { id: "k2", section: "104", row: "8", seats: "1-6", price: 295, type: "resale", perk: "Center Court Lower" },
        { id: "k3", section: "108", row: "14", seats: "5-10", price: 235, type: "standard", perk: "Lower Bowl Corner" },
        { id: "k4", section: "116", row: "11", seats: "2-8", price: 265, type: "resale", perk: "Behind Visitor Bench" },
        { id: "k5", section: "204", row: "3", seats: "9-14", price: 168, type: "standard", perk: "Chase Bridge View" },
        { id: "k6", section: "210", row: "7", seats: "1-6", price: 152, type: "standard", perk: "Mid-Court Sideline" },
        { id: "k7", section: "304", row: "5", seats: "4-10", price: 112, type: "resale", perk: "Upper Center" },
        { id: "k8", section: "312", row: "9", seats: "1-6", price: 96, type: "standard", perk: "Mobile SafeTix" }
      ]
    },
    {
      id: "evt-solaris-fest",
      title: "Solaris Desert Music & Arts Festival",
      subtitle: "3-Day General Admission & VIP Passes • 60+ Global Artists",
      category: "Concerts",
      city: "Los Angeles, CA",
      venue: "Rose Bowl Festival Grounds",
      venueType: "stadium",
      dateISO: "2027-06-18",
      dateDisplay: "FRI • JUN 18",
      timeDisplay: "2:00 PM",
      
      dateBucket: "summer",
      badge: "TRENDING",
      badgeType: "hot",
      trending: true,
      featured: true,
      image: "assets/images/festival-stage.jpg",
      listings: [
        { id: "f1", section: "FLOOR A", row: "GA", seats: "1-6", price: 399, type: "platinum", perk: "3-Day VIP Viewing Deck" },
        { id: "f2", section: "FLOOR B", row: "GA", seats: "1-6", price: 249, type: "standard", perk: "3-Day Field GA" },
        { id: "f3", section: "112", row: "C", seats: "4-10", price: 185, type: "standard", perk: "Reserved Lower Bowl" },
        { id: "f4", section: "126", row: "J", seats: "1-6", price: 179, type: "resale", perk: "Verified Fan Resale" },
        { id: "f5", section: "212", row: "A", seats: "2-8", price: 155, type: "standard", perk: "Shaded Club Terrace" },
        { id: "f6", section: "314", row: "F", seats: "5-12", price: 119, type: "standard", perk: "Festival Pass" }
      ]
    },
    {
      id: "evt-broadway-gilded",
      title: "The Gilded Crown — Broadway Musical",
      subtitle: "Winner of 7 Tony Awards • Original Cast Engagement",
      category: "Arts & Theater",
      city: "New York, NY",
      venue: "Imperial Grand Theatre",
      venueType: "theater",
      dateISO: "2027-01-03",
      dateDisplay: "SUN • JAN 03",
      timeDisplay: "3:00 PM",
      dateBucket: "weekend",
      badge: "VERIFIED",
      badgeType: "",
      trending: true,
      featured: true,
      image: "assets/images/theater-broadway.jpg",
      listings: [
        { id: "t1", section: "ORCH C", row: "D", seats: "101-106", price: 289, type: "platinum", perk: "Prime Center Orchestra" },
        { id: "t2", section: "ORCH L", row: "H", seats: "1-6", price: 199, type: "standard", perk: "Aisle Access" },
        { id: "t3", section: "ORCH R", row: "K", seats: "2-8", price: 189, type: "resale", perk: "Full Stage Sightline" },
        { id: "t4", section: "MEZZ C", row: "B", seats: "105-110", price: 165, type: "standard", perk: "Front Mezzanine" },
        { id: "t5", section: "MEZZ L", row: "E", seats: "3-8", price: 138, type: "standard", perk: "Elevated Clear View" },
        { id: "t6", section: "BALC C", row: "C", seats: "101-106", price: 94, type: "standard", perk: "Best Value" },
        { id: "t7", section: "BALC R", row: "F", seats: "4-9", price: 79, type: "resale", perk: "Mobile Entry" }
      ]
    },
    {
      id: "evt-cyber-pulse",
      title: "KINETIC: Prism Laser Arena Experience",
      subtitle: "Exclusive 4-Night Residency with Live Modular Synth Orchestra",
      category: "Concerts",
      city: "Las Vegas, NV",
      venue: "T-Mobile Arena",
      venueType: "arena",
      dateISO: "2027-01-09",
      dateDisplay: "SAT • JAN 09",
      timeDisplay: "9:30 PM",
      dateBucket: "week",
      badge: "PRESALE",
      badgeType: "presale",
      trending: true,
      featured: false,
      image: "assets/images/electronic-arena.jpg",
      listings: [
        { id: "e1", section: "FLOOR", row: "GA", seats: "1-6", price: 195, type: "standard", perk: "Standing Dance Floor" },
        { id: "e2", section: "104", row: "E", seats: "5-10", price: 165, type: "platinum", perk: "Optimal Laser Sightline" },
        { id: "e3", section: "108", row: "M", seats: "2-8", price: 135, type: "standard", perk: "Lower Bowl" },
        { id: "e4", section: "204", row: "C", seats: "1-6", price: 110, type: "resale", perk: "Verified Resale" },
        { id: "e5", section: "304", row: "G", seats: "4-10", price: 74, type: "standard", perk: "Upper Level" }
      ]
    },
    {
      id: "evt-nfl-sunday",
      title: "Chicago Bears vs. Green Bay Packers",
      subtitle: "Sunday Night Rivalry Clash Under the Lights",
      category: "Sports",
      city: "Chicago, IL",
      venue: "Soldier Field",
      venueType: "stadium",
      dateISO: "2027-01-03",
      dateDisplay: "SUN • JAN 03",
      timeDisplay: "7:20 PM",
      dateBucket: "weekend",
      badge: "LOW TICKETS",
      badgeType: "low",
      trending: true,
      featured: false,
      image: "assets/images/football-stadium.jpg",
      listings: [
        { id: "n1", section: "112", row: "5", seats: "1-6", price: 320, type: "platinum", perk: "50-Yard Line Lower" },
        { id: "n2", section: "114", row: "12", seats: "4-10", price: 255, type: "resale", perk: "Home Sideline" },
        { id: "n3", section: "126", row: "9", seats: "2-8", price: 215, type: "standard", perk: "Endzone Action" },
        { id: "n4", section: "212", row: "4", seats: "7-12", price: 240, type: "standard", perk: "United Club Heated Indoor" },
        { id: "n5", section: "314", row: "10", seats: "1-6", price: 138, type: "resale", perk: "Upper Sideline" },
        { id: "n6", section: "326", row: "14", seats: "3-8", price: 118, type: "standard", perk: "Verified Mobile Pass" }
      ]
    },
    {
      id: "evt-comedy-nights",
      title: "Marcus Vance: Unfiltered World Tour",
      subtitle: "Brand-New Hour Recorded Live for Global Streaming Special",
      category: "Comedy",
      city: "Austin, TX",
      venue: "Paramount Theatre Austin",
      venueType: "theater",
      dateISO: "2027-01-08",
      dateDisplay: "FRI • JAN 08",
      timeDisplay: "8:00 PM",
      dateBucket: "week",
      badge: "TRENDING",
      badgeType: "hot",
      trending: true,
      featured: false,
      image: "assets/images/comedy-club.jpg",
      listings: [
        { id: "c1", section: "ORCH C", row: "C", seats: "10-16", price: 145, type: "platinum", perk: "Front 3 Rows" },
        { id: "c2", section: "ORCH L", row: "G", seats: "1-6", price: 98, type: "standard", perk: "Main Floor" },
        { id: "c3", section: "MEZZ C", row: "A", seats: "4-9", price: 85, type: "standard", perk: "Front Mezzanine" },
        { id: "c4", section: "BALC C", row: "D", seats: "2-8", price: 58, type: "resale", perk: "Great Value" }
      ]
    },
    {
      id: "evt-cirque-aether",
      title: "Cirque Lumière: Aether Odyssey",
      subtitle: "Gravity-Defying Acrobatic Arena Spectacle for All Ages",
      category: "Family",
      city: "Los Angeles, CA",
      venue: "Crypto.com Arena",
      venueType: "arena",
      dateISO: "2027-01-17",
      dateDisplay: "SUN • JAN 17",
      timeDisplay: "2:00 PM",
      dateBucket: "month",
      badge: "FAMILY 4-PACK",
      badgeType: "presale",
      trending: true,
      featured: false,
      image: "assets/images/family-cirque.jpg",
      listings: [
        { id: "a1", section: "FLOOR", row: "3", seats: "1-6", price: 175, type: "platinum", perk: "Ringside Immersive View" },
        { id: "a2", section: "104", row: "6", seats: "4-10", price: 129, type: "standard", perk: "Lower Center Bowl" },
        { id: "a3", section: "116", row: "10", seats: "2-8", price: 115, type: "standard", perk: "Family Favorite Section" },
        { id: "a4", section: "204", row: "2", seats: "1-6", price: 89, type: "standard", perk: "Elevated Panoramic View" },
        { id: "a5", section: "304", row: "4", seats: "5-10", price: 62, type: "standard", perk: "Family Value Tier" }
      ]
    },
    {
      id: "evt-london-symphony",
      title: "Midnight Vinyl: Live Orchestra & Indie Sessions",
      subtitle: "60-Piece Philharmonic Reimagining Modern Rock Anthems",
      category: "Concerts",
      city: "London, UK",
      venue: "The O2 Arena",
      venueType: "arena",
      dateISO: "2027-01-23",
      dateDisplay: "SAT • JAN 23",
      timeDisplay: "7:30 PM",
      dateBucket: "month",
      badge: "VERIFIED",
      badgeType: "",
      trending: false,
      featured: false,
      image: "assets/images/symphony-arena.jpg",
      listings: [
        { id: "o1", section: "FLOOR", row: "7", seats: "3-8", price: 160, type: "standard", perk: "Seated Floor" },
        { id: "o2", section: "104", row: "F", seats: "1-6", price: 125, type: "standard", perk: "Lower Tier Acoustic Sweet Spot" },
        { id: "o3", section: "210", row: "B", seats: "5-10", price: 95, type: "resale", perk: "Verified Fan Resale" },
        { id: "o4", section: "312", row: "E", seats: "2-8", price: 68, type: "standard", perk: "Upper Bowl" }
      ]
    },
    {
      id: "evt-miami-heat",
      title: "Miami Heat vs. Los Angeles Lakers",
      subtitle: "Coast-to-Coast Interconference Marquee Matchup",
      category: "Sports",
      city: "Miami, FL",
      venue: "Kaseya Center",
      venueType: "arena",
      dateISO: "2027-01-15",
      dateDisplay: "FRI • JAN 15",
      timeDisplay: "7:30 PM",
      dateBucket: "month",
      badge: "LOW TICKETS",
      badgeType: "low",
      trending: false,
      featured: false,
      image: "assets/images/basketball-miami.jpg",
      listings: [
        { id: "m1", section: "FLOOR", row: "1", seats: "2-5", price: 620, type: "platinum", perk: "Courtside Hospitality" },
        { id: "m2", section: "104", row: "9", seats: "4-9", price: 245, type: "resale", perk: "Lower Center" },
        { id: "m3", section: "108", row: "15", seats: "1-6", price: 190, type: "standard", perk: "Lower Bowl" },
        { id: "m4", section: "204", row: "5", seats: "3-8", price: 132, type: "standard", perk: "Club Level" },
        { id: "m5", section: "304", row: "8", seats: "1-6", price: 88, type: "resale", perk: "Upper Center" }
      ]
    },
    {
      id: "evt-velvet-opera",
      title: "Phantom of the Starlight — Touring Edition",
      subtitle: "Restaged with Sweeping Orchestrations & Chandelier Effects",
      category: "Arts & Theater",
      city: "Chicago, IL",
      venue: "Cadillac Palace Theatre",
      venueType: "theater",
      dateISO: "2027-01-24",
      dateDisplay: "SUN • JAN 24",
      timeDisplay: "6:30 PM",
      dateBucket: "month",
      badge: "NEW DATES",
      badgeType: "presale",
      trending: false,
      featured: false,
      image: "assets/images/opera-theater.jpg",
      listings: [
        { id: "p1", section: "ORCH C", row: "F", seats: "102-107", price: 215, type: "standard", perk: "Center Orchestra" },
        { id: "p2", section: "ORCH R", row: "L", seats: "3-8", price: 162, type: "standard", perk: "Orchestra Aisle" },
        { id: "p3", section: "MEZZ C", row: "C", seats: "101-106", price: 134, type: "resale", perk: "Front Dress Circle" },
        { id: "p4", section: "BALC L", row: "E", seats: "1-6", price: 76, type: "standard", perk: "Balcony View" }
      ]
    },
    {
      id: "evt-laugh-showcase",
      title: "Late Night Comedy Showcase: All-Star Lineup",
      subtitle: "6 Headlining Stand-Up Comedians • One Unforgettable Night",
      category: "Comedy",
      city: "New York, NY",
      venue: "Beacon Theatre",
      venueType: "theater",
      dateISO: "2027-01-09",
      dateDisplay: "SAT • JAN 09",
      timeDisplay: "10:00 PM",
      dateBucket: "week",
      badge: "TRENDING",
      badgeType: "hot",
      trending: false,
      featured: false,
      image: "assets/images/comedy-theater.jpg",
      listings: [
        { id: "s1", section: "ORCH C", row: "E", seats: "1-6", price: 128, type: "standard", perk: "Prime Floor Seats" },
        { id: "s2", section: "ORCH L", row: "J", seats: "4-9", price: 96, type: "resale", perk: "Verified Resale" },
        { id: "s3", section: "MEZZ C", row: "B", seats: "2-8", price: 82, type: "standard", perk: "Loge Center" },
        { id: "s4", section: "BALC C", row: "D", seats: "5-10", price: 54, type: "standard", perk: "Lowest Price" }
      ]
    },
    {
      id: "evt-aurora-family",
      title: "Wonderland On Ice: Enchanted Arena Tour",
      subtitle: "World-Champion Skaters, Projection Mapping & Live Sing-Along",
      category: "Family",
      city: "Chicago, IL",
      venue: "United Center",
      venueType: "arena",
      dateISO: "2027-01-30",
      dateDisplay: "SAT • JAN 30",
      timeDisplay: "1:00 PM",
      dateBucket: "month",
      badge: "VERIFIED",
      badgeType: "",
      trending: false,
      featured: false,
      image: "assets/images/ice-show.jpg",
      listings: [
        { id: "w1", section: "FLOOR", row: "2", seats: "1-6", price: 145, type: "platinum", perk: "Front Row Rinkside" },
        { id: "w2", section: "104", row: "7", seats: "3-8", price: 98, type: "standard", perk: "Lower Center" },
        { id: "w3", section: "210", row: "3", seats: "1-6", price: 72, type: "standard", perk: "Club Level Family Seats" },
        { id: "w4", section: "312", row: "6", seats: "2-8", price: 48, type: "standard", perk: "Budget Friendly" }
      ]
    },
    {
      id: "evt-summer-rock",
      title: "The Crimson Echoes: Summer Stadium Anthem Tour",
      subtitle: "Playing Their Diamond-Certified Album in Full Plus Greatest Hits",
      category: "Concerts",
      city: "Austin, TX",
      venue: "Moody Amphitheater Stadium",
      venueType: "stadium",
      dateISO: "2027-07-10",
      dateDisplay: "SAT • JUL 10",
      timeDisplay: "7:00 PM",
      dateBucket: "summer",
      badge: "PRESALE",
      badgeType: "presale",
      trending: false,
      featured: false,
      image: "assets/images/rock-concert.jpg",
      listings: [
        { id: "r1", section: "FLOOR A", row: "GA", seats: "1-6", price: 225, type: "standard", perk: "Golden Circle Standing" },
        { id: "r2", section: "112", row: "D", seats: "2-8", price: 168, type: "standard", perk: "Lower Sideline" },
        { id: "r3", section: "212", row: "C", seats: "4-9", price: 128, type: "resale", perk: "Club Level" },
        { id: "r4", section: "314", row: "G", seats: "1-6", price: 75, type: "standard", perk: "Upper Deck" }
      ]
    },
    {
      id: "evt-vegas-synth",
      title: "SOLSTICE: Neon Horizon Residency",
      subtitle: "Immersive Audio-Visual Arena Takeover on the Strip",
      category: "Concerts",
      city: "Las Vegas, NV",
      venue: "MGM Grand Garden Arena",
      venueType: "arena",
      dateISO: "2027-06-26",
      dateDisplay: "SAT • JUN 26",
      timeDisplay: "9:00 PM",
      dateBucket: "summer",
      badge: "PRESALE",
      badgeType: "presale",
      trending: false,
      featured: false,
      image: "assets/images/synth-concert.jpg",
      listings: [
        { id: "v1", section: "FLOOR", row: "GA", seats: "1-6", price: 185, type: "standard", perk: "GA Pit Access" },
        { id: "v2", section: "104", row: "H", seats: "3-8", price: 158, type: "platinum", perk: "Center Stage Sightline" },
        { id: "v3", section: "204", row: "D", seats: "1-6", price: 112, type: "standard", perk: "Mid-Tier" },
        { id: "v4", section: "304", row: "F", seats: "2-8", price: 79, type: "resale", perk: "Verified Resale" }
      ]
    },
    {
      id: "evt-london-derby",
      title: "London Championship Cup: International Clash",
      subtitle: "Electric Floodlit Cup Final Under the Arch",
      category: "Sports",
      city: "London, UK",
      venue: "Wembley Stadium",
      venueType: "stadium",
      dateISO: "2027-07-04",
      dateDisplay: "SUN • JUL 04",
      timeDisplay: "6:00 PM",
      dateBucket: "summer",
      badge: "LOW TICKETS",
      badgeType: "low",
      trending: false,
      featured: false,
      image: "assets/images/wembley-stadium.jpg",
      listings: [
        { id: "u1", section: "112", row: "6", seats: "1-6", price: 295, type: "platinum", perk: "Halfway Line Lower" },
        { id: "u2", section: "126", row: "10", seats: "3-8", price: 210, type: "standard", perk: "Supporters Lower Tier" },
        { id: "u3", section: "226", row: "3", seats: "2-8", price: 235, type: "resale", perk: "Club Wembley Seat" },
        { id: "u4", section: "314", row: "11", seats: "4-10", price: 124, type: "standard", perk: "Upper Bowl" }
      ]
    }
  ],

  presales: [
    {
      id: "pre-1",
      eventId: "evt-nova-tour",
      title: "NOVA: Second Stadium Night Added",
      venue: "MetLife Stadium • New York, NY",
      image: "assets/images/concert-stadium.jpg",
      offsetSeconds: 2 * 86400 + 14 * 3600 + 22 * 60 + 18
    },
    {
      id: "pre-2",
      eventId: "evt-cyber-pulse",
      title: "KINETIC: Verified Fan Artist Presale",
      venue: "T-Mobile Arena • Las Vegas, NV",
      image: "assets/images/electronic-arena.jpg",
      offsetSeconds: 1 * 86400 + 6 * 3600 + 48 * 60 + 45
    },
    {
      id: "pre-3",
      eventId: "evt-solaris-fest",
      title: "Solaris Festival — Summer VIP Drop",
      venue: "Rose Bowl Grounds • Los Angeles, CA",
      image: "assets/images/festival-stage.jpg",
      offsetSeconds: 4 * 86400 + 9 * 3600 + 12 * 60 + 30
    }
  ]
};
