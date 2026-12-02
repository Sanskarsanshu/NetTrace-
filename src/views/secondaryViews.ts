interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

const CIDR_QUIZ: QuizQuestion[] = [
  {
    q: 'What is the difference between a Network and a Host?',
    options: [
      'A Network is a single IP device; a Host is the internet',
      'A Network is a group of interconnected devices (e.g. 192.168.1.0/24); a Host is an individual IP participant (e.g. 192.168.1.5)',
      'Only routers are Hosts; laptops and printers are Networks',
      'Networks only exist when connected to the public internet',
    ],
    answer: 1,
    explain: 'A network represents the interconnected group as a whole (identified by a network address + prefix like 192.168.1.0/24), whereas a host is one individual device interface in that network.',
  },
  {
    q: 'What does DHCP stand for, and what are its four stages (DORA)?',
    options: [
      'Dynamic Host Configuration Protocol — Discover, Offer, Request, Acknowledgment',
      'Direct Hardware Control Protocol — Dial, Open, Route, Accept',
      'Domain Host Caching Protocol — DNS, Octet, Route, Address',
      'Dynamic HTTP Connection Protocol — Download, Open, Reply, Ack',
    ],
    answer: 0,
    explain: 'DHCP (Dynamic Host Configuration Protocol) automatically assigns IP, subnet mask, gateway, and DNS using the 4-stage DORA flow: Discover, Offer, Request, Acknowledgment.',
  },
  {
    q: 'Can your laptop (192.168.1.4) print to a network printer (192.168.1.5) on the same LAN when the ISP internet connection is down?',
    options: [
      'No — IP addresses stop working without the internet',
      'Only if both devices use public WAN IP addresses',
      'Yes — devices on the same local network communicate directly using local IP addresses without needing internet access',
      'Only if 0.0.0.0/0 forwards the packet to the cloud',
    ],
    answer: 2,
    explain: 'Local Area Network (LAN) communication stays inside your home, lab, or office network and does not require WAN/internet access.',
  },
  {
    q: 'What does CIDR stand for, and what does the "/24" in 192.168.1.0/24 mean?',
    options: [
      'Classless Inter-Domain Routing — the first 24 bits identify the network portion, leaving 8 bits for hosts',
      'Central Internet Data Routing — up to 24 devices can join the Wi-Fi',
      'Classful Internal Device Range — 24 host bits and 8 network bits',
      'Cloud IP Dynamic Range — the DHCP lease lasts 24 hours',
    ],
    answer: 0,
    explain: 'CIDR (Classless Inter-Domain Routing) uses /24 to lock the first 24 bits as the network prefix, leaving 32 − 24 = 8 bits for host addresses.',
  },
  {
    q: 'How many total addresses and conventionally usable host addresses exist in a /24 IPv4 network?',
    options: [
      '254 total, 252 usable',
      '256 total, 256 usable',
      '256 total (2^8), and 254 usable host addresses (2^8 − 2)',
      '512 total, 510 usable',
    ],
    answer: 2,
    explain: 'With 8 host bits (32 − 24 = 8), total addresses = 2^8 = 256. Subtracting the Network (.0) and Broadcast (.255) addresses leaves 254 usable host addresses (.1 to .254).',
  },
  {
    q: 'Why do we subtract 2 in the usable host formula 2^(Host bits) − 2?',
    options: [
      'One for the laptop and one for the smartphone',
      'The Network address (identifies the subnet) and Broadcast address (sends to all hosts) are reserved',
      'Two bits are lost to Ethernet CRC framing',
      'DHCP reserves two addresses for DNS servers',
    ],
    answer: 1,
    explain: 'In an ordinary IPv4 subnet, the first address (e.g. 192.168.1.0) is the Network ID and the last address (e.g. 192.168.1.255) is the Broadcast address.',
  },
  {
    q: 'How many host bits and usable host addresses are present in a /16 IPv4 network (e.g. 192.168.0.0/16)?',
    options: [
      '8 host bits → 254 usable hosts',
      '16 host bits → 65,536 total and 65,534 usable host addresses',
      '16 host bits → 16,384 usable host addresses',
      '24 host bits → 16,777,214 usable host addresses',
    ],
    answer: 1,
    explain: 'Host bits = 32 − 16 = 16. Total addresses = 2^16 = 65,536, and usable host addresses = 65,536 − 2 = 65,534.',
  },
  {
    q: 'As the CIDR prefix length increases from /24 → /25 → /26 → /27, what happens to the network size?',
    options: [
      'Host bits decrease (8 → 7 → 6 → 5) and usable host addresses halve at each step (254 → 126 → 62 → 30)',
      'Host bits increase and the network gets larger',
      'Total bits increase from 32 to 64',
      'Nothing changes until /32',
    ],
    answer: 0,
    explain: 'A larger prefix reserves more bits for the network and leaves fewer bits for hosts: /25 = 126 usable, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2.',
  },
  {
    q: 'What does the special CIDR notation 0.0.0.0/0 represent in routing?',
    options: [
      'Localhost loopback address',
      'An invalid corrupt packet',
      'A Default Route (0 fixed prefix bits, matching all IPv4 destinations when no specific route exists)',
      'A private database subnet',
    ],
    answer: 2,
    explain: 'A /0 prefix fixes zero network bits, acting as the catch-all Default Route that routers use to forward external internet traffic to an ISP.',
  },
  {
    q: 'In Cloud Computing (AWS / Azure / GCP), how is a VPC block like 10.0.0.0/16 typically organized?',
    options: [
      'All servers and databases share one flat public IP',
      'It is divided into smaller /24 subnets such as Public (10.0.1.0/24), Application (10.0.2.0/24), and Database (10.0.3.0/24)',
      'CIDR is replaced by MAC addresses in the cloud',
      'Only /8 prefixes are allowed in cloud VPCs',
    ],
    answer: 1,
    explain: 'Cloud engineers allocate a VPC range like 10.0.0.0/16 (65,536 IPs) and carve smaller /24 subnets for public, application, and database tiers.',
  },
];

const OSI_QUIZ: QuizQuestion[] = [
  {
    q: 'You click a link in Chrome and it creates "GET /cart HTTP/1.1". Which OSI layer is this?',
    options: ['Layer 4 — Transport', 'Layer 7 — Application', 'Layer 6 — Presentation', 'Layer 3 — Network'],
    answer: 1,
    explain: 'HTTP is an Application Layer (L7) protocol. That is always the first stage when a user sends a web request.',
  },
  {
    q: 'Which OSI layer is the ONLY one that adds both a header at the front and a trailer (FCS) at the end?',
    options: ['Layer 1 — Physical', 'Layer 2 — Data Link', 'Layer 3 — Network', 'Layer 4 — Transport'],
    answer: 1,
    explain: 'Ethernet (Layer 2) adds a 14-byte header (MACs + EtherType) and a 4-byte FCS (CRC-32) trailer to detect bit errors.',
  },
  {
    q: 'A packet passes through a home Router on its way to a remote web server. What changes at the router?',
    options: [
      'Both Source IP and Source MAC stay identical',
      'Destination IP changes; MAC addresses stay the same',
      'Layer-2 MAC header is replaced for the next hop; IP TTL decrements by 1',
      'The router decrypts TLS and rewrites HTTP headers',
    ],
    answer: 2,
    explain: 'Routers operate at Layer 3: they strip the old L2 frame, decrement IP TTL, and wrap a new L2 frame for the next link.',
  },
  {
    q: 'What is the PDU (Protocol Data Unit) name at Layer 4 (TCP) and Layer 3 (IP)?',
    options: ['Frame and Bit', 'Segment and Packet', 'Packet and Frame', 'Data and Segment'],
    answer: 1,
    explain: 'L7–L5 = Data, L4 = Segment (TCP) / Datagram (UDP), L3 = Packet, L2 = Frame, L1 = Bits.',
  },
  {
    q: 'A Layer-2 Ethernet switch receives a frame. What does it inspect to decide which port to forward it out of?',
    options: ['Destination IP address', 'Destination TCP port', 'Destination MAC address', 'HTTP Host header'],
    answer: 2,
    explain: 'Switches only climb up to Layer 2 and forward frames using their MAC address table.',
  },
];

export function renderPracticeView(root: HTMLElement) {
  let activeDeck: 'cidr' | 'osi' = 'cidr';
  let idx = 0;
  let score = 0;
  let answered = false;

  const paint = () => {
    const deck = activeDeck === 'cidr' ? CIDR_QUIZ : OSI_QUIZ;
    const deckTitle =
      activeDeck === 'cidr'
        ? 'Ch 1: Networks, Hosts, DHCP & CIDR Check'
        : 'Foundations: OSI 7-Layer Check';
    const deckTag = activeDeck === 'cidr' ? 'IPv4 & CIDR' : 'OSI MODEL';

    const switcherHtml = `
      <div class="cs-switcher-bar" style="margin-bottom:14px;">
        <span class="eyebrow" style="margin-right:8px;">QUIZ DECK</span>
        <div class="cs-switcher">
          <button class="cs-tab-btn ${activeDeck === 'cidr' ? 'is-active' : ''}" data-deck="cidr">
            Ch 1: Networks, Hosts, DHCP &amp; CIDR (${CIDR_QUIZ.length} Qs)
          </button>
          <button class="cs-tab-btn ${activeDeck === 'osi' ? 'is-active' : ''}" data-deck="osi">
            The OSI 7-Layer Model (${OSI_QUIZ.length} Qs)
          </button>
        </div>
      </div>`;

    const bindSwitcher = () => {
      root.querySelectorAll<HTMLButtonElement>('[data-deck]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextDeck = btn.dataset.deck as 'cidr' | 'osi';
          if (nextDeck !== activeDeck) {
            activeDeck = nextDeck;
            idx = 0;
            score = 0;
            answered = false;
            paint();
          }
        });
      });
    };

    const done = idx >= deck.length;
    if (done) {
      root.innerHTML = `
        <div class="subview__inner">
          ${switcherHtml}
          <div class="card quiz-card" style="max-width:640px;margin:20px auto;text-align:center;">
            <span class="chapter chapter--solution">QUIZ COMPLETE</span>
            <h2 class="subview__title" style="margin-top:12px;">You scored ${score} / ${deck.length}</h2>
            <p class="subview__sub" style="margin-top:8px;">
              ${score === deck.length ? 'Flawless! You’ve mastered every concept in this module.' : 'Great run — review the interactive lesson and try again for a perfect score.'}
            </p>
            <button id="quiz-retry" class="btn-pop" style="margin-top:18px;padding:10px 22px;">Try Again</button>
          </div>
        </div>`;
      bindSwitcher();
      root.querySelector('#quiz-retry')?.addEventListener('click', () => {
        idx = 0;
        score = 0;
        answered = false;
        paint();
      });
      return;
    }

    const item = deck[idx];
    root.innerHTML = `
      <div class="subview__inner">
        ${switcherHtml}
        <div class="subview__head">
          <div>
            <h1 class="subview__title">Practice: ${deckTitle}</h1>
            <p class="subview__sub">Test your mastery of networks, hosts, DHCP DORA, CIDR slash prefixes, usable host math, and cloud subnets.</p>
          </div>
          <span class="tag tag--mint">Score: ${score} / ${deck.length}</span>
        </div>
        <div class="quiz-grid">
          <div class="card quiz-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="eyebrow">Question ${idx + 1} of ${deck.length}</span>
              <span class="chapter chapter--technique">${deckTag}</span>
            </div>
            <h2 style="font-size:17px;margin-top:12px;line-height:1.4;">${item.q}</h2>
            <div class="quiz-options">
              ${item.options
                .map(
                  (opt, i) => `
                <button class="quiz-opt" data-opt="${i}">
                  <span class="timeline__dot" style="width:24px;height:24px;flex:none;">${String.fromCharCode(65 + i)}</span>
                  <span>${opt}</span>
                </button>`
                )
                .join('')}
            </div>
            <div id="quiz-feedback" style="margin-top:16px;"></div>
          </div>
          <div class="card quiz-card" style="background:var(--paper-2);">
            <span class="eyebrow">${activeDeck === 'cidr' ? 'Quick CIDR Formulas' : 'Quick Mnemonic'}</span>
            ${
              activeDeck === 'cidr'
                ? `<p style="margin-top:10px;color:var(--ink-2);font-size:12.5px;line-height:1.65;">
                    <b>IPv4 Total:</b> 4 Octets × 8 = 32 bits<br/>
                    <b>Host Bits:</b> <code>h = 32 − Prefix</code><br/>
                    <b>Total IPs:</b> <code>2^h</code><br/>
                    <b>Usable Hosts:</b> <code>2^h − 2</code><br/>
                    <b>DHCP Flow:</b> <b>D</b>iscover → <b>O</b>ffer → <b>R</b>equest → <b>A</b>ck
                  </p>
                  <p style="margin-top:12px;color:var(--muted);font-size:11.8px;line-height:1.55;">
                    /24 = 254 hosts · /25 = 126 · /26 = 62 · /27 = 30 · /28 = 14 · /29 = 6 · /30 = 2 · /16 = 65,534
                  </p>`
                : `<p style="margin-top:10px;color:var(--ink-2);font-size:12.5px;line-height:1.6;">
                    <b>Top → Bottom (7 → 1):</b><br/>
                    <b>A</b>ll <b>P</b>eople <b>S</b>eem <b>T</b>o <b>N</b>eed <b>D</b>ata <b>P</b>rocessing
                  </p>
                  <p style="margin-top:12px;color:var(--muted);font-size:12px;line-height:1.55;">
                    L7 Application · L6 Presentation · L5 Session · L4 Transport · L3 Network · L2 Data Link · L1 Physical
                  </p>`
            }
          </div>
        </div>
      </div>`;

    bindSwitcher();

    root.querySelectorAll<HTMLButtonElement>('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const pick = Number(btn.dataset.opt);
        const correct = pick === item.answer;
        if (correct) score++;
        root.querySelectorAll<HTMLButtonElement>('.quiz-opt').forEach((b, i) => {
          b.disabled = true;
          if (i === item.answer) b.classList.add('is-correct');
          else if (i === pick) b.classList.add('is-wrong');
        });
        const fb = root.querySelector('#quiz-feedback')!;
        fb.innerHTML = `
          <div class="callout ${correct ? 'callout--tip' : 'callout--warn'}">
            <div>
              <div class="callout__title">${correct ? 'CORRECT' : 'NOT QUITE'}</div>
              <p>${item.explain}</p>
            </div>
          </div>
          <button id="quiz-next" class="btn-pop" style="margin-top:12px;padding:9px 18px;">
            ${idx + 1 < deck.length ? 'Next Question →' : 'See Results →'}
          </button>`;
        fb.querySelector('#quiz-next')?.addEventListener('click', () => {
          idx++;
          answered = false;
          paint();
        });
      });
    });
  };

  paint();
}

export function renderNetLabView(root: HTMLElement) {
  let payloadBytes = 180;
  let useTls = true;
  let transport: 'tcp' | 'udp' = 'tcp';
  let ipVer: 'v4' | 'v6' = 'v4';
  let useEth = true;

  const paint = () => {
    const tlsBytes = useTls ? 29 : 0;
    const l4Bytes = transport === 'tcp' ? 20 : 8;
    const l3Bytes = ipVer === 'v4' ? 20 : 40;
    const l2Bytes = useEth ? 18 : 0;
    const overhead = tlsBytes + l4Bytes + l3Bytes + l2Bytes;
    const total = payloadBytes + overhead;
    const pct = ((overhead / total) * 100).toFixed(1);

    root.innerHTML = `
      <div class="subview__inner">
        <div class="subview__head">
          <div>
            <h1 class="subview__title">Net Lab: Live Packet Encapsulation</h1>
            <p class="subview__sub">Toggle protocols and payload size to see how headers wrap around an HTTP request in real time.</p>
          </div>
          <span class="tag tag--violet">Total Frame: ${total} B (${pct}% headers)</span>
        </div>

        <div class="lab-grid">
          <div class="card lab-panel">
            <span class="eyebrow">Configure Stack</span>
            <div style="margin-top:14px;display:grid;gap:14px;">
              <label style="display:grid;gap:5px;font-size:12px;font-weight:700;">
                L7 HTTP Payload: ${payloadBytes} bytes
                <input id="lab-size" type="range" min="40" max="1400" step="20" value="${payloadBytes}" />
              </label>
              <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;cursor:pointer;">
                <input id="lab-tls" type="checkbox" ${useTls ? 'checked' : ''} />
                L6 TLS 1.3 Encryption (+29 B)
              </label>
              <div style="display:grid;gap:6px;font-size:12px;font-weight:700;">
                L4 Transport Protocol
                <div style="display:flex;gap:8px;">
                  <button class="tool ${transport === 'tcp' ? 'is-on' : ''}" data-tr="tcp">TCP (20 B)</button>
                  <button class="tool ${transport === 'udp' ? 'is-on' : ''}" data-tr="udp">UDP (8 B)</button>
                </div>
              </div>
              <div style="display:grid;gap:6px;font-size:12px;font-weight:700;">
                L3 Network Protocol
                <div style="display:flex;gap:8px;">
                  <button class="tool ${ipVer === 'v4' ? 'is-on' : ''}" data-ip="v4">IPv4 (20 B)</button>
                  <button class="tool ${ipVer === 'v6' ? 'is-on' : ''}" data-ip="v6">IPv6 (40 B)</button>
                </div>
              </div>
              <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;cursor:pointer;">
                <input id="lab-eth" type="checkbox" ${useEth ? 'checked' : ''} />
                L2 Ethernet Frame + FCS (+18 B)
              </label>
            </div>
          </div>

          <div class="card lab-panel">
            <span class="eyebrow">Wire-Level Encapsulated Frame (${total * 8} bits)</span>
            <div class="packet-bar">
              ${useEth ? `<div class="packet-seg" style="background:#cde5bc;"><b>L2 ETH</b><span>14 B · MAC</span></div>` : ''}
              <div class="packet-seg" style="background:#f9e1a3;"><b>L3 IP${ipVer}</b><span>${l3Bytes} B · IP</span></div>
              <div class="packet-seg" style="background:#cfe0f5;"><b>L4 ${transport.toUpperCase()}</b><span>${l4Bytes} B · Port</span></div>
              ${useTls ? `<div class="packet-seg" style="background:#dfd3f4;"><b>L6 TLS</b><span>29 B · Enc</span></div>` : ''}
              <div class="packet-seg" style="background:#fbd3ad;flex:1;"><b>L7 HTTP PAYLOAD</b><span>${payloadBytes} B · GET /cart</span></div>
              ${useEth ? `<div class="packet-seg" style="background:#cde5bc;"><b>FCS</b><span>4 B · CRC</span></div>` : ''}
            </div>

            <div class="lab-stack">
              <div class="lab-layer" style="background:#fbd3ad;"><span><b>L7 Application</b> — HTTP GET /cart</span><span>${payloadBytes} B</span></div>
              <div class="lab-layer ${useTls ? '' : 'is-off'}" style="background:#dfd3f4;"><span><b>L6 Presentation</b> — TLS 1.3 Record + Auth Tag</span><span>+${tlsBytes} B</span></div>
              <div class="lab-layer" style="background:#cfe0f5;"><span><b>L4 Transport</b> — ${transport.toUpperCase()} Header (Ports, ${transport === 'tcp' ? 'Seq/Ack' : 'Length'})</span><span>+${l4Bytes} B</span></div>
              <div class="lab-layer" style="background:#f9e1a3;"><span><b>L3 Network</b> — IP${ipVer} Header (Src/Dst IP, TTL)</span><span>+${l3Bytes} B</span></div>
              <div class="lab-layer ${useEth ? '' : 'is-off'}" style="background:#cde5bc;"><span><b>L2 Data Link</b> — Ethernet Header (14 B) + FCS Trailer (4 B)</span><span>+${l2Bytes} B</span></div>
              <div class="lab-layer" style="background:#dcd8d2;"><span><b>L1 Physical</b> — Raw Bits on Wire (Ethernet MTU: 1,500 B)</span><span>${total * 8} bits</span></div>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector<HTMLInputElement>('#lab-size')?.addEventListener('input', (e) => {
      payloadBytes = Number((e.target as HTMLInputElement).value);
      paint();
    });
    root.querySelector<HTMLInputElement>('#lab-tls')?.addEventListener('change', (e) => {
      useTls = (e.target as HTMLInputElement).checked;
      paint();
    });
    root.querySelector<HTMLInputElement>('#lab-eth')?.addEventListener('change', (e) => {
      useEth = (e.target as HTMLInputElement).checked;
      paint();
    });
    root.querySelectorAll<HTMLButtonElement>('[data-tr]').forEach((b) =>
      b.addEventListener('click', () => {
        transport = b.dataset.tr as 'tcp' | 'udp';
        paint();
      })
    );
    root.querySelectorAll<HTMLButtonElement>('[data-ip]').forEach((b) =>
      b.addEventListener('click', () => {
        ipVer = b.dataset.ip as 'v4' | 'v6';
        paint();
      })
    );
  };

  paint();
}

export function renderCheatsheetsView(root: HTMLElement) {
  let activeTab: 'ch1' | 'cidr' | 'osi' = 'cidr';

  const rows = [
    ['7', 'Application', '#fbd3ad', 'Data', 'HTTP, HTTPS, DNS, SMTP, SSH, DHCP', 'Browser, Web Server, API Gateway', 'Creates user-facing protocol requests (e.g. GET /cart)'],
    ['6', 'Presentation', '#dfd3f4', 'Data', 'TLS 1.3, SSL, UTF-8, gzip, JSON', 'TLS Library, OS Crypto', 'Encryption, compression, character encoding'],
    ['5', 'Session', '#f4c7c3', 'Data', 'Sockets, TLS Resumption, NetBIOS', 'OS / App Runtime', 'Starts, tracks, and resumes ongoing dialogues'],
    ['4', 'Transport', '#cfe0f5', 'Segment / Datagram', 'TCP, UDP, QUIC', 'OS Kernel, L4 Load Balancer', 'Port numbers, reliability, flow & congestion control'],
    ['3', 'Network', '#f9e1a3', 'Packet', 'IPv4, IPv6, ICMP, OSPF, BGP', 'Router, L3 Switch', 'Logical IP addressing & global hop-by-hop routing'],
    ['2', 'Data Link', '#cde5bc', 'Frame', 'Ethernet (802.3), Wi-Fi (802.11), ARP', 'Switch, NIC, Wi-Fi AP', 'Local MAC addressing, framing & CRC error detection'],
    ['1', 'Physical', '#dcd8d2', 'Bits', '1000BASE-T, Fiber, RF Waves', 'Cables, Hubs, Repeaters, Transceivers', 'Raw electrical, optical, or radio signals on the wire'],
  ];

  const renderOsi = () => `
    <div class="subview__head">
      <div>
        <h1 class="subview__title">Cheatsheets: The OSI 7-Layer Reference</h1>
        <p class="subview__sub">Every layer, PDU, key protocol, hardware device, and responsibility at a glance.</p>
      </div>
      <span class="tag tag--sand">7 Layers · Top to Bottom</span>
    </div>
    <table class="osi-table">
      <thead>
        <tr>
          <th>Layer</th>
          <th>PDU</th>
          <th>Key Protocols</th>
          <th>Devices</th>
          <th>What It Does</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ([num, name, bg, pdu, protos, devs, desc]) => `
          <tr>
            <td><span class="layer-pill" style="background:${bg};">L${num} ${name}</span></td>
            <td><b>${pdu}</b></td>
            <td><code>${protos}</code></td>
            <td>${devs}</td>
            <td>${desc}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;

  const renderChapter1 = () => `
    <div class="subview__head">
      <div>
        <h1 class="subview__title">Chapter 1 Visual Mindmap: IP Address Structure & Octets</h1>
        <p class="subview__sub">Comprehensive visual cheatsheet breaking down dotted quad notation, 32-bit math, localhost, and octet binary conversions.</p>
      </div>
      <div style="display:flex;gap:6px;">
        <span class="tag tag--mint">IPv4 Fundamentals</span>
        <span class="tag tag--violet">32 Bits / 4 Bytes</span>
      </div>
    </div>

    <div class="cs-mindmap">
      <!-- Central Topic Badge -->
      <div class="cs-center-badge">
        <span class="cs-chapter-pill">Chapter 1</span>
        <h2 class="cs-center-title">Understanding IP Address Structure and Octets</h2>
      </div>

      <!-- Main Visual Mindmap Grid -->
      <div class="cs-grid">
        <!-- 1. Introduction to IP Address Structure -->
        <div class="cs-card cs-card--blue">
          <div class="cs-card__head">
            <span class="cs-num-badge">1</span>
            <h3>Introduction to IP Address Structure</h3>
          </div>
          <div class="cs-card__body">
            <ul class="cs-bullets">
              <li>This visual reference covers the foundational basics of IP Address Structure.</li>
              <li>
                <b>Key questions answered:</b>
                <div class="cs-sublist">
                  <span class="cs-q-pill"><span class="cs-mini-badge">1</span> What is an IP Address?</span>
                  <span class="cs-q-pill"><span class="cs-mini-badge">2</span> What is an Octet?</span>
                  <span class="cs-q-pill"><span class="cs-mini-badge">3</span> What is Dotted Quad Notation?</span>
                  <span class="cs-q-pill"><span class="cs-mini-badge">4</span> How do we represent an IP in Binary?</span>
                  <span class="cs-q-pill"><span class="cs-mini-badge">5</span> Why is an IPv4 Address exactly 32 bits long?</span>
                </div>
              </li>
              <li>Beginner-friendly and short visual guide.</li>
              <li>
                <b>Topics explored in upcoming lessons:</b>
                <div class="cs-pills-row" style="margin-top:6px;">
                  <span class="cs-pill cs-pill--blue">Subnet Masks</span>
                  <span class="cs-pill cs-pill--blue">Default Gateways</span>
                  <span class="cs-pill cs-pill--blue">MAC Addresses</span>
                  <span class="cs-pill cs-pill--blue">IP Routing</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- 2. Understanding Internet Protocol and IP Addresses -->
        <div class="cs-card cs-card--green">
          <div class="cs-card__head">
            <span class="cs-num-badge">2</span>
            <h3>Understanding Internet Protocol & IP Addresses</h3>
          </div>
          <div class="cs-card__body">
            <div class="cs-subbox cs-subbox--green">
              <h4 class="cs-subbox__title">What is IP?</h4>
              <ul class="cs-bullets">
                <li><b>IP</b> stands for <b>Internet Protocol</b>.</li>
                <li>It is the fundamental protocol used for communication across computer networks and the global Internet.</li>
              </ul>
              <!-- Visual Mini Network Topology -->
              <div class="cs-topology-graphic">
                <svg viewBox="0 0 280 90" width="100%" height="90" style="display:block;">
                  <!-- Internet Globe in center -->
                  <circle cx="140" cy="45" r="24" fill="#d6e5f6" stroke="var(--ink)" stroke-width="1.8"/>
                  <ellipse cx="140" cy="45" rx="24" ry="10" fill="none" stroke="var(--ink)" stroke-width="1.3" opacity="0.6"/>
                  <ellipse cx="140" cy="45" rx="10" ry="24" fill="none" stroke="var(--ink)" stroke-width="1.3" opacity="0.6"/>
                  <line x1="140" y1="21" x2="140" y2="69" stroke="var(--ink)" stroke-width="1.3" opacity="0.6"/>
                  <text x="140" y="48" font-size="8.5" font-weight="800" text-anchor="middle" fill="var(--ink)">INTERNET</text>

                  <!-- Left Laptop -->
                  <rect x="18" y="28" width="36" height="24" rx="3" fill="#fdfaf6" stroke="var(--ink)" stroke-width="1.8"/>
                  <line x1="12" y1="52" x2="60" y2="52" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/>
                  <text x="36" y="66" font-size="8" font-weight="700" text-anchor="middle" fill="var(--muted)">Laptop</text>

                  <!-- Right Top Server -->
                  <rect x="226" y="12" width="38" height="22" rx="3" fill="#fdfaf6" stroke="var(--ink)" stroke-width="1.8"/>
                  <line x1="230" y1="19" x2="260" y2="19" stroke="var(--ink)" stroke-width="1" opacity="0.4"/>
                  <circle cx="258" cy="27" r="1.8" fill="#2a7a3d"/>
                  <text x="245" y="42" font-size="8" font-weight="700" text-anchor="middle" fill="var(--muted)">Server</text>

                  <!-- Right Bottom Phone -->
                  <rect x="234" y="52" width="22" height="32" rx="4" fill="#fdfaf6" stroke="var(--ink)" stroke-width="1.8"/>
                  <circle cx="245" cy="78" r="2" fill="var(--ink)"/>
                  <text x="245" y="94" font-size="7.5" font-weight="700" text-anchor="middle" fill="var(--muted)">Mobile</text>

                  <!-- Connecting Curved Lines -->
                  <path d="M58 40 C 90 40, 105 45, 116 45" fill="none" stroke="#2a7a3d" stroke-width="2" marker-end="url(#cs-arrow)"/>
                  <path d="M164 40 C 185 35, 205 25, 224 25" fill="none" stroke="#2a7a3d" stroke-width="2"/>
                  <path d="M164 50 C 185 60, 205 68, 232 68" fill="none" stroke="#2a7a3d" stroke-width="2"/>
                </svg>
              </div>
            </div>

            <div class="cs-subbox cs-subbox--mint" style="margin-top:10px;">
              <h4 class="cs-subbox__title">What is Localhost?</h4>
              <ul class="cs-bullets">
                <li>Used to access your own computer.</li>
                <li>Common IPv4 address: <span class="cs-pill cs-pill--loopback">127.0.0.1</span></li>
                <li>Also called the <b>Loopback Address</b>.</li>
                <li>Requests to this address are routed back to your own machine.</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 3. Understanding Dotted Quad Notation -->
        <div class="cs-card cs-card--amber">
          <div class="cs-card__head">
            <span class="cs-num-badge">3</span>
            <h3>Understanding Dotted Quad Notation</h3>
          </div>
          <div class="cs-card__body">
            <div class="cs-subbox cs-subbox--amber">
              <h4 class="cs-subbox__title">What is Dotted Quad Notation?</h4>
              <ul class="cs-bullets">
                <li>IPv4 addresses are written in the form <code><b>a.b.c.d</b></code></li>
                <li>Each part (a, b, c, d) is a numerical value separated by dots.</li>
                <li>This is called <b>Dotted Quad Notation</b>.</li>
              </ul>
            </div>

            <div class="cs-example-box" style="margin-top:10px;">
              <div class="cs-example-label">Example</div>
              <div class="cs-example-ip">192.168.14.1</div>

              <!-- 4 Colored Octet Badges -->
              <div class="cs-octets-grid">
                <div class="cs-octet-col cs-octet--blue">
                  <div class="cs-octet-val">192</div>
                  <div class="cs-octet-sub">First Octet</div>
                </div>
                <div class="cs-octet-col cs-octet--green">
                  <div class="cs-octet-val">168</div>
                  <div class="cs-octet-sub">Second Octet</div>
                </div>
                <div class="cs-octet-col cs-octet--orange">
                  <div class="cs-octet-val">14</div>
                  <div class="cs-octet-sub">Third Octet</div>
                </div>
                <div class="cs-octet-col cs-octet--purple">
                  <div class="cs-octet-val">1</div>
                  <div class="cs-octet-sub">Fourth Octet</div>
                </div>
              </div>
            </div>

            <div class="cs-subbox cs-subbox--key" style="margin-top:10px;">
              <h4 class="cs-subbox__title">Key Points</h4>
              <ul class="cs-bullets">
                <li>Each part is called an <b>Octet</b>.</li>
                <li>Each octet can have a value from <b>0 to 255</b>.</li>
                <li>We will understand why this range exists in the binary section.</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 4. Binary Representation of an IPv4 Address -->
        <div class="cs-card cs-card--violet">
          <div class="cs-card__head">
            <span class="cs-num-badge">4</span>
            <h3>Binary Representation of an IPv4 Address</h3>
          </div>
          <div class="cs-card__body">
            <div class="cs-example-box">
              <div class="cs-example-label">Example: 192.168.14.1</div>
              <p style="font-size:11.5px;color:var(--ink-2);margin:6px 0;">In binary, the same IP address is represented as:</p>
              <div class="cs-binary-pills">
                <span class="cs-bin-chip cs-bin--blue">11000000</span>
                <span class="cs-bin-dot">.</span>
                <span class="cs-bin-chip cs-bin--green">10101000</span>
                <span class="cs-bin-dot">.</span>
                <span class="cs-bin-chip cs-bin--orange">00001110</span>
                <span class="cs-bin-dot">.</span>
                <span class="cs-bin-chip cs-bin--purple">00000001</span>
              </div>
            </div>

            <!-- Breakdown Table -->
            <div style="margin-top:12px;">
              <div class="cs-subbox__title" style="margin-bottom:6px;">Breakdown of Each Octet</div>
              <table class="cs-table">
                <thead>
                  <tr>
                    <th>Octet</th>
                    <th>Decimal Value</th>
                    <th>Binary Representation</th>
                    <th>Bits</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>1st</b></td>
                    <td>192</td>
                    <td><code>11000000</code></td>
                    <td>8 bits</td>
                  </tr>
                  <tr>
                    <td><b>2nd</b></td>
                    <td>168</td>
                    <td><code>10101000</code></td>
                    <td>8 bits</td>
                  </tr>
                  <tr>
                    <td><b>3rd</b></td>
                    <td>14</td>
                    <td><code>00001110</code></td>
                    <td>8 bits</td>
                  </tr>
                  <tr>
                    <td><b>4th</b></td>
                    <td>1</td>
                    <td><code>00000001</code></td>
                    <td>8 bits</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="cs-tip-callout" style="margin-top:10px;">
              <span class="cs-tip-icon">💡</span>
              <span>Each octet is represented using exactly <b>8 bits</b>.</span>
            </div>
          </div>
        </div>

        <!-- 5. Why Is IPv4 Exactly 32 Bits or 4 Bytes Long? -->
        <div class="cs-card cs-card--rose">
          <div class="cs-card__head">
            <span class="cs-num-badge">5</span>
            <h3>Why Is IPv4 Exactly 32 Bits or 4 Bytes Long?</h3>
          </div>
          <div class="cs-card__body">
            <div class="cs-split-row">
              <div class="cs-subbox" style="flex:1;">
                <h4 class="cs-subbox__title">Step-by-Step Explanation</h4>
                <div class="cs-steps-list">
                  <div class="cs-step-item"><span class="cs-mini-badge cs-mini--rose">1</span> An IPv4 address has 4 octets.</div>
                  <div class="cs-step-item"><span class="cs-mini-badge cs-mini--rose">2</span> Each octet consists of 8 bits.</div>
                  <div class="cs-step-item"><span class="cs-mini-badge cs-mini--rose">3</span> Total bits = 4 × 8 = <b>32 bits</b>.</div>
                  <div class="cs-step-item"><span class="cs-mini-badge cs-mini--rose">4</span> 8 bits = 1 byte.</div>
                  <div class="cs-step-item"><span class="cs-mini-badge cs-mini--rose">5</span> Therefore, 32 bits = <b>4 bytes</b>.</div>
                </div>
              </div>

              <div class="cs-formulas-col" style="flex:0.85;">
                <div class="cs-subbox__title">Key Formulas</div>
                <div class="cs-formula-pill cs-formula--blue">1 Octet = 8 bits</div>
                <div class="cs-formula-pill cs-formula--green">4 Octets = 4 × 8 = 32 bits</div>
                <div class="cs-formula-pill cs-formula--orange">32 bits = 4 bytes</div>
              </div>
            </div>

            <div class="cs-subbox cs-subbox--info" style="margin-top:10px;">
              <div style="display:flex;gap:8px;align-items:flex-start;">
                <span class="cs-info-icon">ℹ️</span>
                <div>
                  <h4 class="cs-subbox__title" style="margin:0;">Important Note</h4>
                  <p style="font-size:11.5px;color:var(--ink-2);margin:3px 0 0;line-height:1.45;">
                    This 32-bit structure applies only to <b>IPv4</b>. IPv6 uses <b>128 bits</b> to represent an address, which we will explore in a separate lesson.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 6. Final Summary -->
        <div class="cs-card cs-card--teal">
          <div class="cs-card__head">
            <span class="cs-num-badge">6</span>
            <h3>Final Summary</h3>
          </div>
          <div class="cs-card__body">
            <div class="cs-summary-list">
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">1</span>
                <div><b>IP:</b> Stands for Internet Protocol.</div>
              </div>
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">2</span>
                <div><b>Localhost:</b> <code>127.0.0.1</code> is the commonly used IPv4 loopback address.</div>
              </div>
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">3</span>
                <div><b>Dotted Quad Notation:</b> IPv4 addresses are represented using four numerical values separated by dots (<code>a.b.c.d</code>).</div>
              </div>
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">4</span>
                <div><b>Octet:</b> Each individual part of an IPv4 address is called an Octet.</div>
              </div>
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">5</span>
                <div><b>Binary Representation:</b> Each octet is represented using 8 bits.</div>
              </div>
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">6</span>
                <div><b>IPv4 Length:</b> Four octets multiplied by 8 bits gives us 32 bits.</div>
              </div>
              <div class="cs-summary-item">
                <span class="cs-mini-badge cs-mini--teal">7</span>
                <div><b>Total Size:</b> An IPv4 address is 32 bits or 4 bytes long.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Explore Banner -->
      <div class="cs-next-banner">
        <div class="cs-next-left">
          <span class="cs-target-emoji">🎯</span>
          <span><b>In upcoming lessons, we will learn about:</b></span>
        </div>
        <div class="cs-pills-row">
          <span class="cs-pill cs-pill--explore">Subnet Masks</span>
          <span class="cs-pill cs-pill--explore">Default Gateways</span>
          <span class="cs-pill cs-pill--explore">MAC Addresses</span>
          <span class="cs-pill cs-pill--explore">IP Routing</span>
        </div>
      </div>
    </div>
  `;

  const renderCidrSheet = () => {
    return `
      <div class="subview__head">
        <div>
          <h1 class="subview__title">Networks, Hosts &amp; CIDR Notation — Complete Mind Map</h1>
          <p class="subview__sub">Visual 11-topic mind map covering Networks &amp; Hosts, DHCP, LAN vs WAN, IPv4, CIDR, Subnetting, Key Formulas, VLSM &amp; Revision Facts.</p>
        </div>
        <div style="display:flex;gap:6px;">
          <span class="tag tag--mint">11 Key Topics</span>
          <span class="tag tag--violet">Complete Mind Map</span>
        </div>
      </div>

      <div class="cs-mm-wrap">
        <!-- Upper 3x3 Radial Mind Map Zone with Curved Branch Connectors -->
        <div class="cs-mm-radial-zone">
          <svg class="cs-mm-wires" viewBox="0 0 1200 720" preserveAspectRatio="none" aria-hidden="true">
            <!-- Center Hub (600, 360) radiating colored S-curves to Cards 1..8 -->
            <path d="M 465 315 C 390 275, 365 215, 310 185" fill="none" stroke="#2b6cb0" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 600 268 L 600 190" fill="none" stroke="#4d9a3a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 735 315 C 810 275, 835 215, 890 185" fill="none" stroke="#8b3d9c" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 445 360 C 395 360, 375 345, 340 345" fill="none" stroke="#d97724" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 755 360 C 805 360, 825 345, 860 345" fill="none" stroke="#25899c" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 465 405 C 390 445, 365 505, 310 535" fill="none" stroke="#4d9a3a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 600 452 L 600 530" fill="none" stroke="#8b3d9c" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M 735 405 C 810 445, 835 505, 890 535" fill="none" stroke="#6ba32d" stroke-width="3.2" stroke-linecap="round"/>
          </svg>

          <div class="cs-mm-upper-grid">
            <!-- CARD 1: 1. Network and Host Basics -->
            <div class="cs-mm-card cs-mm-card--blue">
              <div class="cs-mm-card__head">1. Network and Host Basics</div>
              <div class="cs-mm-card__body">
                <!-- Router + 4 Connected Hosts Graphic -->
                <svg width="128" height="112" viewBox="0 0 132 114" style="flex:none;">
                  <!-- Wi-Fi Signal Arcs -->
                  <path d="M56 18 a14 14 0 0 1 20 0" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round"/>
                  <path d="M50 12 a22 22 0 0 1 32 0" fill="none" stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round"/>
                  <circle cx="66" cy="22" r="2.5" fill="#2563eb"/>
                  <!-- Router Body -->
                  <rect x="42" y="28" width="48" height="15" rx="4" fill="#334155" stroke="#1e293b" stroke-width="1.6"/>
                  <circle cx="50" cy="35.5" r="2" fill="#4ade80"/>
                  <circle cx="57" cy="35.5" r="2" fill="#38bdf8"/>
                  <circle cx="80" cy="35.5" r="1.8" fill="#cbd5e1"/>
                  <!-- Tree Bus Lines -->
                  <path d="M66 43 V58 M18 58 H114 M18 58 V72 M50 58 V72 M82 58 V72 M114 58 V72" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round"/>
                  <!-- Laptop -->
                  <rect x="6" y="73" width="24" height="16" rx="2" fill="#93c5fd" stroke="#1e293b" stroke-width="1.5"/>
                  <path d="M3 90 H33" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
                  <!-- Phone -->
                  <rect x="42" y="73" width="16" height="24" rx="3" fill="#60a5fa" stroke="#1e293b" stroke-width="1.5"/>
                  <circle cx="50" cy="93.5" r="1.3" fill="#1e293b"/>
                  <!-- Tablet -->
                  <rect x="72" y="73" width="20" height="24" rx="3" fill="#93c5fd" stroke="#1e293b" stroke-width="1.5"/>
                  <circle cx="82" cy="93.5" r="1.3" fill="#1e293b"/>
                  <!-- Printer -->
                  <rect x="102" y="78" width="24" height="15" rx="2.5" fill="#cbd5e1" stroke="#1e293b" stroke-width="1.5"/>
                  <rect x="106" y="72" width="16" height="6" fill="#ffffff" stroke="#1e293b" stroke-width="1.3"/>
                  <rect x="106" y="90" width="16" height="6" fill="#f8fafc" stroke="#1e293b" stroke-width="1.2"/>
                </svg>

                <ul class="cs-mm-list">
                  <li><span class="cs-mm-dot"></span><div><b>Network:</b><br/>A group of connected devices</div></li>
                  <li><span class="cs-mm-dot"></span><div><b>Host:</b><br/>An individual device (with an IP)</div></li>
                  <li><span class="cs-mm-dot"></span><div><b>Example:</b> Laptop, Mobile</div></li>
                </ul>
              </div>
            </div>

            <!-- CARD 2: 2. DHCP – Dynamic Host Configuration -->
            <div class="cs-mm-card cs-mm-card--green">
              <div class="cs-mm-card__head">2. DHCP – Dynamic Host Configuration</div>
              <div class="cs-mm-card__body">
                <div style="display:flex;flex-direction:column;align-items:center;gap:6px;flex:none;width:118px;">
                  <svg width="88" height="68" viewBox="0 0 92 70">
                    <!-- 3 Server Blades -->
                    <rect x="10" y="6" width="54" height="15" rx="3" fill="#475569" stroke="#1e293b" stroke-width="1.6"/>
                    <circle cx="18" cy="13.5" r="2.2" fill="#4ade80"/><circle cx="25" cy="13.5" r="2.2" fill="#38bdf8"/>
                    <rect x="10" y="25" width="54" height="15" rx="3" fill="#475569" stroke="#1e293b" stroke-width="1.6"/>
                    <circle cx="18" cy="32.5" r="2.2" fill="#4ade80"/><circle cx="25" cy="32.5" r="2.2" fill="#38bdf8"/>
                    <rect x="10" y="44" width="54" height="15" rx="3" fill="#475569" stroke="#1e293b" stroke-width="1.6"/>
                    <circle cx="18" cy="51.5" r="2.2" fill="#4ade80"/><circle cx="25" cy="51.5" r="2.2" fill="#38bdf8"/>
                    <!-- Gear Badge -->
                    <circle cx="66" cy="48" r="14" fill="#93c5fd" stroke="#1e293b" stroke-width="1.8"/>
                    <circle cx="66" cy="48" r="5.5" fill="#f8fafc" stroke="#1e293b" stroke-width="1.6"/>
                  </svg>
                  <div class="cs-mm-ip-pill cs-mm-ip-pill--green" style="padding:4px 8px;width:100%;">
                    <small style="margin:0;font-weight:800;color:var(--ink);">Auto Assign<br/>IP Addresses</small>
                  </div>
                </div>

                <ul class="cs-mm-list">
                  <li>
                    <span class="cs-mm-chk">✓</span>
                    <div><b>Discovers → Offers → Requests → Acknowledges</b></div>
                  </li>
                  <li>
                    <span class="cs-mm-chk">✓</span>
                    <div>Provides <b>IP, Subnet Mask, Gateway, DNS</b></div>
                  </li>
                </ul>
              </div>
            </div>

            <!-- CARD 3: 3. LAN and WAN -->
            <div class="cs-mm-card cs-mm-card--purple">
              <div class="cs-mm-card__head">3. LAN and WAN</div>
              <div class="cs-mm-card__body" style="padding-bottom:10px;">
                <div class="cs-mm-split2">
                  <div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;">
                    <svg width="56" height="48" viewBox="0 0 60 52">
                      <polygon points="30,4 6,24 13,24 13,48 47,48 47,24 54,24" fill="#f8fafc" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
                      <polygon points="30,4 4,25 11,25 30,10 49,25 56,25" fill="#ef4444" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>
                      <path d="M23 34 a10 10 0 0 1 14 0" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round"/>
                      <path d="M26 38 a5 5 0 0 1 8 0" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round"/>
                      <circle cx="30" cy="42" r="2" fill="#2563eb"/>
                    </svg>
                    <div class="cs-mm-ip-pill cs-mm-ip-pill--blue" style="width:100%;padding:5px 6px;">
                      <b style="font-size:12px;">LAN</b>
                      <small>(Local Area Network)</small>
                    </div>
                  </div>

                  <div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;">
                    <svg width="56" height="48" viewBox="0 0 60 52">
                      <circle cx="30" cy="26" r="21" fill="#60a5fa" stroke="#1e293b" stroke-width="2"/>
                      <ellipse cx="30" cy="26" rx="10" ry="21" fill="none" stroke="#1e293b" stroke-width="1.5"/>
                      <line x1="9" y1="26" x2="51" y2="26" stroke="#1e293b" stroke-width="1.5"/>
                      <path d="M13 16 H47 M13 36 H47" stroke="#1e293b" stroke-width="1.3"/>
                    </svg>
                    <div class="cs-mm-ip-pill cs-mm-ip-pill--purple" style="width:100%;padding:5px 6px;">
                      <b style="font-size:12px;">WAN</b>
                      <small>(Wide Area Network)</small>
                    </div>
                  </div>
                </div>
              </div>
              <div class="cs-mm-footbar">
                <span><b>LAN:</b> Home/Office</span>
                <span>|</span>
                <span><b>WAN:</b> Internet</span>
              </div>
            </div>

            <!-- CARD 4: 4. IP Addresses -->
            <div class="cs-mm-card cs-mm-card--orange">
              <div class="cs-mm-card__head">4. IP Addresses</div>
              <div class="cs-mm-card__body">
                <div class="cs-mm-ip-pill cs-mm-ip-pill--purple" style="min-width:124px;">
                  <b>192.168.1.10</b>
                  <small>(32 bits, 4 octets)</small>
                </div>

                <ul class="cs-mm-list">
                  <li>
                    <span class="cs-mm-chk cs-mm-chk--orange">✓</span>
                    <div>
                      <b>Split into:</b>
                      <div style="margin-top:3px;padding-left:4px;font-weight:700;color:var(--ink-2);">
                        • Network Part<br/>
                        • Host Part
                      </div>
                    </div>
                  </li>
                  <li>
                    <span class="cs-mm-chk cs-mm-chk--orange">✓</span>
                    <div>Each octet: <b>0–255</b></div>
                  </li>
                </ul>
              </div>
            </div>

            <!-- CENTER HUB: Networks, Hosts & CIDR Notation Complete Mind Map -->
            <div class="cs-mm-hub-cell">
              <div class="cs-mm-hub">
                <svg width="144" height="52" viewBox="0 0 150 54">
                  <!-- Left Laptop -->
                  <rect x="14" y="18" width="32" height="21" rx="2.5" fill="#60a5fa" stroke="#ffffff" stroke-width="1.6"/>
                  <path d="M9 41 H51" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
                  <!-- Center Globe -->
                  <circle cx="75" cy="26" r="21" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
                  <ellipse cx="75" cy="26" rx="10" ry="21" fill="none" stroke="#bae6fd" stroke-width="1.4"/>
                  <line x1="54" y1="26" x2="96" y2="26" stroke="#bae6fd" stroke-width="1.4"/>
                  <line x1="75" y1="5" x2="75" y2="47" stroke="#bae6fd" stroke-width="1.4"/>
                  <!-- Right Laptop -->
                  <rect x="104" y="18" width="32" height="21" rx="2.5" fill="#60a5fa" stroke="#ffffff" stroke-width="1.6"/>
                  <path d="M99 41 H141" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
                </svg>
                <div class="cs-mm-hub__title">
                  Networks, Hosts &amp;<br/>
                  <span class="cs-mm-gold">CIDR Notation</span>
                </div>
                <div class="cs-mm-hub__sub">Complete Mind Map</div>
              </div>
            </div>

            <!-- CARD 5: 5. CIDR Notation -->
            <div class="cs-mm-card cs-mm-card--teal">
              <div class="cs-mm-card__head">5. CIDR Notation</div>
              <div class="cs-mm-card__body">
                <div style="text-align:center;flex:none;min-width:132px;">
                  <div class="cs-mm-ip-pill cs-mm-ip-pill--blue">
                    <b>192.168.1.0/24</b>
                  </div>
                  <div style="font-size:10.5px;font-weight:700;color:var(--ink-2);margin-top:6px;line-height:1.35;">
                    = 24 network bits,<br/>8 host bits
                  </div>
                </div>

                <ul class="cs-mm-list">
                  <li>
                    <span class="cs-mm-chk cs-mm-chk--teal">✓</span>
                    <div><b>Flexible IP Ranges</b></div>
                  </li>
                  <li>
                    <span class="cs-mm-chk cs-mm-chk--teal">✓</span>
                    <div><b>Common Prefixes:</b><br/><code>/8, /16, /24, /25, /26...</code></div>
                  </li>
                </ul>
              </div>
            </div>

            <!-- CARD 6: 6. Subnetting Basics -->
            <div class="cs-mm-card cs-mm-card--green">
              <div class="cs-mm-card__head">6. Subnetting Basics</div>
              <div class="cs-mm-card__body">
                <div class="cs-mm-tree">
                  <div class="cs-mm-ip-pill cs-mm-ip-pill--purple" style="width:100%;padding:5px 6px;">
                    <b style="font-size:11.8px;">192.168.1.0/24</b>
                  </div>
                  <svg width="144" height="28" viewBox="0 0 144 28">
                    <path d="M72 0 V11 M16 11 H128 M16 11 V24 M53 11 V24 M91 11 V24 M128 11 V24" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
                    <polygon points="16,27 13,22 19,22" fill="var(--ink)"/>
                    <polygon points="53,27 50,22 56,22" fill="var(--ink)"/>
                    <polygon points="91,27 88,22 94,22" fill="var(--ink)"/>
                    <polygon points="128,27 125,22 131,22" fill="var(--ink)"/>
                  </svg>
                  <div class="cs-mm-tree-kids">
                    <span class="cs-mm-tree-kid">/26</span>
                    <span class="cs-mm-tree-kid">/26</span>
                    <span class="cs-mm-tree-kid">/26</span>
                    <span class="cs-mm-tree-kid">/26</span>
                  </div>
                </div>

                <ul class="cs-mm-list">
                  <li>
                    <span class="cs-mm-chk">✓</span>
                    <div>Divide large networks into smaller subnets</div>
                  </li>
                  <li>
                    <span class="cs-mm-chk">✓</span>
                    <div>Better management, less broadcast traffic</div>
                  </li>
                </ul>
              </div>
            </div>

            <!-- CARD 7: 7. Key Formulas -->
            <div class="cs-mm-card cs-mm-card--purple">
              <div class="cs-mm-card__head">7. Key Formulas</div>
              <div class="cs-mm-card__body cs-mm-card__body--col" style="padding:10px 14px;">
                <table class="cs-mm-formulas">
                  <tbody>
                    <tr><td>Total Addresses</td><td>= 2<sup>(Host Bits)</sup></td></tr>
                    <tr><td>Usable Hosts</td><td>= 2<sup>(Host Bits)</sup> − 2</td></tr>
                    <tr><td>Subnets</td><td>= 2<sup>(Borrowed Bits)</sup></td></tr>
                    <tr><td>New Prefix</td><td>= Old Prefix + n</td></tr>
                    <tr><td>Block Size</td><td>= 256 − Mask Value</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- CARD 8: 8. VLSM and Supernetting -->
            <div class="cs-mm-card cs-mm-card--lime">
              <div class="cs-mm-card__head">8. VLSM and Supernetting</div>
              <div class="cs-mm-card__body">
                <div class="cs-mm-split2" style="text-align:center;align-items:start;">
                  <div>
                    <div style="font-size:13px;font-weight:800;color:var(--ink);margin-bottom:6px;">VLSM:</div>
                    <div style="font-size:11.5px;color:var(--ink-2);line-height:1.45;">
                      Different subnet sizes<br/>
                      <b>(e.g. /25, /26)</b>
                    </div>
                  </div>
                  <div>
                    <div style="font-size:13px;font-weight:800;color:var(--ink);margin-bottom:6px;">Supernetting:</div>
                    <div style="font-size:11.5px;color:var(--ink-2);line-height:1.45;">
                      Combine networks<br/>
                      <b>(e.g. /22)</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Lower 3-Card Summary Row (Cards 9, 10, 11) -->
        <div class="cs-mm-lower-grid">
          <!-- CARD 9: 9. Important Concepts -->
          <div class="cs-mm-card cs-mm-card--blue">
            <div class="cs-mm-card__head">9. Important Concepts</div>
            <div class="cs-mm-card__body">
              <ul class="cs-mm-list">
                <li><span class="cs-mm-dot"></span><div><b>Network Address:</b> e.g. <code>192.168.1.0</code></div></li>
                <li><span class="cs-mm-dot"></span><div><b>Broadcast Address:</b> e.g. <code>192.168.1.255</code></div></li>
                <li><span class="cs-mm-dot"></span><div><b>Subnet Mask:</b> e.g. <code>255.255.255.0</code></div></li>
                <li><span class="cs-mm-dot"></span><div><b>Default Gateway:</b> Router’s IP</div></li>
              </ul>
            </div>
          </div>

          <!-- CARD 10: 10. Quick Revision Facts + Remember Lightbulb Box -->
          <div class="cs-mm-card cs-mm-card--green">
            <div class="cs-mm-card__head">10. Quick Revision Facts</div>
            <div class="cs-mm-card__body" style="justify-content:space-between;gap:14px;">
              <ul class="cs-mm-list">
                <li><span class="cs-mm-chk">✓</span><div><b>IPv4 Size:</b> 32 bits</div></li>
                <li><span class="cs-mm-chk">✓</span><div><b>/24 →</b> 254 usable hosts</div></li>
                <li><span class="cs-mm-chk">✓</span><div><b>/16 →</b> 65,534 usable hosts</div></li>
                <li><span class="cs-mm-chk">✓</span><div><b>/26 →</b> 62 usable hosts</div></li>
              </ul>

              <div class="cs-mm-remember">
                <svg width="28" height="34" viewBox="0 0 28 34" style="flex:none;">
                  <path d="M14 2 a10 10 0 0 0 -6 18 v4 h12 v-4 a10 10 0 0 0 -6 -18 z" fill="#facc15" stroke="#854d0e" stroke-width="1.8"/>
                  <rect x="9" y="25" width="10" height="3" rx="1" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
                  <rect x="10.5" y="29" width="7" height="2.5" rx="1" fill="#64748b"/>
                </svg>
                <div style="font-size:11.5px;line-height:1.4;color:var(--ink);">
                  <b style="font-size:12.5px;display:block;margin-bottom:2px;">Remember:</b>
                  <b>Network</b> = Group<br/>
                  <b>Host</b> = Individual
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 11: 11. Key Takeaways -->
          <div class="cs-mm-card cs-mm-card--rose">
            <div class="cs-mm-card__head">11. Key Takeaways</div>
            <div class="cs-mm-card__body">
              <ul class="cs-mm-list">
                <li><span class="cs-mm-chk">✓</span><div>Understand network &amp; host concepts</div></li>
                <li><span class="cs-mm-chk">✓</span><div>Use CIDR to identify ranges</div></li>
                <li><span class="cs-mm-chk">✓</span><div>Subnet intelligently</div></li>
                <li><span class="cs-mm-chk">✓</span><div>Know the formulas and exceptions</div></li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Bottom Centered Pill Banner -->
        <div class="cs-mm-master-pill">
          <span class="cs-mm-chk" style="width:20px;height:20px;font-size:12px;">✓</span>
          <span>Master the Basics → <span class="cs-mm-gold">Build Strong Networking Skills!</span></span>
        </div>
      </div>
    `;
  };

  const paint = () => {
    root.innerHTML = `
      <div class="subview__inner">
        <div class="cs-switcher-bar">
          <span class="eyebrow" style="margin-right:8px;">CHEATSHEETS</span>
          <div class="cs-switcher">
            <button class="cs-tab-btn ${activeTab === 'ch1' ? 'is-active' : ''}" data-sheet="ch1">
              Ch 1.1: IP Address Structure &amp; Octets
            </button>
            <button class="cs-tab-btn ${activeTab === 'cidr' ? 'is-active' : ''}" data-sheet="cidr">
              Ch 1.3: Networks, Hosts, DHCP &amp; CIDR
            </button>
            <button class="cs-tab-btn ${activeTab === 'osi' ? 'is-active' : ''}" data-sheet="osi">
              The OSI 7-Layer Reference
            </button>
          </div>
        </div>
        <div id="cs-content" style="margin-top:14px;">
          ${activeTab === 'ch1' ? renderChapter1() : activeTab === 'cidr' ? renderCidrSheet() : renderOsi()}
        </div>
      </div>
    `;

    root.querySelectorAll<HTMLButtonElement>('.cs-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.sheet as 'ch1' | 'cidr' | 'osi';
        paint();
      });
    });
  };

  paint();
}

export function renderToolsView(root: HTMLElement) {
  let binInput = '192.128.168.43';
  let binOutput = '= 11000000.10000000.10101000.00101011';
  let binInvalid = false;

  let cidrIp = '192.168.142.1';
  let cidrPrefix = 24;

  const to8Bit = (n: number) => n.toString(2).padStart(8, '0');

  const convertToBin = (raw: string) => {
    const cleaned = raw.trim();
    const parts = cleaned.split('.');
    if (parts.length !== 4) return { ok: false, display: '= Invalid' };
    const nums: number[] = [];
    for (const p of parts) {
      if (!/^\d+$/.test(p)) return { ok: false, display: '= Invalid' };
      const n = Number(p);
      if (n < 0 || n > 255) return { ok: false, display: '= Invalid' };
      nums.push(n);
    }
    return { ok: true, display: `= ${nums.map(to8Bit).join('.')}`, octets: nums };
  };

  const convertToDec = (raw: string) => {
    const cleaned = raw.trim().replace(/^=\s*/, '');
    let groups: string[] = [];
    if (cleaned.includes('.')) {
      groups = cleaned.split('.').map((g) => g.trim());
    } else {
      const bitsOnly = cleaned.replace(/\s+/g, '');
      if (bitsOnly.length === 32 && /^[01]{32}$/.test(bitsOnly)) {
        groups = [
          bitsOnly.slice(0, 8),
          bitsOnly.slice(8, 16),
          bitsOnly.slice(16, 24),
          bitsOnly.slice(24, 32),
        ];
      } else {
        return { ok: false, display: '= Invalid' };
      }
    }
    if (groups.length !== 4) return { ok: false, display: '= Invalid' };
    const decs: number[] = [];
    for (const g of groups) {
      if (!/^[01]{8}$/.test(g)) return { ok: false, display: '= Invalid' };
      decs.push(parseInt(g, 2));
    }
    return { ok: true, display: `= ${decs.join('.')}`, octets: decs };
  };

  const computeSubnet = (ipStr: string, prefix: number) => {
    const parts = ipStr.trim().split('.').map(Number);
    const valid =
      parts.length === 4 &&
      parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255);
    if (!valid) return null;

    const ipInt =
      (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
    const maskInt = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;

    const intToIp = (val: number) =>
      [
        (val >>> 24) & 255,
        (val >>> 16) & 255,
        (val >>> 8) & 255,
        val & 255,
      ].join('.');

    const firstHost = prefix >= 31 ? netInt : (netInt + 1) >>> 0;
    const lastHost = prefix >= 31 ? bcastInt : (bcastInt - 1) >>> 0;
    const usableHosts =
      prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, Math.pow(2, 32 - prefix) - 2);

    const firstOctet = parts[0];
    const ipClass =
      firstOctet < 128
        ? 'Class A'
        : firstOctet < 192
          ? 'Class B'
          : firstOctet < 224
            ? 'Class C'
            : firstOctet < 240
              ? 'Class D (Multicast)'
              : 'Class E';
    const isPrivate =
      parts[0] === 10 ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168);
    const isLoopback = parts[0] === 127;

    return {
      network: intToIp(netInt),
      mask: intToIp(maskInt),
      broadcast: intToIp(bcastInt),
      firstHost: intToIp(firstHost),
      lastHost: intToIp(lastHost),
      usableHosts: usableHosts.toLocaleString(),
      ipClass,
      scope: isLoopback ? 'Loopback (Localhost)' : isPrivate ? 'Private LAN (RFC 1918)' : 'Public Internet',
    };
  };

  const COMMON_PORTS = [
    ['20 / 21', 'FTP', 'TCP', 'File Transfer Protocol (Data / Control)'],
    ['22', 'SSH', 'TCP', 'Secure Shell remote terminal & SFTP'],
    ['53', 'DNS', 'UDP / TCP', 'Domain Name System (Domain → IP resolution)'],
    ['67 / 68', 'DHCP', 'UDP', 'Dynamic Host Configuration Protocol (Auto IP assignment)'],
    ['80', 'HTTP', 'TCP', 'Unencrypted Web traffic'],
    ['443', 'HTTPS', 'TCP / QUIC', 'TLS-encrypted Web traffic'],
    ['3306', 'MySQL', 'TCP', 'MySQL database connections'],
    ['5432', 'PostgreSQL', 'TCP', 'PostgreSQL database connections'],
  ];

  const paint = () => {
    const sub = computeSubnet(cidrIp, cidrPrefix);

    root.innerHTML = `
      <div class="subview__inner">
        <div class="subview__head">
          <div>
            <h1 class="subview__title">Tools: Interactive Network Workbench</h1>
            <p class="subview__sub">Hands-on IPv4 ↔ 32-Bit Binary Converter, CIDR / Subnet Calculator, and Protocol Port Reference.</p>
          </div>
          <span class="tag tag--mint">IPv4 · CIDR · Ports</span>
        </div>

        <div class="lab-grid" style="grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));">
          <!-- Card 1: IPv4 <-> 32-Bit Binary Converter -->
          <div class="card lab-panel" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="eyebrow">1. IPv4 ↔ 32-BIT BINARY CONVERTER</span>
              <span class="chapter chapter--technique">32 BITS / 4 BYTES</span>
            </div>
            <p style="font-size:12px;color:var(--muted);line-height:1.5;margin:0;">
              Enter a dotted-decimal IPv4 address (e.g. <code>192.128.168.43</code>) or a 32-bit binary string (4 × 8 bits) and convert in either direction.
            </p>

            <div class="ipv4-conv-card" style="position:static;width:100%;max-width:100%;margin-top:4px;">
              <div class="ipv4-conv-top">
                <div class="ipv4-conv-badge" style="cursor:default;">
                  <span class="ipv4-conv-badge-title">IPv4</span>
                  <span class="ipv4-conv-badge-sub">32-bit</span>
                </div>
                <div class="ipv4-conv-screen">
                  <div class="ipv4-conv-input-row">
                    <input
                      id="tool-bin-input"
                      type="text"
                      value="${binInput}"
                      placeholder="192.128.168.43 or 32-bit binary..."
                      class="ipv4-conv-input"
                      spellcheck="false"
                      autocomplete="off"
                    />
                    <button id="tool-bin-clear" type="button" class="ipv4-conv-clear" title="Clear">×</button>
                  </div>
                  <div id="tool-bin-output" class="ipv4-conv-output ${binInvalid ? 'is-invalid' : ''}">
                    ${binOutput || '= Ready'}
                  </div>
                </div>
                <button id="tool-bin-copy" type="button" class="ipv4-conv-copy" title="Copy converted result">
                  <span>Copy</span>
                  <span id="tool-copy-icon" class="ipv4-conv-copy-icon">
                    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6">
                      <rect x="5" y="5" width="8" height="9" rx="1.5" />
                      <path d="M3 11V3.5A1.5 1.5 0 0 1 4.5 2H10" />
                    </svg>
                  </span>
                </button>
              </div>
              <div class="ipv4-conv-actions">
                <button id="tool-btn-to-ip" type="button" class="ipv4-conv-btn">Convert to IP</button>
                <button id="tool-btn-to-bin" type="button" class="ipv4-conv-btn">Convert to Binary</button>
              </div>
            </div>

            <div class="card" style="padding:12px 14px;background:var(--paper-2);">
              <span class="eyebrow" style="font-size:11px;">8-BIT OCTET POSITIONAL WEIGHTS</span>
              <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:8px;text-align:center;">
                ${[128, 64, 32, 16, 8, 4, 2, 1]
                  .map(
                    (w, i) => `
                  <div style="border:1.2px solid var(--line-strong);background:var(--surface);border-radius:6px;padding:6px 2px;">
                    <div style="font-size:10px;color:var(--muted);">2<sup>${7 - i}</sup></div>
                    <div style="font-size:12px;font-weight:800;color:var(--ink);margin-top:2px;">${w}</div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <!-- Card 2: IPv4 CIDR & Subnet Calculator -->
          <div class="card lab-panel" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="eyebrow">2. LAN SUBNET &amp; CIDR CALCULATOR</span>
              <span class="chapter chapter--solution">CHAPTER 2 · /${cidrPrefix}</span>
            </div>
            <p style="font-size:12px;color:var(--muted);line-height:1.5;margin:0;">
              Inspect how the prefix length (<code>/${cidrPrefix}</code>) splits an IPv4 address into Network ID, Default Gateway range, Usable Hosts, and Broadcast address.
            </p>

            <div style="display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end;">
              <label style="display:grid;gap:5px;font-size:11.5px;font-weight:700;">
                IPv4 Address
                <input
                  id="tool-cidr-ip"
                  type="text"
                  value="${cidrIp}"
                  style="height:34px;border:1.5px solid var(--ink);border-radius:8px;padding:0 10px;background:var(--surface);font-family:var(--font);font-size:12.5px;font-weight:700;color:var(--ink);"
                />
              </label>
              <label style="display:grid;gap:5px;font-size:11.5px;font-weight:700;min-width:130px;">
                CIDR Prefix: /${cidrPrefix}
                <input id="tool-cidr-prefix" type="range" min="8" max="30" step="1" value="${cidrPrefix}" />
              </label>
            </div>

            ${
              sub
                ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:2px;">
                    <div class="card" style="padding:9px 11px;background:var(--surface);">
                      <div style="font-size:10px;color:var(--muted);font-weight:700;">NETWORK ADDRESS</div>
                      <div style="font-size:13px;font-weight:800;margin-top:2px;">${sub.network}/${cidrPrefix}</div>
                    </div>
                    <div class="card" style="padding:9px 11px;background:var(--surface);">
                      <div style="font-size:10px;color:var(--muted);font-weight:700;">SUBNET MASK</div>
                      <div style="font-size:13px;font-weight:800;margin-top:2px;">${sub.mask}</div>
                    </div>
                    <div class="card" style="padding:9px 11px;background:var(--surface);">
                      <div style="font-size:10px;color:var(--muted);font-weight:700;">USABLE HOST RANGE</div>
                      <div style="font-size:12px;font-weight:800;margin-top:2px;">${sub.firstHost} – ${sub.lastHost}</div>
                    </div>
                    <div class="card" style="padding:9px 11px;background:var(--surface);">
                      <div style="font-size:10px;color:var(--muted);font-weight:700;">BROADCAST ADDRESS</div>
                      <div style="font-size:13px;font-weight:800;margin-top:2px;">${sub.broadcast}</div>
                    </div>
                    <div class="card" style="padding:9px 11px;background:var(--green-tile);">
                      <div style="font-size:10px;color:var(--ink-2);font-weight:700;">USABLE LAN HOSTS</div>
                      <div style="font-size:13px;font-weight:800;margin-top:2px;">${sub.usableHosts} hosts</div>
                    </div>
                    <div class="card" style="padding:9px 11px;background:var(--violet-tile);">
                      <div style="font-size:10px;color:var(--ink-2);font-weight:700;">ADDRESS SCOPE</div>
                      <div style="font-size:12px;font-weight:800;margin-top:2px;">${sub.scope}</div>
                    </div>
                  </div>`
                : `<div class="callout callout--warn"><div><div class="callout__title">INVALID IPv4</div><p>Enter a valid 4-octet IPv4 address (0–255 per octet).</p></div></div>`
            }
          </div>
        </div>

        <!-- Card 3: Essential Networking Ports Quick Reference -->
        <div class="card lab-panel" style="margin-top:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="eyebrow">3. ESSENTIAL NETWORK PORTS &amp; PROTOCOLS</span>
            <span class="tag tag--sand">Layer 4 / Layer 7</span>
          </div>
          <table class="osi-table">
            <thead>
              <tr>
                <th>Port</th>
                <th>Protocol</th>
                <th>Transport</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              ${COMMON_PORTS.map(
                ([port, proto, tr, desc]) => `
                <tr>
                  <td><b><code>${port}</code></b></td>
                  <td><span class="layer-pill" style="background:#cfe0f5;">${proto}</span></td>
                  <td><code>${tr}</code></td>
                  <td>${desc}</td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const binInputEl = root.querySelector<HTMLInputElement>('#tool-bin-input');
    const binOutputEl = root.querySelector<HTMLElement>('#tool-bin-output');

    binInputEl?.addEventListener('input', (e) => {
      binInput = (e.target as HTMLInputElement).value;
    });

    root.querySelector('#tool-bin-clear')?.addEventListener('click', () => {
      binInput = '';
      binOutput = '';
      binInvalid = false;
      paint();
    });

    root.querySelector('#tool-btn-to-bin')?.addEventListener('click', () => {
      const res = convertToBin(binInput);
      binOutput = res.display;
      binInvalid = !res.ok;
      if (binOutputEl) {
        binOutputEl.textContent = binOutput;
        binOutputEl.classList.toggle('is-invalid', binInvalid);
      }
    });

    root.querySelector('#tool-btn-to-ip')?.addEventListener('click', () => {
      const res = convertToDec(binInput);
      binOutput = res.display;
      binInvalid = !res.ok;
      if (binOutputEl) {
        binOutputEl.textContent = binOutput;
        binOutputEl.classList.toggle('is-invalid', binInvalid);
      }
    });

    root.querySelector('#tool-bin-copy')?.addEventListener('click', async () => {
      const textToCopy = binOutput ? binOutput.replace(/^=\s*/, '').trim() : binInput.trim();
      if (!textToCopy) return;
      try {
        await navigator.clipboard.writeText(textToCopy);
        const iconEl = root.querySelector<HTMLElement>('#tool-copy-icon');
        if (iconEl) {
          iconEl.innerHTML = `<span class="ipv4-conv-check">✔</span>`;
          setTimeout(() => {
            iconEl.innerHTML = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="5" width="8" height="9" rx="1.5" /><path d="M3 11V3.5A1.5 1.5 0 0 1 4.5 2H10" /></svg>`;
          }, 500);
        }
      } catch {}
    });

    root.querySelector<HTMLInputElement>('#tool-cidr-ip')?.addEventListener('change', (e) => {
      cidrIp = (e.target as HTMLInputElement).value;
      paint();
    });

    root.querySelector<HTMLInputElement>('#tool-cidr-prefix')?.addEventListener('input', (e) => {
      cidrPrefix = Number((e.target as HTMLInputElement).value);
      paint();
    });
  };

  paint();
}


