import type { Lesson } from '../../../types';

const lanGatewaySwitchLesson: Lesson = {
  id: 'lan-gateway-switch',
  moduleId: 'ch1-ip-fundamentals',
  title: 'Default Gateway, LAN (/24) & Switch',
  summary:
    'Build a 192.168.142.0/24 Local Area Network step-by-step: connect 5 hosts (.2–.6) to Default Gateway .1, then break links, separate all 6 devices, and drop a Central 8-Port Switch.',
  minutes: 12,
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
      chapter: 'recap',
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
      takeaways: [
        'A LAN (Local Area Network) connects hosts locally inside a home, office, or building—and works even without internet.',
        'A Layer-2 Switch sits at the center of each LAN star topology, while the Default Gateway Router (.1) serves as the exit/entry door.',
        'A WAN (Wide Area Network)—like the Internet—interconnects separate LANs across cities, countries, and continents.',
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
  ],
};

export default lanGatewaySwitchLesson;
