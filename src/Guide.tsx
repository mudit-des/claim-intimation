/* Everything around the reporter's phone: the control bar, the owner's phone
   (the alert the insured receives) and the "How it's decided" panel. */
import type { ReactNode } from "react";
import { Typography } from "@acko/typography";
import { Button } from "@acko/button";
import { Card } from "@acko/card";
import { Badge } from "@acko/badge";
import { Alert } from "@acko/alert";
import { Chip } from "@acko/chip";
import { Dropdown } from "@acko/dropdown";
import { RadioGroup } from "@acko/radio";
import { TextInput } from "@acko/text-input";
import { Textarea } from "@acko/textarea";
import { Accordion, AccordionItem } from "@acko/accordion";
import { ArrowRight, Messages, Notification, Refresh } from "@acko/icons";
import { D, END_SCREENS, curClaim, curIns, stepOf, useDemo, type State } from "./store";
import { GSEL, REASONS, SC, SCENARIO_GROUPS, TRACK_OUTCOMES, TRACK_STATES, fmtCar, type Ins, type Kind, type Tone } from "./data";
import { Icon, KV } from "./ui";

/* ---------------- copy ---------------- */
const WHY: Partial<Record<State["screen"], string>> = {
  home: "The homepage is unchanged. The Claims button at the top right is the existing entry to claims.",
  entry:
    "Today this page is only a phone login for policyholders. It keeps that login and adds three routes for everyone else: file for someone else, report as a garage, and track a claim.",
  ph_home:
    "A logged-in policyholder sees their cars and every claim on them, including ones others reported. Filing here is a direct claim. A number with no policy is pointed to the routes for everyone else.",
  ob_details:
    "A mobile number comes first, as on today's claim screen. The code proves the reporter controls the number and keeps the page from being used for spam.",
  otp: "The code proves the reporter controls the number. It does not make them the policyholder.",
  car: "The captcha stops people probing vehicle numbers. A car with an Acko policy gives us the owner's registered contacts to compare the reporter's number against.",
  ob_rel:
    "Four plain options that do not hint at the treatment. Self from another number, spouse, children, siblings and parents are deemed verified. Cousins, friends and neighbours need the owner to confirm. Other is unverified.",
  g_gst: "The garage introduces itself with a registration ID. Whatever a garage reports, the treatment is notice only.",
  contacts: "The garage matches our records, so we offer its known contacts. A new contact can be added for this claim.",
  gnew: "An unknown ID is not a dead end. A short form captures the garage so the report can go ahead, and the garage is reviewed afterwards.",
  inputs:
    "Step 5 reuses the app's claim journey. The loss type comes first, as in the app, so the questions that follow fit what happened.",
  how: "Sets expectations before any details are asked for: the four stages of a claim and what the person will be asked to do. Get started shows the NCB notice before the claim is reported.",
  describe:
    "One free-text answer instead of a long form. The chips light up as the text covers incident, damage, time and driver, so people write enough for the claim to be reviewed.",
  details:
    "The app's follow-up questions, asked as quick two-way choices. A death or serious injury is flagged for the claims team. Towing is offered when the car is not safe to drive. For a garage the claim is filed here and the owner adds the rest.",
  loc_search:
    "The survey needs an exact place. People search by building or society name, or use GPS, as in the app.",
  loc_map: "A map pin confirms the place before the address is written down, so the surveyor goes to the right spot.",
  loc_addr: "House and road details plus the kind of place help the surveyor find the car. Directions are optional.",
  docs: "The RC and the driver's licence are the two documents every motor claim needs. Asking now avoids a call later. A friend, neighbour or Other stops here: the claim is filed and the owner schedules the survey and picks the garage.",
  survey:
    "The damage survey is mandatory for the review. When the car is with the reporter, a free pick-up to the garage is offered after the survey.",
  g_top: "One top-rated network garage is recommended first, with its benefits, parts suppliers and a review, so most people choose in one tap.",
  g_more: "If the first pick does not suit, two more garages that meet the same quality bar are offered before the full list.",
  g_list: "The full list of network garages near the survey address, searchable, for people who want a specific garage.",
  slot: "The survey slot is booked up front. The garage address carries a warning not to drop the car before the survey.",
  review: "Everything entered in Step 5 on one page, each section editable, before the claim is reported.",
  processing: "The claim is being registered. The person is asked not to leave the page.",
  reported: "The app's end state: the survey slot, what happens next and what to know. Only the policyholder, Myself and A relative reach this.",
  garage_pick: "Points to Acko's network garages before the claim is filed. A report-only claim skips this, since the owner chooses the garage.",
  tr_phone: "Tracking works without logging in. Any claim this number raised, or follows as proxy or observer, is listed after a code.",
  tr_list: "Every claim linked to this number, labelled by role.",
  tr_claim: "A proxy can manage the claim, an observer can follow it, and a reporter of a draft or report sees progress only.",
};

export const TREATMENT: Record<Kind, { name: string; line: string; tone: "ok" | "amber" | "bad" }> = {
  A: { name: "Direct intimation", line: "The claim is raised now. The owner is told and can deny it, but nothing waits for them.", tone: "ok" },
  B: {
    name: "Draft until the owner confirms",
    line: "The claim is held as a draft. It goes live only when the owner confirms, or Acko verifies on a call.",
    tone: "amber",
  },
  C: { name: "Notice only", line: "The reporter only reports. The owner reviews the details, chooses a garage and starts the claim.", tone: "bad" },
};

const WHO: [Kind, string, Tone][] = [
  ["A", "Registered number, self from another number, spouse, son or daughter, brother or sister, parent", "ok"],
  ["B", "Cousin or other relative, friend or neighbour", "amber"],
  ["C", "Other, and every garage", "bad"],
];

/* ---------------- control bar ---------------- */
export function ControlBar() {
  const { st, act } = useDemo();
  const options = SCENARIO_GROUPS.flatMap(([g, keys]) => keys.map((k) => ({ value: k, label: `${g}: ${SC[k].l}` })));
  const step = stepOf(st);
  const finished = END_SCREENS.includes(st.screen);
  const notStarted = st.screen === "home" || (st.screen === "entry" && SC[st.scn].j !== "ph") || st.j !== SC[st.scn].j;
  return (
    <Card variant="primary">
      <div className="control-bar">
        <div className="min-w-0 flex-1">
          <Dropdown label="Scenario" options={options} value={st.scn} onChange={(v) => act.pickScenario(v as string)} />
        </div>
        <div className="control-actions">
          <Button variant="secondary" onClick={() => act.fillStep(false)} disabled={finished || notStarted}>
            Fill this step
          </Button>
          <Button iconRight={<ArrowRight aria-hidden="true" />} onClick={() => act.fillStep(true)} disabled={finished && !notStarted}>
            {notStarted ? "Start scenario" : step ? "Next step" : "Continue"}
          </Button>
          <Button variant="ghost" iconOnly iconLeft={<Refresh aria-hidden="true" />} aria-label="Restart" onClick={act.restart}>
            Restart
          </Button>
        </div>
      </div>
      {(SC[st.scn].j === "tr" || st.j === "tr") && <TrackStates />}
    </Card>
  );
}

/** Pills to jump between the track-a-claim states. */
function TrackStates() {
  const { st, act } = useDemo();
  const onResult = st.j === "tr" && (st.screen === "tr_claim" || st.screen === "tr_list");
  const c = st.screen === "tr_claim" ? curClaim(st) : undefined;
  const res = c ? (st.ins[c.ref]?.result ?? null) : null;
  const outcome = res === "confirmed" || res === "denied" || res === "fallback" ? res : "waiting";
  return (
    <div className="state-pills">
      <div className="state-row" role="group" aria-label="Who is tracking">
        <Typography textStyle="label-md-medium" color="secondary" className="state-label">
          Who is tracking
        </Typography>
        <div className="state-chips">
          {TRACK_STATES.map(([k, l]) => (
            <Chip key={k} size="sm" label={l} selected={onResult && st.scn === k} onSelect={() => act.trackAs(k)} />
          ))}
        </div>
      </div>
      {c && c.kind !== "A" && (
        <div className="state-row" role="group" aria-label="Owner's response">
          <Typography textStyle="label-md-medium" color="secondary" className="state-label">
            Owner's response
          </Typography>
          <div className="state-chips">
            {TRACK_OUTCOMES.map(([k, l]) => (
              <Chip key={k} size="sm" label={l} selected={outcome === k} onSelect={() => act.trackOutcome(k)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- owner's phone ---------------- */
function namesOf(st: State) {
  const insName = st.policy!.holder.split(" ")[0];
  const repName = st.j === "g" ? D(st, "reporter") : D(st, "name");
  const repFirst = repName.split(" ")[0];
  const repLabel = st.j === "g" ? `${D(st, "reporter")} from ${st.garage?.name || D(st, "gname")}` : `${D(st, "name")} (${D(st, "role").toLowerCase()})`;
  return { insName, repFirst, repLabel };
}

const informText = (I: Ins, h: string, f: string) => (I.inform === "insured" ? `${h} only` : I.inform === "intimator" ? `${f} only` : `${h} and ${f}`);

function ResultBlock({ I }: { I: Ins }) {
  const { st, act } = useDemo();
  const { insName: h, repFirst: f } = namesOf(st);
  const k = st.kind!;
  const inform = informText(I, h, f);
  const decide = I.delegate === "yes" ? `${f} can continue to make decisions` : `Only ${h} makes decisions`;
  if (I.result === "denied")
    return (
      <Alert variant="error" title={I.via === "call" ? "Not verified" : "Claim denied"}>
        {I.via === "call" ? "Acko could not verify this claim on the call." : `${h} denied this claim.`} Claim {D(st, "ref")} is closed. {inform}{" "}
        {inform.includes(" and ") ? "are" : "is"} informed.
      </Alert>
    );
  if (I.result === "kept")
    return (
      <Alert variant="success" title="Choices saved">
        {decide}. Updates go to {inform}.
      </Alert>
    );
  if (I.result === "confirmed")
    return (
      <Alert variant="success" title="Confirmed">
        {k === "C"
          ? `Claim started. Garage: ${I.via === "call" ? "our team helps choose one" : GSEL[I.gsel]}. Details were ${I.via === "call" ? "verified on the call" : "reviewed, with any edits saved"}.`
          : `${I.via === "call" ? "Verified by Acko on the call" : "Claim confirmed"}. The draft is now a live claim. ${decide}. Updates go to ${inform}.`}
      </Alert>
    );
  return (
    <div className="flex flex-col gap-12">
      <Alert variant="warning" title="Acko will call to verify">
        {I.via === "intimator" ? `${f} told us ${h} cannot verify this online.` : `We could not reach ${h} on the app, WhatsApp, SMS or email.`} Our team calls{" "}
        {f} on {D(st, "mobile")} and checks the relationship, the accident and the car.
      </Alert>
      {I.via === "unreachable" && (
        <RadioGroup
          label="Reason"
          size="sm"
          value={I.reason}
          onChange={(v) => act.ins((x) => (x.reason = v))}
          options={REASONS.map((r) => ({ value: r, label: r }))}
        />
      )}
      {(I.reason || I.via === "intimator") && (
        <>
          <KV
            rows={[
              ["Reason", I.reason || "Not given"],
              ["Until verified", k === "B" ? "Claim stays a draft" : k === "A" ? "Claim stays live" : "Report stays a record"],
            ]}
          />
          <Typography textStyle="label-md-medium" color="secondary">
            Simulate the call outcome
          </Typography>
          <div className="grid grid-cols-2 gap-8">
            <Button size="sm" onClick={() => act.insAct("callok")}>
              Verified
            </Button>
            <Button size="sm" variant="destructive-low" onClick={() => act.insAct("calldeny")}>
              Not verified
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function ReviewBlock({ I }: { I: Ins }) {
  const { st, act } = useDemo();
  const { repFirst: f, repLabel } = namesOf(st);
  const k = st.kind!;
  const p = st.policy!;
  if (k === "C")
    return (
      <div className="flex flex-col gap-16">
        <div className="flex flex-col gap-4">
          <Typography textStyle="heading-sm">Review the details</Typography>
          <Typography textStyle="label-md-regular" color="secondary">
            Reported by {repLabel}. Correct anything that is wrong, then choose a garage.
          </Typography>
        </div>
        <Card variant="primary">
          <div className="flex flex-col gap-16 p-16">
            <Textarea label="What happened" value={I.etext} onChange={(e) => act.ins((x) => (x.etext = e.target.value))} />
            <TextInput label="Where is the car" value={I.eloc} onChange={(e) => act.ins((x) => (x.eloc = e.target.value))} />
            <RadioGroup
              label="Choose a garage"
              variant="card"
              size="sm"
              value={I.gsel}
              onChange={(v) => act.ins((x) => (x.gsel = v as Ins["gsel"]))}
              options={[
                { value: "acko", label: "Acko recommended garage", description: "Free pickup and drop" },
                { value: "near", label: "Sri Venkateshwara Motors, Peenya", description: "Acko network garage" },
                { value: "mine", label: "A garage I choose" },
              ]}
            />
          </div>
        </Card>
        <Button fullWidth onClick={() => act.insAct("confirm")}>
          Confirm and continue
        </Button>
      </div>
    );
  const opt = k === "A" ? "Optional: " : "";
  return (
    <div className="flex flex-col gap-16">
      <Typography textStyle="heading-sm">{k === "B" ? "Confirm this claim" : `Claim ${D(st, "ref")} is going ahead`}</Typography>
      <Card variant="primary">
        <div className="p-16">
          <KV
            rows={[
              ["Vehicle", `${p.make} · ${fmtCar(D(st, "car"))}`],
              ["Raised by", repLabel],
              ["Reported", `${D(st, "text").slice(0, 80)}…`],
              ["Garage", D(st, "gsel")],
            ]}
          />
        </div>
      </Card>
      <Card variant="primary">
        <div className="flex flex-col gap-16 p-16">
          <RadioGroup
            label={`${opt}Should ${f} make further decisions?`}
            size="sm"
            value={I.delegate ?? ""}
            onChange={(v) => act.ins((x) => (x.delegate = v as "yes" | "no"))}
            options={[
              { value: "yes", label: `Yes, ${f} can continue`, description: "Garage, survey and updates" },
              { value: "no", label: "No, only I decide" },
            ]}
          />
          <div className="flex flex-col gap-8">
            <Typography textStyle="body-md-medium">{`${opt}Who should get updates?`}</Typography>
            <div className="flex flex-wrap gap-8" role="group" aria-label="Who gets updates">
              {(
                [
                  ["insured", "Me"],
                  ["intimator", f],
                  ["both", "Both"],
                ] as [Ins["inform"], string][]
              ).map(([v, l]) => (
                <Chip key={v} label={l} selected={I.inform === v} onSelect={() => act.ins((x) => (x.inform = v))} />
              ))}
            </div>
          </div>
        </div>
      </Card>
      {k === "A" ? (
        <div className="flex flex-col gap-8">
          <Button variant="secondary" fullWidth onClick={() => act.insAct("keep")}>
            Save choices
          </Button>
          <Button variant="destructive-low" fullWidth onClick={() => act.insAct("deny")}>
            Deny this claim
          </Button>
        </div>
      ) : (
        <Button fullWidth onClick={() => act.insAct("confirm")}>
          Confirm claim
        </Button>
      )}
    </div>
  );
}

function EmptyOwner({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-12 px-24 py-48 text-center">
      <span className="hero-icon hero-neutral">
        <Icon size={32}>
          <Notification aria-hidden="true" />
        </Icon>
      </span>
      <Typography textStyle="label-lg-semibold" align="center">
        {title}
      </Typography>
      <Typography textStyle="label-md-regular" color="secondary" align="center">
        {body}
      </Typography>
    </div>
  );
}

function OwnerScreen() {
  const { st, act } = useDemo();
  const I = curIns(st);
  const k = st.kind;
  const owner = st.policy?.holder.split(" ")[0] ?? "Rohan";
  if (st.j === "tr")
    return (
      <EmptyOwner title="Not part of this scenario" body="Tracking only reads claims that already exist. Run a filing scenario to see the owner's alert." />
    );
  if (!k || !I)
    return <EmptyOwner title="No alerts yet" body={`When someone files a claim for ${owner}'s car, the WhatsApp message and app notification show up here.`} />;
  if (!st.fyi)
    return (
      <EmptyOwner
        title="Nothing to confirm"
        body={
          st.j === "ph"
            ? `${owner} filed this while logged in, so there is nothing to confirm. Try the son or friend scenario.`
            : `${owner} filed this from the registered number, so the confirmation goes to their own contact. Try the son or friend scenario.`
        }
      />
    );

  const { insName: h, repFirst: f, repLabel: who } = namesOf(st);
  const p = st.policy!;
  const car = `${p.make} ${fmtCar(D(st, "car"))}`;
  const what = `${D(st, "text").slice(0, 90)}…`;
  const msg = {
    A: (
      <>
        Hi {h}, <b>{who}</b> has raised a claim for your {car}. Claim {D(st, "ref")}.
        <br />
        <br />
        Reported: “{what}”
        <br />
        <br />
        The claim is going ahead and you do not need to do anything. If this is not right, you can deny it.
      </>
    ),
    B: (
      <>
        Hi {h}, <b>{who}</b> wants to raise a claim for your {car}. It is saved as a draft until you confirm.
        <br />
        <br />
        Reported: “{what}”
      </>
    ),
    C: (
      <>
        Hi {h}, <b>{who}</b> reported an accident involving your {car}.
        <br />
        <br />
        Please review the details, correct anything and choose a garage to start your claim.
      </>
    ),
  }[k];
  const review = () => act.ins((x) => Object.assign(x, { tab: "app", view: "review" }));
  const quick: [string, () => void, boolean][] =
    k === "A"
      ? [
          ["Review details", review, false],
          ["Deny claim", () => act.insAct("deny"), true],
        ]
      : k === "B"
        ? [
            ["Confirm claim", () => act.insAct("confirm"), false],
            ["Review details", review, false],
          ]
        : [["Review, edit and choose garage", review, false]];
  const push = {
    A: `${f} raised a claim on your ${car}. Tap to review.`,
    B: `${f} wants to raise a claim on your ${car}. Tap to confirm.`,
    C: `${f} reported an accident on your ${car}. Tap to review and choose a garage.`,
  }[k];
  const banner =
    k === "A"
      ? "No action needed. The claim is going ahead."
      : k === "B"
        ? "Action needed. The claim waits for you."
        : "Action needed. Review and choose a garage.";
  const showRes = !!I.result;

  return (
    <div className="flex flex-col">
      <div className="owner-tabs" role="group" aria-label="Channel">
        <Chip label="WhatsApp" icon={<Messages aria-hidden="true" />} selected={I.tab === "wa"} onSelect={() => act.ins((x) => (x.tab = "wa"))} />
        <Chip label="Acko app" icon={<Notification aria-hidden="true" />} selected={I.tab === "app"} onSelect={() => act.ins((x) => (x.tab = "app"))} />
      </div>
      {I.tab === "wa" ? (
        <div className="flex flex-col">
          <div className="wa-bar">
            <span className="ins-avatar" aria-hidden="true">
              A
            </span>
            <div className="flex flex-col">
              <Typography textStyle="label-lg-semibold" color="static">
                Acko Claims
              </Typography>
              <Typography textStyle="label-sm-regular" color="static">
                Verified business
              </Typography>
            </div>
          </div>
          <div className="wa-chat">
            <div className="ins-bubble">
              <div>
                <Badge color={k === "A" ? "green" : "orange"} size="sm">
                  {k === "A" ? "No action needed" : "Action needed"}
                </Badge>
              </div>
              <Typography textStyle="body-sm-regular">{msg}</Typography>
              <Typography textStyle="label-sm-regular" color="secondary" align="right">
                9:41
              </Typography>
            </div>
            {showRes ? (
              <ResultBlock I={I} />
            ) : (
              <div className="wa-actions">
                {quick.map(([l, fn, danger]) => (
                  <button key={l} type="button" className="wa-action" onClick={fn}>
                    <Typography textStyle="label-lg-medium" color={danger ? "error" : "brand"} as="span">
                      {l}
                    </Typography>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-16 p-16">
          <div className="ins-push">
            <Icon size={16}>
              <Notification aria-hidden="true" />
            </Icon>
            <div className="flex flex-col gap-2">
              <Typography textStyle="label-sm-semibold" color="secondary">
                ACKO · now
              </Typography>
              <Typography textStyle="label-md-regular">{push}</Typography>
            </div>
          </div>
          <Alert variant={k === "A" ? "success" : "warning"} layout="inline">
            {banner}
          </Alert>
          {showRes ? (
            <ResultBlock I={I} />
          ) : I.view === "review" ? (
            <ReviewBlock I={I} />
          ) : (
            <Button fullWidth onClick={() => act.ins((x) => (x.view = "review"))}>
              Open notification
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/** The owner's view as a card in the right bar (the earlier sidebar design). */
export function OwnerPanel() {
  const { st } = useDemo();
  const owner = st.policy?.holder ?? "Rohan Sharma";
  return (
    <Card variant="primary">
      <section className="flex flex-col gap-16 p-20" aria-label="Owner's view">
        <div className="flex items-center gap-8">
          <span className="phone-dot phone-dot-neutral" aria-hidden="true" />
          <Typography textStyle="heading-sm" as="h2">
            Owner's view
          </Typography>
          <Typography textStyle="label-md-regular" color="secondary" truncate className="min-w-0">
            {owner}, the insured
          </Typography>
        </div>
        <div className="owner-view" key={`${st.kind}-${curIns(st)?.tab}`}>
          <OwnerScreen />
        </div>
        <OwnerControls />
      </section>
    </Card>
  );
}

/** Small strip under the owner's phone to simulate what happens off-screen. */
export function OwnerControls() {
  const { st, act } = useDemo();
  const I = curIns(st);
  if (!I || !st.fyi || st.j === "tr") return null;
  const k = st.kind!;
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap justify-center gap-8">
        <Button size="sm" variant="ghost" onClick={() => act.insAct("noresp")} disabled={!!I.result}>
          Owner doesn't reply
        </Button>
        <Button size="sm" variant="ghost" onClick={() => act.insAct("unreach")} disabled={!!I.result}>
          Owner unreachable
        </Button>
        <Button size="sm" variant="ghost" onClick={() => act.insAct("reset")}>
          Reset alert
        </Button>
      </div>
      {I.noresp && !I.result && (
        <Alert variant={k === "A" ? "success" : "warning"} title="No reply from the owner">
          {k === "A"
            ? "The claim stays live and goes ahead. Nothing waits on the owner."
            : k === "B"
              ? "The claim stays a draft. The reporter can tap Insured unable to verify, and Acko then verifies with the reporter on a call."
              : "The report stays a record. No claim starts until the owner reviews the details and chooses a garage."}
        </Alert>
      )}
    </div>
  );
}

/* ---------------- how it's decided ---------------- */
function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="flex flex-col gap-12">
      <div className="flex items-center justify-between gap-12">
        <Typography textStyle="label-md-semibold" color="secondary" as="h3">
          {title}
        </Typography>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Trace({ rows }: { rows: [string, string, Tone?][] }) {
  return (
    <ol className="trace">
      {rows.map(([k, v, t]) => (
        <li key={k} className="trace-row">
          <span className={`trace-dot ${t ? `trace-dot-${t}` : ""}`} aria-hidden="true" />
          <div className="flex min-w-0 flex-col">
            <Typography textStyle="label-sm-regular" color="secondary">
              {k}
            </Typography>
            <Typography textStyle="label-md-medium">{v}</Typography>
          </div>
        </li>
      ))}
    </ol>
  );
}

function TreatmentCard() {
  const { st } = useDemo();
  const k = st.treat;
  if (!k)
    return (
      <div className="treatment treatment-pending">
        <span className="treatment-letter">?</span>
        <div className="flex flex-col gap-4">
          <Typography textStyle="label-lg-semibold">Not decided yet</Typography>
          <Typography textStyle="label-md-regular" color="secondary">
            {st.j === "tr"
              ? "Tracking reads existing claims, so no treatment is decided here."
              : "Decided once the car is found (step 3) or the relationship is chosen (step 4)."}
          </Typography>
        </div>
      </div>
    );
  const t = TREATMENT[k];
  return (
    <div className={`treatment treatment-${t.tone}`}>
      <span className="treatment-letter">{k}</span>
      <div className="flex flex-col gap-4">
        <Typography textStyle="label-lg-semibold">{t.name}</Typography>
        <Typography textStyle="label-md-regular" color="secondary">
          {t.line}
        </Typography>
      </div>
    </div>
  );
}

export function LogicPanel() {
  const { st } = useDemo();
  const whyDone: Record<Kind, string> = {
    A: "The owner gets a notice only. They can deny the claim, and can choose who makes further decisions and who gets updates.",
    B: "Only the owner can confirm. If they cannot, the reporter taps Insured unable to verify and Acko calls the reporter to verify manually.",
    C: "The owner reviews and edits the details, then chooses the garage. Until they do, no claim exists.",
  };
  return (
    <Card variant="primary">
      <div className="flex flex-col gap-24 p-20">
        <div className="flex flex-col gap-4">
          <Typography textStyle="heading-sm" as="h2">
            How it's decided
          </Typography>
          <Typography textStyle="label-md-regular" color="secondary">
            The Stage 1 logic behind the reporter's screen, updated as you go.
          </Typography>
        </div>
        <Section title="Treatment">
          <TreatmentCard />
        </Section>
        <Section title="About this step">
          <Typography textStyle="body-sm-regular" color="secondary">
            {(st.screen === "done" || st.screen === "reported") && st.kind ? whyDone[st.kind] : WHY[st.screen]}
          </Typography>
        </Section>
        <Section title="Decision trace" aside={st.trace.length ? <Badge color="grey">{String(st.trace.length)}</Badge> : undefined}>
          {st.trace.length ? (
            <Trace rows={st.trace} />
          ) : (
            <Typography textStyle="body-sm-regular" color="secondary">
              Pick a scenario and press Start scenario. Each check shows up here as it happens.
            </Typography>
          )}
        </Section>
        <Accordion type="multiple" collapsible>
          {st.outcome && (
            <AccordionItem value="outcome" title={`Outcome: ${st.outcome.state}`}>
              <Trace rows={st.outcome.rows} />
            </AccordionItem>
          )}
          <AccordionItem value="who" title="Who gets which treatment">
            <Trace rows={WHO.map(([k, v, t]) => [`${k}. ${TREATMENT[k].name}`, v, t])} />
          </AccordionItem>
          <AccordionItem value="garage" title="How a garage reaches the garage link">
            <Typography textStyle="body-sm-regular" color="secondary">
              Garages get an SMS: "Report a customer's car claim from your garage. Open acko.com/claims/garage and enter your registration ID." They can also
              find it from the claims page. Either way, a garage is an unverified actor.
            </Typography>
          </AccordionItem>
        </Accordion>
      </div>
    </Card>
  );
}
