/* The phone-width web journey: entry page, file for someone else, garage
   link and track a claim. One component per screen. */
import { useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AckoHome } from "./AckoHome";
import lossAccident from "./assets/fnol/loss-accident.svg";
import lossNonAccident from "./assets/fnol/loss-nonaccident.svg";
import lossTheft from "./assets/fnol/loss-theft.svg";
import lossVandalism from "./assets/fnol/loss-vandalism.svg";
import stageReport from "./assets/fnol/stage-report.svg";
import stageReview from "./assets/fnol/stage-review.svg";
import stageRepair from "./assets/fnol/stage-repair.svg";
import stageSettle from "./assets/fnol/stage-settle.svg";
import ncbArt from "./assets/fnol/ncb.svg";
import mapImg from "./assets/fnol/map.jpg";
import pickupArt from "./assets/fnol/pickup.png";
import reportedArt from "./assets/fnol/reported.png";
import surveyCar from "./assets/fnol/survey-car.png";
import garagePickArt from "./assets/fnol/garage-pick.png";
import addrChangeArt from "./assets/fnol/addr-change.png";
import knowSurvey from "./assets/fnol/know-survey.png";
import knowGarage from "./assets/fnol/know-garage.png";
import knowEstimate from "./assets/fnol/know-estimate.png";
import gTop1 from "./assets/fnol/garage/top-1.jpg";
import gTop2 from "./assets/fnol/garage/top-2.jpg";
import gTop3 from "./assets/fnol/garage/top-3.jpg";
import gTop4 from "./assets/fnol/garage/top-4.jpg";
import gAltA1 from "./assets/fnol/garage/alt-a1.jpg";
import gAltA2 from "./assets/fnol/garage/alt-a2.jpg";
import gAltB1 from "./assets/fnol/garage/alt-b1.jpg";
import gAltB2 from "./assets/fnol/garage/alt-b2.jpg";
import tataPunch from "./assets/tata-punch.png";
import gThumb from "./assets/fnol/garage/thumb.jpg";
import ben1 from "./assets/fnol/garage/ben-1.png";
import ben2 from "./assets/fnol/garage/ben-2.png";
import ben3 from "./assets/fnol/garage/ben-3.png";
import ben4 from "./assets/fnol/garage/ben-4.png";
import ben5 from "./assets/fnol/garage/ben-5.png";
import ben6 from "./assets/fnol/garage/ben-6.png";
import { Typography } from "@acko/typography";
import { Button } from "@acko/button";
import { Card } from "@acko/card";
import { Badge } from "@acko/badge";
import { Alert } from "@acko/alert";
import { TextInput } from "@acko/text-input";
import { OtpInput } from "@acko/otp-input";
import { RadioGroup } from "@acko/radio";
import { Drawer } from "@acko/drawer";
import { Dialog } from "@acko/dialog";
import { Chip } from "@acko/chip";
import { Separator } from "@acko/separator";
import {
  AddUser,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bolt,
  Camera,
  Car,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Close,
  Edit,
  EditDocument,
  Family,
  File,
  Garage,
  Hand,
  Home,
  Identity,
  Images2,
  Invoice,
  Location,
  Magnifier,
  Messages,
  Phone1,
  Profile,
  Refresh,
  SnapHand,
  Star,
  Target,
  Tick,
  Time,
  Tracking,
  TriangleWarning,
  Verify,
} from "@acko/icons";
import { ChoiceCard, DemoHint, FieldCard, FlowScreen, Icon, KV, NextSteps, ReporterOnly } from "./ui";
import { D, LOC_TYPE, LOSS, MIN_TEXT, NET_GARAGES, PLACES, SLOTS, dayLabel, garageOf, isoDay, placeOf, slotDays, slotLabel, type GarageOpt, canContinue, claimsAll, claimsFor, claimsOnCar, curClaim, curIns, isFound, policiesFor, useDemo, viewOf, type State } from "./store";
import { FAMILY, POLICIES, stamp, REASONS, REL, ROLE, fmtCar, idHint, idPh, idRx, maskMobile, reportedBy, roleNote, type IdType } from "./data";

/** Phone-sized screens get bottom sheets; wider screens get pop-ups. */
function useMediaQuery(q: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(q);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(q).matches,
  );
}

const digits = (v: string) => v.replace(/\D/g, "");
const upper = (v: string) => v.toUpperCase();

/** Controlled TextInput bound to a key in the demo draft. */
function Field({
  k,
  label,
  fmt,
  ...rest
}: { k: string; label: string; fmt?: (v: string) => string } & Omit<React.ComponentProps<typeof TextInput>, "value" | "onChange" | "label">) {
  const { st, act } = useDemo();
  return (
    <TextInput
      label={label}
      value={D(st, k)}
      onChange={(e) => act.set(k, fmt ? fmt(e.target.value) : e.target.value)}
      autoComplete="off"
      spellCheck={false}
      {...rest}
    />
  );
}

function MobileField({ k = "mobile", label = "Mobile number" }: { k?: string; label?: string }) {
  return <Field k={k} label={label} inputType="phone" maxLength={10} fmt={digits} placeholder="10-digit mobile number" />;
}

/* ---------------- claims entry ---------------- */
function RouteCard({ icon, title, desc, onTap }: { icon: React.ReactNode; title: string; desc: string; onTap: () => void }) {
  return (
    <Card variant="primary" onTap={onTap} semanticLabel={title}>
      <div className="flex items-center gap-12 p-16 text-left">
        <span className="icon-tile">
          <Icon>{icon}</Icon>
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <Typography textStyle="label-lg-semibold">{title}</Typography>
          <Typography textStyle="label-md-regular" color="secondary">
            {desc}
          </Typography>
        </div>
        <Icon size={16}>
          <ChevronRight aria-hidden="true" />
        </Icon>
      </div>
    </Card>
  );
}

const BRAND_LOGO = "https://acko-brand.ackoassets.com/brand/vector-svg/gradient/gradient-horizontal.svg";
const SIGNIN_ART =
  "https://central-auth-frontend-uat.ackoassets.com/next_assets/d4ddcbae5eb5859329d96d7bb697b14204b36acf/_next/static/media/desktop-infographic.6d455c1b.svg";
const SIGNIN_PERKS = [
  {
    t: "File a claim",
    src: "https://central-auth-frontend-prod.ackoassets.com/next_assets/408b39d78ed71bbaa0aaaad94c8385cbf8dc7ed8/_next/static/media/claim.e38a74ea.svg",
  },
  {
    t: "Manage your policy",
    src: "https://central-auth-frontend-prod.ackoassets.com/next_assets/408b39d78ed71bbaa0aaaad94c8385cbf8dc7ed8/_next/static/media/edit-pencil.18210a83.svg",
  },
  {
    t: "View policy docs",
    src: "https://central-auth-frontend-prod.ackoassets.com/next_assets/408b39d78ed71bbaa0aaaad94c8385cbf8dc7ed8/_next/static/media/docs.9f42e1b6.svg",
  },
];

/** Log in, modelled on acko.com/authn/v1/signin, plus the routes for people
    who are not the policyholder. */
function Entry() {
  const { st, act } = useDemo();
  const disabled = !canContinue(st);
  const routes = useRef<HTMLDivElement>(null);
  return (
    <div className="signin">
      <div className="signin-grid">
        <form
          className="signin-main"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!disabled) act.cta();
          }}
        >
          <div className="signin-body">
            <img src={BRAND_LOGO} alt="ACKO" width={128} height={31} className="signin-logo" />
            <h1 className="signin-title">Log in with your phone number</h1>
            <label className="signin-field">
              <span className="sr-only">Phone number</span>
              <span className="signin-cc" aria-hidden="true">
                +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="Enter phone number"
                value={D(st, "lmobile")}
                onChange={(e) => act.set("lmobile", digits(e.target.value))}
              />
            </label>
            <div className="signin-routes" ref={routes} tabIndex={-1}>
              <Typography textStyle="label-lg-semibold" as="h2">
                Not the policyholder?
              </Typography>
              <RouteCard
                icon={<Profile aria-hidden="true" />}
                title="File a claim for someone else"
                desc="Family, a friend or anyone with the car"
                onTap={() => act.journey("ob")}
              />
              <RouteCard icon={<Garage aria-hidden="true" />} title="Report as a garage" desc="Report a customer's car" onTap={() => act.journey("g")} />
              <RouteCard icon={<Tracking aria-hidden="true" />} title="Track a claim" desc="Claims you raised or follow" onTap={() => act.journey("tr")} />
            </div>
          </div>
          <div className="signin-foot">
            <button type="submit" className="signin-btn" disabled={disabled}>
              Log in
            </button>
            <p className="signin-alt">
              Can’t access?{" "}
              <button
                type="button"
                onClick={() => {
                  routes.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  routes.current?.focus({ preventScroll: true });
                }}
              >
                Try another way
              </button>
            </p>
          </div>
        </form>
        <aside className="signin-side" aria-label="What you can do in your account">
          <img src={SIGNIN_ART} alt="" width={208} height={226} />
          <p className="signin-side-title">Take control of your ACKO policy</p>
          <p className="signin-side-sub">Inside your account you can:</p>
          <ul>
            {SIGNIN_PERKS.map((p) => (
              <li key={p.t}>
                <img src={p.src} alt="" width={32} height={32} />
                {p.t}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- logged-in policyholder ---------------- */
function PhClaimRow({ refId }: { refId: string }) {
  const { st, act } = useDemo();
  const c = claimsAll(st).find((k) => k.ref === refId)!;
  const v = viewOf(st, c);
  const mine = c.mobile === D(st, "lmobile");
  return (
    <Card variant="primary" onTap={() => act.phOpen(c.ref)} semanticLabel={`Open claim ${c.ref}`}>
      <div className="flex items-center gap-12 p-16">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-center gap-8">
            <Typography textStyle="label-lg-semibold">{v.head}</Typography>
          </div>
          <Typography textStyle="label-md-regular" color="secondary">
            {`${c.ref} · ${mine ? "Reported by you" : `Reported by ${reportedBy(c.role)}`} · ${c.when}`}
          </Typography>
        </div>
        {v.mode === "decide" && (
          <Badge color="orange" size="sm">
            Needs you
          </Badge>
        )}
        <Icon size={16}>
          <ChevronRight aria-hidden="true" />
        </Icon>
      </div>
    </Card>
  );
}

function PhHome() {
  const { st, act } = useDemo();
  const pols = policiesFor(st);
  if (!pols.length)
    return (
      <FlowScreen title="No policy on this number" sub={`We could not find an ACKO car policy for ${maskMobile(D(st, "lmobile"))}.`}>
        <Alert variant="info">You do not need a policy to file for someone else's car, report as a garage or track a claim you raised.</Alert>
        <div className="flex flex-col gap-12">
          <RouteCard
            icon={<Profile aria-hidden="true" />}
            title="File a claim for someone else"
            desc="Family, a friend or anyone with the car"
            onTap={() => act.journey("ob")}
          />
          <RouteCard icon={<Garage aria-hidden="true" />} title="Report as a garage" desc="Report a customer's car" onTap={() => act.journey("g")} />
          <RouteCard icon={<Tracking aria-hidden="true" />} title="Track a claim" desc="Claims you raised or follow" onTap={() => act.journey("tr")} />
        </div>
      </FlowScreen>
    );
  const first = pols[0][1].holder.split(" ")[0];
  return (
    <FlowScreen title={`Hi ${first}`} sub="Your cars and the claims on them." glow={false}>
      <div className="flex flex-col gap-12">
        <Typography textStyle="label-lg-semibold" as="h2">
          Your cars
        </Typography>
        {pols.map(([car, p]) => (
          <Card key={car} variant="primary">
            <div className="flex flex-col gap-16 p-16">
              <div className="flex items-center gap-12">
                <span className="icon-tile">
                  <Icon size={24}>
                    <Car aria-hidden="true" />
                  </Icon>
                </span>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-8">
                  <Typography textStyle="label-lg-semibold">{p.make}</Typography>
                  <span className="plate whitespace-nowrap">{fmtCar(car)}</span>
                  <Badge color={p.status === "active" ? "green" : "orange"} size="sm">
                    {p.status === "active" ? `Active till ${p.until}` : `Ended ${p.until}`}
                  </Badge>
                </div>
              </div>
              <Button fullWidth onClick={() => act.phFile(car)}>
                File a claim
              </Button>
            </div>
          </Card>
        ))}
      </div>
      {pols.map(([car, p]) => {
        const list = claimsOnCar(st, car);
        return (
          <div key={car} className="flex flex-col gap-12">
            <Typography textStyle="label-lg-semibold" as="h2">
              {`Claims on your ${p.make}`}
            </Typography>
            {list.length ? (
              list
                .slice()
                .reverse()
                .map((c) => <PhClaimRow key={c.ref} refId={c.ref} />)
            ) : (
              <Typography textStyle="body-sm-regular" color="secondary">
                No claims on this car yet.
              </Typography>
            )}
          </div>
        );
      })}
    </FlowScreen>
  );
}

/* ---------------- file for someone else ---------------- */
function ObDetails() {
  return (
    <FlowScreen title="Enter your mobile number" sub="We will send a code to confirm it. We also use it to keep you updated on this claim." cta="Send code">
      <FieldCard>
        <MobileField />
      </FieldCard>
    </FlowScreen>
  );
}

function Otp() {
  const { st, act } = useDemo();
  return (
    <FlowScreen title="Enter the 6-digit code" sub={`Sent to ${maskMobile(st.otpFor)}`} cta="Verify">
      <FieldCard>
        <OtpInput
          value={D(st, "otp")}
          onChange={(v) => act.set("otp", v)}
          length={6}
          size="sm"
          error={!!st.err}
          errorText={st.err ?? undefined}
          onResend={() => act.set("otp", "")}
          aria-label="6-digit code"
        />
        <Typography textStyle="label-md-regular" color="secondary">
          Demo code: 123456
        </Typography>
      </FieldCard>
    </FlowScreen>
  );
}

function Captcha({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !text) return;
    const x = c.getContext("2d")!;
    const cs = getComputedStyle(document.documentElement);
    const line = cs.getPropertyValue("--borderBrandDefault").trim();
    const ink = cs.getPropertyValue("--textPrimary").trim();
    x.clearRect(0, 0, c.width, c.height);
    x.strokeStyle = line;
    x.globalAlpha = 0.4;
    for (let i = 0; i < 5; i++) {
      x.beginPath();
      x.moveTo(Math.random() * 150, Math.random() * 46);
      x.bezierCurveTo(Math.random() * 150, Math.random() * 46, Math.random() * 150, Math.random() * 46, Math.random() * 150, Math.random() * 46);
      x.lineWidth = 1.5;
      x.stroke();
    }
    x.globalAlpha = 1;
    x.fillStyle = ink;
    x.font = `600 26px ${cs.getPropertyValue("--brandTypefaceFont") || "sans-serif"}`;
    x.textBaseline = "middle";
    [...text].forEach((ch, i) => {
      x.save();
      x.translate(14 + i * 26, 24 + (Math.random() * 8 - 4));
      x.rotate((Math.random() - 0.5) * 0.5);
      x.fillText(ch, 0, 0);
      x.restore();
    });
  }, [text]);
  return <canvas ref={ref} width={150} height={46} className="captcha" role="img" aria-label="Captcha characters" />;
}

function CarScreen() {
  const { st, act } = useDemo();
  useEffect(() => {
    if (!st.cap) act.newCaptcha();
  }, [st.cap, act]);
  const r = D(st, "carResult");
  const p = st.policy;
  const found = isFound(st);
  return (
    <FlowScreen title="Find the vehicle" sub="Enter the registration number of the car." cta={found ? "Continue" : "Find the car"}>
      <FieldCard>
        <Field k="car" label="Car number" placeholder="KA05AB1234" maxLength={13} fmt={upper} />
        {!found && (
          <div className="flex flex-col gap-12">
            <Typography textStyle="body-md-medium">Type the characters you see</Typography>
            <div className="flex items-center gap-12">
              <Captcha text={st.cap ?? ""} />
              <Button variant="ghost" size="sm" iconOnly iconLeft={<Refresh aria-hidden="true" />} aria-label="New captcha" onClick={act.newCaptcha}>
                New captcha
              </Button>
            </div>
            <Field k="captcha" label="Characters" placeholder="5 characters" maxLength={5} fmt={upper} errorText={st.err ?? undefined} />
          </div>
        )}
      </FieldCard>
      {found && p && (
        <Card variant="primary" className="garage-card">
          {CAR_PHOTOS[p.make] && <img className="car-card-photo" src={CAR_PHOTOS[p.make]} alt={p.make} />}
          <div className="flex flex-col gap-16 p-20">
            <div className="flex items-start justify-between gap-12">
              <div className="flex items-center gap-12">
                {!CAR_PHOTOS[p.make] && (
                  <span className="icon-tile icon-tile-on">
                    <Icon>
                      <Car aria-hidden="true" />
                    </Icon>
                  </span>
                )}
                <div className="flex flex-col gap-4">
                  <Typography textStyle="label-lg-semibold">{p.make}</Typography>
                  <span className="plate">{fmtCar(D(st, "car"))}</span>
                </div>
              </div>
              <Badge color={r === "found" ? "green" : "orange"} size="sm">
                {r === "found" ? "Active" : "Ended"}
              </Badge>
            </div>
            <Separator />
            <KV
              rows={[
                ["Insured", p.mask],
                ["Policy", r === "found" ? `Active until ${p.until}` : `Ended on ${p.until}`],
              ]}
            />
          </div>
        </Card>
      )}
      {r === "expired" && (
        <Alert variant="warning">The policy has ended. We will still record this, and cover for the date of loss is checked after intimation.</Alert>
      )}
      {r === "none" && <Alert variant="error">We could not find an Acko policy for this number. Check the number and try again.</Alert>}
    </FlowScreen>
  );
}

function Relationship() {
  const { st, act } = useDemo();
  const top = D(st, "top");
  const rel = D(st, "rel");
  const wide = useMediaQuery("(min-width: 640px)");
  const relPicker = (
    <RadioGroup
      label="Relative"
      variant="card"
      value={FAMILY.includes(rel) ? rel : ""}
      onChange={act.pickRelative}
      options={FAMILY.map((k) => ({ value: k, label: REL[k].l }))}
    />
  );
  return (
    <FlowScreen title="How are you connected to the owner?" sub="We use this to reach the owner and keep everyone updated." cta="Continue">
      <div className="flex flex-col gap-12" role="radiogroup" aria-label="Your relationship to the owner">
        <ChoiceCard
          icon={<Profile aria-hidden="true" />}
          title="Myself"
          desc="I own the car, using a different number"
          selected={top === "self"}
          onSelect={() => act.pickTop("self")}
        />
        <ChoiceCard
          icon={<Family aria-hidden="true" />}
          title="A relative"
          desc={top === "relative" && rel ? REL[rel].l : "Spouse, parent, child, sibling and more"}
          selected={top === "relative"}
          onSelect={() => act.pickTop("relative")}
          trailing={
            <Icon size={16}>
              <ChevronRight aria-hidden="true" />
            </Icon>
          }
        />
        <ChoiceCard icon={<Hand aria-hidden="true" />} title="A friend or neighbour" selected={top === "friend"} onSelect={() => act.pickTop("friend")} />
        <ChoiceCard
          icon={<AddUser aria-hidden="true" />}
          title="Other"
          desc="Anyone not listed above"
          selected={top === "other"}
          onSelect={() => act.pickTop("other")}
        />
      </div>
      {top === "self" && (
        <Alert variant="info" layout="inline">
          Using a new number? You can also log in for the full journey.
        </Alert>
      )}
      <FieldCard>
        <Field k="name" label="Your name" placeholder="Full name" maxLength={60} inputType="name" />
      </FieldCard>
      {wide ? (
        <Dialog open={st.relSheet} onClose={() => act.patch({ relSheet: false })} title="Which relative?" size="sm">
          {relPicker}
        </Dialog>
      ) : (
        <Drawer open={st.relSheet} onClose={() => act.patch({ relSheet: false })} side="bottom" size="full" title="Which relative?">
          {relPicker}
        </Drawer>
      )}
    </FlowScreen>
  );
}

/* ---------------- garage link ---------------- */
function GarageId() {
  const { st, act } = useDemo();
  const t = (D(st, "idType") || "gst") as IdType;
  const v = D(st, "gst");
  const bad = v.length >= 8 && !idRx[t].test(v);
  const labels: Record<IdType, string> = { gst: "GSTIN", pan: "Business PAN", udyam: "Udyam registration number" };
  return (
    <FlowScreen title="Introduce your garage" sub="We use your registration ID to find your garage in Acko's records." cta="Find my garage">
      <FieldCard>
        <div className="flex flex-wrap gap-8" role="group" aria-label="ID type">
          {(["gst", "pan", "udyam"] as IdType[]).map((x) => (
            <Chip
              key={x}
              label={x === "gst" ? "GSTIN" : x === "pan" ? "PAN" : "Udyam"}
              selected={t === x}
              onSelect={() => {
                act.set("idType", x);
                act.set("gst", "");
              }}
            />
          ))}
        </div>
        <Field
          k="gst"
          label={labels[t]}
          placeholder={idPh[t]}
          maxLength={t === "udyam" ? 19 : 15}
          fmt={upper}
          helperText={idHint[t]}
          errorText={bad ? "That ID does not look right. Check it and try again." : undefined}
        />
      </FieldCard>
    </FlowScreen>
  );
}

/** Car photos by model, shown on the vehicle card. */
const CAR_PHOTOS: Record<string, string> = { "Tata Punch": tataPunch };

function Contacts() {
  const { st, act } = useDemo();
  const g = st.garage!;
  const sel = D(st, "contactSel");
  return (
    <FlowScreen title="We found your garage" cta="Send code">
      <Card variant="primary" className="garage-card">
        <img className="garage-card-photo" src={gAltB1} alt={`Workshop at ${g.name}`} />
        <div className="flex flex-col gap-8 p-16">
          <Badge color="green" size="sm">
            {g.tier}
          </Badge>
          <div className="flex flex-col gap-2">
            <Typography textStyle="body-lg-medium">{g.name}</Typography>
            <Typography textStyle="body-md-regular" color="secondary" className="flex items-center gap-4">
              <Icon size={16}>
                <Location aria-hidden="true" />
              </Icon>
              {g.area}
            </Typography>
          </div>
        </div>
      </Card>
      <FieldCard>
        <RadioGroup
          label="Who is reporting this claim?"
          variant="card"
          className="radio-heading"
          value={sel}
          onChange={(v) => act.set("contactSel", v)}
          options={[
            ...g.contacts.map((c) => ({ value: c.id, label: c.name, description: `${c.role} · ${c.mask}` })),
            { value: "new", label: "Add a new contact", description: "Someone else at the garage" },
          ]}
        />
        {sel === "new" && (
          <>
            <Field k="cname" label="Name" placeholder="Full name" inputType="name" maxLength={60} />
            <MobileField k="cmobile" />
            <Field k="cemail" label="Email address" inputType="email" placeholder="name@garage.com" maxLength={80} />
          </>
        )}
      </FieldCard>
    </FlowScreen>
  );
}

function NewGarage() {
  return (
    <FlowScreen title="Tell us about your garage" cta="Send code">
      <Alert variant="warning">We could not find this ID in our records. Add your details and carry on.</Alert>
      <FieldCard>
        <Field k="gst" label="Registration ID" readOnly />
        <Field k="gname" label="Garage name" placeholder="Name on the signboard" maxLength={80} />
        <Field k="addr" label="Address" placeholder="Street and area" maxLength={120} />
        <div className="grid grid-cols-1 gap-20 sm:grid-cols-2">
          <Field k="city" label="City" placeholder="City" maxLength={40} />
          <Field k="pin" label="PIN code" inputType="pincode" placeholder="6 digits" maxLength={6} fmt={digits} />
        </div>
      </FieldCard>
      <FieldCard>
        <Typography textStyle="label-lg-semibold" as="h2">
          Your details
        </Typography>
        <Field k="cname" label="Your name" placeholder="Full name" inputType="name" maxLength={60} />
        <MobileField k="cmobile" />
        <Field k="cemail" label="Email address" inputType="email" placeholder="name@garage.com" maxLength={80} />
      </FieldCard>
    </FlowScreen>
  );
}

/* ---------------- step 5: loss type, how claims work, NCB, description ----------------
   Styled after the app's FNOL screens (Figma: Claims Updates 2026, FNOL 2.0 - CAR). */
/** "the car" for someone reporting for the owner, "your car" for the owner. */
const carWord = (st: State) => (st.j === "ph" ? "your car" : "the car");
const cap1 = (t: string) => t[0].toUpperCase() + t.slice(1);
const Hl = ({ children }: { children: React.ReactNode }) => <span className="fnol-hl">{children}</span>;

function LossType() {
  const { st, act } = useDemo();
  const car = cap1(carWord(st));
  const items: [string, string, string, string][] = [
    ["accident", lossAccident, `${car} was damaged in an accident`, `${car} was in a collision with a vehicle, person or object`],
    ["nonaccident", lossNonAccident, `${car} is damaged, but there was no accident`, "Damaged while parked, hit by a falling object, had rat bite damage and so on"],
    ["theft", lossTheft, `${car} has been stolen`, `${car} is missing and you want to report it`],
    ["vandalism", lossVandalism, `${car} was vandalised`, "Tyres, batteries or other parts were stolen or damaged"],
  ];
  return (
    <FlowScreen
      fnol={{}}
      title={
        <>
          <Hl>Tell us what happened</Hl> to {st.j === "ph" ? "your vehicle" : "the vehicle"}
        </>
      }
    >
      <div className="flex flex-col gap-16" role="radiogroup" aria-label="What happened">
        {items.map(([k, img, title, desc]) => (
          <button key={k} type="button" role="radio" aria-checked={D(st, "loss") === k} className="fnol-card" onClick={() => act.pickLoss(k)}>
            <img src={img} alt="" width={48} height={48} />
            <span className="fnol-card-title">{title}</span>
            <span className="fnol-card-desc">{desc}</span>
          </button>
        ))}
      </div>
    </FlowScreen>
  );
}

function NcbNotice() {
  const { st, act } = useDemo();
  const own = st.j === "ph";
  return (
    <div className="flex flex-col gap-16">
      <img src={ncbArt} alt="" width={80} height={80} />
      <h2 className="fnol-sheet-title">
        Know how <Hl>{own ? "your" : "the owner's"} NCB gets impacted</Hl> before you claim
      </h2>
      <div className="fnol-ncb-card">
        <p className="fnol-ncb-head">{own ? "You" : "The owner"} will lose the 25% NCB discount on the next renewal</p>
        <p className="fnol-ncb-body">
          The NCB discount is affected <strong>only after the claim is settled,</strong> not when you report it.
        </p>
        <button type="button" className="fnol-link fnol-link-sm">
          What is No Claim Bonus and how does it work?
        </button>
      </div>
      <div className="fnol-cta flex flex-col items-center gap-16 pt-8">
        <Button fullWidth size="lg" onClick={act.cta}>
          Report the claim
        </Button>
        <button type="button" className="fnol-link" onClick={act.restart}>
          I don't want to report a claim
        </button>
      </div>
    </div>
  );
}

function HowClaimsWork() {
  const { st, act } = useDemo();
  const wide = useMediaQuery("(min-width: 768px)");
  const close = () => act.patch({ ncbSheet: false });
  const own = st.j === "ph";
  const stages: [string, string][] = [
    [stageReport, "Report"],
    [stageReview, "Review"],
    [stageRepair, "Repair"],
    [stageSettle, "Settle"],
  ];
  const steps: [React.ReactNode, string, string][] = [
    [<EditDocument aria-hidden="true" />, "Tell us what happened", "Share when, where and how the incident happened so we can assess the claim better."],
    [<Identity aria-hidden="true" />, "Upload documents", "Upload the DL and RC. Make sure they are clear and visible."],
    [<Magnifier aria-hidden="true" />, "Damage survey", "We'll inspect the damage during the survey. It is needed for the claim review."],
    [<Garage aria-hidden="true" />, `We review ${own ? "your" : "the"} claim`, "Our claims expert will assess the details and review the claim for approval."],
    [<Invoice aria-hidden="true" />, "Settlement and payout", `On approval, we settle the approved amount. ${own ? "You pay your" : "The owner pays their"} share after a clear cost breakdown.`],
  ];
  return (
    <FlowScreen
      fnol={{ help: false }}
      title={
        <>
          How does our <Hl>claim process work?</Hl>
        </>
      }
      cta="Get started"
      ctaDisabled={false}
    >
      <ol className="fnol-stages" aria-label="Claim stages">
        {stages.map(([img, label], i) => (
          <li key={label}>
            <span className="fnol-stage">
              <img src={img} alt="" height={40} />
              <span>{label}</span>
            </span>
            {i < stages.length - 1 && (
              <span className="fnol-stage-arrow" aria-hidden="true">
                <ArrowRight />
              </span>
            )}
          </li>
        ))}
      </ol>
      <ol className="fnol-steps">
        {steps.map(([icon, title, desc]) => (
          <li key={title}>
            <span className="fnol-step-icon">
              <Icon>{icon}</Icon>
            </span>
            <div>
              <p className="fnol-step-title">{title}</p>
              <p className="fnol-step-desc">{desc}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="fnol-chat">
        Still have questions?{" "}
        <button type="button" className="fnol-link">
          Chat with us
        </button>
      </p>
      {wide ? (
        <Dialog open={st.ncbSheet} onClose={close} size="sm">
          <NcbNotice />
        </Dialog>
      ) : (
        <Drawer open={st.ncbSheet} onClose={close} side="bottom" size="lg">
          <NcbNotice />
        </Drawer>
      )}
    </FlowScreen>
  );
}

/** Prompts the description should cover; each lights up once the text mentions it. */
const PROMPTS: [string, RegExp][] = [
  ["Incident details", /hit|scrap|collid|crash|revers|park|reported|stolen|missing|fell|bump/i],
  ["Damage details", /dent|crack|scratch|damag|broke|bumper|glass|light|door|tyre|battery/i],
  ["When it happened", /yesterday|today|tonight|morning|afternoon|evening|night|last|ago|\b\d{1,2} ?(am|pm)\b|day\b/i],
  ["Who was driving", /driv|nobody|no one|was parked/i],
];

function Describe() {
  const { st, act } = useDemo();
  const text = D(st, "text");
  const len = text.trim().length;
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title={
        <>
          Tell us <Hl>what happened</Hl> and <Hl>what was damaged</Hl>
        </>
      }
      cta="Continue"
    >
      <div className="flex flex-col gap-16">
        <label className="fnol-textarea">
          <span className="sr-only">What happened and what was damaged</span>
          <textarea
            value={text}
            maxLength={1000}
            onChange={(e) => act.set("text", e.target.value)}
            placeholder="Example: I was parking my car at the mall yesterday when I scraped the left side against a pillar. The rear bumper has a dent and the tail light cover is cracked"
          />
          <span className="fnol-textarea-count" aria-live="polite">
            {len >= MIN_TEXT ? `${len} characters` : "Minimum 50 characters"}
          </span>
        </label>
        <div className="flex flex-col gap-12">
          <p className="fnol-hint" id="prompts-label">
            Please provide the information below to support the claim review
          </p>
          <ul className="flex flex-wrap gap-8" aria-labelledby="prompts-label">
            {PROMPTS.map(([label, rx]) => {
              const on = rx.test(text);
              return (
                <li key={label} className={`fnol-prompt ${on ? "fnol-prompt-on" : ""}`}>
                  {on && (
                    <Icon size={16}>
                      <Tick aria-hidden="true" />
                    </Icon>
                  )}
                  {label}
                  <span className="sr-only">{on ? ", covered" : ", not covered yet"}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </FlowScreen>
  );
}

/** Numbered question with two side-by-side answers, as in the app's FNOL. */
function TwoWay({ n, q, k, opts, children }: { n: number; q: string; k: string; opts: [string, string][]; children?: React.ReactNode }) {
  const { st, act } = useDemo();
  const v = D(st, k);
  return (
    <fieldset className="fnol-q">
      <legend className="fnol-q-head">
        <span className="fnol-q-num" aria-hidden="true">
          {n}
        </span>
        {q}
      </legend>
      <div className="fnol-pair" role="radiogroup" aria-label={q}>
        {opts.map(([val, label]) => (
          <button key={val} type="button" role="radio" aria-checked={v === val} className="fnol-opt" onClick={() => act.set(k, val)}>
            {label}
          </button>
        ))}
      </div>
      {children}
    </fieldset>
  );
}

const TOW_SIGNS = ["Flat or damaged tyres", "Deployed airbags", "Unable to start the engine", "Fluid leakage under the car", "Car is affected by flood", "Any other safety concerns"];

function Details() {
  const { st, act } = useDemo();
  const own = st.j === "ph";
  const car = own ? "your car" : "the car";
  const pickDay = (when: string) => {
    act.set("when", when);
    act.set("date", isoDay(when === "today" ? 0 : -1));
  };
  const when = D(st, "date") === isoDay(0) ? "today" : D(st, "date") === isoDay(-1) ? "yesterday" : "";
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title={
        <>
          Share a <Hl>few more details</Hl>
        </>
      }
      cta="Continue"
    >
      <div className="flex flex-col gap-32">
        <TwoWay n={1} q="Did the accident result in death or serious injuries?" k="injury" opts={[["yes", "Yes"], ["no", "No"]]}>
          {D(st, "injury") === "yes" && (
            <p className="fnol-note">A claims specialist will call you to help with this. You can still report the claim now.</p>
          )}
        </TwoWay>
        <fieldset className="fnol-q">
          <legend className="fnol-q-head">
            <span className="fnol-q-num" aria-hidden="true">
              2
            </span>
            When did it happen?
          </legend>
          <div className="fnol-pair" role="radiogroup" aria-label="When did it happen?">
            {(
              [
                ["yesterday", "Yesterday"],
                ["today", "Today"],
              ] as const
            ).map(([val, label]) => (
              <button key={val} type="button" role="radio" aria-checked={when === val} className="fnol-opt" onClick={() => pickDay(val)}>
                {label}
              </button>
            ))}
          </div>
          <label className="fnol-date">
            <span className="fnol-date-label">Date of accident</span>
            <input type="date" value={D(st, "date")} max={isoDay(0)} onChange={(e) => act.set("date", e.target.value)} />
          </label>
        </fieldset>
        <TwoWay n={3} q={`Was someone driving ${car} when it happened?`} k="driving" opts={[["yes", "Yes"], ["no", "No"]]} />
        <TwoWay n={4} q={`Where is ${car} right now?`} k="where" opts={[["garage", "At the garage"], ["me", "With me"]]}>
          {D(st, "where") === "me" && (
            <div className="fnol-reco">
              <Icon>
                <SnapHand aria-hidden="true" />
              </Icon>
              <div>
                <p className="fnol-reco-head">ACKO recommends:</p>
                <p className="fnol-reco-body">Keep {car} with you until the survey is complete. It is critical for the claim review.</p>
              </div>
            </div>
          )}
        </TwoWay>
        <fieldset className="fnol-q">
          <legend className="fnol-q-head">
            <span className="fnol-q-num" aria-hidden="true">
              5
            </span>
            Can {car} be driven safely, or should we arrange a towing service?
          </legend>
          <div className="fnol-tow">
            <p>
              Select <strong>'Request towing'</strong> if you notice any of the conditions listed below
            </p>
            <ul>
              {TOW_SIGNS.map((t) => (
                <li key={t}>
                  <Icon size={16}>
                    <TriangleWarning aria-hidden="true" />
                  </Icon>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="fnol-pair" role="radiogroup" aria-label="Can the car be driven safely?">
            {(
              [
                ["safe", "Safe to drive"],
                ["tow", "Request towing"],
              ] as const
            ).map(([val, label]) => (
              <button key={val} type="button" role="radio" aria-checked={D(st, "drive") === val} className="fnol-opt" onClick={() => act.set("drive", val)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </FlowScreen>
  );
}

/* ---------------- Step 5: location, documents, survey ---------------- */

/** Map tile from the design, with the location pin on top. */
function MapArt({ pin = true }: { pin?: boolean }) {
  return (
    <>
      <img className="fnol-map-art" src={mapImg} alt="" />
      {pin && (
        <svg className="fnol-map-pin" width="32" height="40" viewBox="-16 -16 32 52" aria-hidden="true">
          <ellipse cx="0" cy="34" rx="10" ry="3" fill="#000" opacity=".15" />
          <path d="M0 34 C-14 16 -16 8 -16 0 a16 16 0 0 1 32 0 c0 8 -2 16 -16 34z" fill="#7c47e1" />
          <circle r="6" fill="#fff" />
        </svg>
      )}
    </>
  );
}

function PlaceRow({ name, addr }: { name: string; addr: string }) {
  return (
    <div className="fnol-place">
      <Icon>
        <Location aria-hidden="true" />
      </Icon>
      <div>
        <p className="fnol-place-name">{name}</p>
        <p className="fnol-place-addr">{addr}</p>
      </div>
    </div>
  );
}

function LocSearch() {
  const { st, act } = useDemo();
  const q = D(st, "lq");
  const t = q.trim().toLowerCase();
  const hits = t ? PLACES.filter((p) => `${p.name} ${p.addr}`.toLowerCase().includes(t)) : [];
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title={
        <>
          Select <Hl>vehicle location</Hl>
        </>
      }
    >
      <div className="-mt-12 flex flex-col gap-16">
        <p className="fnol-sub">Enter your house, apartment, or building name</p>
        <label className="fnol-search">
          <Icon>
            <Magnifier aria-hidden="true" />
          </Icon>
          <span className="sr-only">Search for the vehicle location</span>
          <input type="search" value={q} autoComplete="off" placeholder="Try Prestige Reserva, Sobha etc..." onChange={(e) => act.set("lq", e.target.value)} />
          {q && (
            <button type="button" className="fnol-search-clear" aria-label="Clear search" onClick={() => act.set("lq", "")}>
              <Icon>
                <Close aria-hidden="true" />
              </Icon>
            </button>
          )}
        </label>
        {!t ? (
          <button type="button" className="fnol-gps" onClick={() => act.pickPlace(PLACES[0].name)}>
            <Icon>
              <Target aria-hidden="true" />
            </Icon>
            <span>
              <span className="fnol-gps-title">Use my current location</span>
              <span className="fnol-gps-sub">Detect location using GPS</span>
            </span>
          </button>
        ) : (
          <div className="flex flex-col gap-8">
            <p className="fnol-results-label" aria-live="polite">
              {hits.length ? `Relevant for '${q.trim()}'` : `No places found for '${q.trim()}'`}
            </p>
            <ul className="fnol-results">
              {hits.map((p) => (
                <li key={p.name}>
                  <button type="button" onClick={() => act.pickPlace(p.name)}>
                    <span className="fnol-place-name">{p.name}</span>
                    <span className="fnol-place-addr">{p.addr}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </FlowScreen>
  );
}

function LocMap() {
  const { st, act } = useDemo();
  const p = placeOf(st);
  return (
    <FlowScreen fnol={{ progress: true }} cta="Confirm and proceed" ctaDisabled={!p}>
      <div className="fnol-map">
        <MapArt />
        <button type="button" className="fnol-map-search" onClick={act.back}>
          <span>{p?.name ?? "Try Prestige Reserva, Sobha etc..."}</span>
          <Icon>
            <Magnifier aria-hidden="true" />
          </Icon>
        </button>
        <button type="button" className="fnol-map-gps" onClick={() => act.pickPlace(PLACES[0].name)}>
          <Icon size={16}>
            <Target aria-hidden="true" />
          </Icon>
          Use current location
        </button>
      </div>
      <div className="flex flex-col gap-16">
        <p className="fnol-strong">Our surveyor will reach this exact location</p>
        {p && <PlaceRow name={p.name} addr={p.addr} />}
      </div>
    </FlowScreen>
  );
}

/** Text field whose label sits inside and floats up once filled. */
function FloatField({ k, label, multiline = false }: { k: string; label: string; multiline?: boolean }) {
  const { st, act } = useDemo();
  const v = D(st, k);
  return (
    <label className={`fnol-field ${multiline ? "fnol-field-multi" : ""}`}>
      {multiline ? (
        <textarea value={v} placeholder=" " rows={4} onChange={(e) => act.set(k, e.target.value)} />
      ) : (
        <input value={v} placeholder=" " onChange={(e) => act.set(k, e.target.value)} />
      )}
      <span>{label}</span>
    </label>
  );
}

function LocAddr() {
  const { st, act } = useDemo();
  const p = placeOf(st);
  return (
    <FlowScreen fnol={{ progress: true }} cta="Continue">
      <div className="fnol-map fnol-map-strip">
        <MapArt pin={false} />
      </div>
      {p && <PlaceRow name={p.name} addr={p.addr} />}
      <p className="fnol-amber">A detailed address will help our surveyor reach your location easily.</p>
      <div className="flex flex-col gap-16">
        <FloatField k="house" label="House / Flat / Floor No" />
        <FloatField k="area" label="Apartment / Road / Area" />
        <FloatField k="dir" label="Direction to reach (optional)" multiline />
      </div>
      <fieldset className="fnol-q">
        <legend className="fnol-strong">Select a location type</legend>
        <div className="fnol-pair" role="radiogroup" aria-label="Location type">
          {Object.entries(LOC_TYPE).map(([val, label]) => (
            <button key={val} type="button" role="radio" aria-checked={D(st, "ltype") === val} className="fnol-opt fnol-opt-sm" onClick={() => act.set("ltype", val)}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
    </FlowScreen>
  );
}

function DocCard({ k, title, sub }: { k: string; title: string; sub: React.ReactNode }) {
  const { st, act } = useDemo();
  const file = D(st, k);
  return (
    <div className="fnol-doc">
      <div>
        <p className="fnol-doc-title">{title}</p>
        <p className="fnol-doc-sub">{sub}</p>
      </div>
      {file ? (
        <div className="fnol-doc-file">
          <Icon size={16}>
            <Tick aria-hidden="true" />
          </Icon>
          <span className="min-w-0 flex-1 truncate">{file}</span>
          <button type="button" className="fnol-link fnol-link-sm" onClick={() => act.set(k, "")}>
            Remove
          </button>
        </div>
      ) : (
        <label className="fnol-upload">
          <input type="file" accept="image/*,.pdf" className="sr-only" onChange={(e) => e.target.files?.[0] && act.set(k, e.target.files[0].name)} />
          <Icon size={16}>
            <ArrowUp aria-hidden="true" />
          </Icon>
          Upload file
        </label>
      )}
    </div>
  );
}

function Docs() {
  const { st } = useDemo();
  const driver = D(st, "name") || st.policy?.holder || "the driver";
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title={
        <>
          Upload <Hl>important documents</Hl>
        </>
      }
      cta="Continue"
    >
      <div className="flex flex-col gap-16">
        <DocCard
          k="rc"
          title="Registration Certificate (RC)"
          sub={
            <>
              Upload RC for <strong>{fmtCar(D(st, "car"))}</strong>
            </>
          }
        />
        <DocCard
          k="dl"
          title="Driving Licence (DL)"
          sub={
            <>
              Upload DL for <strong>{driver}</strong>
            </>
          }
        />
      </div>
    </FlowScreen>
  );
}

function PickupSheet() {
  const { st, act } = useDemo();
  const car = carWord(st);
  return (
    <div className="flex flex-col gap-16">
      <img src={pickupArt} alt="" width={100} height={100} />
      <span className="fnol-tag">ACKO recommends</span>
      <h2 className="fnol-sheet-title">
        Complimentary <Hl>car pick-up</Hl>
      </h2>
      <p className="fnol-ncb-body">
        Once the survey is complete, we can pick up {car} and take it to {st.j === "ph" ? "your" : "the"} preferred garage at <strong>no extra cost.</strong>
      </p>
      <ul className="fnol-ticks">
        <li>
          <Icon size={16}>
            <Tick aria-hidden="true" />
          </Icon>
          <span>
            We drop {car} at the garage <strong>right after survey</strong>
          </span>
        </li>
        <li>
          <Icon size={16}>
            <Tick aria-hidden="true" />
          </Icon>
          <span>
            <strong>Track {car} real-time</strong> on its way to the garage
          </span>
        </li>
      </ul>
      <div className="fnol-cta flex flex-col items-center gap-16 pt-8">
        <Button fullWidth size="lg" onClick={() => act.pickPickup("yes")}>
          Opt for complimentary pickup
        </Button>
        <button type="button" className="fnol-link" onClick={() => act.pickPickup("self")}>
          I'll drop the car myself
        </button>
      </div>
    </div>
  );
}

function Survey() {
  const { st, act } = useDemo();
  const wide = useMediaQuery("(min-width: 768px)");
  const p = placeOf(st);
  const close = () => act.patch({ pickSheet: false });
  const how: [React.ReactNode, string][] = [
    [<Location aria-hidden="true" />, "Surveyor visits your selected location"],
    [<Camera aria-hidden="true" />, "Surveyor takes photos of the damage, chassis number, and odometer"],
    [<Time aria-hidden="true" />, "The survey takes about 15–20 minutes. You can view the photos later on the ACKO app"],
  ];
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title={
        <>
          Schedule <Hl>damage survey</Hl>
        </>
      }
      cta="Continue"
    >
      <p className="fnol-sub -mt-12">
        Our surveyor will visit {st.j === "g" ? "the garage" : "your location"} to capture photos of the damage. <strong>This is mandatory for {st.j === "ph" ? "your" : "the"} claim review.</strong>
      </p>
      <div className="fnol-addr-card">
        <div className="min-w-0">
          <p className="fnol-doc-sub">Survey address</p>
          <p className="fnol-addr">
            {D(st, "house")}, {D(st, "area")}, {p?.addr}
          </p>
        </div>
        <button type="button" className="fnol-edit" aria-label="Edit survey address" onClick={() => act.go("loc_addr")}>
          <Icon>
            <Edit aria-hidden="true" />
          </Icon>
        </button>
      </div>
      <div className="flex flex-col gap-16">
        <p className="fnol-strong">How the survey works</p>
        <ul className="fnol-how">
          {how.map(([icon, t]) => (
            <li key={t}>
              <Icon>{icon}</Icon>
              {t}
            </li>
          ))}
        </ul>
      </div>
      {wide ? (
        <Dialog open={st.pickSheet} onClose={close} size="sm">
          <PickupSheet />
        </Dialog>
      ) : (
        <Drawer open={st.pickSheet} onClose={close} side="bottom" size="lg">
          <PickupSheet />
        </Drawer>
      )}
    </FlowScreen>
  );
}

function GaragePick() {
  const { st } = useDemo();
  return (
    <FlowScreen
      fnol={{}}
      cta="Continue"
      footer={
        <p className="fnol-review-note">
          <Icon size={16}>
            <ClipboardCheck aria-hidden="true" />
          </Icon>
          We'll review {st.j === "ph" ? "your" : "the"} claim based on the details and survey photos before making a decision.
        </p>
      }
    >
      <div className="fnol-garage">
        <img src={garagePickArt} alt="" width={120} height={120} className="mb-8" />
        <h1 className="fnol-garage-title">Which garage should we drop {carWord(st)} at?</h1>
        <p className="fnol-garage-body">Take a look at our list of trusted network garages for faster repairs, better service, and a hassle-free claim process.</p>
      </div>
    </FlowScreen>
  );
}

/* ---------------- Step 5: garage, survey slot, review ---------------- */

const GARAGE_BENEFITS: [string, string][] = [
  [ben1, "Faster repairs"],
  [ben2, "Maximum savings"],
  [ben3, "Live repair tracking"],
  [ben4, "Certified technicians"],
  [ben5, "Free pick-up and drop"],
  [ben6, "Genuine spare parts"],
];

/** Garage photos from the design, per garage. */
const GARAGE_PHOTOS: Record<string, string[]> = {
  kudlu: [gTop1, gTop2, gTop3, gTop4],
  hsr: [gAltA1, gAltA2],
  aradhana: [gAltB1, gAltB2],
  thanisandra: [gThumb],
  ganesh: [gTop3],
  bharath: [gTop1],
};

function GarageTag({ tag }: { tag: GarageOpt["tag"] }) {
  return <span className={`fnol-gtag ${tag === "ACKO OWNED" ? "fnol-gtag-owned" : ""}`}>{tag}</span>;
}

function Rating({ v }: { v: string }) {
  return (
    <span className="fnol-rating">
      <Icon size={16}>
        <Star aria-hidden="true" />
      </Icon>
      {v}
      <span className="sr-only">out of 5 on Google</span>
    </span>
  );
}

function GarageGallery({ id, small = false }: { id: string; small?: boolean }) {
  const photos = GARAGE_PHOTOS[id] ?? [];
  return (
    <div className={`fnol-gallery ${small ? "fnol-gallery-sm" : ""}`}>
      {photos.slice(0, small ? 2 : 4).map((src, i) => (
        <img key={src} className="fnol-tile" src={src} alt={i === 0 ? "Photos of the garage" : ""} loading="lazy" />
      ))}
    </div>
  );
}

function GarageHead({ g }: { g: GarageOpt }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-8">
        <GarageTag tag={g.tag} />
        <Rating v={g.rating} />
      </div>
      <p className="fnol-gname">
        {g.name}, {g.area}
      </p>
      <p className="fnol-gnote">
        <Icon size={16}>
          <Verify aria-hidden="true" />
        </Icon>
        {g.note}
      </p>
    </div>
  );
}

function Benefits({ n = 6 }: { n?: number }) {
  return (
    <ul className="fnol-benefits">
      {GARAGE_BENEFITS.slice(0, n).map(([img, label]) => (
        <li key={label}>
          {label}
          <img src={img} alt="" width={32} height={32} />
        </li>
      ))}
    </ul>
  );
}

const earliest = () => `Earliest slot: ${dayLabel(slotDays()[0]).split(",")[0]}, 9 AM`;

/** What each kind of network garage offers, as in the app's garage cards. */
const GARAGE_PITCH: Record<GarageOpt["tag"], { lead: ReactNode; points: string[] }> = {
  "ACKO OWNED": {
    lead: (
      <>
        From <strong>certified technicians to quality repairs,</strong> we've got you covered.
      </>
    ),
    points: ["Live repair tracking", "ACKO repair warranty", "Faster turnaround", "Genuine spare parts", "ACKO certified technicians"],
  },
  "ACKO PARTNER": {
    lead: (
      <>
        We <strong>follow up on your repairs with certified experts</strong> to ensure a timely delivery.
      </>
    ),
    points: ["ACKO follows up on your behalf", "Original spare parts", "Timely repairs", "ACKO certified technicians"],
  },
};

function TopGarageCard({ g }: { g: GarageOpt }) {
  const { act } = useDemo();
  const [open, setOpen] = useState(true);
  const pitch = GARAGE_PITCH[g.tag];
  const [p1, p2] = GARAGE_PHOTOS[g.id] ?? [];
  const listId = `perks-${g.id}`;
  return (
    <section className="fnol-gcard" aria-labelledby={`gname-${g.id}`}>
      <div className="flex flex-wrap gap-8">
        <GarageTag tag={g.tag} />
        <span className="fnol-gtag fnol-gtag-rec">RECOMMENDED</span>
      </div>
      <div className="flex flex-col gap-4">
        <h2 id={`gname-${g.id}`} className="fnol-gname">
          {g.name}
        </h2>
        <p className="fnol-sub">
          {g.area.split(",")[0]} • {g.km} kms away
        </p>
        <Rating v={g.rating} />
      </div>
      <div className="fnol-gallery">
        {p1 && <img className="fnol-tile" src={p1} alt={`Workshop at ${g.name}`} loading="lazy" />}
        {p2 && (
          <span className="relative block">
            <img className="fnol-tile" src={p2} alt="" loading="lazy" />
            <span className="fnol-tile-more" aria-hidden="true">
              <Icon size={16}>
                <Images2 />
              </Icon>
            </span>
          </span>
        )}
      </div>
      <p className="fnol-ncb">
        <strong>Your 25% NCB discount stays intact</strong> when you repair at this garage.
      </p>
      <p className="fnol-sub fnol-ink">{pitch.lead}</p>
      {open && (
        <ul id={listId} className="fnol-perks">
          {pitch.points.map((t) => (
            <li key={t}>
              <span className="fnol-perk-tick" aria-hidden="true">
                <Tick />
              </span>
              {t}
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="fnol-toggle" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
        {open ? "Show less" : "Show more"}
        <Icon size={16}>{open ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}</Icon>
      </button>
      <Button
        type="button"
        variant="secondary"
        fullWidth
        size="lg"
        onClick={() => {
          act.set("gid", g.id);
          act.cta();
        }}
      >
        Choose this garage
      </Button>
    </section>
  );
}

function GarageTop() {
  const { st, act } = useDemo();
  const top = [NET_GARAGES[0], NET_GARAGES.find((g) => g.tag === "ACKO PARTNER")!];
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title="Here are two top rated garages near you"
      footer={D(st, "pickup") === "yes" ? <p className="fnol-pickup-pill">Free doorstep pick-up. {earliest()}</p> : undefined}
    >
      {top.map((g) => (
        <TopGarageCard key={g.id} g={g} />
      ))}
      <section className="fnol-gcard" aria-labelledby="more-garages">
        <h2 id="more-garages" className="fnol-gname">
          Want to see more cashless garages?
        </h2>
        <Button type="button" variant="secondary" fullWidth size="lg" onClick={() => act.go("g_list")}>
          Explore garages
        </Button>
      </section>
    </FlowScreen>
  );
}

function GarageMore() {
  const { st, act } = useDemo();
  const opts = NET_GARAGES.slice(1, 3);
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title="We found another garage that meets our quality standards"
      cta="Proceed"
      below={
        <button type="button" className="fnol-link" onClick={() => act.go("g_list")}>
          I want a different garage
        </button>
      }
    >
      <div className="flex flex-col gap-16" role="radiogroup" aria-label="Garages">
        {opts.map((g) => (
          <button key={g.id} type="button" role="radio" aria-checked={D(st, "gid") === g.id} className="fnol-gcard fnol-gcard-pick" onClick={() => act.set("gid", g.id)}>
            <GarageHead g={g} />
            <GarageGallery id={g.id} small />
            <Benefits n={4} />
            <span className="fnol-gnote">Earliest pick-up slot: {dayLabel(slotDays()[0]).split(",")[0]}, 9 AM to 5 PM</span>
          </button>
        ))}
      </div>
    </FlowScreen>
  );
}

function GarageList() {
  const { st, act } = useDemo();
  const q = D(st, "gq").trim().toLowerCase();
  const brand = st.policy?.make.split(" ")[0] ?? "Your car's";
  const list = NET_GARAGES.filter((g) => !q || `${g.name} ${g.area}`.toLowerCase().includes(q));
  return (
    <FlowScreen fnol={{ progress: true }} title={`Where do you want to get ${carWord(st)} repaired?`}>
      <div className="-mt-8 flex flex-col gap-12">
        <label className="fnol-search">
          <Icon>
            <Magnifier aria-hidden="true" />
          </Icon>
          <span className="sr-only">Search garages</span>
          <input type="search" value={D(st, "gq")} placeholder="Search by garage name or area" onChange={(e) => act.set("gq", e.target.value)} />
        </label>
        <span className="fnol-brand-chip">{brand} garages for you</span>
      </div>
      <div className="flex flex-col gap-12">
        <p className="fnol-results-label">Premium garages near you</p>
        <ul className="m-0 flex list-none flex-col gap-12 p-0">
          {list.map((g) => {
            const open = D(st, "gopen") === g.id;
            return (
              <li key={g.id} className="fnol-gcard">
                <button type="button" className="flex w-full gap-12 text-left" onClick={() => act.pickGarage(g.id)}>
                  <span className="flex min-w-0 flex-1 flex-col gap-6">
                    <GarageTag tag={g.tag} />
                    <span className="fnol-place-name">{g.name}</span>
                    <span className="fnol-place-addr flex items-center gap-4">
                      <Rating v={g.rating} /> · {g.area}
                    </span>
                    <span className="flex flex-wrap gap-6">
                      <span className="fnol-gfeat">Fast repairs</span>
                      <span className="fnol-gfeat">1-year warranty</span>
                    </span>
                  </span>
                  <img className="fnol-tile fnol-tile-thumb" src={(GARAGE_PHOTOS[g.id] ?? [gThumb])[0]} alt="" loading="lazy" />
                </button>
                {open && <p className="fnol-place-addr">{g.addr}. {g.note}.</p>}
                <button type="button" className="fnol-more" aria-expanded={open} onClick={() => act.set("gopen", open ? "" : g.id)}>
                  {open ? "Less details" : "More details"}
                </button>
              </li>
            );
          })}
        </ul>
        {!list.length && <p className="fnol-sub">No garages match '{D(st, "gq").trim()}'.</p>}
      </div>
    </FlowScreen>
  );
}

function AddrSheet() {
  const { act } = useDemo();
  return (
    <div className="flex flex-col gap-16">
      <img src={addrChangeArt} alt="" width={88} height={88} />
      <h2 className="fnol-sheet-title">
        Heads up before you <Hl>change your survey address</Hl>
      </h2>
      <p className="fnol-ncb-body">If you change your survey address, the garage you've selected may not be in the serviceable area. You may have to select a different garage.</p>
      <div className="fnol-cta flex flex-col items-center gap-16 pt-8">
        <Button fullWidth size="lg" onClick={() => {
            act.patch({ addrSheet: false });
            act.go("loc_search");
          }}>
          Continue to edit survey address
        </Button>
        <button type="button" className="fnol-link" onClick={() => act.patch({ addrSheet: false })}>
          Keep my current address
        </button>
      </div>
    </div>
  );
}

const surveyAddr = (st: State) => [D(st, "house"), D(st, "area"), placeOf(st)?.addr].filter(Boolean).join(", ");

function SurveySlot() {
  const { st, act } = useDemo();
  const wide = useMediaQuery("(min-width: 768px)");
  const days = slotDays();
  const more = D(st, "smore") === "1";
  const g = garageOf(st);
  const month = new Date(`${days[0]}T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <FlowScreen
      fnol={{ progress: true }}
      title={
        <>
          {D(st, "pickup") === "yes" && <span className="fnol-tag fnol-tag-block">Complimentary pickup included</span>}
          Pick a <Hl>survey slot</Hl>
        </>
      }
      cta="Confirm slot"
      footer={<ReviewNote st={st} />}
    >
      <fieldset className="fnol-q">
        <legend className="fnol-strong">{month}</legend>
        <div className="fnol-days" role="radiogroup" aria-label="Survey day">
          {days.map((d) => {
            const dt = new Date(`${d}T00:00:00`);
            return (
              <button key={d} type="button" role="radio" aria-checked={D(st, "sdate") === d} className="fnol-day" onClick={() => act.set("sdate", d)}>
                <span className="fnol-day-wk">{dt.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase()}</span>
                <span className="fnol-day-n">{dt.getDate()}</span>
                <span className="fnol-day-wk">4 slots</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="flex flex-col gap-12">
        <div className="fnol-pair" role="radiogroup" aria-label="Survey time">
          {SLOTS.slice(0, more ? 5 : 4).map(([k, label, open]) => (
            <button key={k} type="button" role="radio" aria-checked={D(st, "stime") === k} disabled={!open} className="fnol-opt fnol-opt-sm" onClick={() => act.set("stime", k)}>
              {label}
              {!open && <span className="sr-only"> (full)</span>}
            </button>
          ))}
        </div>
        {!more && (
          <button type="button" className="fnol-link fnol-link-sm" onClick={() => act.set("smore", "1")}>
            Load more slots
          </button>
        )}
      </div>
      <div className="fnol-addr-card flex-col !items-stretch">
        <div className="flex items-start gap-12">
          <span className="fnol-how-icon">
            <Icon>
              <Home aria-hidden="true" />
            </Icon>
          </span>
          <div className="min-w-0 flex-1">
            <p className="fnol-doc-sub">Survey address</p>
            <p className="fnol-addr">{surveyAddr(st)}</p>
          </div>
          <button type="button" className="fnol-edit" aria-label="Edit survey address" onClick={() => act.patch({ addrSheet: true })}>
            <Icon>
              <Edit aria-hidden="true" />
            </Icon>
          </button>
        </div>
        {g && (
          <div className="flex items-start gap-12 border-t border-[#f0f0f6] pt-12">
            <span className="fnol-how-icon">
              <Icon>
                <Garage aria-hidden="true" />
              </Icon>
            </span>
            <div className="min-w-0 flex-1">
              <p className="fnol-doc-sub">Garage address</p>
              <p className="fnol-addr">
                {g.name}, {g.addr}
              </p>
              <p className="fnol-warn">Please do not drop {carWord(st)} off at the garage before the survey is complete.</p>
            </div>
            <button type="button" className="fnol-edit" aria-label="Change garage" onClick={() => act.go("g_list")}>
              <Icon>
                <Edit aria-hidden="true" />
              </Icon>
            </button>
          </div>
        )}
      </div>
      <div className="fnol-todo">
        <div>
          <p className="fnol-doc-title">Things to do before the survey</p>
          <p className="fnol-doc-sub">Get {carWord(st)} ready for the survey before our surveyor arrives.</p>
          <button type="button" className="fnol-link fnol-link-sm mt-4">
            View checklist
          </button>
        </div>
        <Icon size={32}>
          <ClipboardCheck aria-hidden="true" />
        </Icon>
      </div>
      {wide ? (
        <Dialog open={st.addrSheet} onClose={() => act.patch({ addrSheet: false })} size="sm">
          <AddrSheet />
        </Dialog>
      ) : (
        <Drawer open={st.addrSheet} onClose={() => act.patch({ addrSheet: false })} side="bottom" size="md">
          <AddrSheet />
        </Drawer>
      )}
    </FlowScreen>
  );
}

function ReviewNote({ st }: { st: State }) {
  return (
    <p className="fnol-review-note">
      <Icon size={16}>
        <ClipboardCheck aria-hidden="true" />
      </Icon>
      We'll review {st.j === "ph" ? "your" : "the"} claim based on the details and survey photos before making a decision.
    </p>
  );
}

/** A review card: grey header, open by default, holding one or more parts. */
function ReviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="fnol-acc" open>
      <summary>
        {title}
        <Icon>
          <ChevronDown aria-hidden="true" />
        </Icon>
      </summary>
      <div className="fnol-acc-body">{children}</div>
    </details>
  );
}

/** One editable block in a review card, with its own pencil. Parts are split by a dashed line. */
function ReviewPart({ title, edit, label, children }: { title?: string; edit: () => void; label: string; children: React.ReactNode }) {
  return (
    <div className="fnol-part">
      <div className="min-w-0 flex-1">
        {title && <h3 className="fnol-part-title">{title}</h3>}
        {children}
      </div>
      <button type="button" className="fnol-edit shrink-0" aria-label={`Edit ${label}`} onClick={edit}>
        <Icon>
          <Edit aria-hidden="true" />
        </Icon>
      </button>
    </div>
  );
}

function QA({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="fnol-qa">
      {rows.map(([q, a]) => (
        <div key={q}>
          <dt>{q}</dt>
          <dd>{a}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Long answers show three lines, with "read more". */
function ReadMore({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <span className={open ? "" : "line-clamp-3"}>{text}</span>
      {text.length > 120 && (
        <button type="button" className="fnol-readmore" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "read less" : "read more"}
        </button>
      )}
    </>
  );
}

function SlotCard({ st, tag }: { st: State; tag?: string }) {
  return (
    <div className="fnol-slot-card">
      {tag && <span className="fnol-tag">{tag}</span>}
      <p className="fnol-sub">{dayLabel(D(st, "sdate"))}</p>
      <p className="fnol-slot-time">{slotLabel(D(st, "stime"))}</p>
      {D(st, "pickup") === "yes" && (
        <p className="fnol-slot-pick">
          <Icon size={16}>
            <Bolt aria-hidden="true" />
          </Icon>
          Complimentary pickup included
        </p>
      )}
    </div>
  );
}

/** 2023-02-12 → 12 Feb 2023 */
const longDate = (iso: string) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

function ReviewClaim() {
  const { st, act } = useDemo();
  const g = garageOf(st);
  const yn = (k: string) => (D(st, k) === "yes" ? "Yes" : "No");
  return (
    <FlowScreen fnol={{ progress: true }} cta="Report my claim">
      <div className="flex flex-col items-center gap-12 text-center">
        <img src={stageReport} alt="" width={72} height={72} />
        <h1 className="fnol-title">
          Review your <Hl>claim details</Hl>
        </h1>
      </div>
      <section className="flex flex-col gap-8">
        <h2 className="fnol-strong">Selected survey slot</h2>
        <div className="relative">
          <SlotCard st={st} />
          <button type="button" className="fnol-edit absolute top-16 right-16" aria-label="Change survey slot" onClick={() => act.go("slot")}>
            <Icon>
              <Edit aria-hidden="true" />
            </Icon>
          </button>
          <p className="fnol-slot-note">You'll be notified to reconfirm your availability a few hours before the surveyor arrives.</p>
        </div>
      </section>
      <div className="flex flex-col gap-16">
        {g && (
          <ReviewSection title="Garage details">
            <ReviewPart label="garage" edit={() => act.go("g_list")}>
              <QA rows={[["Garage address", `${g.name}, ${g.area}`]]} />
            </ReviewPart>
          </ReviewSection>
        )}
        <ReviewSection title="Incident summary">
          <ReviewPart label="what happened" edit={() => act.go("inputs")}>
            <QA rows={[["Tell us what happened", LOSS[D(st, "loss")] ?? "Damaged in an accident"]]} />
          </ReviewPart>
          <ReviewPart title="Accident details" label="accident details" edit={() => act.go("details")}>
            <QA
              rows={[
                ["Did the accident result in any deaths or serious injuries?", yn("injury")],
                ["When did the damage happen?", longDate(D(st, "date"))],
                [`Was someone driving ${carWord(st)} when it happened?`, yn("driving")],
                ["How did it happen?", <ReadMore text={D(st, "text")} />],
                [`Where is ${carWord(st)} now?`, D(st, "where") === "garage" ? "At the garage" : "With me"],
                ["Location", placeOf(st)?.name ?? D(st, "loc")],
                ["Do you want to use our free towing service?", D(st, "drive") === "tow" ? "Yes" : "No"],
              ]}
            />
          </ReviewPart>
          <ReviewPart title="Documents" label="documents" edit={() => act.go("docs")}>
            <ul className="fnol-thumbs">
              {[D(st, "rc"), D(st, "dl")].filter(Boolean).map((f) => (
                <li key={f}>
                  <Icon size={16}>
                    <File aria-hidden="true" />
                  </Icon>
                  <span className="truncate">{f}</span>
                </li>
              ))}
            </ul>
          </ReviewPart>
        </ReviewSection>
        <ReviewSection title="Your details">
          <ReviewPart label="your details" edit={() => act.go("loc_addr")}>
            <QA
              rows={[
                ["Survey address", surveyAddr(st)],
                ["Contact details", `${D(st, "name") || st.policy?.holder || ""}, +91 ${D(st, "mobile")}`],
              ]}
            />
          </ReviewPart>
        </ReviewSection>
      </div>
    </FlowScreen>
  );
}

function Processing() {
  const { act } = useDemo();
  useEffect(() => {
    const t = window.setTimeout(act.cta, 2200);
    return () => window.clearTimeout(t);
  }, [act]);
  return (
    <div className="fnol-screen flex min-h-full flex-col items-center justify-center gap-16 px-32 text-center" role="status">
      <span className="fnol-spinner" aria-hidden="true" />
      <p className="fnol-garage-title !text-[var(--fnol-purple)]">Your claim is being processed</p>
      <p className="fnol-sub">This may take some time. Do not press back or close the app.</p>
    </div>
  );
}

/** The upcoming survey: a tab label over a lilac card, with the survey car. */
function UpcomingSurvey({ day, time, pickup, note }: { day: string; time: string; pickup: boolean; note?: string }) {
  const [open, setOpen] = useState(true);
  const more = pickup || !!note;
  return (
    <div className="fnol-up">
      <span className="fnol-up-tab">Upcoming: Mandatory survey</span>
      <div className="fnol-up-card">
        <div className="flex items-start gap-12">
          <img src={surveyCar} alt="" width={40} height={40} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="fnol-up-day">{day}</p>
            <p className="fnol-up-time">{time}</p>
          </div>
          {more && (
            <button type="button" className="fnol-up-toggle" aria-expanded={open} aria-label={open ? "Hide survey details" : "Show survey details"} onClick={() => setOpen(!open)}>
              <Icon size={24}>
                <ChevronDown aria-hidden="true" />
              </Icon>
            </button>
          )}
        </div>
        {more && open && (
          <>
            {pickup && (
              <p className="fnol-up-pick">
                <Icon size={16}>
                  <Bolt aria-hidden="true" />
                </Icon>
                Complimentary pickup included
              </p>
            )}
            {note && <p className="fnol-sub">{note}</p>}
          </>
        )}
      </div>
    </div>
  );
}

function Reported() {
  const { st } = useDemo();
  const own = st.j === "ph";
  const [showAll, setShowAll] = useState(true);
  const steps: [string, string, "done" | "now" | "todo"][] = [
    ["You report your claim", "", "done"],
    ["Surveyor assesses your vehicle damage", "In progress", "now"],
    [`The claims expert reviews all the details you've shared and approves ${own ? "your" : "the"} claim`, "", "todo"],
    [`${own ? "Your" : "The"} car is repaired`, "Typically takes 7–30 days, depending on the garage you've chosen", "todo"],
    [`We share the cost breakdown and settle ${own ? "your" : "the"} claim`, "Within 2 days of repair completion", "todo"],
    [`Pick up ${carWord(st)} or get it delivered to you`, "", "todo"],
  ];
  const know: [string, string, string, string?][] = [
    [knowSurvey, "Survey is mandatory for claim approval", `We can review ${own ? "your" : "the"} claim only after the surveyor inspects ${carWord(st)}.`],
    [knowGarage, "Avoid changing garages", `Changing the garage after we inspect the damage can delay ${own ? "your" : "the"} claim process.`],
    [knowEstimate, "Repair estimate breakdown", "Once approved, you'll see the repair cost and out-of-pocket expenses (if any) on the app.", "Learn more about these costs"],
  ];
  return (
    <FlowScreen
      fnol={{}}
      cta="Track my claim"
      ctaDisabled={false}
      footer={
        <p className="fnol-note-bar">
          <span className="fnol-note-bang" aria-hidden="true">
            !
          </span>
          We'll review {own ? "your" : "the"} claim based on the details and survey photos before making a decision.
        </p>
      }
    >
      <div className="flex flex-col items-center gap-8 text-center">
        <img src={reportedArt} alt="" width={120} height={120} className="fnol-art" />
        <h1 className="fnol-garage-title">
          {own ? "Your" : "The"} claim <Hl>has been reported</Hl>
          <br />
          and is under review
        </h1>
        <p className="fnol-sub">We'll review it once the survey is complete</p>
      </div>
      <UpcomingSurvey day={dayLabel(D(st, "sdate"))} time={slotLabel(D(st, "stime"))} pickup={D(st, "pickup") === "yes"} />
      <section className="flex flex-col gap-16">
        <h2 className="fnol-h2">What happens next?</h2>
        <div className="flex flex-col gap-12">
          <ol id="next-steps" className="fnol-next">
            {steps
              .filter(([, , s]) => showAll || s === "now")
              .map(([t, sub, state]) => (
                <li key={t} className={`fnol-next-${state}`}>
                  <span className="fnol-next-dot" aria-hidden="true">
                    {state === "done" && <Tick />}
                  </span>
                  <div>
                    {state === "now" && <span className="fnol-next-tag">{sub}</span>}
                    <p className="m-0">{t}</p>
                    {state !== "now" && sub && (
                      <p className="fnol-next-sub">
                        <Icon size={16}>
                          <Time aria-hidden="true" />
                        </Icon>
                        {sub}
                      </p>
                    )}
                  </div>
                </li>
              ))}
          </ol>
          <button type="button" className="fnol-link self-start" aria-expanded={showAll} aria-controls="next-steps" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Hide timeline" : "Show timeline"}
          </button>
        </div>
      </section>
      <section className="flex flex-col gap-16">
        <h2 className="fnol-h2">What you should know</h2>
        <ul className="fnol-know">
          {know.map(([img, t, d, link]) => (
            <li key={t}>
              <img src={img} alt="" width={48} height={48} className="fnol-art" />
              <p className="fnol-know-title">{t}</p>
              <p className="fnol-sub">{d}</p>
              {link && (
                <button type="button" className="fnol-link self-start">
                  {link}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
      <p className="fnol-chat !text-left">
        Still have questions?{" "}
        <button type="button" className="fnol-link">
          Chat with Claim Handler
        </button>
      </p>
    </FlowScreen>
  );
}

/* ---------------- confirmation ---------------- */
function HeroIcon({ tone }: { tone: "ok" | "amber" | "bad" }) {
  return (
    <span className={`hero-icon hero-${tone}`}>
      <Icon size={32}>{tone === "ok" ? <Tick aria-hidden="true" /> : tone === "bad" ? <Close aria-hidden="true" /> : <Time aria-hidden="true" />}</Icon>
    </span>
  );
}

function FallbackBlock() {
  const { st, act } = useDemo();
  const I = curIns(st);
  const k = st.kind;
  if (!I) return null;
  if (I.result === "denied")
    return (
      <Alert variant="error">
        {I.via === "call"
          ? "Acko could not verify this claim on the call. It is closed and the insured is informed."
          : "The insured denied this claim. It is closed."}
      </Alert>
    );
  if (I.result === "confirmed")
    return (
      <Alert variant="success">
        {I.via === "call"
          ? "Acko verified this claim on the call. The draft is now a live claim and the insured is informed."
          : `The insured confirmed${k === "B" ? ". The draft is now a live claim." : "."}`}
      </Alert>
    );
  if (I.result === "fallback")
    return (
      <Alert variant="warning" title="Acko will call you">
        {I.via === "unreachable" ? "We could not reach the insured. " : ""}
        Acko will call you on {D(st, "mobile")} to verify the claim manually. Reason noted: {I.reason || "not given"}.
        {k === "B" ? " The claim stays a draft until then." : ""}
      </Alert>
    );
  if (k !== "B" || !st.fyi) return null;
  return (
    <Card variant="primary">
      <div className="flex flex-col gap-16 p-20">
        {!I.fbOpen ? (
          <>
            <div className="flex flex-col gap-4">
              <Typography textStyle="label-lg-semibold">Insured unable to verify?</Typography>
              <Typography textStyle="body-sm-regular" color="secondary">
                For example, they have no access to their phone, WhatsApp or email. Acko will call you instead and verify the claim manually.
              </Typography>
            </div>
            <Button variant="secondary" fullWidth onClick={() => act.ins((I) => (I.fbOpen = true))}>
              Insured unable to verify
            </Button>
          </>
        ) : (
          <>
            <RadioGroup
              label="Why can the insured not verify?"
              variant="card"
              size="sm"
              value={I.reason}
              onChange={(v) => act.ins((I) => (I.reason = v))}
              options={REASONS.map((r) => ({ value: r, label: r }))}
            />
            <Button fullWidth disabled={!I.reason} onClick={() => act.insAct("fbreq")}>
              Ask Acko to call me
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}

function Done() {
  const { st, act } = useDemo();
  const reporterOnly = useContext(ReporterOnly);
  const k = st.kind!;
  const p = st.policy!;
  const I = curIns(st);
  const msg =
    k === "A"
      ? st.fyi
        ? "Claim is raised and we have informed the insured on app, SMS, WhatsApp and email."
        : "Claim is raised. We have sent the details to your registered app, SMS, WhatsApp and email."
      : "We have reached out to the insured on app, SMS, WhatsApp and email to confirm the claim.";
  const head = { A: "Claim is raised", B: "Waiting for the insured", C: "Report received" }[k];
  const status: Record<string, [string, "success" | "warning"]> = {
    A: ["The claim is live and moves to the next step. The insured can deny it, but it does not wait for them.", "success"],
    B: ["Saved as a draft. It becomes a claim once the insured confirms.", "warning"],
    C: ["The insured will review these details, edit them if needed and choose the garage.", "warning"],
  };
  const settled = I && (I.result === "confirmed" || I.result === "denied");
  const owner = p.holder.split(" ")[0];
  const next: Record<string, [React.ReactNode, string, string][]> = {
    A: [
      [<Tick aria-hidden="true" />, "Claim registered", "Now. Your claim number is live."],
      [<Garage aria-hidden="true" />, "Garage pickup", "We call to schedule pickup within a few hours."],
      [<ClipboardCheck aria-hidden="true" />, "Damage survey", "A surveyor inspects the car within 2 days."],
    ],
    B: [
      [<Messages aria-hidden="true" />, `${owner} gets an alert`, "On WhatsApp, the app, SMS and email."],
      [<Verify aria-hidden="true" />, `${owner} confirms`, "The draft becomes a live claim."],
      [<Garage aria-hidden="true" />, "Garage pickup", "Scheduled once the claim is live."],
    ],
    C: [
      [<Messages aria-hidden="true" />, `${owner} gets an alert`, "On WhatsApp, the app, SMS and email."],
      [<Garage aria-hidden="true" />, `${owner} reviews and picks a garage`, "They can correct anything you reported."],
      [<Tick aria-hidden="true" />, "Claim starts", "You can follow progress with this number."],
    ],
  };
  return (
    <FlowScreen header={false} cta={st.j === "ph" ? "Back to your claims" : "Start another demo"} ctaDisabled={false}>
      <div className="flex flex-col items-center gap-12 pt-24 text-center">
        <HeroIcon tone={k === "A" ? "ok" : "amber"} />
        <Typography textStyle="heading-lg" as="h1" align="center">
          {head}
        </Typography>
        <Typography textStyle="body-md-regular" color="secondary" align="center">
          {msg}
        </Typography>
        <Badge color="purple" size="md">
          {`Reference ${D(st, "ref")}`}
        </Badge>
      </div>
      <Card variant="primary">
        <div className="flex flex-col gap-16 p-20">
          <Typography textStyle="label-lg-semibold" as="h2">
            What happens next
          </Typography>
          <NextSteps steps={next[k]} />
        </div>
      </Card>
      <Card variant="primary">
        <div className="p-20">
          <KV
            rows={[
              ["Vehicle", `${p.make} · ${fmtCar(D(st, "car"))}`],
              ["Reported by", `${st.j === "g" ? D(st, "reporter") : D(st, "name")}${D(st, "role") ? `, ${D(st, "role")}` : ""}`],
              ["Car is", `${D(st, "where") === "garage" ? "At the garage" : st.j === "ph" ? "With you" : "With the reporter"}, ${D(st, "loc")}`],
              ...(k === "C" ? [] : ([["Garage", D(st, "gsel")]] as [string, string][])),
            ]}
          />
        </div>
      </Card>
      {!settled && <Alert variant={status[k][1]}>{status[k][0]}</Alert>}
      <FallbackBlock />
      <Button variant="secondary" fullWidth iconRight={<ArrowRight aria-hidden="true" />} onClick={act.trackThis}>
        Track this claim
      </Button>
      {!reporterOnly && (
        <Typography textStyle="label-md-regular" color="secondary" align="center">
          The alert the insured receives is shown in the owner's view next to this screen.
        </Typography>
      )}
    </FlowScreen>
  );
}

/* ---------------- track a claim ---------------- */
function TrackPhone() {
  const reporterOnly = useContext(ReporterOnly);
  return (
    <FlowScreen title="Track your claim" sub="Enter the mobile number you used when you raised or followed the claim. We will send a code." cta="Send code">
      <FieldCard>
        <MobileField />
      </FieldCard>
      <Typography textStyle="label-md-regular" color="secondary">
        Policyholders can log in to see their claims in full.
      </Typography>
      {reporterOnly && (
        <DemoHint>Try 9886077001 (family, can act), 9811122233 (family, view only), 9900055443 (friend, draft) or 9448099001 (garage).</DemoHint>
      )}
    </FlowScreen>
  );
}

function TrackList() {
  const { st, act } = useDemo();
  const m = D(st, "mobile");
  const list = claimsFor(st, m);
  const holder = Object.values(POLICIES).some((p) => p.phones.includes(m));
  return (
    <FlowScreen title="Claims you can see" sub={`Linked to ${maskMobile(m)}`} cta="View status">
      {list.length ? (
        <section className="flex flex-col gap-16" aria-labelledby="pick-claim">
          <Typography textStyle="heading-lg" as="h2" id="pick-claim">
            Choose a claim
          </Typography>
          <div className="flex flex-col gap-16" role="radiogroup" aria-labelledby="pick-claim">
            {list.map((c) => {
              const v = viewOf(st, c);
              const [make, plate] = c.veh.split(" · ");
              const photo = Object.entries(CAR_PHOTOS).find(([k]) => make.startsWith(k))?.[1];
              const [badge, color] = v.mode === "closed" ? ["Closed", "red"] : v.mode === "waiting" || v.mode === "report" || v.mode === "decide" ? ["Waiting", "orange"] : ["In progress", "purple"];
              const on = D(st, "trsel") === c.ref;
              return (
                <button key={c.ref} type="button" role="radio" aria-checked={on} className="claim-pick" onClick={() => act.set("trsel", c.ref)}>
                  {photo && <img className="claim-pick-photo" src={photo} alt="" />}
                  <span className="flex flex-col gap-12 p-16">
                    <span className="flex min-w-0 flex-col gap-2">
                      <Typography textStyle="body-lg-medium" as="span">
                        {make}
                      </Typography>
                      <Typography textStyle="body-md-regular" color="secondary" as="span">
                        {plate}
                      </Typography>
                    </span>
                    <span className="claim-pick-status">
                      <Badge color={color as "red" | "orange" | "purple"} size="sm">
                        {badge}
                      </Badge>
                      <Typography textStyle="body-md-medium" as="span">
                        {v.head}
                      </Typography>
                    </span>
                    <Typography textStyle="body-sm-regular" color="secondary" as="span">
                      {c.ref} · {ROLE[v.mode]} · {c.when}
                    </Typography>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : holder ? (
        <Alert variant="info">This is a policy's registered number. Log in to see your claims in full.</Alert>
      ) : (
        <Alert variant="warning" title="No claims for this number">
          Claims you raised, or follow for someone else, show here. Check the number or try the one you used to report.
        </Alert>
      )}
    </FlowScreen>
  );
}

/** Sample survey details from the design, for claims that weren't filed in this session. */
const TRACK_SAMPLE = {
  time: "10:00 AM - 12:00 PM",
  addr: ["E-1001, Purva Skywood", "Off village, Silver County Road, Harlur"],
  garage: ["Aradhana Garage", "08, Embassy meadows, HSR, BLR"],
  driver: "Rajesh Waghle",
};

/** The claim timeline from the design, dated from today. "You're here" marks the current step. */
const trackSteps = (start: string, filedToday: boolean, surveyDay: string, surveyTime: string, repairBy: string): { t: string; s: "done" | "now" | "todo"; when: string }[] => [
  { t: "Claim intimated", s: "done", when: start },
  { t: "Claim registered", s: "done", when: start },
  { t: "Documents under review", s: "done", when: filedToday ? start : stamp(-1, "4:30 PM") },
  { t: "Pickup completed", s: "now", when: filedToday ? "Today" : stamp(0, "9:15 AM") },
  { t: "Survey scheduled", s: "todo", when: `${surveyDay}, ${surveyTime}` },
  { t: "Survey completed", s: "todo", when: `Expected ${surveyDay}` },
  { t: "Repair estimate (Work order)", s: "todo", when: `Expected by ${repairBy}` },
];

function TrackRow({ t, s, when, here }: { t: string; s: "done" | "now" | "todo"; when: string; here?: boolean }) {
  return (
    <div className={`tk-row tk-${s}`}>
      <span className="tk-dot" aria-hidden="true">
        {s === "done" && <Tick />}
      </span>
      <div className="tk-text">
        <p className="tk-title">
          {t}
          {s === "done" && <span className="sr-only"> (done)</span>}
          {s === "now" && <span className="sr-only"> (in progress)</span>}
        </p>
        <p className="tk-when">{when}</p>
      </div>
      {here && (
        <span className="tk-here">
          <Icon size={16}>
            <ArrowLeft aria-hidden="true" />
          </Icon>
          You're here
        </span>
      )}
    </div>
  );
}

function EditPen({ label }: { label: string }) {
  return (
    <button type="button" className="fnol-edit shrink-0" aria-label={`Change ${label}`}>
      <Icon>
        <Edit aria-hidden="true" />
      </Icon>
    </button>
  );
}

function TrackClaim() {
  const { st, act } = useDemo();
  const c = curClaim(st)!;
  const v = viewOf(st, c);
  const m = v.mode;
  const [info, setInfo] = useState(false);
  // A claim filed in this session has its own slot, address and garage.
  const filed = !!D(st, "sdate");
  const g = garageOf(st);
  const day = filed ? dayLabel(D(st, "sdate")) : dayLabel(isoDay(1));
  const time = filed ? slotLabel(D(st, "stime")) : TRACK_SAMPLE.time;
  const short = (filed ? new Date(`${D(st, "sdate")}T00:00:00`) : new Date(`${isoDay(1)}T00:00:00`)).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const addr = filed ? [D(st, "house"), [...new Set([D(st, "area"), placeOf(st)?.name ?? ""])].filter(Boolean).join(", ")] : TRACK_SAMPLE.addr;
  const garage = g ? [g.name, g.addr] : TRACK_SAMPLE.garage;
  const own = m === "owner" || m === "decide" || st.j === "ph";
  const surveyDate = new Date(`${filed ? D(st, "sdate") : isoDay(1)}T00:00:00`);
  surveyDate.setDate(surveyDate.getDate() + 2);
  const repairBy = surveyDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  // A claim filed in this session is stamped "Just now": date it today.
  const newClaim = !c.when || c.when === "Just now";
  const nowTime = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return (
    <FlowScreen fnol={{}}>
      <div className="flex items-center justify-between gap-12">
        <h1 className="fnol-title !p-0">Claim status</h1>
        <button type="button" className="fnol-link" aria-expanded={info} aria-controls="claim-info" onClick={() => setInfo(!info)}>
          Info
        </button>
      </div>
      {info && (
        <div id="claim-info" className="fnol-gcard">
          <KV
            rows={[
              ["Claim", c.ref],
              ["Vehicle", c.veh],
              ["Insured", own ? "You" : c.mask],
            ]}
          />
        </div>
      )}
      {m === "closed" && <Alert variant="error">{v.sub}</Alert>}
      {m !== "closed" && <Alert variant={m === "proxy" || m === "owner" ? "success" : "info"}>{roleNote(m, c.insFirst)}</Alert>}
      {m === "decide" && (
        <section className="fnol-gcard" aria-labelledby="decide-head">
          <h2 id="decide-head" className="fnol-gname">
            {c.kind === "B" ? "Is this claim right?" : "Check the details and choose where the car is repaired"}
          </h2>
          <div className="grid grid-cols-1 gap-12">
            <Button onClick={() => act.phDecide(c.ref, "confirm")}>{c.kind === "B" ? "Confirm claim" : "Confirm and start claim"}</Button>
            <Button variant="secondary" onClick={() => act.phDecide(c.ref, "deny")}>
              This is not right, deny
            </Button>
          </div>
        </section>
      )}
      <UpcomingSurvey
        day={day}
        time={time}
        pickup={!filed || D(st, "pickup") === "yes"}
        note={`Our surveyor will inspect the damage and drop ${own ? "your" : "the"} car at the garage ${own ? "you" : "they"} selected.`}
      />
      <section className="fnol-gcard tk-details" aria-label="Survey details">
        <div className="tk-part">
          <div className="min-w-0 flex-1">
            <p className="tk-label">Scheduled on</p>
            <p className="tk-value">
              {short}, {time}
            </p>
          </div>
          <EditPen label="schedule" />
        </div>
        <div className="tk-part">
          <div className="min-w-0 flex-1">
            <p className="tk-label">Survey address</p>
            <p className="tk-value">{addr[0]}</p>
            <p className="tk-line">{addr[1]}</p>
          </div>
          <EditPen label="survey address" />
        </div>
        <div className="tk-part">
          <div className="min-w-0 flex-1">
            <p className="tk-label">Garage address</p>
            <p className="tk-value">{garage[0]}</p>
            <p className="tk-line">{garage[1]}</p>
            <button type="button" className="fnol-link mt-4 inline-flex items-center gap-4">
              Open in maps
              <Icon size={16}>
                <ArrowRight aria-hidden="true" />
              </Icon>
            </button>
          </div>
          <EditPen label="garage" />
        </div>
        <div className="tk-part items-center">
          <div className="min-w-0 flex-1">
            <p className="tk-label">Driver's name</p>
            <p className="tk-value">{TRACK_SAMPLE.driver}</p>
          </div>
          <button type="button" className="tk-call" aria-label={`Call ${TRACK_SAMPLE.driver}`}>
            <Icon>
              <Phone1 aria-hidden="true" />
            </Icon>
          </button>
        </div>
      </section>
      <section className="tk-prep" aria-labelledby="todo-head">
        <div className="min-w-0 flex-1">
          <h2 id="todo-head" className="tk-prep-title">
            Things to do before the survey
          </h2>
          <p className="fnol-sub">Get your vehicle ready for survey before our surveyor arrives.</p>
          <button type="button" className="tk-prep-link">
            View checklist
          </button>
        </div>
      </section>
      <section className="flex flex-col gap-16" aria-labelledby="tl-head">
        <h2 id="tl-head" className="fnol-h2">
          Timeline
        </h2>
        <ol className="tk-list">
          {trackSteps(newClaim ? stamp(0, nowTime) : c.when, newClaim, short, time, repairBy).map((x) => (
            <li key={x.t} className={`tk-item tk-item-${x.s}`}>
              <TrackRow t={x.t} s={x.s} when={x.when} here={x.s === "now"} />
            </li>
          ))}
        </ol>
      </section>
    </FlowScreen>
  );
}

/* ---------------- router ---------------- */
const SCREENS: Record<State["screen"], () => React.JSX.Element> = {
  home: AckoHome,
  entry: Entry,
  ph_home: PhHome,
  ob_details: ObDetails,
  otp: Otp,
  car: CarScreen,
  ob_rel: Relationship,
  g_gst: GarageId,
  contacts: Contacts,
  gnew: NewGarage,
  inputs: LossType,
  how: HowClaimsWork,
  describe: Describe,
  details: Details,
  loc_search: LocSearch,
  loc_map: LocMap,
  loc_addr: LocAddr,
  docs: Docs,
  survey: Survey,
  garage_pick: GaragePick,
  g_top: GarageTop,
  g_more: GarageMore,
  g_list: GarageList,
  slot: SurveySlot,
  review: ReviewClaim,
  processing: Processing,
  reported: Reported,
  tr_phone: TrackPhone,
  tr_list: TrackList,
  tr_claim: TrackClaim,
  done: Done,
};

export function urlFor(st: State) {
  const map: Partial<Record<State["screen"], string>> = {
    home: "acko.com",
    entry: "acko.com/authn/v1/signin",
    ph_home: "acko.com/myaccount/claims",
    tr_phone: "acko.com/track-claim",
    tr_list: "acko.com/track-claim",
    tr_claim: "acko.com/track-claim",
  };
  return (
    map[st.screen] ??
    (st.j === "ph"
      ? "acko.com/myaccount/claims"
      : st.j === "g"
        ? "acko.com/claims/garage"
        : st.j === "ob"
          ? "acko.com/claims/file-for-someone-else"
          : "acko.com")
  );
}

export function JourneyScreen() {
  const { st } = useDemo();
  const S = SCREENS[st.screen];
  return <S />;
}
