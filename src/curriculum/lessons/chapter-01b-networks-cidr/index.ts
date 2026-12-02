import type { Lesson } from '../../../types';

const networksHostsCidrLesson: Lesson = {
  id: 'networks-hosts-cidr',
  moduleId: 'ch1-ip-fundamentals',
  title: 'Networks, Hosts, DHCP & CIDR',
  summary:
    'Master networks vs hosts, automatic DHCP (DORA) IP assignment, LAN vs WAN, network & host portions, CIDR slash notation (/24, /16, /0), 2^h − 2 host math, and Cloud VPC subnets.',
  minutes: 15,
  level: 'Beginner',
  metrics: [
    { id: 'network', label: 'NETWORK' },
    { id: 'prefix', label: 'CIDR' },
    { id: 'netbits', label: 'NET BITS' },
    { id: 'hostbits', label: 'HOST BITS' },
    { id: 'usable', label: 'USABLE HOSTS' },
  ],
  legend: [
    { kind: 'ip', label: 'network prefix' },
    { kind: 'res', label: 'usable host' },
    { kind: 'tcp', label: 'DHCP / CIDR' },
  ],
  goals: [
    { text: 'Distinguish a Network (192.168.1.0/24) from individual Hosts (.1–.5)', step: 1 },
    { text: 'How DHCP automatically configures hosts via DORA (Discover, Offer, Request, Ack)', step: 2 },
    { text: 'Why LAN devices communicate locally even without WAN internet access', step: 3 },
    { text: 'Split a 32-bit IPv4 address into Network Portion & Host Portion with CIDR (/24)', step: 4 },
    { text: 'Calculate total (2^h) and usable (2^h − 2) host addresses for /24, /16 & /8–/30', step: 6 },
    { text: 'Apply CIDR blocks to Cloud VPC architectures (10.0.0.0/16 → /24 tiers)', step: 7 },
  ],
  steps: [
    {
      short: 'Networks & Hosts',
      chapter: 'setup',
      title: 'What Is a Network vs What Is a Host? (192.168.1.0/24)',
      body: [
        'A <b>Network</b> is a collection of interconnected devices that can communicate and exchange data—such as a Wi-Fi Router (<code>192.168.1.1</code>) connected to a Smartphone (<code>.2</code>), Tablet (<code>.3</code>), Laptop (<code>.4</code>), and Printer (<code>.5</code>).',
        'A <b>Host</b> is an individual device participating in that network with its own assigned IP address. Click any 3D device on the stage to inspect its individual Host IP while the whole group forms <code>192.168.1.0/24</code>.',
      ],
      callout: {
        kind: 'insight',
        title: 'NETWORK VS HOST AT A GLANCE',
        text: 'Network = the entire connected group identified by a network address & prefix (192.168.1.0/24). Host = one individual participant identified by its interface IP (e.g. 192.168.1.5).',
      },
      changes: [
        '+ Network group: 192.168.1.0/24',
        '+ Individual Hosts: Router (.1), Smartphone (.2), Tablet (.3), Laptop (.4), Printer (.5)',
      ],
      metrics: {
        network: { value: '192.168.1.0', level: 'good' },
        prefix: { value: '/24', level: 'good' },
        netbits: { value: '24 bits', level: 'neutral' },
        hostbits: { value: '8 bits', level: 'neutral' },
        usable: { value: '5 Active', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'DHCP (DORA)',
      chapter: 'technique',
      title: 'Dynamic Host Configuration Protocol — The 4-Stage DORA Flow',
      body: [
        'Instead of typing IP addresses, subnet masks, and gateways manually on every device, <b>DHCP (Dynamic Host Configuration Protocol)</b> running on your router assigns them automatically for a temporary <b>DHCP lease</b>.',
        'Watch (or click!) the 4 stages of <b>DORA</b> as a Smartphone joins Wi-Fi: <b>D</b>iscover (search for DHCP server) → <b>O</b>ffer (router offers <code>192.168.1.2</code>) → <b>R</b>equest (phone requests <code>.2</code>) → <b>A</b>cknowledgment (router confirms IP, Mask <code>255.255.255.0</code>, Gateway <code>192.168.1.1</code> & DNS).',
      ],
      callout: {
        kind: 'tip',
        title: 'IMPORTANT: DHCP DOES NOT CREATE THE NETWORK',
        text: 'DHCP simply automates IP configuration for devices joining an existing network. Devices can renew their DHCP lease before it expires to keep the same IP.',
      },
      changes: [
        '+ Discover → Offer → Request → Acknowledgment (DORA)',
        '+ Assigned Lease: IP 192.168.1.2, Mask 255.255.255.0, Gateway 192.168.1.1',
      ],
      metrics: {
        network: { value: '192.168.1.0', level: 'good' },
        prefix: { value: 'DHCP Pool', level: 'good' },
        netbits: { value: 'D-O-R-A', level: 'good' },
        hostbits: { value: '.2 Assigned', level: 'good' },
        usable: { value: 'Lease OK', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'LAN vs WAN',
      chapter: 'technique',
      title: 'Local Area Network (LAN) vs Wide Area Network (WAN)',
      body: [
        'A <b>LAN (Local Area Network)</b> connects devices in a small area like a home, office, or college lab. A <b>WAN (Wide Area Network)</b> spans cities, countries, and continents—the global <b>Internet</b> is the largest WAN.',
        'Click the <b>Internet WAN toggle pill</b> on the stage to cut the internet connection: notice how your Laptop (<code>192.168.1.4</code>) keeps sending green print jobs directly to the LAN Printer (<code>192.168.1.5</code>) without needing internet access!',
      ],
      callout: {
        kind: 'insight',
        title: 'OFFLINE LOCAL COMMUNICATION',
        text: 'File transfers between local computers, printing to a LAN printer, or accessing a local server all work over local IP addresses even when the ISP internet link is completely unplugged.',
      },
      changes: [
        '+ LAN zone (home/lab) vs WAN zone (global internet)',
        '+ Interactive WAN cut/restore switch proving offline LAN communication',
      ],
      metrics: {
        network: { value: 'LAN Local', level: 'good' },
        prefix: { value: 'WAN Global', level: 'neutral' },
        netbits: { value: '24 bits', level: 'neutral' },
        hostbits: { value: '8 bits', level: 'neutral' },
        usable: { value: 'Works Offline', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'CIDR & Portions',
      chapter: 'technique',
      title: 'Network Portion, Host Portion & CIDR Slash Notation (/24)',
      body: [
        'Every 32-bit IPv4 address (4 octets × 8 bits) is logically split into two parts: the <b>Network Portion</b> (identifies which network) and the <b>Host Portion</b> (identifies which device inside that network).',
        '<b>CIDR (Classless Inter-Domain Routing)</b> writes a slash prefix like <code>192.168.1.10/24</code>. Here <code>/24</code> locks the first <b>24 bits</b> (first 3 octets: <code>192.168.1</code>) as constant across every device, leaving <code>32 − 24 = 8 bits</code> (4th octet) for hosts. Click the 4th green cuboid to cycle hosts!',
      ],
      callout: {
        kind: 'warn',
        title: 'DOES CIDR ALWAYS SPLIT ON A DOT?',
        text: 'In /8, /16, and /24, the split aligns neatly with octet dots. In prefixes like /25 or /26, the boundary cuts right inside an octet—which is the key to subnetting!',
      },
      changes: [
        '+ CIDR prefix /24 → 24 Network bits (192.168.1) + 8 Host bits (.x)',
        '+ Binary view: 11000000.10101000.00000001 . 00001010',
      ],
      metrics: {
        network: { value: '192.168.1.x', level: 'good' },
        prefix: { value: '/24', level: 'good' },
        netbits: { value: '24 bits', level: 'good' },
        hostbits: { value: '8 bits', level: 'good' },
        usable: { value: '0–255 Octet', level: 'neutral' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: '2^h − 2 Math',
      chapter: 'solution',
      title: 'Calculating Usable Hosts: 2^(Host Bits) − 2 (/24 vs /16)',
      body: [
        'With <code>Host bits = 32 − Prefix</code>, total addresses equal <code>2^(Host bits)</code>. However, two addresses are reserved in every ordinary IPv4 subnet: the <b>Network Address</b> (all host bits 0, e.g. <code>.0</code>) and the <b>Broadcast Address</b> (all host bits 1, e.g. <code>.255</code>).',
        'That gives the golden formula: <code>Usable Hosts = 2^(Host bits) − 2</code>. Toggle between <code>/24</code> (<code>2^8 − 2 = 254</code> usable: <code>.1</code> to <code>.254</code>) and <code>/16</code> (<code>2^16 − 2 = 65,534</code> usable) directly on the stage!',
      ],
      callout: {
        kind: 'tip',
        title: 'SMALLER PREFIX = BIGGER NETWORK',
        text: 'A smaller prefix number (/16) leaves MORE host bits (16 bits → 65,534 hosts), whereas a larger prefix (/24) leaves FEWER host bits (8 bits → 254 hosts). (Special exceptions: /31 point-to-point links & /32 single-host routes.)',
      },
      changes: [
        '+ Reserved #1: 192.168.1.0 (Network ID)',
        '+ Usable Range: 192.168.1.1 – 192.168.1.254 (254 hosts)',
        '+ Reserved #2: 192.168.1.255 (Broadcast)',
      ],
      metrics: {
        network: { value: '192.168.1.0', level: 'good' },
        prefix: { value: '/24 vs /16', level: 'good' },
        netbits: { value: '24 / 16', level: 'good' },
        hostbits: { value: '8 / 16', level: 'good' },
        usable: { value: '254 / 65,534', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Prefixes /0–/30',
      chapter: 'technique',
      title: 'Common CIDR Prefixes (/8 to /30) & Default Route 0.0.0.0/0',
      body: [
        'Click through <code>/0</code>, <code>/8</code>, <code>/16</code>, and <code>/24</code> through <code>/30</code> on the stage bar to watch the 32-bit mask strip update live! Each extra prefix bit borrows 1 host bit, cutting total addresses in half (<code>256 → 128 → 64 → 32 → 16 → 8 → 4</code>).',
        'Select <code>/0</code> to inspect <b><code>0.0.0.0/0</code> (Default Route)</b>: zero bits are fixed, matching all <code>2^32</code> IPv4 addresses—used by routers to forward unknown internet traffic to your ISP.',
      ],
      callout: {
        kind: 'insight',
        title: 'MEMORIZE THE /24 TO /30 STEP-DOWN',
        text: '/24 = 254 usable · /25 = 126 · /26 = 62 · /27 = 30 · /28 = 14 · /29 = 6 · /30 = 2 usable (ideal for point-to-point router links).',
      },
      changes: [
        '+ Interactive 32-bit Network (1) vs Host (0) bit visualizer',
        '+ Full CIDR table (/8 to /30) + 0.0.0.0/0 Default Route',
      ],
      metrics: {
        network: { value: '0.0.0.0/0', level: 'neutral' },
        prefix: { value: '/8 to /30', level: 'good' },
        netbits: { value: '0–30 bits', level: 'good' },
        hostbits: { value: '32–2 bits', level: 'good' },
        usable: { value: '2^h − 2', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Cloud VPCs',
      chapter: 'recap',
      title: 'CIDR in Cloud Computing: Carving 10.0.0.0/16 into /24 Subnets',
      body: [
        'Cloud, DevOps, and backend engineers use CIDR daily in AWS, Azure, GCP, and DigitalOcean. A Virtual Private Cloud (VPC) often starts with a large block like <code>10.0.0.0/16</code> (65,536 addresses).',
        'Engineers then carve clean <code>/24</code> subnets per tier for security isolation: <b>Public Subnet</b> (<code>10.0.1.0/24</code>), <b>Application Subnet</b> (<code>10.0.2.0/24</code>), and <b>Database Subnet</b> (<code>10.0.3.0/24</code>)—setting the stage for Subnet Masks & Default Gateways next!',
      ],
      callout: {
        kind: 'tip',
        title: 'READY FOR SUBNET MASKS & GATEWAYS',
        text: 'Now that you understand Networks, Hosts, DHCP, and CIDR prefixes, you have the complete foundation to wire multi-host LANs, Default Gateways, and Subnet Masks!',
      },
      takeaways: [
        'Network = group of connected devices (e.g. 192.168.1.0/24); Host = one IP interface (.1–.254).',
        'DHCP automates IP, Subnet Mask, Gateway & DNS assignment via DORA (Discover, Offer, Request, Ack).',
        'LANs work locally even without WAN (Internet) connectivity.',
        'CIDR /P reserves P network bits and leaves (32 − P) host bits → 2^(32−P) − 2 usable hosts.',
        '0.0.0.0/0 is the Default Route; Cloud VPCs carve blocks like 10.0.0.0/16 into /24 tiers.',
      ],
      metrics: {
        network: { value: '10.0.0.0/16', level: 'good' },
        prefix: { value: '3 × /24', level: 'good' },
        netbits: { value: '16 → 24', level: 'good' },
        hostbits: { value: '8 per tier', level: 'good' },
        usable: { value: '254 × 3', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
  ],
};

export default networksHostsCidrLesson;
