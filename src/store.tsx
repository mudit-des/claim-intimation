/* Demo state and journey logic. Every update clones the state, mutates the
   draft with plain functions (ported from the reference prototype), and
   commits it. Screens read state and call `act(...)`. */
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import {
  DEMO_OTP,
  FAMILY,
  GARAGES,
  POLICIES,
  REASONS,
  REL,
  SAMPLE_TEXT,
  SAMPLE_TEXT_G,
  SC,
  SEEDS,
  carOk,
  claimView,
  emailOk,
  fmtCar,
  idRx,
  mobOk,
  newCaptcha,
  normCar,
  rnd,
  topOf,
  type Claim,
  type Garage,
  type IdType,
  type Ins,
  type Journey,
  type Kind,
  type Policy,
  type Tone,
  type TrackOutcome,
} from "./data";

/** Loss types on the first Step 5 screen, as in the app's FNOL. */
export const LOSS: Record<string, string> = {
  accident: "Damaged in an accident",
  nonaccident: "Damaged, no accident",
  theft: "Stolen",
  vandalism: "Vandalised",
};
/** Shortest description we accept, as in the app. */
export const MIN_TEXT = 50;


/** Places the location search knows about (demo data). */
export const PLACES: { name: string; addr: string; area: string }[] = [
  { name: "Sobha Dream Acres", addr: "Balagere main rd, Devasthanagalu, Balagere, Varthur, Bengaluru, Karnataka, India", area: "Varthur, Bengaluru" },
  { name: "Sobha Royal Pavilion", addr: "Sarjapur - Marathahalli Rd, Kodathi, Bengaluru, Karnataka, India", area: "Kodathi, Bengaluru" },
  { name: "Sobha Windsor", addr: "Immadihalli Main Rd, Vijayanagara, Whitefield, Bengaluru, Karnataka, India", area: "Whitefield, Bengaluru" },
  { name: "Prestige Shantiniketan", addr: "Whitefield Main Rd, Thigalarapalya, Hoodi, Bengaluru, Karnataka, India", area: "Hoodi, Bengaluru" },
  { name: "Prestige Lakeside Habitat", addr: "Varthur Main Rd, Gunjur Village, Varthur, Bengaluru, Karnataka, India", area: "Varthur, Bengaluru" },
  { name: "Peenya Industrial Area", addr: "Phase 2, Peenya, Bengaluru, Karnataka, India", area: "Peenya, Bengaluru" },
  { name: "Indiranagar 100 Feet Road", addr: "HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka, India", area: "Indiranagar, Bengaluru" },
];
export const placeOf = (s: { d: Draft }) => PLACES.find((p) => p.name === s.d.lplace);
export const LOC_TYPE: Record<string, string> = { home: "Home/Office", site: "Accident site", police: "Police station" };
/** Step 5 screens that show the sub-progress bar, in order. */
/** How far Step 5 goes for this reporter:
    full    - the policyholder, Myself or A relative: garage, slot, review
    docs    - A friend or neighbour, or Other: up to the documents (no survey screen)
    details - a garage: up to the accident details */
export const flowDepth = (s: State): "full" | "docs" | "details" => {
  if (s.j === "ph") return "full";
  if (s.j !== "ob") return "details";
  const rel = D(s, "rel");
  if (!rel) return "full"; // the owner, from their registered number
  const top = topOf(rel);
  return top === "self" || top === "relative" ? "full" : "docs";
};
const stopsEarly = (s: State) => flowDepth(s) === "details";
const FULL_SEQ: ScreenId[] = ["describe", "details", "loc_search", "loc_map", "loc_addr", "docs", "survey", "g_top", "slot", "review"];
const DOCS_SEQ: ScreenId[] = ["describe", "details", "loc_search", "loc_map", "loc_addr", "docs"];
/** How far through the claim details (Step 5) this screen is, 0 to 1. */
export const fnolProgress = (s: State) => {
  const depth = flowDepth(s);
  const seq: ScreenId[] = depth === "full" ? FULL_SEQ : depth === "docs" ? DOCS_SEQ : ["describe", "details"];
  const key = s.screen === "g_more" || s.screen === "g_list" ? "g_top" : s.screen;
  const i = seq.indexOf(key);
  return i >= 0 ? (i + 1) / (seq.length + 1) : 1;
};
export const END_SCREENS: ScreenId[] = ["done", "reported", "tr_claim"];

export interface GarageOpt {
  id: string;
  name: string;
  area: string;
  addr: string;
  tag: "ACKO OWNED" | "ACKO PARTNER";
  /** Distance from the survey address, for the demo. */
  km: string;
  rating: string;
  note: string;
}
export const NET_GARAGES: GarageOpt[] = [
  { id: "kudlu", km: "5.4", name: "ACKO DRIVE Service Centre", area: "Kudlu Gate, Bengaluru", addr: "48/48&C, Garvebhavipalya, near 7th Mile Hosur Rd, Kudlu Gate, Bengaluru, Karnataka 560068", tag: "ACKO OWNED", rating: "4.2", note: "200+ owners of this car recommend it" },
  { id: "hsr", km: "6.1", name: "ACKO DRIVE Service Centre", area: "HSR Layout, Bengaluru", addr: "27th Main Rd, Sector 2, HSR Layout, Bengaluru, Karnataka 560102", tag: "ACKO OWNED", rating: "4.2", note: "150+ owners of this car recommend it" },
  { id: "aradhana", km: "7", name: "Aradhana Garage", area: "Whitefield, Bengaluru", addr: "12, ITPL Main Rd, Whitefield, Bengaluru, Karnataka 560066", tag: "ACKO PARTNER", rating: "4.5", note: "Experts in Maruti, Kia and Toyota repairs" },
  { id: "thanisandra", km: "9.3", name: "ACKO Drive Service Centre", area: "Thanisandra, Bengaluru", addr: "Thanisandra Main Rd, Bengaluru, Karnataka 560077", tag: "ACKO OWNED", rating: "4.5", note: "Body shop and paint booth on site" },
  { id: "ganesh", km: "8.2", name: "Sri Ganesh Motors", area: "Marathahalli, Bengaluru", addr: "Outer Ring Rd, Marathahalli, Bengaluru, Karnataka 560037", tag: "ACKO PARTNER", rating: "4.4", note: "Same-day minor repairs" },
  { id: "bharath", km: "6.8", name: "Bharath Auto Works", area: "Bellandur, Bengaluru", addr: "Sarjapur Rd, Bellandur, Bengaluru, Karnataka 560103", tag: "ACKO PARTNER", rating: "4.0", note: "Denting and painting specialists" },
];
export const garageOf = (s: State) => NET_GARAGES.find((g) => g.id === D(s, "gid"));
/** Survey days: the next five days, from tomorrow. */
export const slotDays = () => [1, 2, 3, 4, 5].map((n) => isoDay(n));
export const SLOTS: [string, string, boolean][] = [
  ["09-11", "09:00 - 11:00 AM", true],
  ["11-13", "11:00 - 01:00 PM", false],
  ["13-15", "01:00 - 03:00 PM", true],
  ["15-17", "03:00 - 05:00 PM", true],
  ["17-19", "05:00 - 07:00 PM", true],
];
export const slotLabel = (k: string) => SLOTS.find((x) => x[0] === k)?.[1] ?? "";
export const dayLabel = (iso: string) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `${iso === isoDay(1) ? "Tomorrow" : d.toLocaleDateString("en-GB", { weekday: "short" })}, ${date}`;
};
/** The pickup offer and garage question only apply when the car is with the reporter. */
const offersPickup = (s: State) => D(s, "where") === "me";

/** Local date as YYYY-MM-DD, offset by whole days (for the date of accident). */
export const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const fmtDate = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");
const drivable = (s: State) => (D(s, "drive") === "tow" ? "needs towing" : "can be driven");

export type ScreenId =
  | "home"
  | "entry"
  | "ph_home"
  | "ob_details"
  | "otp"
  | "car"
  | "ob_rel"
  | "g_gst"
  | "contacts"
  | "gnew"
  | "inputs"
  | "how"
  | "describe"
  | "details"
  | "loc_search"
  | "loc_map"
  | "loc_addr"
  | "docs"
  | "survey"
  | "garage_pick"
  | "g_top"
  | "g_more"
  | "g_list"
  | "slot"
  | "review"
  | "processing"
  | "reported"
  | "tr_phone"
  | "tr_list"
  | "tr_claim"
  | "done";

export interface Draft {
  [k: string]: string | undefined;
}

export interface State {
  screen: ScreenId;
  hist: ScreenId[];
  j: Journey | null;
  d: Draft;
  policy: Policy | null;
  garage: Garage | null;
  trace: [string, string, Tone][];
  outcome: { state: string; tone: Tone; rows: [string, string][] } | null;
  treat: Kind | null;
  kind: Kind | null;
  fyi: boolean;
  scn: string;
  cap: string | null;
  err: string | null;
  otpFor: string;
  otpNext: ScreenId;
  relSheet: boolean;
  ncbSheet: boolean;
  pickSheet: boolean;
  addrSheet: boolean;
  trPick: boolean;
  claims: Claim[];
  ins: Record<string, Ins>;
}

const initial: State = {
  screen: "home",
  hist: [],
  j: null,
  d: {},
  policy: null,
  garage: null,
  trace: [],
  outcome: null,
  treat: null,
  kind: null,
  fyi: false,
  scn: "S2",
  cap: null,
  err: null,
  otpFor: "",
  otpNext: "car",
  relSheet: false,
  ncbSheet: false,
  pickSheet: false,
  addrSheet: false,
  trPick: false,
  claims: [],
  ins: {},
};

/* ---------- helpers on a draft ---------- */
export const D = (s: State, k: string) => s.d[k] ?? "";

function T(s: State, key: string, val: string, tone: Tone = "") {
  const i = s.trace.findIndex((x) => x[0] === key);
  const row: [string, string, Tone] = [key, val, tone];
  if (i >= 0) s.trace[i] = row;
  else s.trace.push(row);
}

function go(s: State, id: ScreenId, back = false) {
  if (!back && s.screen !== id) s.hist.push(s.screen);
  s.screen = id;
  if (id !== "otp") s.err = null;
}

function seedInputs(s: State) {
  const g = s.j === "g";
  Object.assign(s.d, {
    where: g ? "garage" : "me",
    loc: g ? "Peenya, Bengaluru" : "Indiranagar, Bengaluru",
    gsel: "Acko recommended garage, free pickup and drop",
  });
}

export const claimsAll = (s: State) => SEEDS.concat(s.claims);
export const claimsFor = (s: State, m: string) => claimsAll(s).filter((c) => c.mobile === m);
export const curClaim = (s: State) => claimsAll(s).find((c) => c.ref === D(s, "trsel"));
export const curIns = (s: State): Ins | undefined => s.ins[D(s, "ref")];
export const viewOf = (s: State, c: Claim) => claimView(c, s.ins[c.ref], s.j === "ph");
/** Policies whose registered number is the logged-in number. */
export const policiesFor = (s: State) => Object.entries(POLICIES).filter(([, p]) => p.phones.includes(D(s, "lmobile")));
export const claimsOnCar = (s: State, car: string) => claimsAll(s).filter((c) => c.car === car);

/* ---------- validation per screen ---------- */
export const ok: Partial<Record<ScreenId, (s: State) => boolean>> = {
  entry: (s) => mobOk(D(s, "lmobile")),
  ob_details: (s) => mobOk(D(s, "mobile")),
  otp: (s) => D(s, "otp").length === 6,
  car: (s) => carOk(D(s, "car")) && (isFound(s) || D(s, "captcha").length >= 4),
  ob_rel: (s) => !!D(s, "rel") && D(s, "name").trim().length > 1,
  g_gst: (s) => idRx[(D(s, "idType") || "gst") as IdType].test(D(s, "gst")),
  contacts: (s) =>
    !!D(s, "contactSel") && (D(s, "contactSel") !== "new" || (D(s, "cname").trim().length > 1 && mobOk(D(s, "cmobile")) && emailOk(D(s, "cemail")))),
  gnew: (s) =>
    ["gname", "addr", "city"].every((k) => D(s, k).trim().length > 1) &&
    /^\d{6}$/.test(D(s, "pin")) &&
    D(s, "cname").trim().length > 1 &&
    mobOk(D(s, "cmobile")) &&
    emailOk(D(s, "cemail")),
  inputs: (s) => !!LOSS[D(s, "loss")],
  how: () => true,
  describe: (s) => D(s, "text").trim().length >= MIN_TEXT,
  details: (s) => ["injury", "date", "driving", "where", "drive"].every((k) => !!D(s, k)),
  loc_search: (s) => !!placeOf(s),
  loc_addr: (s) => !!D(s, "house").trim() && !!D(s, "area").trim() && !!LOC_TYPE[D(s, "ltype")],
  docs: (s) => !!D(s, "rc") && !!D(s, "dl"),
  g_more: (s) => !!garageOf(s),
  g_list: (s) => !!garageOf(s),
  slot: (s) => !!D(s, "sdate") && !!D(s, "stime"),
  tr_phone: (s) => mobOk(D(s, "mobile")),
  tr_list: (s) => !!D(s, "trsel"),
  ph_home: (s) => policiesFor(s).length > 0,
};
export const isFound = (s: State) => D(s, "carResult") === "found" || D(s, "carResult") === "expired";
export const canContinue = (s: State) => (ok[s.screen] ? ok[s.screen]!(s) : true);

/* ---------- step outcome ---------- */
const newIns = (s: State, kind = s.kind): Ins => ({
  tab: "wa",
  view: "msg",
  delegate: kind === "A" ? "yes" : null,
  inform: "both",
  result: null,
  reason: "",
  via: null,
  fbOpen: false,
  noresp: false,
  etext: D(s, "text"),
  eloc: D(s, "loc"),
  gsel: "acko",
});

function finish(s: State, kind: Kind, to: ScreenId = "done") {
  const p = s.policy!;
  s.kind = kind;
  s.d.ref = { A: "CLM-", B: "DRF-", C: "RPT-" }[kind] + rnd(7);
  const reporter = s.j === "g" ? `${D(s, "reporter")}, ${D(s, "gname") || s.garage?.name || "garage"}` : D(s, "name");
  const veh = `${p.make}, ${fmtCar(D(s, "car"))}`;
  const car = `${D(s, "where") === "garage" ? "At the garage" : "With the reporter"}, ${D(s, "loc")}, ${drivable(s)}`;
  const inc = `${D(s, "text").slice(0, 70)}…`;
  const role = D(s, "role");
  if (kind === "A")
    s.outcome = {
      state: "Claim raised",
      tone: "ok",
      rows: [
        ["Actor", s.fyi ? "Deemed verified via relationship" : "Verified actor, registered number"],
        ["Treatment", "A. Direct intimation"],
        ["Reporter", reporter + (role ? ` (${role})` : "")],
        ["Incident", inc],
        ["Vehicle", `${veh}. ${car}.`],
        ["Garage", D(s, "gsel")],
        [
          "Insured alert",
          s.fyi ? "Notice only on app, SMS, WhatsApp, email. Can review or deny. The claim proceeds without a response." : "None, reporter is the insured",
        ],
        ...(s.j === "ph" ? ([["Channel", "Logged in as the policyholder (existing FNOL)"]] as [string, string][]) : []),
      ],
    };
  else if (kind === "B")
    s.outcome = {
      state: "Draft, waiting for the insured",
      tone: "amber",
      rows: [
        ["Actor", `Verified with validation, ${role}`],
        ["Treatment", "B. Draft pending validation"],
        ["Reporter", `${reporter} (${role})`],
        ["Incident", inc],
        ["Vehicle", `${veh}. ${car}.`],
        ["Garage", `${D(s, "gsel")} (held until confirmed)`],
        ["Insured alert", "App, SMS, WhatsApp, email. Can confirm or review details."],
        ["Fallback", "Reporter taps Insured unable to verify with a reason; Acko calls the reporter and verifies manually"],
      ],
    };
  else
    s.outcome = {
      state: "Report recorded, insured completes",
      tone: "amber",
      rows: [
        ["Actor", `Unverified, ${role || "Other"}`],
        ["Treatment", "C. Report only. No garage chosen by the reporter."],
        ["Reporter", reporter],
        ["Incident", inc],
        ["Vehicle", `${veh}. ${car}.`],
        ["Insured alert", "App, SMS, WhatsApp, email. Can see, confirm and edit details, then choose the garage."],
        ["Fallback", "Acko calls the reporter and verifies manually if the insured cannot be reached"],
      ],
    };
  s.ins[s.d.ref] = newIns(s);
  s.claims.push({
    car: normCar(D(s, "car")),
    ref: s.d.ref,
    kind,
    veh: `${p.make} · ${fmtCar(D(s, "car"))}`,
    mask: p.mask,
    insFirst: p.holder.split(" ")[0],
    mobile: D(s, "mobile"),
    role,
    garage: D(s, "gsel"),
    when: "Just now",
  });
  go(s, to);
}

/** Logged-in policyholder files a claim on one of their cars: a verified
    actor, so it is a direct claim (treatment A) with no alert to anyone. */
function phFile(s: State, car: string) {
  const p = POLICIES[car];
  if (!p) return;
  const active = p.status === "active";
  s.policy = p;
  Object.assign(s.d, { car, phcar: car, mobile: D(s, "lmobile"), name: p.holder, role: "", carResult: active ? "found" : "expired" });
  s.treat = "A";
  s.fyi = false;
  seedInputs(s);
  T(s, "Vehicle", `${p.make}, ${fmtCar(car)}`);
  T(s, "Policy", active ? `Active until ${p.until}` : `Ended ${p.until}, flagged for admissibility`, active ? "ok" : "amber");
  T(s, "Class", "Verified actor (logged-in policyholder)", "ok");
  T(s, "Treatment", "A. Direct intimation", "ok");
  T(s, "Table row", "1");
  go(s, "inputs");
}

function fileClaim(s: State, to: ScreenId = "done") {
  if (s.treat !== "C") T(s, "Garage", D(s, "gsel"));
  finish(s, s.treat!, to);
}

/** The slot screen opens on the first available day, as in the app. */
function toSlot(s: State) {
  s.d.sdate ||= slotDays()[0];
  go(s, "slot");
}

function chooseGarage(s: State) {
  const g = garageOf(s)!;
  s.d.gsel = `${g.name}, ${g.area}${D(s, "pickup") === "yes" ? ", free pickup after survey" : ""}`;
  T(s, "Garage", s.d.gsel);
  toSlot(s);
}

/* ---------- primary action per screen ---------- */
const next: Partial<Record<ScreenId, (s: State) => void>> = {
  entry: (s) => {
    const m = D(s, "lmobile");
    if (s.j !== "ph") {
      resetJourney(s, "ph");
      s.d.lmobile = m;
      s.hist = ["home"];
    }
    s.otpFor = m;
    s.otpNext = "ph_home";
    T(s, "Login number", m);
    go(s, "otp");
  },
  ph_home: (s) => phFile(s, D(s, "phcar") || policiesFor(s)[0][0]),
  ob_details: (s) => {
    s.otpFor = D(s, "mobile");
    s.otpNext = "car";
    T(s, "Reporter number", D(s, "mobile"));
    go(s, "otp");
  },
  otp: (s) => {
    if (D(s, "otp") !== DEMO_OTP) {
      s.err = "That code does not match. Try again.";
      return;
    }
    s.err = null;
    s.d.otp = "";
    T(s, "Number check", "Mobile verified by code", "ok");
    if (s.otpNext === "ph_home") {
      const pols = policiesFor(s);
      T(s, "Policies on number", pols.length ? pols.map(([c, p]) => `${p.make}, ${fmtCar(c)}`).join("; ") : "None", pols.length ? "ok" : "amber");
      if (!pols.length) T(s, "Route", "Not a policyholder, shown the routes for everyone else", "amber");
      go(s, "ph_home");
      s.hist = ["home", "entry"];
      return;
    }
    go(s, s.otpNext);
  },
  car: (s) => {
    if (isFound(s)) {
      const p = s.policy!;
      const found = D(s, "carResult") === "found";
      T(s, "Vehicle", `${p.make}, ${fmtCar(D(s, "car"))}`);
      T(s, "Policy", found ? `Active until ${p.until}` : `Ended ${p.until}, flagged for admissibility`, found ? "ok" : "amber");
      if (s.j === "g") {
        s.treat = "C";
        s.fyi = true;
        s.d.role = "Garage";
        T(s, "Class", "Unverified actor (garage link)", "bad");
        T(s, "Treatment", "C. Report only, insured completes", "amber");
        T(s, "Table row", "6");
        seedInputs(s);
        go(s, "inputs");
        return;
      }
      if (p.phones.includes(D(s, "mobile"))) {
        s.treat = "A";
        s.fyi = false;
        s.d.name = p.holder;
        seedInputs(s);
        T(s, "Number match", "Mobile is the policyholder's registered number", "ok");
        T(s, "Class", "Verified actor (registered number)", "ok");
        T(s, "Treatment", "A. Direct intimation", "ok");
        T(s, "Table row", "1");
        go(s, "inputs");
      } else {
        T(s, "Number match", "Unrecognised mobile", "amber");
        go(s, "ob_rel");
      }
      return;
    }
    if (normCar(D(s, "captcha")) !== s.cap) {
      s.err = "The characters do not match. Try the new one.";
      s.cap = newCaptcha();
      s.d.captcha = "";
      return;
    }
    s.err = null;
    // Demo: an unknown number resolves to the Tata Punch policy.
    const p = POLICIES[normCar(D(s, "car"))] ?? POLICIES.KA05AB1234;
    if (!p) {
      s.d.carResult = "none";
      s.policy = null;
    } else {
      s.policy = p;
      s.d.carResult = p.status === "active" ? "found" : "expired";
    }
    s.cap = newCaptcha();
    s.d.captcha = "";
  },
  ob_rel: (s) => {
    const r = REL[D(s, "rel")];
    s.d.role = r.l;
    s.relSheet = false;
    T(s, "Reporter", `${D(s, "name")}, ${D(s, "mobile")}`);
    T(s, "Relationship", r.l);
    s.fyi = true;
    seedInputs(s);
    if (r.cls === "deemed") {
      s.treat = "A";
      T(s, "Class", "Deemed verified actor, via relationship", "ok");
      T(s, "Treatment", "A. Direct intimation, alert to insured", "ok");
      T(s, "Table row", "2");
    } else if (r.cls === "validation") {
      s.treat = "B";
      T(s, "Class", "Verified with validation", "amber");
      T(s, "Treatment", "B. Draft pending insured confirmation", "amber");
      T(s, "Table row", "3 to 4");
    } else {
      s.treat = "C";
      T(s, "Class", "Unverified actor", "bad");
      T(s, "Treatment", "C. Report only, insured completes", "amber");
      T(s, "Table row", "6");
    }
    go(s, "inputs");
  },
  g_gst: (s) => {
    const t = (D(s, "idType") || "gst") as IdType;
    const g = t === "gst" ? GARAGES[D(s, "gst")] : undefined;
    T(s, "Channel", "Garage link (direct channel)");
    if (g) {
      s.garage = g;
      T(s, "Garage", `${g.name}, ${g.area}`, "ok");
      go(s, "contacts");
    } else {
      s.garage = null;
      T(s, "Garage", "Not in garage master, details captured for review", "amber");
      go(s, "gnew");
    }
  },
  contacts: (s) => {
    const g = s.garage!;
    let who: string, phone: string;
    if (D(s, "contactSel") === "new") {
      who = D(s, "cname");
      phone = D(s, "cmobile");
    } else {
      const c = g.contacts.find((x) => x.id === D(s, "contactSel"))!;
      who = c.name;
      phone = c.phone;
    }
    s.d.reporter = who;
    s.otpFor = phone;
    s.otpNext = "car";
    s.d.mobile = phone;
    T(s, "Reporter", `${who}, garage contact`);
    go(s, "otp");
  },
  gnew: (s) => {
    s.d.reporter = D(s, "cname");
    s.otpFor = D(s, "cmobile");
    s.otpNext = "car";
    s.d.mobile = D(s, "cmobile");
    T(s, "Reporter", `${D(s, "cname")}, new garage contact`);
    go(s, "otp");
  },
  inputs: (s) => {
    T(s, "Loss type", LOSS[D(s, "loss")]);
    go(s, "how");
  },
  /** Get started opens the NCB sheet; Report the claim (or Next) moves on.
      A garage reporting a customer's car skips the NCB notice. */
  how: (s) => {
    if (s.j === "g") return go(s, "describe");
    if (!s.ncbSheet) return void (s.ncbSheet = true);
    s.ncbSheet = false;
    T(s, "NCB notice", "Shown before reporting");
    go(s, "describe");
  },
  describe: (s) => {
    T(s, "Incident", `${D(s, "text").slice(0, 46)}…`);
    go(s, "details");
  },
  details: (s) => {
    T(s, "Death or serious injury", D(s, "injury") === "yes" ? "Yes" : "No", D(s, "injury") === "yes" ? "bad" : "");
    T(s, "Date of accident", fmtDate(D(s, "date")));
    T(s, "Someone driving", D(s, "driving") === "yes" ? "Yes" : "No");
    T(s, "Car location", `${D(s, "where") === "garage" ? "At the garage" : "With reporter"}, ${D(s, "loc")}, ${drivable(s)}`);
    // The garage route and the "Other" relation stop here: the claim is filed and
    // the owner completes the rest. Everyone else goes on in full.
    if (stopsEarly(s)) return fileClaim(s);
    go(s, "loc_search");
  },
  loc_search: (s) => go(s, "loc_map"),
  loc_map: (s) => {
    const p = placeOf(s)!;
    s.d.loc = p.area;
    go(s, "loc_addr");
  },
  loc_addr: (s) => {
    T(s, "Survey address", `${D(s, "house")}, ${D(s, "area")}, ${placeOf(s)!.name} (${LOC_TYPE[D(s, "ltype")]})`);
    go(s, "docs");
  },
  docs: (s) => {
    T(s, "Documents", "RC and DL uploaded", "ok");
    // A friend, neighbour or Other stops here; the owner schedules the survey and picks the garage.
    if (flowDepth(s) === "docs") return fileClaim(s);
    go(s, "survey");
  },
  /** Continue opens the pickup offer when the car is with the reporter; otherwise the claim is filed. */
  survey: (s) => {
    T(s, "Damage survey", "At the survey address");
    if (!offersPickup(s)) return toSlot(s);
    if (!s.pickSheet) return void (s.pickSheet = true);
    s.pickSheet = false;
    s.d.pickup ||= "yes";
    T(s, "Car pick-up", D(s, "pickup") === "self" ? "Reporter drops the car" : "Complimentary pick-up after survey");
    if (s.treat === "C") return toSlot(s);
    go(s, "garage_pick");
  },
  garage_pick: (s) => go(s, "g_top"),
  g_top: (s) => {
    // Each card has its own button, which sets gid; the Next link takes the first.
    s.d.gid ||= NET_GARAGES[0].id;
    chooseGarage(s);
  },
  g_more: chooseGarage,
  g_list: chooseGarage,
  slot: (s) => {
    T(s, "Survey slot", `${dayLabel(D(s, "sdate"))}, ${slotLabel(D(s, "stime"))}`);
    go(s, "review");
  },
  review: (s) => go(s, "processing"),
  processing: (s) => fileClaim(s, "reported"),
  reported: (s) => {
    s.d.trsel = D(s, "ref");
    go(s, "tr_claim");
  },
  tr_phone: (s) => {
    s.otpFor = D(s, "mobile");
    s.otpNext = "tr_list";
    T(s, "Number", D(s, "mobile"));
    go(s, "otp");
  },
  tr_list: (s) => {
    const c = curClaim(s)!;
    const v = viewOf(s, c);
    T(s, "Claims found", String(claimsFor(s, D(s, "mobile")).length));
    T(s, "Claim", c.ref);
    T(s, "Role on claim", v.mode[0].toUpperCase() + v.mode.slice(1), v.mode === "proxy" ? "ok" : "amber");
    go(s, "tr_claim");
  },
  done: (s) => {
    if (s.j !== "ph") return fullReset(s);
    s.hist = ["home", "entry"];
    go(s, "ph_home", true);
  },
};

/* ---------- demo "fill this step" ---------- */
const fill: Partial<Record<ScreenId, (s: State) => void>> = {
  entry: (s) => (s.d.lmobile = SC[s.scn].mobile),
  ph_home: (s) => {
    const c = SC[s.scn].car;
    if (c && policiesFor(s).some(([k]) => k === c)) s.d.phcar = c;
  },
  ob_details: (s) => (s.d.mobile = SC[s.scn].mobile),
  otp: (s) => (s.d.otp = DEMO_OTP),
  car: (s) => {
    s.d.car = SC[s.scn].car;
    if (!s.cap) s.cap = newCaptcha();
    s.d.captcha = s.cap;
  },
  ob_rel: (s) => {
    const sc = SC[s.scn];
    s.d.name = sc.name;
    s.d.rel ||= sc.rel || "child"; // keep a relationship already picked
    s.d.top = topOf(s.d.rel);
    s.relSheet = false;
  },
  g_gst: (s) => {
    s.d.idType = "gst";
    s.d.gst = SC[s.scn].gst;
  },
  contacts: (s) => (s.d.contactSel = SC[s.scn].contact || "c1"),
  gnew: (s) => {
    const sc = SC[s.scn];
    Object.assign(s.d, { gname: sc.gname, addr: sc.addr, city: sc.city, pin: sc.pin, cname: sc.cname, cmobile: sc.cmobile, cemail: sc.cemail });
  },
  inputs: (s) => (s.d.loss = "accident"),
  describe: (s) => (s.d.text = s.j === "g" ? SAMPLE_TEXT_G : SAMPLE_TEXT),
  details: (s) => {
    Object.assign(s.d, { injury: "no", when: "yesterday", date: isoDay(-1), driving: "yes", drive: "safe" });
    s.d.where ||= s.j === "g" ? "garage" : "me";
  },
  loc_search: (s) => {
    s.d.lq = "Sobha";
    s.d.lplace = PLACES[0].name;
  },
  loc_addr: (s) => Object.assign(s.d, { house: "202, 77-A", area: "Block C, Sobha Dream Acres", ltype: "home" }),
  docs: (s) => Object.assign(s.d, { rc: "RC_KA05AB1234.pdf", dl: "DL_front_back.jpg" }),
  survey: (s) => {
    if (s.pickSheet) s.d.pickup = "yes";
  },
  g_more: (s) => (s.d.gid ||= NET_GARAGES[1].id),
  g_list: (s) => (s.d.gid ||= NET_GARAGES[2].id),
  slot: (s) => {
    s.d.sdate ||= slotDays()[0];
    s.d.stime ||= "13-15";
  },
  tr_phone: (s) => (s.d.mobile = SC[s.scn].mobile),
  tr_list: (s) => {
    const l = claimsFor(s, D(s, "mobile"));
    if (l.length) s.d.trsel = l[0].ref;
  },
};

/** Sample answers for Skip when the chosen demo scenario is for another route. */
const SAMPLE_FOR: Record<Journey, string> = { ob: "S2", g: "G1", tr: "T1", ph: "P1" };
const SKIP_DONE: ScreenId[] = ["home", "processing", ...END_SCREENS];
export const canSkip = (s: State) => !!s.j && !SKIP_DONE.includes(s.screen) && !!next[s.screen] && (s.screen !== "ph_home" || policiesFor(s).length > 0);

function resetJourney(s: State, j: Journey) {
  Object.assign(s, {
    j,
    d: {},
    policy: null,
    garage: null,
    trace: [],
    outcome: null,
    treat: null,
    err: null,
    cap: null,
    hist: [],
    fyi: false,
    kind: null,
    relSheet: false,
    ncbSheet: false,
  pickSheet: false,
  addrSheet: false,
    trPick: false,
  });
  T(
    s,
    "Channel",
    j === "g"
      ? "Garage link (direct channel)"
      : j === "tr"
        ? "Website, track a claim (outside login)"
        : j === "ph"
          ? "Website, logged in as policyholder"
          : "Website, file for someone else (direct channel)",
  );
}

function fullReset(s: State) {
  Object.assign(s, { ...initial, scn: s.scn, claims: s.claims, ins: s.ins, hist: [], trace: [], d: {} });
}

const firstScreen = (j: Journey): ScreenId => (j === "ob" ? "ob_details" : j === "tr" ? "tr_phone" : j === "ph" ? "entry" : "g_gst");

function startScenarioOn(s: State) {
  const sc = SC[s.scn];
  resetJourney(s, sc.j);
  s.screen = firstScreen(sc.j);
  s.hist = sc.j === "ph" ? ["home"] : ["home", "entry"];
}

/** Step position for the current journey, for the progress label. */
const fnolAt = (n: number) => ({ loc_search: n, loc_map: n, loc_addr: n, docs: n, survey: n, garage_pick: n, g_top: n, g_more: n, g_list: n, slot: n, review: n, processing: n });
export const STEPS: Record<Journey, Partial<Record<ScreenId, number>> & { total: number }> = {
  tr: { tr_phone: 1, otp: 2, tr_list: 3, total: 3 },
  ob: { ob_details: 1, otp: 2, car: 3, ob_rel: 4, inputs: 5, how: 5, describe: 5, details: 5, ...fnolAt(5), total: 5 },
  g: { g_gst: 1, contacts: 2, gnew: 2, otp: 3, car: 4, inputs: 5, how: 5, describe: 5, details: 5, ...fnolAt(5), total: 5 },
  ph: { otp: 1, ph_home: 2, inputs: 3, how: 3, describe: 3, details: 3, ...fnolAt(3), total: 3 },
};
export const stepOf = (s: State) => {
  const m = s.j ? STEPS[s.j] : null;
  const n = m?.[s.screen] ?? 0;
  return m && n ? { n, total: m.total } : null;
};

/* ---------- public actions ---------- */
export type InsAction = "deny" | "confirm" | "keep" | "unable" | "unreach" | "callok" | "calldeny" | "fbreq" | "noresp" | "reset";

function makeActions(update: (fn: (s: State) => void) => void) {
  return {
    set: (k: string, v: string) =>
      update((s) => {
        s.d[k] = v;
        if (k === "car" && s.d.carResult) {
          s.d.carResult = "";
          s.policy = null;
        }
      }),
    patch: (p: Partial<State>) => update((s) => Object.assign(s, p)),
    go: (id: ScreenId) => update((s) => go(s, id)),
    back: () =>
      update((s) => {
        const p = s.hist.pop();
        if (p) go(s, p, true);
      }),
    cta: () =>
      update((s) => {
        next[s.screen]?.(s);
      }),
    journey: (j: Journey) =>
      update((s) => {
        resetJourney(s, j);
        go(s, firstScreen(j));
      }),
    pickTop: (k: string) =>
      update((s) => {
        s.d.top = k;
        if (k === "relative") {
          s.relSheet = true;
          if (!FAMILY.includes(D(s, "rel"))) s.d.rel = "";
        } else {
          s.d.rel = k;
          s.relSheet = false;
        }
      }),
    pickRelative: (k: string) =>
      update((s) => {
        s.d.rel = k;
        s.d.top = "relative";
        s.relSheet = false;
      }),
    /** Tapping a loss card picks it and moves on, as in the app. */
    /** Tapping a search result picks it and opens the map to confirm it. */
    pickPlace: (name: string) =>
      update((s) => {
        s.d.lplace = name;
        next.loc_search!(s);
      }),
    /** Garage list: tapping a garage picks it and moves on to the slot. */
    pickGarage: (id: string) =>
      update((s) => {
        s.d.gid = id;
        chooseGarage(s);
      }),
    /** Pickup sheet: either answer moves on. */
    pickPickup: (v: "yes" | "self") =>
      update((s) => {
        s.d.pickup = v;
        next.survey!(s);
      }),
    pickLoss: (k: string) =>
      update((s) => {
        s.d.loss = k;
        next.inputs!(s);
      }),
    newCaptcha: () => update((s) => ((s.cap = newCaptcha()), undefined)),
    trackThis: () =>
      update((s) => {
        s.d.trsel = D(s, "ref");
        go(s, "tr_claim");
      }),
    phFile: (car: string) => update((s) => phFile(s, car)),
    phOpen: (ref: string) =>
      update((s) => {
        s.d.trsel = ref;
        T(s, "Claim", ref);
        go(s, "tr_claim");
      }),
    /** The logged-in policyholder confirms or denies a claim someone else reported. */
    phDecide: (ref: string, x: "confirm" | "deny") =>
      update((s) => {
        const c = claimsAll(s).find((k) => k.ref === ref);
        if (!c) return;
        const I = (s.ins[ref] ??= newIns(s, c.kind));
        Object.assign(I, { result: x === "confirm" ? "confirmed" : "denied", via: null });
        T(s, "Policyholder decision", x === "confirm" ? `Confirmed ${ref}` : `Denied ${ref}`, x === "confirm" ? "ok" : "bad");
      }),
    /** Dashboard pill: jump straight to what this person sees after logging in to track. */
    trackAs: (key: string) =>
      update((s) => {
        s.scn = key;
        startScenarioOn(s);
        s.d.mobile = SC[key].mobile;
        next.tr_phone!(s);
        s.d.otp = DEMO_OTP;
        next.otp!(s);
        fill.tr_list!(s);
        if (D(s, "trsel")) next.tr_list!(s);
      }),
    /** Dashboard pill: set the owner's response on the claim being tracked. */
    trackOutcome: (x: TrackOutcome) =>
      update((s) => {
        const c = curClaim(s);
        if (!c) return;
        const I = (s.ins[c.ref] ??= newIns(s, c.kind));
        Object.assign(I, { result: x === "waiting" ? null : x, via: null });
      }),
    startScenario: () => update(startScenarioOn),
    restart: () => update(fullReset),
    pickScenario: (k: string) =>
      update((s) => {
        s.scn = k;
        startScenarioOn(s);
      }),
    fillStep: (cont: boolean) =>
      update((s) => {
        // Not yet in the chosen scenario's journey (homepage, entry, login, or
        // a different journey): jump to its first screen and fill that.
        if (s.j !== SC[s.scn].j || s.screen === "home" || (s.screen === "entry" && SC[s.scn].j !== "ph")) {
          startScenarioOn(s);
          if (cont) return; // "Start scenario" opens step 1 so every screen is seen
        }
        if (END_SCREENS.includes(s.screen)) return;
        fill[s.screen]?.(s);
        if (!cont || !canContinue(s)) return;
        const wasCar = s.screen === "car";
        next[s.screen]?.(s);
        if (wasCar && s.screen === "car" && isFound(s)) next.car!(s);
      }),
    /** Next (header): if this step's answers get the person through, go to
        the next step. Otherwise fill the step with sample answers and stay, so
        they can see it filled; a second tap moves on. */
    skip: () =>
      update((s) => {
        if (!canSkip(s)) return;
        const from = s.screen;
        // 1. Answers on screen: tried on a copy so a dead end changes nothing.
        const noClaims = from === "tr_phone" && claimsFor(s, D(s, "mobile")).length === 0;
        if (canContinue(s) && !noClaims) {
          const t = structuredClone(s);
          next[t.screen]?.(t);
          // On the car step, finding the car counts: it stays so the reveal plays.
          if (t.screen !== from || t.ncbSheet !== s.ncbSheet || t.pickSheet !== s.pickSheet || t.addrSheet !== s.addrSheet || (from === "car" && isFound(t))) return void Object.assign(s, t);
        }
        // 2. Fill with sample answers and stay on this step.
        const keep = s.scn;
        if (SC[s.scn].j !== s.j) s.scn = SAMPLE_FOR[s.j!];
        if (from === "gnew" && !SC[s.scn].gname) s.scn = "G2";
        s.err = null;
        fill[from]?.(s);
        if (from === "entry" && !mobOk(D(s, "lmobile"))) s.d.lmobile = SC.P1.mobile;
        if (from === "tr_phone" && claimsFor(s, D(s, "mobile")).length === 0) s.d.mobile = SC.T1.mobile;
        if (from === "tr_list" && !D(s, "trsel")) {
          s.d.mobile = SC.T1.mobile;
          fill.tr_list!(s);
        }
        s.scn = keep;
      }),
    ins: (fn: (I: Ins, s: State) => void) =>
      update((s) => {
        const I = curIns(s);
        if (I) fn(I, s);
      }),
    insAct: (x: InsAction) =>
      update((s) => {
        const I = curIns(s);
        if (!I) return;
        if (x === "deny") Object.assign(I, { result: "denied", via: null });
        else if (x === "confirm") Object.assign(I, { result: "confirmed", via: null });
        else if (x === "keep") I.result = "kept";
        else if (x === "unable") Object.assign(I, { result: "fallback", via: "unable", reason: "" });
        else if (x === "unreach") Object.assign(I, { result: "fallback", via: "unreachable", reason: REASONS[4], tab: "app" });
        else if (x === "callok") Object.assign(I, { result: "confirmed", via: "call" });
        else if (x === "calldeny") Object.assign(I, { result: "denied", via: "call" });
        else if (x === "fbreq") Object.assign(I, { result: "fallback", via: "intimator" });
        else if (x === "noresp") I.noresp = !I.noresp;
        else if (x === "reset") s.ins[D(s, "ref")] = newIns(s);
      }),
  };
}

export type Actions = ReturnType<typeof makeActions>;
const Ctx = createContext<{ st: State; act: Actions } | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<State>(initial);
  const update = useCallback((fn: (s: State) => void) => {
    setSt((prev) => {
      const draft = structuredClone(prev);
      fn(draft);
      return draft;
    });
  }, []);
  const [act] = useState(() => makeActions(update));
  return <Ctx.Provider value={{ st, act }}>{children}</Ctx.Provider>;
}

export function useDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo must be used inside DemoProvider");
  return v;
}

// The demo state and its step handlers live in this module, so a hot update
// would leave the page running the old handlers. Reload the page instead.
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload());
