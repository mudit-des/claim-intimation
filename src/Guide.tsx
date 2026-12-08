/* The demo guide next to the phone: scenario runner, the insured's alert
   (WhatsApp and app), why this step, decision trace and Step 1 outcome. */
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
import { Notification } from "@acko/icons";
import { D, curIns, useDemo, type State } from "./store";
import { GSEL, REASONS, SC, SCENARIO_GROUPS, fmtCar, type Ins, type Kind, type Tone } from "./data";
import { Icon, KV } from "./ui";

const WHY: Partial<Record<State["screen"], string>> = {
  home: "The homepage is unchanged. The Claims button at the top right is the existing entry to claims. Sample content only.",
  entry:
    "Today this page is only a phone login for policyholders. The new version keeps that login and adds three routes for everyone else: file for someone else, report as a garage, and track a claim. Policyholder login is not rebuilt here.",
  login: "Logged-in policyholders keep the current FNOL, which is outside this demo.",
  ob_details:
    "Same entry as the current claim screen: a mobile number first. The code proves the reporter controls the number, and keeps this page from being used for spam.",
  otp: "The code proves the reporter controls the number. It does not make them the policyholder.",
  car: "The captcha keeps this open page from being used to probe vehicle numbers. A vehicle with an Acko policy gives us the verified actor's registered contacts to compare against.",
  ob_rel:
    "Four plain options, no labels that hint at different treatment. Behind the scenes: self from another number and spouse, children, siblings and parents are deemed verified; cousin or other relative and friend or neighbour are verified with validation; Other is unverified.",
  g_gst: "A garage link is a direct channel opened behind light checks. The garage introduces itself with a registration ID first; whatever it reports, the treatment is Notice only.",
  contacts: "The garage is matched to the master, so we offer its known contacts. The reporter is linked to the garage record, and a new contact can be added for this claim.",
  gnew: "An unknown ID is not a dead end. A small form captures the garage and contact so the report can proceed, and the garage can be reviewed for the master afterwards.",
  inputs:
    "The reporter gives the same loss and car location inputs as the app FNOL. They are not rebuilt in this demo, so sample answers are shown. Only deemed verified and validated actors also pick the garage; for an unverified actor the insured picks it.",
  tr_phone:
    "Track your claim is outside login, for people who are not the policyholder. The mobile number is the key: any claim this number raised, or follows as proxy or observer, is listed after a code.",
  tr_list: "After the code, every claim linked to this number appears, labelled by role. Proxies can manage, observers can follow, and reporters of a draft or report see progress only.",
  tr_claim:
    "The status page follows the current Claim status screen: headline, progress and timeline. A proxy can manage the claim, an observer can only follow it, and a reporter of a draft or report sees progress only.",
};
const WHY_DONE: Record<Kind, string> = {
  A: "Deemed verified actors start the claim directly. The insured gets a notice only: the claim proceeds even if they never respond. They can deny it, and can optionally set who makes further decisions and who is kept informed.",
  B: "Verified with validation: the claim is held as a draft. Only the insured can confirm it. If the insured cannot verify, the reporter says so on this screen with a reason, and Acko calls the reporter to verify the claim manually.",
  C: "Unverified actors and garages only report the loss. The insured reviews, edits and confirms the details, then chooses the garage.",
};
const WHO: [string, string][] = [
  ["Deemed verified (A)", "Registered number match, self from another number, spouse, son or daughter, brother or sister, parent"],
  ["Verified with validation (B)", "Cousin or other relative, friend or neighbour"],
  ["Unverified (C)", "Other, and every garage using the garage link"],
];

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <Card variant="primary">
      <section className="flex flex-col gap-12 p-20">
        <div className="flex items-center justify-between gap-12">
          <Typography textStyle="label-lg-semibold" as="h2">
            {title}
          </Typography>
          {aside}
        </div>
        {children}
      </section>
    </Card>
  );
}

const toneClass = (t: Tone) => (t ? `tone-${t}` : "");
function Trace({ rows }: { rows: [string, string, Tone?][] }) {
  return (
    <dl className="trace">
      {rows.map(([k, v, t]) => (
        <div key={k} className="trace-row">
          <dt>
            <Typography textStyle="label-md-regular" color="secondary">
              {k}
            </Typography>
          </dt>
          <dd className={toneClass(t ?? "")}>
            <Typography textStyle="label-md-medium">{v}</Typography>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------- insured alert ---------------- */
function namesOf(st: State) {
  const insName = st.policy!.holder.split(" ")[0];
  const repName = st.j === "g" ? D(st, "reporter") : D(st, "name");
  const repFirst = repName.split(" ")[0];
  const repLabel = st.j === "g" ? `${D(st, "reporter")} from ${st.garage?.name || D(st, "gname")}` : `${D(st, "name")} (${D(st, "role").toLowerCase()})`;
  return { insName, repFirst, repLabel };
}

function informText(I: Ins, h: string, f: string) {
  return I.inform === "insured" ? `${h} only` : I.inform === "intimator" ? `${f} only` : `${h} and ${f}`;
}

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
  const stay = { A: "The claim stays live.", B: "The claim stays a draft until the call confirms it.", C: "The report stays a record until the call." }[k];
  return (
    <div className="flex flex-col gap-12">
      <Alert variant="warning" title="Acko will call to confirm">
        {I.via === "intimator" ? `${f} told us ${h} cannot verify this online.` : `We could not reach ${h} on the app, WhatsApp, SMS or email.`} Our team calls the
        registered number ({st.policy!.phoneMask}) and records why.
      </Alert>
      {I.reason && (
        <Alert variant="success" title="Call task created">
          Reason recorded: {I.reason}. {stay}
        </Alert>
      )}
      {I.reason && (
        <div className="flex flex-wrap gap-8">
          <Button size="sm" onClick={() => act.insAct("callok")}>
            Confirmed on the call
          </Button>
          <Button size="sm" variant="destructive-low" onClick={() => act.insAct("calldeny")}>
            Insured denied on the call
          </Button>
        </div>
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
          <Typography textStyle="label-lg-semibold">Review the details</Typography>
          <Typography textStyle="label-md-regular" color="secondary">
            Reported by {repLabel}. Correct anything that is wrong, then choose a garage.
          </Typography>
        </div>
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
        <Button fullWidth onClick={() => act.insAct("confirm")}>
          Confirm and continue
        </Button>
      </div>
    );
  const opt = k === "A" ? "Optional: " : "";
  return (
    <div className="flex flex-col gap-16">
      <Typography textStyle="label-lg-semibold">{k === "B" ? "Confirm this claim" : `Claim ${D(st, "ref")} is going ahead`}</Typography>
      {k === "A" && <Alert variant="success">No response is needed. The claim proceeds either way. You can deny it if it is not right.</Alert>}
      <KV
        rows={[
          ["Vehicle", `${p.make} · ${fmtCar(D(st, "car"))}`],
          ["Raised by", repLabel],
          ["Reported", `${D(st, "text").slice(0, 80)}…`],
          ["Car is", `${st.j === "g" ? "At the garage" : "With the reporter"}, ${D(st, "loc")}`],
          ["Garage", D(st, "gsel")],
        ]}
      />
      <RadioGroup
        label={`${opt}Should ${f} make further decisions?`}
        variant="card"
        size="sm"
        value={I.delegate ?? ""}
        onChange={(v) => act.ins((x) => (x.delegate = v as "yes" | "no"))}
        options={[
          { value: "yes", label: `Yes, ${f} can continue`, description: "Garage, survey and updates" },
          { value: "no", label: "No, only I decide" },
        ]}
      />
      <div className="flex flex-col gap-8">
        <Typography textStyle="body-md-medium">{`${opt}Who should be kept informed?`}</Typography>
        <div className="flex flex-wrap gap-8" role="group" aria-label="Who is informed">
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
      {k === "A" ? (
        <>
          <Typography textStyle="label-md-regular" color="secondary">
            Choices save as you tap them.
          </Typography>
          <Button variant="destructive-low" fullWidth onClick={() => act.insAct("deny")}>
            Deny this claim
          </Button>
        </>
      ) : (
        <Button fullWidth onClick={() => act.insAct("confirm")}>
          Confirm claim
        </Button>
      )}
    </div>
  );
}

function FallbackPanel({ I }: { I: Ins }) {
  const { st, act } = useDemo();
  const { insName: h, repFirst: f } = namesOf(st);
  return (
    <div className="flex flex-col gap-12">
      <Alert variant="warning" title="Manual verification by Acko">
        {I.via === "intimator" ? `${f} told us ${h} cannot verify.` : `${h} could not be reached on the app, WhatsApp, SMS or email.`} Our team calls {f}, who raised
        the claim, on {D(st, "mobile")} and verifies it manually.
      </Alert>
      <KV
        rows={[
          ["Reason", I.reason || "Not given"],
          ["Call to", `${f}, ${D(st, "mobile")}`],
          ["Acko checks", "Relationship to the owner, the accident details and the car"],
          ["Until verified", st.kind === "B" ? "Claim stays a draft" : st.kind === "A" ? "Claim stays live" : "Report stays a record"],
        ]}
      />
      <div className="flex flex-wrap gap-8">
        <Button size="sm" onClick={() => act.insAct("callok")}>
          Verified on the call
        </Button>
        <Button size="sm" variant="destructive-low" onClick={() => act.insAct("calldeny")}>
          Could not verify
        </Button>
      </div>
    </div>
  );
}

function InsuredPanel() {
  const { st, act } = useDemo();
  const I = curIns(st);
  const k = st.kind;
  if (!k || !I) return null;
  if (!st.fyi)
    return (
      <Panel title="Insured's alert">
        <Typography textStyle="body-sm-regular" color="secondary">
          The reporter is the insured, using the registered number, so there is no third party to alert. Try the Son or Friend scenarios.
        </Typography>
      </Panel>
    );
  const { insName: h, repFirst: f, repLabel: who } = namesOf(st);
  const p = st.policy!;
  const car = `${p.make} ${fmtCar(D(st, "car"))}`;
  const what = `${D(st, "text").slice(0, 90)}…`;
  const ref = D(st, "ref");
  const msgs = {
    A: (
      <>
        Hi {h}, <b>{who}</b> has raised a claim for your {car}. Claim {ref}.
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
  const quick: [string, () => void, boolean][] = {
    A: [
      ["Review details", () => act.ins((x) => Object.assign(x, { tab: "app", view: "review" })), false],
      ["Deny claim", () => act.insAct("deny"), true],
    ] as [string, () => void, boolean][],
    B: [
      ["Confirm claim", () => act.insAct("confirm"), false],
      ["Review details", () => act.ins((x) => Object.assign(x, { tab: "app", view: "review" })), false],
    ] as [string, () => void, boolean][],
    C: [["Review, edit and choose garage", () => act.ins((x) => Object.assign(x, { tab: "app", view: "review" })), false]] as [string, () => void, boolean][],
  }[k];
  const push = {
    A: `${f} raised a claim on your ${car}. Tap to review.`,
    B: `${f} wants to raise a claim on your ${car}. Tap to confirm.`,
    C: `${f} reported an accident on your ${car}. Tap to review and choose a garage.`,
  }[k];
  const banner =
    k === "A" ? (
      <Alert variant="success" layout="inline">
        No action needed. The claim is going ahead.
      </Alert>
    ) : (
      <Alert variant="warning" layout="inline">
        {k === "B" ? "Action needed. The claim waits for you." : "Action needed. Review and choose a garage."}
      </Alert>
    );
  const showRes = I.result && I.result !== "fallback";

  return (
    <Panel title="Insured's alert" aside={<Badge color="purple">{`Treatment ${k}`}</Badge>}>
      <Typography textStyle="body-sm-regular" color="secondary">
        What {h} receives on app, SMS, WhatsApp and email. SMS and email carry the same message with a link.
      </Typography>
      <div className="flex gap-8" role="group" aria-label="Channel">
        <Chip label="WhatsApp" selected={I.tab === "wa"} onSelect={() => act.ins((x) => (x.tab = "wa"))} />
        <Chip label="Acko app" selected={I.tab === "app"} onSelect={() => act.ins((x) => (x.tab = "app"))} />
      </div>
      <div className="ins-phone">
        <div className={`ins-bar ${I.tab === "wa" ? "ins-bar-wa" : ""}`}>
          <span className="ins-avatar" aria-hidden="true">
            A
          </span>
          <Typography textStyle="label-lg-semibold" color={I.tab === "wa" ? "static" : "primary"}>
            {I.tab === "wa" ? "Acko Claims" : "Acko"}
          </Typography>
        </div>
        <div className="flex flex-col gap-12 p-12">
          {banner}
          {I.tab === "wa" ? (
            <>
              <div className="ins-bubble">
                <Typography textStyle="body-sm-regular">{msgs}</Typography>
                <Typography textStyle="label-sm-regular" color="secondary" align="right">
                  now
                </Typography>
              </div>
              {showRes ? (
                <ResultBlock I={I} />
              ) : (
                <div className="flex flex-col gap-8">
                  {quick.map(([l, fn, danger]) => (
                    <Button key={l} size="sm" variant={danger ? "destructive-low" : "secondary"} fullWidth onClick={fn}>
                      {l}
                    </Button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="ins-push">
                <Icon size={16}>
                  <Notification aria-hidden="true" />
                </Icon>
                <div className="flex flex-col gap-2">
                  <Typography textStyle="label-sm-semibold" color="secondary">
                    acko · now
                  </Typography>
                  <Typography textStyle="label-md-regular">{push}</Typography>
                </div>
              </div>
              {showRes ? (
                <ResultBlock I={I} />
              ) : I.view === "review" ? (
                <ReviewBlock I={I} />
              ) : (
                <Button fullWidth onClick={() => act.ins((x) => (x.view = "review"))}>
                  Open notification
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-8">
        <Button size="sm" variant="ghost" onClick={() => act.insAct("noresp")}>
          Simulate: no response
        </Button>
        <Button size="sm" variant="ghost" onClick={() => act.insAct("unreach")}>
          Simulate: unreachable
        </Button>
        <Button size="sm" variant="ghost" onClick={() => act.insAct("reset")}>
          Reset alert
        </Button>
      </div>
      {I.noresp && !I.result && (
        <Alert variant={k === "A" ? "success" : "warning"} title="No response from the insured">
          {k === "A"
            ? "The claim stays live and proceeds. Nothing waits on the insured."
            : k === "B"
              ? "The claim stays a draft. Nothing proceeds until the insured confirms. The reporter can tap Insured unable to verify on their screen, and Acko then verifies manually with the reporter."
              : "The report stays a record. The claim does not start until the insured reviews the details and chooses a garage."}
        </Alert>
      )}
      {I.result === "fallback" && I.via === "unreachable" && (
        <RadioGroup
          label="Reason"
          variant="card"
          size="sm"
          value={I.reason}
          onChange={(v) => act.ins((x) => (x.reason = v))}
          options={REASONS.map((r) => ({ value: r, label: r }))}
        />
      )}
      {I.result === "fallback" && <FallbackPanel I={I} />}
    </Panel>
  );
}

/* ---------------- guide ---------------- */
export function Guide() {
  const { st, act } = useDemo();
  const why = st.screen === "done" && st.kind ? WHY_DONE[st.kind] : WHY[st.screen] ?? "";
  const options = SCENARIO_GROUPS.flatMap(([g, keys]) => keys.map((k) => ({ value: k, label: `${g}: ${SC[k].l}` })));
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-12">
          <Typography textStyle="heading-md" as="h1">
            Claim intimation demo
          </Typography>
          <Badge color="purple">3 outcomes</Badge>
        </div>
        <Typography textStyle="body-sm-regular" color="secondary">
          What the visitor gets depends on who they are. Run a scenario, then read the insured's alert in the panel that appears after the claim is submitted.
        </Typography>
      </div>

      <Panel title="Run a scenario">
        <Dropdown label="Scenario" options={options} value={st.scn} onChange={(v) => act.patch({ scn: v as string })} />
        <div className="flex flex-wrap gap-8">
          <Button size="sm" onClick={act.startScenario}>
            Start this scenario
          </Button>
          <Button size="sm" variant="secondary" onClick={() => act.fillStep(false)}>
            Fill this step
          </Button>
          <Button size="sm" variant="secondary" onClick={() => act.fillStep(true)}>
            Fill and continue
          </Button>
          <Button size="sm" variant="ghost" onClick={act.restart}>
            Back to homepage
          </Button>
        </div>
        <Typography textStyle="label-md-regular" color="secondary">
          Or click through by hand. Demo code is 123456. Sample cars: KA05AB1234 (active policy), KA01MX9087 (ended policy); any other number is not found. Seeded
          track numbers: 9886077001 (proxy), 9811122233 (observer), 9900055443 (draft), 9731022334 and 9448099001 (report only).
        </Typography>
      </Panel>

      <InsuredPanel />

      {why && (
        <Panel title="Why this step">
          <Typography textStyle="body-sm-regular" color="secondary">
            {why}
          </Typography>
        </Panel>
      )}

      <Panel title="Decision trace">
        {st.trace.length ? (
          <Trace rows={st.trace} />
        ) : (
          <Typography textStyle="body-sm-regular" color="secondary">
            Nothing yet. The trace fills in as the reporter moves through the journey.
          </Typography>
        )}
      </Panel>

      {st.outcome && (
        <Panel title="Step 1 outcome">
          <div className={toneClass(st.outcome.tone)}>
            <Typography textStyle="label-lg-semibold">{st.outcome.state}</Typography>
          </div>
          <Trace rows={st.outcome.rows} />
        </Panel>
      )}

      <Panel title="Who is treated as what">
        <Trace rows={WHO} />
      </Panel>

      <Card variant="primary">
        <div className="px-8">
          <Accordion type="single" collapsible>
            <AccordionItem value="garage" title="How a garage reaches the garage link">
              <div className="flex flex-col gap-8">
                <div className="ins-bubble">
                  <Typography textStyle="body-sm-regular">
                    Acko: Report a customer's car claim from your garage. Open acko.com/claims/garage and enter your registration ID.
                  </Typography>
                </div>
                <Typography textStyle="body-sm-regular" color="secondary">
                  A garage can be sent the link or find it from the homepage chooser. In both cases the garage is an unverified actor.
                </Typography>
              </div>
            </AccordionItem>
          </Accordion>
        </div>
      </Card>
    </div>
  );
}
