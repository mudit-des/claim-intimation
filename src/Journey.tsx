/* The phone-width web journey: entry page, file for someone else, garage
   link and track a claim. One component per screen. */
import { useContext, useEffect, useRef, useSyncExternalStore } from "react";
import { AckoHome } from "./AckoHome";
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
import { Progress } from "@acko/progress";
import { Separator } from "@acko/separator";
import {
  AddUser,
  ArrowRight,
  Car,
  CarAccident,
  ChevronRight,
  ClipboardCheck,
  Close,
  Family,
  Garage,
  Hand,
  Location,
  Messages,
  Profile,
  Refresh,
  Tick,
  Time,
  Tracking,
  Verify,
} from "@acko/icons";
import { ChoiceCard, DemoHint, FieldCard, FlowScreen, Icon, KV, NextSteps, ReporterOnly, Timeline } from "./ui";
import { D, canContinue, claimsAll, claimsFor, claimsOnCar, curClaim, curIns, isFound, policiesFor, useDemo, viewOf, type State } from "./store";
import { FAMILY, POLICIES, REASONS, REL, ROLE, fmtCar, idHint, idPh, idRx, maskMobile, reportedBy, roleNote, type IdType } from "./data";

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
    <FlowScreen title={`Hi ${first}`} sub="Your cars and the claims on them.">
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

/* ---------------- found-car reveal ---------------- */
const CAR_PAINT: Record<string, string> = { "Tata Punch": "#2f6fd6", "Hyundai Creta": "#5b6068" };

/** Side-view illustration of the policy's car. Drives in, settles, flashes its lights. */
function CarArt({ paint }: { paint: string }) {
  const wheel = (cx: number) => (
    <g className="car-wheel" style={{ transformOrigin: `${cx}px 84px` }}>
      <circle cx={cx} cy={84} r={16} fill="#1f1f22" />
      <circle cx={cx} cy={84} r={9.5} fill="#d4d6da" />
      {[0, 60, 120].map((a) => (
        <rect key={a} x={cx - 1.2} y={75.5} width={2.4} height={17} rx={1.2} fill="#8d9097" transform={`rotate(${a} ${cx} 84)`} />
      ))}
      <circle cx={cx} cy={84} r={2.6} fill="#5d6067" />
    </g>
  );
  return (
    <svg viewBox="0 0 240 110" className="car-art" aria-hidden="true">
      <ellipse className="car-shadow" cx={120} cy={101} rx={104} ry={5} fill="rgba(0,0,0,0.14)" />
      <g className="car-body">
        <path d="M14 84 L14 58 Q14 50 22 46 L40 30 Q46 24 56 24 L150 24 Q160 24 168 30 L193 48 L215 52 Q226 54 226 65 L226 84 Z" fill={paint} />
        <path d="M14 70 L226 70 L226 84 L14 84 Z" fill="rgba(0,0,0,0.16)" />
        <path d="M45 34 Q49 29 57 29 L103 29 L103 47 L35 47 Z" fill="#d9e7f3" />
        <path d="M109 29 L148 29 Q156 29 162 34 L180 47 L109 47 Z" fill="#d9e7f3" />
        <path d="M45 34 Q49 29 57 29 L70 29 L52 47 L35 47 Z" fill="#fff" opacity="0.45" />
        <line x1={106} y1={29} x2={106} y2={78} stroke="rgba(0,0,0,0.18)" strokeWidth={1.4} />
        <rect x={88} y={53} width={10} height={2.6} rx={1.3} fill="rgba(0,0,0,0.3)" />
        <rect x={150} y={53} width={10} height={2.6} rx={1.3} fill="rgba(0,0,0,0.3)" />
        <rect x={14} y={53} width={6} height={9} rx={2} fill="#d33b3b" />
        <rect className="car-light" x={216} y={56} width={10} height={7} rx={2.5} fill="#ffe9a8" />
        <circle cx={62} cy={84} r={20} fill="#2a2a2e" />
        <circle cx={182} cy={84} r={20} fill="#2a2a2e" />
      </g>
      {wheel(62)}
      {wheel(182)}
      <path className="car-beam" d="M226 59 L240 50 L240 70 Z" fill="#ffe9a8" />
    </svg>
  );
}

function FoundCar({ make, plate, active }: { make: string; plate: string; active: boolean }) {
  return (
    <div className="car-stage" key={plate}>
      <div className="car-road" aria-hidden="true" />
      <CarArt paint={CAR_PAINT[make] ?? "#3b3b42"} />
      <span className={`car-stamp ${active ? "car-stamp-ok" : "car-stamp-warn"}`}>
        <span className="car-stamp-tick" aria-hidden="true">
          <Tick />
        </span>
        Policy found
      </span>
    </div>
  );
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
        {!found && <DemoHint>Try KA05AB1234 (active policy) or KA01MX9087 (policy ended). Any other number is not found.</DemoHint>}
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
        <Card variant="primary" className="car-card">
          <FoundCar make={p.make} plate={D(st, "car")} active={r === "found"} />
          <div className="car-details flex flex-col gap-16 p-20">
            <div className="flex items-start justify-between gap-12">
              <div className="flex flex-col gap-4">
                <Typography textStyle="label-lg-semibold">{p.make}</Typography>
                <span className="plate self-start">{fmtCar(D(st, "car"))}</span>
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

function Contacts() {
  const { st, act } = useDemo();
  const g = st.garage!;
  const sel = D(st, "contactSel");
  return (
    <FlowScreen title="We found your garage" cta="Send code">
      <Card variant="primary">
        <div className="flex items-center gap-12 p-20">
          <span className="icon-tile">
            <Icon>
              <Garage aria-hidden="true" />
            </Icon>
          </span>
          <div className="flex flex-col gap-2">
            <Typography textStyle="label-lg-semibold">{g.name}</Typography>
            <Typography textStyle="label-md-regular" color="secondary">
              {g.area} · {g.tier}
            </Typography>
          </div>
        </div>
      </Card>
      <FieldCard>
        <RadioGroup
          label="Who is reporting this claim?"
          variant="card"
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

/* ---------------- loss details (reused FNOL, sample answers) ---------------- */
function SummaryRow({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-12">
      <span className="icon-tile">
        <Icon>{icon}</Icon>
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Typography textStyle="label-md-medium" color="secondary">
          {title}
        </Typography>
        <Typography textStyle="body-sm-regular">{children}</Typography>
      </div>
    </div>
  );
}

function Inputs() {
  const { st } = useDemo();
  const g = st.j === "g";
  const C = st.treat === "C";
  return (
    <FlowScreen
      title="Check the accident details"
      sub="These are the same questions as the app, filled in with sample answers for this prototype."
      cta="Submit"
    >
      <Card variant="primary">
        <div className="flex flex-col gap-20 p-20">
          <div className="flex items-center justify-between">
            <Typography textStyle="label-lg-semibold" as="h2">
              Summary
            </Typography>
            <Badge color="grey" size="sm">
              Sample answers
            </Badge>
          </div>
          <SummaryRow icon={<CarAccident aria-hidden="true" />} title="What happened">
            {D(st, "text")}
          </SummaryRow>
          <Separator />
          <SummaryRow icon={<Time aria-hidden="true" />} title="When and who was driving">
            Yesterday evening · {g ? "The customer" : "Me"}
          </SummaryRow>
          <Separator />
          <SummaryRow icon={<Location aria-hidden="true" />} title="Where the car is">
            {g ? "At our garage" : "With me"}, {D(st, "loc")}. Can be driven.
          </SummaryRow>
          {!C && (
            <>
              <Separator />
              <SummaryRow icon={<Garage aria-hidden="true" />} title="Garage">
                {D(st, "gsel")}
              </SummaryRow>
            </>
          )}
        </div>
      </Card>
      {C && <Alert variant="info">The owner chooses the garage after reviewing these details.</Alert>}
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
  return (
    <FlowScreen title="Track your claim" sub="Enter the mobile number you used when you raised or followed the claim. We will send a code." cta="Send code">
      <FieldCard>
        <MobileField />
      </FieldCard>
      <Typography textStyle="label-md-regular" color="secondary">
        Policyholders can log in to see their claims in full.
      </Typography>
      <DemoHint>Try 9886077001 (family, can act), 9811122233 (family, view only), 9900055443 (friend, draft) or 9448099001 (garage).</DemoHint>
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
        <FieldCard>
          <RadioGroup
            label="Choose a claim"
            variant="card"
            value={D(st, "trsel")}
            onChange={(v) => act.set("trsel", v)}
            options={list.map((c) => {
              const v = viewOf(st, c);
              return { value: c.ref, label: c.veh, description: `${c.ref} · ${ROLE[v.mode]} · ${v.head}` };
            })}
          />
        </FieldCard>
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

function TrackClaim() {
  const { st, act } = useDemo();
  const c = curClaim(st)!;
  const v = viewOf(st, c);
  const m = v.mode;
  const showGarage = m === "proxy" || m === "observer" || m === "owner" || c.kind === "B";
  const tone = m === "closed" ? "bad" : m === "waiting" || m === "report" || m === "decide" ? "amber" : "ok";
  return (
    <FlowScreen>
      <div className="flex items-center justify-between gap-12">
        <Typography textStyle="heading-lg" as="h1">
          Claim status
        </Typography>
        <Badge color={m === "proxy" || m === "owner" ? "green" : "purple"} size="md">
          {ROLE[m]}
        </Badge>
      </div>
      <Card variant="primary">
        <div className="flex flex-col gap-16 p-20">
          <HeroIcon tone={tone} />
          <div className="flex flex-col gap-4">
            <Typography textStyle="heading-sm">{v.head}</Typography>
            <Typography textStyle="body-sm-regular" color="secondary">
              {v.sub}
            </Typography>
          </div>
          <Separator />
          <KV
            rows={[
              ["Vehicle", c.veh],
              ["Claim", c.ref],
              ["Insured", m === "owner" || m === "decide" || st.j === "ph" ? "You" : c.mask],
              ...(showGarage ? ([["Garage", c.garage || "To be chosen"]] as [string, string][]) : []),
            ]}
          />
          <Separator />
          <Progress value={v.pct} label="Your claim progress" showLabel={false} size="sm" />
        </div>
      </Card>
      {m !== "closed" && <Alert variant={m === "proxy" || m === "owner" ? "success" : "info"}>{roleNote(m, c.insFirst)}</Alert>}
      {m === "decide" && (
        <Card variant="primary">
          <div className="flex flex-col gap-16 p-20">
            <Typography textStyle="label-lg-semibold">
              {c.kind === "B" ? "Is this claim right?" : "Check the details and choose where the car is repaired."}
            </Typography>
            {c.kind === "C" && <KV rows={[["Garage", "Acko recommended garage, free pickup and drop"]]} />}
            <div className="grid grid-cols-1 gap-12 sm:grid-cols-2">
              <Button onClick={() => act.phDecide(c.ref, "confirm")}>{c.kind === "B" ? "Confirm claim" : "Confirm and start claim"}</Button>
              <Button variant="secondary" onClick={() => act.phDecide(c.ref, "deny")}>
                This is not right, deny
              </Button>
            </div>
          </div>
        </Card>
      )}
      {(m === "proxy" || m === "owner") && (v.stage || 0) <= 1 && (
        <Card variant="primary">
          <div className="flex flex-col gap-16 p-20">
            <Typography textStyle="label-lg-semibold">Schedule car pickup to help us process the claim.</Typography>
            <div className="grid grid-cols-1 gap-12 sm:grid-cols-2">
              <Button onClick={() => act.patch({ trPick: true })}>Schedule now</Button>
              <Button variant="secondary" onClick={() => act.patch({ trPick: true })}>
                I'll drop it myself
              </Button>
            </div>
            {st.trPick && (
              <Typography textStyle="label-md-regular" color="secondary">
                Noted. Pickup and garage steps continue as in the app.
              </Typography>
            )}
          </div>
        </Card>
      )}
      <div className="flex flex-col gap-16">
        <Typography textStyle="heading-sm" as="h2">
          Timeline
        </Typography>
        <Timeline items={v.items} />
      </div>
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
  inputs: Inputs,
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
