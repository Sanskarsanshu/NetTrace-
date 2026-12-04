import type { Lesson } from '../../../types';

const networksHostsCidrLesson: Lesson = {
  id: 'networks-hosts-cidr',
  moduleId: 'ch1-ip-fundamentals',
  title: 'Subnetting & Subnet Mask',
  summary:
    'Find Subnet Masks from /0–/32, understand why networks need a Subnet Mask, trace Same Network / Different LAN / Internet routes, and compare Network IDs with Bitwise AND (&).',
  minutes: 16,
  level: 'Beginner',
  metrics: [
    { id: 'prefix', label: 'CIDR' },
    { id: 'mask', label: 'SUBNET MASK' },
    { id: 'netbits', label: 'NET BITS' },
    { id: 'hostbits', label: 'HOST BITS' },
    { id: 'routing', label: 'DECISION' },
  ],
  legend: [
    { kind: 'ip', label: 'network bits (1)' },
    { kind: 'res', label: 'host bits (0)' },
    { kind: 'tcp', label: 'subnet mask / ARP' },
  ],
  goals: [
    {
      text: 'Derive any 32-bit Subnet Mask from CIDR prefix /0–/32 using bit weights (128..1)',
      step: 1,
    },
    {
      text: 'Explain why a Subnet Mask decides Same Network (ARP → MAC) vs Different Network (Default Gateway)',
      step: 1,
    },
    {
      text: 'Trace Same Network (Switch/ARP), Different Local LAN (Shared Router), and Remote Internet (ISP Hops → AWS EC2)',
      step: 2,
    },
    {
      text: 'Apply Bitwise AND (&) between Source/Destination IPs and the Subnet Mask to compare Network Portions vs Host Portions',
      step: 3,
    },
  ],
  steps: [
    {
      short: 'Finding Subnet Mask',
      chapter: 'setup',
      title: 'Finding the Subnet Mask (32-Bit Weights & Why We Need It)',
      body: [
        'A <b>Subnet Mask</b> sets the first <code>P</code> <b>Network bits (1s)</b> and remaining <code>32 − P</code> <b>Host bits (0s)</b> across four 8-bit octets (<code>128 · 64 · 32 · 16 · 8 · 4 · 2 · 1</code>). Summing the active <code>1</code>-bit weights in each octet gives the decimal Subnet Mask cuboids below—for example, <code>/24</code> produces <code>255.255.255.0</code>.',
        'Computers use this mask to check whether a destination belongs to the <b>same network</b> (resolved locally with <b>ARP → MAC</b>, working even without internet) or a <b>different network</b> (forwarded to the <b>Default Gateway Router</b>). Click any bit tile or use the <b>/0 – /32</b> slider on the right!',
      ],
      callout: {
        kind: 'insight',
        title: 'HOW TO FIND ANY SUBNET MASK',
        text: 'Set the first P bits to 1 and the remaining (32 − P) bits to 0. Add the active bit weights (128, 64, 32, 16, 8, 4, 2, 1) inside each 8-bit octet — click any bit tile or drag the /0–/32 slider to see it live!',
      },
      changes: [
        '+ Interactive 4-Octet Bit-Weight Panels (128..1) & clickable /0–/32 Subnet Mask derivation',
        '+ Aligned 3D isometric Subnet Mask cuboids updating live with dotted 32-bit binary & host math',
        '+ Added Q1 card in the middle stage explaining ARP (local MAC) vs Default Gateway routing',
      ],
      metrics: {
        prefix: { value: '/24', level: 'good' },
        mask: { value: '255.255.255.0', level: 'good' },
        netbits: { value: '24 (1s)', level: 'good' },
        hostbits: { value: '8 (0s)', level: 'good' },
        routing: { value: 'ARP vs Gateway', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Same vs Diff Net',
      chapter: 'technique',
      title: 'Same Network vs Different Network vs Internet Routing',
      body: [
        'Use the <b>ROUTE SCENARIOS</b> tree menu at top-right to switch views: <b>1. Same Net</b> (a single <code>192.168.142.0/24</code> LAN centered on its Switch), <b>2. Diff LAN</b> (<code>192.168.142.0/24</code> and <code>10.1.0.0/24</code> bridged by a shared Router), and <b>3. Internet</b> (exiting via Gateway <code>1.2.3.4</code> across ISP routers to <code>AWS EC2 3.4.5.2</code>).',
        'Pick any <b>Source</b> and <b>Destination</b> from the bottom-right dropdowns—each dropdown only lists the real devices present in the current view—and click <b>Next</b>! Same-network pairs flow locally through the <b>Switch (ARP → MAC)</b> without touching the Router, while different-subnet pairs automatically route through the <b>Gateway Router</b> (and ISP hops when targeting remote cloud).',
      ],
      callout: {
        kind: 'tip',
        title: 'TRY PICKING ANY SOURCE & DESTINATION!',
        text: 'Inside "2. Diff LAN", try both a same-LAN pair (.142.2 → .142.5 stays at Switch 1) and a cross-LAN pair (.142.2 → 10.1.0.3 crosses the Central Router) — then click Next!',
      },
      changes: [
        '+ Exact Lesson 2 Step 7 3D Star LAN layout with live 🌐 IP = x.x.x.x/24 pills',
        '+ Interactive Top-Right ROUTE SCENARIOS tree (1. Same Net · 2. Diff LAN · 3. Internet)',
        '+ Scenario-filtered Source & Destination dropdowns + Next packet tracer button',
      ],
      metrics: {
        prefix: { value: '/24 Mask', level: 'good' },
        mask: { value: '255.255.255.0', level: 'good' },
        netbits: { value: '24 Net Bits', level: 'good' },
        hostbits: { value: 'Dynamic Src/Dst', level: 'good' },
        routing: { value: 'Switch / Router', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
    {
      short: 'Bitwise AND Check',
      chapter: 'recap',
      title: 'Bitwise AND Subnetting: Comparing Source & Destination Network IDs',
      body: [
        'To decide if your selected <b>Source IP</b> and <b>Destination IP</b> share the same subnet, your computer performs a <b>Bitwise AND (&amp;)</b> between each IP and the <b>Subnet Mask</b>: only bit positions where both the IP bit and Mask bit are <code>1</code> stay <code>1</code> in the resulting <b>Network Portion</b>.',
        'Switch between <b>Source IP</b> and <b>Dest IP</b> (or pick new hosts and masks like <code>/24</code>, <code>/16</code>, <code>/8</code>) on the right! When both produce the exact same Network ID, traffic uses local <b>Switch (ARP → MAC)</b>; when their Network IDs differ, packets go to the <b>Default Gateway (Router)</b>.',
      ],
      callout: {
        kind: 'insight',
        title: 'NETWORK ID MATCH RULE',
        text: '(Source IP & Mask) == (Destination IP & Mask) → Same Network (Switch / ARP). If not equal → Different Network (Default Gateway Router).',
      },
      changes: [
        '+ Live 32-bit Bitwise AND (&) table matching Step 1 octet styling and colors',
        '+ Interactive Source IP / Dest IP toggle, live brace split for Network vs Host Portion',
        '+ Real-time Source vs Destination Network ID match strip & routing verdict',
      ],
      metrics: {
        prefix: { value: '/24 (255.255.255.0)', level: 'good' },
        mask: { value: 'Bitwise AND (&)', level: 'good' },
        netbits: { value: 'Network Portion', level: 'good' },
        hostbits: { value: 'Host Portion', level: 'good' },
        routing: { value: 'Src == Dst Check', level: 'good' },
      },
      scene: { entities: [], links: [], flows: [], cards: [] },
    },
  ],
};

export default networksHostsCidrLesson;
