import { useEffect, useState } from "react";
import { configureSound, SoundToggle } from "react-isokit";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Globe,
  KeyRound,
  Laptop as LaptopIcon,
  Layers,
  Network,
  Printer,
  RotateCcw,
  Router as RouterIcon,
  ShieldAlert,
  Smartphone,
  Volume2,
} from "lucide-react";
import DnsResolverDiagram, {
  DNS_TARGETS,
  type StoryStage,
} from "@/components/ui/dns-resolver-diagram";
import LanGatewayDiagram, {
  GATEWAY_INFO,
  type LanStage,
} from "@/components/ui/lan-gateway-diagram";
import SecurityKey from "@/components/ui/security-key";
import FirewallRack from "@/components/ui/firewall-rack";
import HairlineRouter from "@/components/ui/hairline-router";
import Laptop from "@/components/ui/laptop";
import CheckoutTill from "@/components/ui/checkout-till";
import HairlinePhone from "@/components/ui/hairline-phone";
import PcCase from "@/components/ui/pc-case";

type ChapterMode = "chapter-1" | "chapter-2" | "standalone";

const CH1_META: ReadonlyArray<{
  step: StoryStage;
  badge: string;
  title: string;
  desc: string;
  nextLabel: string;
}> = [
  {
    step: 0,
    badge: "CH 01 · STEP 1 OF 4 · CLIENT LAPTOP",
    title: "Your Laptop wants to visit https://Example.com",
    desc: "Initially, only your laptop sits on the isometric surface. Click Next to summon the DNS Resolver Server from above.",
    nextLabel: "Next: Drop DNS Server →",
  },
  {
    step: 1,
    badge: "CH 01 · STEP 2 OF 4 · DNS RESOLUTION LOOP",
    title: "DNS Server descends & Red/Green lookup begins",
    desc: "The DNS Resolver lands on the surface. Your laptop continuously sends the HTTPS domain request (Red dot) and receives the IP address response (Green dot).",
    nextLabel: "Next: Reveal 4 IP Octets →",
  },
  {
    step: 2,
    badge: "CH 01 · STEP 3 OF 4 · 4 IPV4 OCTET CUBOIDS & BINARY",
    title: "Surface pans & reveals all 4 IPv4 Octet Cuboids one by one",
    desc: "The camera pans across the surface as the 4 octet cuboids drop in, and arrows from the resolved IP sequentially point to each block to reveal its decimal (0–255) and 8-bit binary value.",
    nextLabel: "Next: 32-Bit Binary & Total Bits →",
  },
  {
    step: 3,
    badge: "CH 01 · STEP 4 OF 4 · BINARY REPRESENTATION & TOTAL BITS",
    title: "Combining all 4 Octets into 32 Bits (4 Bytes = IPv4)",
    desc: "A curly brace gathers all four 8-bit binary octets into the complete Binary Representation card (11000000.10000000.10101000.00101011) and calculates Total Bits: 4 × 8 = 32 Bits = 4 Bytes = IPv4.",
    nextLabel: "Next: Go to Chapter 02 (LAN) →",
  },
];

const CH2_META: ReadonlyArray<{
  step: LanStage;
  badge: string;
  pillName: string;
  title: string;
  desc: string;
  nextLabel: string;
}> = [
  {
    step: 0,
    badge: "CH 02 · STEP 1 OF 6 · DEFAULT GATEWAY ROUTER",
    pillName: "0. Router (.1)",
    title: "Default Gateway Router (IP = 192.168.142.1 /24)",
    desc: "Initially, only the Wi-Fi Router sits in the center as the Default Gateway with IP 192.168.142.1. In a /24 subnet, the first 24 bits (192.168.142) stay identical for every device in the LAN!",
    nextLabel: "Next: Connect Host 1 (Laptop .2) →",
  },
  {
    step: 1,
    badge: "CH 02 · STEP 2 OF 6 · HOST 1 (LAPTOP)",
    pillName: "1. Laptop (.2)",
    title: "Host - 1 Laptop descends & receives IP = 192.168.142.2",
    desc: "The first Laptop drops onto the top-right of the LAN surface and connects to the Default Gateway. It shares the 192.168.142 prefix and takes host ID .2.",
    nextLabel: "Next: Connect Host 2 (PC .3) →",
  },
  {
    step: 2,
    badge: "CH 02 · STEP 3 OF 6 · HOST 2 (DESKTOP PC)",
    pillName: "2. PC Tower (.3)",
    title: "Host - 2 Desktop PC Tower descends & receives IP = 192.168.142.3",
    desc: "The Desktop PC Case drops onto the middle-right of the LAN surface and connects to the Default Gateway with IP 192.168.142.3. Click its side panel or power button to inspect!",
    nextLabel: "Next: Connect Host 3 (Printer .4) →",
  },
  {
    step: 3,
    badge: "CH 02 · STEP 4 OF 6 · HOST 3 (PRINTER)",
    pillName: "3. Printer (.4)",
    title: "Host - 3 Network Printer descends & receives IP = 192.168.142.4",
    desc: "The Network Printer / Checkout Till drops onto the bottom-center of the LAN and connects to the Default Gateway with IP 192.168.142.4. Press TOTAL on the till to feed a receipt!",
    nextLabel: "Next: Connect Host 4 (Laptop 2 .5) →",
  },
  {
    step: 4,
    badge: "CH 02 · STEP 5 OF 6 · HOST 4 (LAPTOP 2)",
    pillName: "4. Laptop 2 (.5)",
    title: "Host - 4 Second Laptop descends & receives IP = 192.168.142.5",
    desc: "The second Laptop drops onto the middle-left of the LAN surface and connects to the Default Gateway with IP 192.168.142.5.",
    nextLabel: "Next: Connect Host 5 (Mobile .6) →",
  },
  {
    step: 5,
    badge: "CH 02 · STEP 6 OF 7 · COMPLETE /24 LAN TOPOLOGY",
    pillName: "5. Mobile (.6)",
    title: "Host - 5 Smartphone completes the 192.168.142.0/24 LAN (.6)",
    desc: "The Mobile Phone drops onto the lower-right with IP 192.168.142.6! All 5 hosts (.2, .3, .4, .5, .6) are now connected to Default Gateway 192.168.142.1 in one complete /24 Local Area Network.",
    nextLabel: "Next: Drop Central Switch →",
  },
  {
    step: 6,
    badge: "CH 02 · STEP 7 OF 7 · CENTRAL NETWORK SWITCH",
    pillName: "6. Central Switch",
    title: "Connections Break → All 6 Devices Separate → Central Switch Lands & Connects All 6!",
    desc: "First, all direct connections break and all 6 devices (Router + 5 Hosts) separate outward to create a gap in the center. Then the 8-Port Gigabit Switch descends from above, lands on the floor with an impact wave, and establishes star connections to all 6 devices!",
    nextLabel: "↻ Replay Chapter 02",
  },
];

export default function App() {
  const [chapter, setChapter] = useState<ChapterMode>("chapter-2");
  const [ch1Stage, setCh1Stage] = useState<StoryStage>(0);
  const [ch2Stage, setCh2Stage] = useState<LanStage>(0);
  const [targetIdx, setTargetIdx] = useState(0);
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    configureSound({ defaultOn: true, volume: 0.55 });
  }, []);

  // Keyboard navigation (ArrowRight = Next, ArrowLeft = Back)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (chapter === "chapter-1") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          setCh1Stage((s) => (s < 3 ? ((s + 1) as StoryStage) : 0));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setCh1Stage((s) => (s > 0 ? ((s - 1) as StoryStage) : 0));
        }
      } else if (chapter === "chapter-2") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          setCh2Stage((s) => (s < 6 ? ((s + 1) as LanStage) : 0));
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setCh2Stage((s) => (s > 0 ? ((s - 1) as LanStage) : 0));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [chapter]);

  const handleCh1Next = () => {
    if (ch1Stage < 3) {
      setCh1Stage((ch1Stage + 1) as StoryStage);
    } else {
      setChapter("chapter-2");
      setCh2Stage(0);
    }
  };

  const handleCh1Back = () => {
    if (ch1Stage > 0) {
      setCh1Stage((ch1Stage - 1) as StoryStage);
    }
  };

  const handleCh2Next = () => {
    if (ch2Stage < 6) {
      setCh2Stage((ch2Stage + 1) as LanStage);
    } else {
      setCh2Stage(0);
    }
  };

  const handleCh2Back = () => {
    if (ch2Stage > 0) {
      setCh2Stage((ch2Stage - 1) as LanStage);
    }
  };

  const ch1Meta = CH1_META[ch1Stage]!;
  const ch2Meta = CH2_META[ch2Stage]!;

  return (
    <div className="min-h-screen w-full bg-[#e8e0d3] text-[#1e1b18] p-3 sm:p-5 flex flex-col items-center">
      {/* Top Navigation & Chapter Bar */}
      <div className="w-full max-w-7xl mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#1e1b18] bg-[#f9dfa2]">
            <Network className="h-4 w-4 text-[#1e1b18]" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#1e1b18]">
              Computer Networks — Interactive Isometric Lab
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Domain Selector when in Chapter 1 */}
          {chapter === "chapter-1" && (
            <div className="flex items-center gap-1.5 mr-1">
              {DNS_TARGETS.map((t, i) => (
                <button
                  key={t.domain}
                  type="button"
                  onClick={() => setTargetIdx(i)}
                  className={`rounded-lg border px-2.5 py-1 font-mono-code text-xs transition ${
                    targetIdx === i
                      ? "border-[#1e1b18] bg-[#f9dfa2] font-semibold text-[#1e1b18] shadow-[0_2px_0_#1e1b18]"
                      : "border-[#d2c6b2] bg-white text-[#5c564d] hover:bg-[#efe8da]"
                  }`}
                >
                  {t.domain} ({t.ip})
                </button>
              ))}
            </div>
          )}

          {/* Subnet Badge when in Chapter 2 */}
          {chapter === "chapter-2" && (
            <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-[#1e1b18] bg-[#fae5b2] px-2.5 py-1 font-mono-code text-xs font-bold text-[#1e1b18]">
              <RouterIcon className="h-3.5 w-3.5 text-[#be123c]" />
              <span>
                Gateway: {GATEWAY_INFO.ip} ({GATEWAY_INFO.cidr})
              </span>
            </div>
          )}

          {/* Chapter Switcher Tabs */}
          <div className="inline-flex rounded-xl border border-[#c9bda9] bg-[#ebe3d5] p-1">
            <button
              type="button"
              onClick={() => setChapter("chapter-1")}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-code text-xs font-medium transition ${
                chapter === "chapter-1"
                  ? "bg-[#1e1b18] text-[#fdfaf3]"
                  : "text-[#5c564d] hover:text-[#1e1b18]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Ch 1: DNS &amp; IPv4
            </button>
            <button
              type="button"
              onClick={() => setChapter("chapter-2")}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-code text-xs font-medium transition ${
                chapter === "chapter-2"
                  ? "bg-[#1e1b18] text-[#fdfaf3]"
                  : "text-[#5c564d] hover:text-[#1e1b18]"
              }`}
            >
              <RouterIcon className="h-3.5 w-3.5" />
              Ch 2: Default Gateway &amp; LAN (/24)
            </button>
            <button
              type="button"
              onClick={() => setChapter("standalone")}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-code text-xs font-medium transition ${
                chapter === "standalone"
                  ? "bg-[#1e1b18] text-[#fdfaf3]"
                  : "text-[#5c564d] hover:text-[#1e1b18]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              All 7 Components
            </button>
          </div>

          <SoundToggle className="inline-flex items-center gap-1.5 rounded-xl border border-[#c9bda9] bg-white px-3 py-1.5 font-mono-code text-xs font-medium text-[#1e1b18] hover:bg-[#f2ece1]">
            <Volume2 className="h-3.5 w-3.5" />
            <span>SFX</span>
          </SoundToggle>
        </div>
      </div>

      {/* ===================================================================
          CHAPTER 01: DNS RESOLUTION & 32-BIT IPV4 OCTET BREAKDOWN
         =================================================================== */}
      {chapter === "chapter-1" && (
        <div className="w-full max-w-7xl flex flex-col gap-3">
          <div className="w-full">
            <DnsResolverDiagram
              stage={ch1Stage}
              targetIndex={targetIdx}
              onOctetRevealChange={setRevealedCount}
            />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-4 sm:p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#1e1b18] bg-[#f9dfa2] px-2.5 py-0.5 font-mono-code text-[11px] font-bold text-[#1e1b18]">
                  {ch1Meta.badge}
                </span>

                <div className="flex flex-wrap items-center gap-1.5 ml-1">
                  {([0, 1, 2, 3] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setCh1Stage(s)}
                      className={`px-2.5 py-0.5 rounded-full font-mono-code text-[11px] border transition ${
                        ch1Stage === s
                          ? "border-[#1e1b18] bg-[#1e1b18] text-[#fdfaf3] font-bold"
                          : ch1Stage > s
                            ? "border-[#059669] bg-[#d1fae5] text-[#065f46] font-semibold"
                            : "border-[#c9bda9] bg-white text-[#7e776b]"
                      }`}
                    >
                      {s === 0
                        ? "1. Laptop Only"
                        : s === 1
                          ? "2. DNS Server Drop"
                          : s === 2
                            ? `3. 4 Octets (${ch1Stage >= 2 ? `${revealedCount}/4` : "4"})`
                            : "4. 32-Bit Total"}
                    </button>
                  ))}
                </div>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#1e1b18]">
                {ch1Meta.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5c564d] leading-relaxed">
                {ch1Meta.desc}
              </p>
            </div>

            <div className="flex items-center gap-3 self-end lg:self-center shrink-0">
              <button
                type="button"
                onClick={handleCh1Back}
                disabled={ch1Stage === 0}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1e1b18] bg-white px-4 py-2.5 font-mono-code text-xs sm:text-sm font-bold text-[#1e1b18] shadow-[0_3px_0_#1e1b18] transition hover:-translate-y-0.5 hover:bg-[#f2ece1] active:translate-y-0 disabled:opacity-35 disabled:pointer-events-none"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleCh1Next}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1e1b18] bg-[#bce3ff] px-5 py-2.5 font-mono-code text-xs sm:text-sm font-bold text-[#1e1b18] shadow-[0_3px_0_#1e1b18] transition hover:-translate-y-0.5 hover:bg-[#a3d7ff] active:translate-y-0"
              >
                <span>{ch1Meta.nextLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          CHAPTER 02: ROUTER (.1) + LAPTOP 1 (.2) + PRINTER (.3) + PC (.4) + LAPTOP 2 (.5) + MOBILE (.6)
         =================================================================== */}
      {chapter === "chapter-2" && (
        <div className="w-full max-w-7xl flex flex-col gap-3">
          <div className="w-full">
            <LanGatewayDiagram stage={ch2Stage} />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-4 sm:p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#1e1b18] bg-[#f9dfa2] px-2.5 py-0.5 font-mono-code text-[11px] font-bold text-[#1e1b18]">
                  {ch2Stage === 0
                    ? "CH 02 · STEP 1 OF 7 · DEFAULT GATEWAY ROUTER (.1)"
                    : ch2Stage === 1
                      ? "CH 02 · STEP 2 OF 7 · HOST - 1 LAPTOP (.2)"
                      : ch2Stage === 2
                        ? "CH 02 · STEP 3 OF 7 · HOST - 2 NETWORK PRINTER (.3)"
                        : ch2Stage === 3
                          ? "CH 02 · STEP 4 OF 7 · HOST - 3 DESKTOP PC (.4)"
                          : ch2Stage === 4
                            ? "CH 02 · STEP 5 OF 7 · HOST - 4 SECOND LAPTOP (.5)"
                            : ch2Stage === 5
                              ? "CH 02 · STEP 6 OF 7 · HOST - 5 MOBILE PHONE (.6)"
                              : "CH 02 · STEP 7 OF 7 · CENTRAL NETWORK SWITCH"}
                </span>

                <div className="flex flex-wrap items-center gap-1.5 ml-1">
                  {([0, 1, 2, 3, 4, 5, 6] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setCh2Stage(s)}
                      className={`px-2.5 py-0.5 rounded-full font-mono-code text-[11px] border transition ${
                        ch2Stage === s
                          ? "border-[#1e1b18] bg-[#1e1b18] text-[#fdfaf3] font-bold"
                          : ch2Stage > s
                            ? "border-[#059669] bg-[#d1fae5] text-[#065f46] font-semibold"
                            : "border-[#c9bda9] bg-white text-[#7e776b]"
                      }`}
                    >
                      {s === 0
                        ? "1. Router (.1)"
                        : s === 1
                          ? "2. Host - 1 Laptop (.2)"
                          : s === 2
                            ? "3. Host - 2 Printer (.3)"
                            : s === 3
                              ? "4. Host - 3 PC (.4)"
                              : s === 4
                                ? "5. Host - 4 Laptop 2 (.5)"
                                : s === 5
                                  ? "6. Host - 5 Mobile (.6)"
                                  : "7. Central Switch"}
                    </button>
                  ))}
                </div>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-[#1e1b18]">
                {ch2Stage === 0
                  ? "Default Gateway Router (IP = 192.168.142.1 /24)"
                  : ch2Stage === 1
                    ? "Host - 1 Laptop descends & receives blue packets (IP = 192.168.142.2 /24)"
                    : ch2Stage === 2
                      ? "Host - 2 Network Printer descends & prints receipts on packet arrival (IP = 192.168.142.3 /24)"
                      : ch2Stage === 3
                        ? "Host - 3 Desktop PC descends on the left side (IP = 192.168.142.4 /24)"
                        : ch2Stage === 4
                          ? "Host - 4 Second Laptop descends on the lower-left (IP = 192.168.142.5 /24)"
                          : ch2Stage === 5
                            ? "Host - 5 Mobile Phone completes the 192.168.142.0/24 LAN (IP = 192.168.142.6)"
                            : "Connections Break → All 6 Devices Separate → Central Switch Lands & Connects All 6!"}
              </h2>
              <p className="text-xs sm:text-sm text-[#5c564d] leading-relaxed">
                {ch2Stage === 0
                  ? "Click Next to pan the camera and drop the Chapter 1 Laptop (Host - 1) onto the top-right of the surface."
                  : ch2Stage === 1
                    ? "Click Next to pan the camera down and drop the Network Printer / Checkout Till (Host - 2 · IP = 192.168.142.3) below the Router."
                    : ch2Stage === 2
                      ? "Click Next to drop the Desktop PC Workstation (Host - 3 · IP = 192.168.142.4) onto the left side of the LAN surface."
                      : ch2Stage === 3
                        ? "Click Next to drop the second Chapter 1 Laptop (Host - 4 · IP = 192.168.142.5) onto the lower-left of the LAN surface below the Desktop PC."
                        : ch2Stage === 4
                          ? "Click Next to drop the Mobile Phone (Host - 5 · IP = 192.168.142.6) onto the lower-right of the LAN surface to complete all 5 hosts."
                          : ch2Stage === 5
                            ? "All 5 devices (.2, .3, .4, .5, .6) are connected to Default Gateway 192.168.142.1. Click Next to break the direct connections, separate all 6 devices outward, and drop the Central Network Switch!"
                            : "First all direct connections broke and all 6 devices separated to make an open gap in the center. Then the 8-Port Gigabit Switch descended from above, landed on the floor with an impact effect, and established star connections to all 6 devices (.1 through .6)!"}
              </p>
            </div>

            <div className="flex items-center gap-3 self-end lg:self-center shrink-0">
              <button
                type="button"
                onClick={handleCh2Back}
                disabled={ch2Stage === 0}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1e1b18] bg-white px-4 py-2.5 font-mono-code text-xs sm:text-sm font-bold text-[#1e1b18] shadow-[0_3px_0_#1e1b18] transition hover:-translate-y-0.5 hover:bg-[#f2ece1] active:translate-y-0 disabled:opacity-35 disabled:pointer-events-none"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleCh2Next}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1e1b18] bg-[#bce3ff] px-5 py-2.5 font-mono-code text-xs sm:text-sm font-bold text-[#1e1b18] shadow-[0_3px_0_#1e1b18] transition hover:-translate-y-0.5 hover:bg-[#a3d7ff] active:translate-y-0"
              >
                <span>
                  {ch2Stage === 0
                    ? "Next: Drop Host - 1 Laptop (.2) →"
                    : ch2Stage === 1
                      ? "Next: Drop Host - 2 Printer (.3) →"
                      : ch2Stage === 2
                        ? "Next: Drop Host - 3 PC (.4) →"
                        : ch2Stage === 3
                          ? "Next: Drop Host - 4 Laptop 2 (.5) →"
                          : ch2Stage === 4
                            ? "Next: Drop Host - 5 Mobile (.6) →"
                            : ch2Stage === 5
                              ? "Next: Drop Central Switch →"
                              : "↻ Replay Chapter 02"}
                </span>
                {ch2Stage < 6 ? (
                  <ArrowRight className="h-4 w-4" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          STANDALONE SHOWCASE OF ALL 7 INTEGRATED /components/ui COMPONENTS
         =================================================================== */}
      {chapter === "standalone" && (
        <div className="w-full max-w-7xl grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-5 flex flex-col items-center">
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-code text-xs font-bold">
                <RouterIcon className="h-4 w-4 text-[#3b82f6]" />
                hairline-router.tsx (Default Gateway)
              </span>
              <span className="font-mono-code text-[10px] bg-[#fae5b2] px-2 py-0.5 rounded">
                192.168.142.1
              </span>
            </div>
            <HairlineRouter style={{ width: 250 }} />
          </div>

          <div className="rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-5 flex flex-col items-center">
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-code text-xs font-bold">
                <LaptopIcon className="h-4 w-4 text-[#059669]" />
                laptop.tsx (Hairline Laptop)
              </span>
              <span className="font-mono-code text-[10px] bg-[#d1fae5] px-2 py-0.5 rounded">
                192.168.142.2 &amp; .5
              </span>
            </div>
            <Laptop style={{ width: 250 }} />
          </div>

          <div className="rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-5 flex flex-col items-center">
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-code text-xs font-bold">
                <Cpu className="h-4 w-4 text-[#d946ef]" />
                pc-case.tsx (3D Tower PC)
              </span>
              <span className="font-mono-code text-[10px] bg-[#f5d0fe] px-2 py-0.5 rounded">
                192.168.142.3
              </span>
            </div>
            <div className="w-48">
              <PcCase open on />
            </div>
          </div>

          <div className="rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-5 flex flex-col items-center">
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-code text-xs font-bold">
                <Printer className="h-4 w-4 text-[#0284c7]" />
                checkout-till.tsx (Printer)
              </span>
              <span className="font-mono-code text-[10px] bg-[#e0f2fe] px-2 py-0.5 rounded">
                192.168.142.4
              </span>
            </div>
            <div className="w-full">
              <CheckoutTill />
            </div>
          </div>

          <div className="rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-5 flex flex-col items-center">
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-code text-xs font-bold">
                <Smartphone className="h-4 w-4 text-[#ea580c]" />
                hairline-phone.tsx (Mobile)
              </span>
              <span className="font-mono-code text-[10px] bg-[#ffedd5] px-2 py-0.5 rounded">
                192.168.142.6
              </span>
            </div>
            <HairlinePhone style={{ width: 250 }} />
          </div>

          <div className="rounded-2xl border border-[#d4c8b6] bg-[#f7f2e7] p-5 flex flex-col items-center">
            <div className="w-full mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-code text-xs font-bold">
                <KeyRound className="h-4 w-4 text-[#b58732]" />
                security-key.tsx &amp; firewall-rack.tsx
              </span>
            </div>
            <div className="w-full grid grid-cols-1 gap-3">
              <SecurityKey />
              <FirewallRack />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
