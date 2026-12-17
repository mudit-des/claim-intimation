/* Sample data and pure helpers for the claim intimation demo.
   Ported from the reference prototype (claim-intimation-demo.html). */

export type Journey = "ob" | "g" | "tr" | "ph";
export type Kind = "A" | "B" | "C";
export type Tone = "ok" | "amber" | "bad" | "";

/* Demo dates count from today, so they always sit in the current month. */
const dayFrom = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};
/** "3 Dec" for a day this many days from today (negative is the past). */
export const shortDay = (days: number) => dayFrom(days).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
/** "3 Dec, 11:00 AM" */
export const stamp = (days: number, time: string) => `${shortDay(days)}, ${time}`;
/** "14 Mar 2027", a whole number of months from today. */
const monthsFrom = (months: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export interface Policy {
  make: string;
  status: "active" | "expired";
  until: string;
  holder: string;
  mask: string;
  phones: string[];
  phoneMask: string;
}

export interface GarageContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  mask: string;
}

export interface Garage {
  name: string;
  area: string;
  tier: string;
  contacts: GarageContact[];
}

export const POLICIES: Record<string, Policy> = {
  KA05AB1234: {
    make: "Tata Punch",
    status: "active",
    until: monthsFrom(3),
    holder: "Rohan Sharma",
    mask: "Ro••• Sh•••••",
    phones: ["9845012345"],
    phoneMask: "••••••••45",
  },
  KA01MX9087: {
    make: "Hyundai Creta",
    status: "expired",
    until: monthsFrom(-2),
    holder: "Priya Nair",
    mask: "Pr••• Na••",
    phones: ["9900011122"],
    phoneMask: "••••••••22",
  },
};

export const GARAGES: Record<string, Garage> = {
  "29AAACE1234F1Z5": {
    name: "Sri Venkateshwara Motors",
    area: "Peenya, Bengaluru",
    tier: "Acko network garage",
    contacts: [
      { id: "c1", name: "Suresh Kumar", role: "Service advisor", phone: "9448099001", mask: "94••••9001" },
      { id: "c2", name: "Anita Rao", role: "Front desk", phone: "9448099002", mask: "94••••9002" },
    ],
  },
};

export type RelClass = "deemed" | "validation" | "unverified";
export const REL: Record<string, { l: string; cls: RelClass }> = {
  self: { l: "Self, from a new number", cls: "deemed" },
  spouse: { l: "Spouse", cls: "deemed" },
  child: { l: "Son or daughter", cls: "deemed" },
  parent: { l: "Parent", cls: "deemed" },
  sibling: { l: "Brother or sister", cls: "deemed" },
  relative: { l: "Cousin or other relative", cls: "validation" },
  friend: { l: "Friend or neighbour", cls: "validation" },
  other: { l: "Other", cls: "unverified" },
};
export const FAMILY = ["spouse", "child", "sibling", "parent", "relative"];
export const topOf = (k: string) => (k === "self" ? "self" : k === "friend" ? "friend" : k === "other" ? "other" : "relative");

export const SAMPLE_TEXT =
  "I was reversing out of a parking spot at the mall yesterday evening and hit a pillar. The rear bumper is dented and the left tail light cover is cracked.";
export const SAMPLE_TEXT_G =
  "Customer brought the car in after it hit a pillar while reversing. Rear bumper is dented and the left tail light cover is cracked. Car is parked at our garage.";

export interface Scenario {
  j: Journey;
  l: string;
  name?: string;
  mobile?: string;
  car?: string;
  rel?: string | null;
  gst?: string;
  contact?: string;
  gname?: string;
  addr?: string;
  city?: string;
  pin?: string;
  cname?: string;
  cmobile?: string;
  cemail?: string;
}

export const SC: Record<string, Scenario> = {
  S1: { j: "ob", l: "Policyholder, from the registered number (A)", name: "Rohan Sharma", mobile: "9845012345", car: "KA05AB1234", rel: null },
  S2: { j: "ob", l: "Son, from his own number (A)", name: "Aarav Sharma", mobile: "9886077001", car: "KA05AB1234", rel: "child" },
  S3: { j: "ob", l: "Friend, while the owner is abroad (B)", name: "Meera Iyer", mobile: "9900055443", car: "KA05AB1234", rel: "friend" },
  S4: { j: "ob", l: "Tow operator, relationship Other (C)", name: "Imran Khan", mobile: "9731022334", car: "KA05AB1234", rel: "other" },
  G1: { j: "g", l: "Garage already in our master (C)", gst: "29AAACE1234F1Z5", contact: "c1", car: "KA05AB1234" },
  G2: {
    j: "g",
    l: "New garage, not in our master (C)",
    gst: "29BBBCD5678G1Z2",
    gname: "Shree Ganesh Auto Works",
    addr: "14, 2nd Cross, Peenya Industrial Area",
    city: "Bengaluru",
    pin: "560058",
    cname: "Manoj Gowda",
    cmobile: "9448012233",
    cemail: "manoj@shreeganesh.example",
    car: "KA05AB1234",
  },
  T1: { j: "tr", l: "Son tracks the claim he raised (proxy)", mobile: "9886077001" },
  T2: { j: "tr", l: "Parent follows a claim (observer)", mobile: "9811122233" },
  T3: { j: "tr", l: "Friend, waiting for the insured (B)", mobile: "9900055443" },
  T4: { j: "tr", l: "Tow operator, report only (C)", mobile: "9731022334" },
  T5: { j: "tr", l: "A number with no claims", mobile: "9000000000" },
  T6: { j: "tr", l: "Garage tracks its report (C)", mobile: "9448099001" },
  P1: { j: "ph", l: "Rohan logs in and files a claim (A)", mobile: "9845012345", car: "KA05AB1234" },
  P2: { j: "ph", l: "Priya logs in, her policy has ended", mobile: "9900011122", car: "KA01MX9087" },
  P3: { j: "ph", l: "A number with no policy tries to log in", mobile: "9886077001" },
};
export const SCENARIO_GROUPS: [string, string[]][] = [
  ["Policyholder, logged in", ["P1", "P2", "P3"]],
  ["Filing for someone else", ["S1", "S2", "S3", "S4"]],
  ["Garage link", ["G1", "G2"]],
  ["Track a claim", ["T1", "T2", "T3", "T4", "T6", "T5"]],
];

/** Track-a-claim states, as dashboard pills: who is tracking, by scenario. */
export const TRACK_STATES: [string, string][] = [
  ["T1", "Family, can act"],
  ["T2", "Family, view only"],
  ["T3", "Friend, draft"],
  ["T4", "Tow operator, report"],
  ["T6", "Garage, report"],
  ["T5", "No claims"],
];
export type TrackOutcome = "waiting" | "confirmed" | "denied" | "fallback";
export const TRACK_OUTCOMES: [TrackOutcome, string][] = [
  ["waiting", "Waiting for owner"],
  ["confirmed", "Owner confirmed"],
  ["denied", "Owner denied"],
  ["fallback", "Acko calls to verify"],
];

export interface Claim {
  ref: string;
  /** Registration number, normalised (KA05AB1234). */
  car: string;
  kind: Kind;
  veh: string;
  mask: string;
  insFirst: string;
  mobile: string;
  role: string;
  delegate?: "yes" | "no";
  stage?: number;
  when: string;
  times?: string[];
  garage?: string;
}

const VEH = "Tata Punch · KA 05 AB 1234";
const MASK = "Ro••• Sh•••••";
export const SEEDS: Claim[] = [
  {
    car: "KA05AB1234",
    ref: "CLM-4821903",
    kind: "A",
    veh: VEH,
    mask: MASK,
    insFirst: "Rohan",
    mobile: "9886077001",
    role: "Son or daughter",
    delegate: "yes",
    stage: 2,
    when: stamp(-14, "11:00 AM"),
    times: [stamp(-14, "11:20 AM"), stamp(-12, "2:00 PM")],
    garage: "Sri Venkateshwara Motors, Peenya",
  },
  {
    car: "KA05AB1234",
    ref: "CLM-4825310",
    kind: "A",
    veh: VEH,
    mask: MASK,
    insFirst: "Rohan",
    mobile: "9811122233",
    role: "Parent",
    delegate: "no",
    stage: 1,
    when: stamp(-11, "9:40 AM"),
    times: [stamp(-11, "10:05 AM")],
    garage: "Acko recommended garage",
  },
  {
    car: "KA05AB1234",
    ref: "DRF-3318420",
    kind: "B",
    veh: VEH,
    mask: MASK,
    insFirst: "Rohan",
    mobile: "9900055443",
    role: "Friend or neighbour",
    when: stamp(-11, "6:15 PM"),
    garage: "Acko recommended garage",
  },
  { car: "KA05AB1234", ref: "RPT-2207781", kind: "C", veh: VEH, mask: MASK, insFirst: "Rohan", mobile: "9731022334", role: "Other", when: stamp(-11, "8:30 PM") },
  { car: "KA05AB1234", ref: "RPT-2210045", kind: "C", veh: VEH, mask: MASK, insFirst: "Rohan", mobile: "9448099001", role: "Garage", when: stamp(-10, "10:10 AM") },
];

const MAIN: [string, string][] = [
  ["Claim registration", "Within a few hours"],
  ["Damage survey", "Within 2 days"],
  ["Repair estimate", "Within 24 hours"],
  ["Car repair", "Typically takes 3-7 working days"],
  ["Final invoice shared", "Within 2 days of repair completion"],
  ["Claim settled", "Within 2 days of repair completion"],
];
const HEADS: [string, string][] = [
  ["Claim is being registered", "The damage survey is scheduled next."],
  ["Damage survey is next", "A surveyor will inspect the car."],
  ["Repair estimate in progress", "We expect the estimate within 24 hours."],
  ["Car repair in progress", "Repairs usually take 3 to 7 working days."],
  ["Final invoice in progress", "Settlement follows within 2 days of repair completion."],
  ["Claim settled soon", "The claim is nearly complete."],
];

export const REASONS = [
  "Lost phone or changed number",
  "Away or hard to reach",
  "In hospital",
  "Cannot use the app or WhatsApp",
  "Not reachable on any channel",
  "Other",
];

export const GSEL: Record<string, string> = {
  acko: "Acko recommended garage",
  near: "Sri Venkateshwara Motors, Peenya",
  mine: "a garage of their choice",
};

/* ---------- insured alert state ---------- */
export type InsResult = null | "denied" | "confirmed" | "kept" | "fallback";
export type InsVia = null | "call" | "unable" | "unreachable" | "intimator";
export interface Ins {
  tab: "wa" | "app";
  view: "msg" | "review";
  delegate: "yes" | "no" | null;
  inform: "insured" | "intimator" | "both";
  result: InsResult;
  reason: string;
  via: InsVia;
  fbOpen: boolean;
  noresp: boolean;
  etext: string;
  eloc: string;
  gsel: "acko" | "near" | "mine";
}

/* ---------- claim status (track page) ---------- */
export type StepState = "done" | "now" | "todo";
/** owner: the policyholder on a live claim. decide: the policyholder on a
    claim someone else reported that waits for them. */
export type Mode = "proxy" | "observer" | "waiting" | "report" | "closed" | "owner" | "decide";
export interface ClaimView {
  mode: Mode;
  head: string;
  sub: string;
  pct: number;
  stage?: number;
  items: [string, string, StepState][];
}

const mainItems = (stage: number, times?: string[]): [string, string, StepState][] =>
  MAIN.map((m, i) => [m[0], i < stage ? (times && times[i]) || "Done" : m[1], i < stage ? "done" : i === stage ? "now" : "todo"]);

/** "a garage", "someone else", "your friend or neighbour"… for a claim's reporter role. */
export const reportedBy = (role: string) => (role === "Garage" ? "a garage" : !role || role === "Other" ? "someone else" : `your ${role.toLowerCase()}`);

export function claimView(c: Claim, I?: Ins, asOwner = false): ClaimView {
  const v = reporterView(c, I);
  if (!asOwner) return v;
  if (v.mode === "closed") return { ...v, sub: I?.via === "call" ? "Acko could not verify this claim." : "You denied this claim." };
  if (v.mode === "proxy" || v.mode === "observer") return { ...v, mode: "owner" };
  const who = reportedBy(c.role);
  if (I?.result === "fallback") return { ...v, mode: "decide", head: "Acko is verifying with the reporter", sub: `You can still confirm or deny it here.` };
  return c.kind === "B"
    ? { ...v, mode: "decide", head: "Waiting for you to confirm", sub: `Reported by ${who}. It becomes a claim once you confirm.` }
    : { ...v, mode: "decide", head: "Review and choose a garage", sub: `Reported by ${who}. Check the details and choose a garage to start the claim.` };
}

function reporterView(c: Claim, I?: Ins): ClaimView {
  const h = c.insFirst;
  const when = c.when || "Just now";
  let k = c.kind;
  const r = I?.result;
  let stage = c.stage || 0;
  let delegate = I ? I.delegate : c.delegate;
  if (r === "denied")
    return {
      mode: "closed",
      head: "Claim closed",
      sub: I!.via === "call" ? "Acko could not verify this claim." : `${h} denied this claim.`,
      pct: 0,
      items: [
        ["Claim intimated", when, "done"],
        ["Claim closed", I!.via === "call" ? "Not verified on the call" : "Denied by the insured", "done"],
      ],
    };
  if (r === "confirmed" && k !== "A") {
    if (k === "C") delegate = "no";
    k = "A";
    stage = 0;
  }
  if (k === "A") {
    const hd = HEADS[stage];
    return {
      mode: delegate === "yes" ? "proxy" : "observer",
      head: hd[0],
      sub: hd[1],
      pct: Math.round(((stage + 1.5) / 7) * 100),
      stage,
      items: [["Claim intimated", when, "done"], ...mainItems(stage, c.times)],
    };
  }
  const fb = r === "fallback";
  const todo = MAIN.map((m): [string, string, StepState] => [m[0], m[1], "todo"]);
  if (k === "B")
    return {
      mode: "waiting",
      head: fb ? "Acko will call you" : "Waiting for the insured",
      sub: fb ? `Acko calls you on ${c.mobile} to verify the claim manually.` : `The claim starts once ${h} confirms.`,
      pct: 8,
      items: [
        ["Draft saved", when, "done"],
        fb ? ["Manual verification by Acko", "Acko calls you to verify", "now"] : ["Insured confirms", `Waiting for ${h}`, "now"],
        ...todo,
      ],
    };
  return {
    mode: "report",
    head: fb ? "Acko will call you" : "Report received",
    sub: fb ? `Acko calls you on ${c.mobile} to verify.` : `${h} will review the details and choose a garage.`,
    pct: 8,
    items: [
      ["Report received", when, "done"],
      ["Insured notified", "App, SMS, WhatsApp and email", "done"],
      fb ? ["Manual verification by Acko", "Acko calls you to verify", "now"] : ["Insured reviews and chooses a garage", `Waiting for ${h}`, "now"],
      ...todo,
    ],
  };
}

export const ROLE: Record<Mode, string> = {
  proxy: "You manage this claim",
  observer: "You follow this claim",
  waiting: "You reported this claim",
  report: "You reported this claim",
  closed: "You reported this claim",
  owner: "Your policy",
  decide: "Your policy",
};
export const roleNote = (m: Mode, h: string) =>
  ({
    proxy: `${h} has let you manage this claim.`,
    observer: `${h} makes the decisions on this claim. You can follow its progress.`,
    waiting: `You reported this claim. It waits for ${h}.`,
    report: `You reported this. You can follow progress only; the details stay with ${h}.`,
    closed: "You reported this claim.",
    owner: "This is your policy. You make the decisions on this claim.",
    decide: "Only you can start this claim. Nothing happens until you decide.",
  })[m];

/* ---------- validation & formatting ---------- */
export const normCar = (s: string) =>
  String(s || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
/** Demo: any registration of 4+ letters or digits is accepted. */
export const carOk = (s: string) => normCar(s).length >= 4;
export const fmtCar = (s: string) => {
  const c = normCar(s);
  const m = c.match(/^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{4})$/);
  return m ? m.slice(1).join(" ") : c;
};
export type IdType = "gst" | "pan" | "udyam";
export const idRx: Record<IdType, RegExp> = {
  gst: /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/,
  pan: /^[A-Z]{5}\d{4}[A-Z]$/,
  udyam: /^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/,
};
export const idHint: Record<IdType, string> = { gst: "15 characters", pan: "10 characters", udyam: "Format UDYAM-XX-00-0000000" };
export const idPh: Record<IdType, string> = { gst: "29AAACE1234F1Z5", pan: "ABCDE1234F", udyam: "UDYAM-KA-03-0012345" };
export const mobOk = (s: string) => /^[6-9]\d{9}$/.test(s || "");
export const emailOk = (s: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s || "");
export const rnd = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, "0");
export const maskMobile = (m: string) => `${m.slice(0, 2)}••••••${m.slice(-2)}`;
export const newCaptcha = () => {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join("");
};
export const DEMO_OTP = "123456";
