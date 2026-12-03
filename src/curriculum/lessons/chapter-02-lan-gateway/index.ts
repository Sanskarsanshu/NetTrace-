import type { Lesson } from '../../../types';

const lanGatewaySwitchLesson: Lesson = {
  id: 'lan-gateway-switch',
  moduleId: 'ch1-ip-fundamentals',
  title: 'Default Gateway, LAN (/24) & Switch',
  summary:
    'Build a 192.168.142.0/24 Local Area Network step-by-step: connect 5 hosts (.2–.6) to Default Gateway .1, drop a Central 8-Port Switch, bridge LANs across a WAN, prove LANs work offline, and carve a Cloud VPC (10.0.0.0/16 → /24).',
  minutes: 18,
  level: 'Beginner',
  metrics: [
    { id: 'gateway', label: 'GATEWAY' },
    { id: 'subnet', label: 'SUBNET' },
    { id: 'hosts', label: 'HOSTS' },
    { id: 'topology', label: 'TOPOLOGY' },
    { id: 'status', label: 'STATUS' },
  ],
  legend: [
    { kind: 'ip', label: 'LAN packet (.142.x)' },
    { kind: 'res', label: 'packet received' },
    { kind: 'eth', label: 'switch star link' },
  ],
  goals: [
    { text: 'Role of the Default Gateway Router (192.168.142.1) in a /24 subnet', step: 1 },
    { text: 'Why all hosts in a /24 LAN share the first 3 octets (192.168.142)', step: 3 },
    { text: 'Connecting Laptops, Printer, Desktop PC & Mobile (.2 through .6)', step: 6 },
    { text: 'Transitioning to a Central Network Switch star topology', step: 7 },
    { text: 'Why a LAN & Router operate locally even without an internet connection', step: 8 },
    { text: 'How a WAN (Wide Area Network) connects multiple separate LANs together', step: 9 },
    { text: 'Prove LAN vs WAN: local Switch traffic keeps working even when the WAN / Internet link is cut', step: 10 },
    { text: 'Carve a Cloud VPC block (10.0.0.0/16) into isolated /24 Public, App, and Database subnets', step: 11 },
  ],
  steps: [
    {
      short: 'Default Gateway (.1)',
      chapter: 'setup',
      title: 'Default Gateway Router (IP = 192.168.142.1 /24)',
      body: [
        'Every Local Area Network (LAN) needs an exit door to the rest of the internet: the <b>Default Gateway Router</b>, assigned the first host address <code>192.168.142.1</code>.',
        'In a <code>/24</code> subnet (subnet mask <code>255.255.255.0</code>), the first 24 bits (<code>192.168.142</code>) identify the network and stay identical for every device in the room.',
      ],
      callout: {
        kind: 'insight',
        title: 'THE /24 NETWORK PREFIX',
        text: 'Because 3 octets × 8 bits = 24 bits, every device on this LAN starts with 192.168.142. Only the 4th octet (.1 to .254) changes per device!',
      },
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '/24 (255.255.255.0)', level: 'neutral' },
        hosts: { value: '0 / 5', level: 'neutral' },
        topology: { value: 'Gateway Ready', level: 'neutral' },
        status: { value: 'Broadcasting', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Host-1 Laptop (.2)',
      chapter: 'technique',
      title: 'Host - 1 Laptop descends & receives IP = 192.168.142.2',
      body: [
        'The first client Laptop drops onto the top-right of the isometric surface and establishes a direct link to the Default Gateway.',
        'Blue packets travel one-way from the Router (<code>.1</code>) to Host - 1 (<code>192.168.142.2</code>), triggering an arrival pulse when each frame reaches the laptop.',
      ],
      changes: [
        '+ Host - 1 Laptop (IP = 192.168.142.2)',
        '+ L-elbow link from Default Gateway .1 → Host-1 .2',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '1 / 5', level: 'good' },
        topology: { value: 'Direct L-Link', level: 'neutral' },
        status: { value: '.2 Active', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Host-2 Printer (.3)',
      chapter: 'technique',
      title: 'Host - 2 Network Printer descends & prints receipts (IP = 192.168.142.3)',
      body: [
        'A Network Printer / Checkout Till drops below the Router and takes the next sequential host address: <code>192.168.142.3</code>.',
        'Each time a blue packet arrives from the gateway, the printer feeds a fresh receipt slip. You can also click the <b>PRINT</b> key on the till directly!',
      ],
      changes: [
        '+ Host - 2 Network Printer (IP = 192.168.142.3)',
        '+ Automated print job feed on packet arrival',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '2 / 5', level: 'good' },
        topology: { value: 'Direct L-Link', level: 'neutral' },
        status: { value: '.2 – .3 Active', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Host-3 Desktop PC (.4)',
      chapter: 'technique',
      title: 'Host - 3 Desktop PC Workstation joins on the left (IP = 192.168.142.4)',
      body: [
        'On the upper-left side of the Router, the Desktop PC Workstation descends onto the floor and claims <code>192.168.142.4</code>.',
        'Notice how its engraved base plaque and status LEDs light up blue whenever a packet from <code>192.168.142.1</code> arrives.',
      ],
      changes: [
        '+ Host - 3 Desktop PC (IP = 192.168.142.4)',
        '+ Left-side L-elbow route from Gateway .1 → PC .4',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '3 / 5', level: 'good' },
        topology: { value: 'Direct L-Link', level: 'neutral' },
        status: { value: '.2 – .4 Active', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Host-4 Laptop 2 (.5)',
      chapter: 'technique',
      title: 'Host - 4 Second Laptop joins on the lower-left (IP = 192.168.142.5)',
      body: [
        'A second Laptop drops into the lower-left quadrant below the Desktop PC and receives <code>192.168.142.5</code>.',
        'Four independent host streams now flow simultaneously across the <code>192.168.142.0/24</code> local network.',
      ],
      changes: [
        '+ Host - 4 Second Laptop (IP = 192.168.142.5)',
        '+ Lower-left L-elbow route from Gateway .1 → Laptop 2 .5',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '4 / 5', level: 'good' },
        topology: { value: 'Direct L-Link', level: 'neutral' },
        status: { value: '.2 – .5 Active', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Host-5 Mobile (.6)',
      chapter: 'solution',
      title: 'Host - 5 Mobile Phone completes the 5-Host LAN (IP = 192.168.142.6)',
      body: [
        'The Smartphone on its charging dock lands on the lower-right with <code>IP = 192.168.142.6</code>, completing all 5 hosts around the Default Gateway.',
        'However, consumer routers typically only have 4 built-in LAN ports! Click <b>Next</b> to see how a real network scales by introducing a dedicated <b>Central Network Switch</b>.',
      ],
      callout: {
        kind: 'warn',
        title: 'WHY DO WE NEED A SWITCH?',
        text: 'Plugging every host directly into a router runs out of physical RJ45 ports fast. A Layer-2 Switch sits in the center and connects all devices—including the Router—in a clean star topology.',
      },
      changes: [
        '+ Host - 5 Mobile Phone (IP = 192.168.142.6)',
        '+ All 5 LAN hosts (.2 through .6) online',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '5 / 5', level: 'good' },
        topology: { value: 'Router Full', level: 'warn' },
        status: { value: '.2 – .6 Active', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Central Switch',
      chapter: 'technique',
      title: 'Links Break → All 6 Devices Separate → Central Switch Lands & Connects All 6!',
      body: [
        'Watch the 4-phase physical topology transformation: first, all direct cables break and retract; second, all 6 devices (the Default Gateway Router + all 5 Hosts) glide outward to open a gap in the center.',
        'Third, an <b>8-Port Gigabit Network Switch</b> descends from above onto the center floor with a dual shockwave ring. Fourth, 6 radial star connections extend outward from the Switch to every device (<code>.1</code> through <code>.6</code>)!',
      ],
      callout: {
        kind: 'tip',
        title: 'STAR TOPOLOGY VIA LAYER-2 SWITCH',
        text: 'Now internal LAN traffic (e.g., Laptop .2 printing to Printer .3) goes straight through the Central Switch at wire speed without burdening the Default Gateway Router (.1)!',
      },
      changes: [
        '- Broke 5 direct router-to-host L-elbow cables',
        '~ Separated all 6 devices into a symmetric outer ring',
        '+ Dropped Central 8-Port Gigabit Network Switch',
        '+ Established 6 radial star links with live blue packet broadcast',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '6 Ports Active', level: 'good' },
        topology: { value: 'Central Switch', level: 'good' },
        status: { value: 'Star LAN OK', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'LAN Boundary',
      chapter: 'solution',
      title: 'The Complete LAN — Does a Router Need the Internet to Work?',
      body: [
        'An animated boundary sweeps around the Switch, the Default Gateway Router (<code>.1</code>), and all 5 Hosts (<code>.2</code>–<code>.6</code>): together, this self-contained local group forms a <b>LAN (Local Area Network)</b>.',
        '<b>Does a router need the internet to work?</b> <b>No!</b> Even if your ISP fiber cable is unplugged, your router and switch continue operating locally—assigning IPs and letting your laptop print documents, share files with the desktop PC, or stream to your phone over the LAN.',
      ],
      callout: {
        kind: 'insight',
        title: 'LOCAL NETWORK ≠ INTERNET',
        text: 'The internet is only needed when reaching outside networks. Inside this LAN circle, every connected host communicates using its 192.168.142.x local IP address completely offline!',
      },
      changes: [
        '+ Swept animated LAN perimeter boundary around all 6 devices & Switch',
        '+ Answered key question: A router works locally without an internet connection',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: '192.168.142.0/24', level: 'good' },
        hosts: { value: '6 Devices in LAN', level: 'good' },
        topology: { value: 'Self-Contained LAN', level: 'good' },
        status: { value: 'Works Offline', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'WAN (LAN ↔ LAN)',
      chapter: 'technique',
      title: 'WAN (Wide Area Network) — Connecting Separate LANs Across the World',
      body: [
        'When devices in one <b>LAN</b> (such as your home or branch office) need to communicate with devices in another <b>LAN</b> across a city, country, or continent, they connect through a <b>WAN (Wide Area Network)</b>.',
        'Watch the camera zoom out to reveal a second complete <b>LAN</b> on the right, bridged to the first <b>LAN</b> through the central <b>WAN</b> cloud—the global <b>Internet</b> is the largest WAN on Earth, interconnecting millions of independent LANs!',
      ],
      callout: {
        kind: 'tip',
        title: 'LAN VS WAN IN ONE PICTURE',
        text: 'Each circle is a private Local Area Network (LAN) for one home, lab, or office. The WAN cloud in the middle spans long distances via ISPs and telecom backbones to carry packets from one LAN to another!',
      },
      changes: [
        '+ Revealed a second independent LAN on the right',
        '+ Added the central WAN (Wide Area Network) cloud',
        '+ Connected Left LAN ↔ WAN ↔ Right LAN with bidirectional cross-network packets',
      ],
      metrics: {
        gateway: { value: 'LAN 1 ↔ LAN 2', level: 'good' },
        subnet: { value: 'Multi-LAN', level: 'good' },
        hosts: { value: '12 Devices Total', level: 'good' },
        topology: { value: 'WAN Backbone', level: 'good' },
        status: { value: 'Interconnected', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'LAN vs WAN Lab',
      chapter: 'technique',
      title: 'LAN vs WAN — Interactive Offline Lab',
      body: [
        'A <b>LAN</b> (<code>192.168.142.0/24</code>) connects nearby devices through your <b>Central Switch</b> at gigabit speed (&lt;1 ms) with <b>no internet required</b>. Internal frames between <b>Host-1 Laptop (.2)</b> and <b>Host-2 Printer (.3)</b> stay cleanly inside the Switch star topology.',
        'A <b>WAN</b> (ISP backbone / Internet) links separate LANs across long distances via your <b>Default Gateway (.1)</b>. Severing the WAN cable isolates <code>LAN 2</code> remotely, yet everything inside <code>LAN 1</code> keeps running at full speed offline!',
      ],
      callout: {
        kind: 'tip',
        title: 'TRY CUTTING THE INTERNET!',
        text: 'Click "Cut Internet (WAN Link)" in the right panel (or click the WAN link / cloud directly), then run Local Print (.2 → .3) vs WAN Ping (LAN 1 → LAN 2) to prove local LAN independence!',
      },
      changes: [
        '⚡ Cut or restore the ISP / WAN backbone link interactively on the live topology',
        '✓ Test Local Print (.2 → Switch → .3): succeeds locally even with WAN completely cut',
        '✕ Test WAN Ping (LAN 1 → WAN → LAN 2): fails at the cut link until WAN is restored',
      ],
      metrics: {
        gateway: { value: '192.168.142.1', level: 'good' },
        subnet: { value: 'LAN vs WAN', level: 'good' },
        hosts: { value: 'Local + Remote', level: 'good' },
        topology: { value: 'Switch + WAN', level: 'good' },
        status: { value: 'Offline Lab', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Cloud VPCs',
      chapter: 'recap',
      title: 'CIDR in Cloud Computing: Carving 10.0.0.0/16 into /24 Subnets',
      body: [
        'Cloud, DevOps, and backend engineers in AWS, GCP, and Azure apply these exact LAN and subnetting principles inside a <b>Virtual Private Cloud (VPC)</b>—starting with a large block like <code>10.0.0.0/16</code> (65,536 total IPv4 addresses = <b>256 possible /24 subnets</b>).',
        'By borrowing the 3rd octet (<code>.1</code>, <code>.2</code>, <code>.3</code>), engineers carve isolated <code>/24</code> security tiers: <b>Public Subnet</b> (<code>10.0.1.0/24</code> for Internet-facing Load Balancers/IGW), <b>App Subnet</b> (<code>10.0.2.0/24</code> for private backend APIs), and <b>DB Subnet</b> (<code>10.0.3.0/24</code> isolated from direct Internet access)—leaving 253 free <code>/24</code> blocks for future growth.',
      ],
      callout: {
        kind: 'tip',
        title: 'WHY CARVE /16 INTO /24 TIERS?',
        text: 'Click any tier (or slot in the 10.0.0.0/16 bar) and switch between "3-Tier Flow" and "Block DB Test" on the right panel to see how private /24 subnetting stops direct internet traffic from reaching your Database!',
      },
      changes: [
        '+ Visualized carving 10.0.0.0/16 (65,536 IPs) into 3 × /24 tiers + 253 free blocks',
        '+ Added 3D isometric Public (.1), App (.2) & Database (.3) /24 subnet hardware tiers',
        '+ Added interactive 3-Tier Flow vs Block DB Test simulation in the compact right rail',
      ],
      takeaways: [
        'The Default Gateway (.1) is your LAN’s exit/entry door to other networks and the WAN, while the Central Switch forwards local traffic at Layer 2.',
        'In a /24 subnet (255.255.255.0), all local devices share the same first 3 octets and change only the 4th host octet (.1–.254).',
        'A LAN operates 100% independently without internet: devices still communicate locally through the Central Switch when the WAN drops.',
        'A WAN (such as the Internet) bridges separate LANs across cities or continents through ISP backbone links.',
        'Cloud VPCs apply the same CIDR rules to carve large blocks like 10.0.0.0/16 into isolated /24 Public, App, and Database tiers.',
      ],
      metrics: {
        gateway: { value: 'IGW / NAT', level: 'good' },
        subnet: { value: '10.0.0.0/16', level: 'good' },
        hosts: { value: '3 × 254 (/24)', level: 'good' },
        topology: { value: '3-Tier VPC', level: 'good' },
        status: { value: 'Isolated DB', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
  ],
};

export default lanGatewaySwitchLesson;
