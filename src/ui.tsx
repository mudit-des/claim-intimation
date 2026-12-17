/* Small layout pieces shared by the journey screens. Everything visual comes
   from @acko/* components; the wrappers only own layout. */
import { createContext, type ReactNode } from "react";
import { Typography } from "@acko/typography";
import { Button } from "@acko/button";
import { Badge } from "@acko/badge";
import { Card } from "@acko/card";
import { Progress } from "@acko/progress";
import { ArrowLeft, ChevronRight, Headphone, Lock, Tick } from "@acko/icons";
import { useDemo, canContinue, canSkip, stepOf, fnolProgress } from "./store";
import type { StepState } from "./data";

/** True in the reporter-only version, where nothing sits beside the phone. */
export const ReporterOnly = createContext(false);

/** Sample values so the prototype can be driven by hand. */
export function DemoHint({ children }: { children: ReactNode }) {
  return (
    <Typography textStyle="label-md-regular" color="secondary" className="demo-hint">
      {children}
    </Typography>
  );
}

/** Back, step count and Help, with the step progress bar below. */
export function FlowHeader() {
  const { st, act } = useDemo();
  const step = stepOf(st);
  return (
    <div className="flex flex-col gap-12">
      <div className="grid grid-cols-[44px_1fr_auto] items-center">
        <Button variant="ghost" size="sm" iconOnly iconLeft={<ArrowLeft aria-hidden="true" />} aria-label="Back" onClick={act.back}>
          Back
        </Button>
        <Typography textStyle="label-md-medium" color="secondary" align="center">
          {step ? `Step ${step.n} of ${step.total}` : ""}
        </Typography>
        <div className="flex items-center gap-12">
          {canSkip(st) && (
            <Button variant="link" size="sm" onClick={act.skip}>
              Next
            </Button>
          )}
          <Button variant="link" size="sm" iconLeft={<Headphone aria-hidden="true" />}>
            Help
          </Button>
        </div>
      </div>
      {step && <Progress className="flow-progress" value={step.n} max={step.total} size="sm" aria-label={`Step ${step.n} of ${step.total}`} />}
    </div>
  );
}

/** A phone: status bar, optional address bar, scrolling screen. */
export function Phone({
  label,
  who,
  url,
  children,
  screenKey,
  tone = "brand",
}: {
  label: string;
  who?: string;
  url?: string;
  children: ReactNode;
  screenKey?: string;
  tone?: "brand" | "neutral";
}) {
  return (
    <figure className="m-0 flex flex-col gap-12">
      <figcaption className="flex items-center gap-8 px-4">
        <span className={`phone-dot phone-dot-${tone}`} aria-hidden="true" />
        <Typography textStyle="label-lg-semibold">{label}</Typography>
        {who && (
          <Typography textStyle="label-md-regular" color="secondary" truncate className="min-w-0">
            {who}
          </Typography>
        )}
      </figcaption>
      <div className="phone">
        <div className="phone-status" aria-hidden="true">
          <Typography textStyle="label-sm-semibold">9:41</Typography>
          <span className="phone-notch" />
          <span className="phone-bars">
            <i />
            <i />
            <i />
          </span>
        </div>
        {url && (
          <div className="phone-url">
            <Icon size={16}>
              <Lock aria-hidden="true" />
            </Icon>
            <Typography textStyle="label-md-regular" color="secondary" truncate>
              {url}
            </Typography>
          </div>
        )}
        <div className="phone-screen" key={screenKey}>
          {children}
        </div>
      </div>
    </figure>
  );
}

/** Screen title (heading) and optional supporting line. */
export function ScreenTitle({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div className="flex flex-col gap-8">
      <Typography textStyle="heading-lg" as="h1" className="text-balance">
        {title}
      </Typography>
      {sub && (
        <Typography textStyle="body-md-regular" color="secondary">
          {sub}
        </Typography>
      )}
    </div>
  );
}

/** Header in the app's FNOL style: chevron back, outlined Help, optional thin progress bar. */
export function FnolHeader({ progress = false, help = true, back = true }: { progress?: boolean; help?: boolean; back?: boolean }) {
  const { st, act } = useDemo();
  const step = stepOf(st);
  // Progress within the claim details (Step 5), as the app shows it.
  const sub = fnolProgress(st);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        {back ? (
          <button type="button" className="fnol-back" aria-label="Back" onClick={act.back}>
            <Icon>
              <ChevronRight aria-hidden="true" />
            </Icon>
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-12">
          {canSkip(st) && (
            <Button variant="link" size="sm" onClick={act.skip}>
              Next
            </Button>
          )}
          {help && (
            <button type="button" className="fnol-help">
              <Icon size={16}>
                <Headphone aria-hidden="true" />
              </Icon>
              Help
            </button>
          )}
        </div>
      </div>
      {progress && step && (
        <div
          className="fnol-progress"
          role="progressbar"
          aria-valuenow={Math.round(sub * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Step ${step.n} of ${step.total}, ${Math.round(sub * 100)}% done`}
        >
          <span style={{ width: `${sub * 100}%` }} />
        </div>
      )}
    </div>
  );
}

/** Standard flow screen: header, title, content, sticky primary CTA.
    `fnol` switches to the app's claim-journey look (glow header, two-tone
    title, green CTA) used on Step 5. */
export function FlowScreen({
  title,
  sub,
  cta,
  ctaDisabled,
  children,
  header = true,
  footer,
  below,
  fnol,
  glow = true,
}: {
  title?: ReactNode;
  sub?: ReactNode;
  cta?: string;
  ctaDisabled?: boolean;
  children?: ReactNode;
  header?: boolean;
  footer?: ReactNode;
  /** Shown under the primary button, e.g. a secondary link. */
  below?: ReactNode;
  fnol?: { progress?: boolean; help?: boolean; back?: boolean };
  /** Pink and lilac glow at the top. Off for the home screen. */
  glow?: boolean;
}) {
  const { st, act } = useDemo();
  const disabled = ctaDisabled ?? !canContinue(st);
  return (
    <form
      className={`flex min-h-full flex-col ${fnol ? "fnol-screen" : glow ? "screen-glow" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) act.cta();
      }}
      noValidate
    >
      <div className={`flex flex-1 flex-col gap-24 px-16 pt-12 pb-24 ${fnol ? "fnol-body" : ""}`}>
        {header && (fnol ? <FnolHeader {...fnol} /> : <FlowHeader />)}
        {title && (fnol ? <h1 className="fnol-title">{title}</h1> : <ScreenTitle title={title as string} sub={sub} />)}
        {children}
      </div>
      {(cta || footer) && (
        <div className={`cta-bar flex flex-col gap-12 px-16 pt-12 ${fnol ? "fnol-cta" : ""}`}>
          {footer}
          {cta && (
            <Button type="submit" fullWidth size="lg" disabled={disabled}>
              {cta}
            </Button>
          )}
          {below && <div className="flex justify-center">{below}</div>}
        </div>
      )}
    </form>
  );
}

/** Form fields sit straight on the page: the inputs are the only boxes. */
export function FieldCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-col gap-20 ${className}`}>{children}</div>;
}

/** Label / value list used in summary cards. */
export function KV({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="kv">
      {rows.map(([k, v]) => (
        <div key={k} className="kv-row">
          <dt>
            <Typography textStyle="body-sm-regular" color="secondary">
              {k}
            </Typography>
          </dt>
          <dd>
            <Typography textStyle="body-md-medium">{v}</Typography>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Vertical claim timeline, in the style of the current Claim status screen. */
export function Timeline({ items }: { items: [string, string, StepState][] }) {
  return (
    <ol className="timeline">
      {items.map(([a, b, s], i) => (
        <li key={`${a}-${i}`} className={`tl-${s}`}>
          <span className="tl-dot" aria-hidden="true">
            {s === "done" && (
              <span className="inline-flex size-12 [&_svg]:size-full">
                <Tick aria-hidden="true" />
              </span>
            )}
          </span>
          <div className="flex flex-col gap-4">
            {s === "now" && (
              <Badge color="purple" size="sm">
                In progress
              </Badge>
            )}
            <Typography textStyle="body-md-medium" color={s === "todo" ? "secondary" : "primary"}>
              {a}
            </Typography>
            {b && (
              <Typography textStyle="body-sm-regular" color="secondary">
                {b}
              </Typography>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Selectable option card with an icon tile (radio semantics). */
export function ChoiceCard({
  icon,
  title,
  desc,
  selected,
  onSelect,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  desc?: string;
  selected: boolean;
  onSelect: () => void;
  trailing?: ReactNode;
}) {
  return (
    <Card variant={selected ? "primary" : "secondary"} onTap={onSelect} semanticLabel={title} className={selected ? "card-selected" : "card-choice"}>
      <div className="flex items-center gap-12 p-16 text-left" role="radio" aria-checked={selected}>
        <span className={`icon-tile ${selected ? "icon-tile-on" : ""}`}>
          <Icon>{icon}</Icon>
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Typography textStyle="label-lg-semibold">{title}</Typography>
          {desc && (
            <Typography textStyle="label-md-regular" color="secondary">
              {desc}
            </Typography>
          )}
        </div>
        {trailing ?? <span className={`choice-ring ${selected ? "choice-ring-on" : ""}`} aria-hidden="true" />}
      </div>
    </Card>
  );
}

/** "What happens next" list on confirmation screens. */
export function NextSteps({ steps }: { steps: [ReactNode, string, string][] }) {
  return (
    <ol className="next-steps">
      {steps.map(([icon, title, sub], i) => (
        <li key={title}>
          <span className={`icon-tile ${i === 0 ? "icon-tile-on" : ""}`}>
            <Icon>{icon}</Icon>
          </span>
          <div className="flex min-w-0 flex-col gap-2">
            <Typography textStyle="label-lg-semibold">{title}</Typography>
            <Typography textStyle="label-md-regular" color="secondary">
              {sub}
            </Typography>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Icon sized per the iconography rule. */
export function Icon({ children, size = 24, className = "" }: { children: ReactNode; size?: 16 | 24 | 32; className?: string }) {
  const cls = size === 16 ? "size-16" : size === 32 ? "size-32" : "size-24";
  return (
    <span className={`inline-flex shrink-0 [&_svg]:size-full ${cls} ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}
