import { useEffect, useRef, useState } from "react";
import { Typography } from "@acko/typography";
import { Chip } from "@acko/chip";
import { DemoProvider, useDemo } from "./store";
import { JourneyScreen, urlFor } from "./Journey";
import { ControlBar, LogicPanel, OwnerPanel, TrackStates } from "./Guide";
import { Phone, ReporterOnly } from "./ui";

const LOGO = "https://pub-c050457d48794d5bb9ffc2b4649de2c1.r2.dev/ACKO%20logo%20horizontal%20Light%20BG.svg";

type View = "reporter" | "owner" | "logic";
type Version = "full" | "reporter";

/* ?view=reporter opens the reporter-only version, so it can be shared as a link. */
const readVersion = (): Version => (new URLSearchParams(location.search).get("view") === "reporter" ? "reporter" : "full");

function ReporterPhone() {
  const { st } = useDemo();
  const who = st.j === "g" ? "A garage" : st.j === "tr" ? "Someone following a claim" : st.j === "ob" ? "Someone filing for the owner" : "Anyone on acko.com";
  return (
    <Phone label="Reporter's phone" who={who} url={urlFor(st)} screenKey={st.screen}>
      <JourneyScreen />
    </Phone>
  );
}

function Stage() {
  const [view, setView] = useState<View>("reporter");
  const { st } = useDemo();
  const ownerHasAlert = !!st.kind && st.fyi;
  return (
    <div className="flex flex-col gap-24">
      {/* Below 1024px only one column shows at a time. */}
      <div className="view-switch" role="group" aria-label="View">
        <Chip label="Reporter" selected={view === "reporter"} onSelect={() => setView("reporter")} />
        <Chip label={ownerHasAlert ? "Owner · 1 alert" : "Owner"} selected={view === "owner"} onSelect={() => setView("owner")} />
        <Chip label="How it's decided" selected={view === "logic"} onSelect={() => setView("logic")} />
      </div>
      <div className="stage" data-view={view}>
        <div className="stage-reporter">
          <ReporterPhone />
        </div>
        {/* Right bar: what the owner sees, then the logic behind it */}
        <aside className="stage-side" aria-label="Owner and logic">
          <div className="stage-owner">
            <OwnerPanel />
          </div>
          <div className="stage-logic">
            <LogicPanel />
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Reporter-only version: just the phone, driven by hand. */
/** Reporter-only version: a plain responsive web page, no phone frame.
    The homepage is full width like acko.com; flow screens sit in a column. */
/** Reporter-only view: the track-a-claim state pills, under the prototype strip. */
function ProtoStates() {
  const { st } = useDemo();
  const ref = useRef<HTMLDivElement>(null);
  // Keep the selected pills in view in the swipeable rows on phones.
  useEffect(() => {
    ref.current?.querySelectorAll(".acko-chip-selected").forEach((el) => {
      const row = el.parentElement!;
      const e = el as HTMLElement;
      row.scrollTo({ left: e.offsetLeft - row.offsetLeft - 16, behavior: "smooth" });
    });
  });
  if (st.j !== "tr") return null;
  return (
    <div className="proto-states" ref={ref}>
      <TrackStates />
    </div>
  );
}

function ReporterWeb() {
  const { st } = useDemo();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [st.screen]);
  if (st.screen === "home")
    return (
      <main className="web-home">
        <JourneyScreen />
      </main>
    );
  if (st.screen === "entry")
    return (
      <main className="web-signin">
        <JourneyScreen />
      </main>
    );
  return (
    <main className="web-flow">
      <div className="web-flow-col" key={st.screen}>
        <JourneyScreen />
      </div>
    </main>
  );
}

export default function App() {
  const [version, setVersion] = useState<Version>(readVersion);
  const pick = (v: Version) => {
    setVersion(v);
    const url = new URL(location.href);
    if (v === "reporter") url.searchParams.set("view", "reporter");
    else url.searchParams.delete("view");
    history.replaceState(null, "", url);
  };
  const reporterOnly = version === "reporter";
  return (
    <DemoProvider>
      <ReporterOnly.Provider value={reporterOnly}>
        {reporterOnly ? (
          <>
            <div className="proto-strip">
              <span className="truncate">Prototype · reporter's view</span>
              <button type="button" onClick={() => pick("full")}>
                Full demo
              </button>
            </div>
            <ProtoStates />
            <ReporterWeb />
          </>
        ) : (
          <>
            <header className="app-header">
              <div className="section-container flex flex-wrap items-center gap-x-16 gap-y-12 py-16">
                <img src={LOGO} alt="ACKO" width={86} height={24} className="h-24 w-auto" />
                <span className="app-header-rule" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Typography textStyle="label-lg-semibold" truncate>
                    Claim intimation for non-policyholders
                  </Typography>
                  <Typography textStyle="label-md-regular" color="secondary" truncate>
                    Auto claims · Stage 1 prototype
                  </Typography>
                </div>
                <div className="version-switch" role="group" aria-label="Version">
                  <Chip label="Full demo" selected={!reporterOnly} onSelect={() => pick("full")} />
                  <Chip label="Reporter only" selected={reporterOnly} onSelect={() => pick("reporter")} />
                </div>
              </div>
            </header>
            <main className="section-container flex flex-col gap-24 py-24 lg:py-32">
              <ControlBar />
              <Stage />
            </main>
          </>
        )}
      </ReporterOnly.Provider>
    </DemoProvider>
  );
}
