import { Typography } from "@acko/typography";
import { Badge } from "@acko/badge";
import { Lock } from "@acko/icons";
import { DemoProvider, useDemo } from "./store";
import { JourneyScreen, urlFor } from "./Journey";
import { Guide } from "./Guide";
import { Icon } from "./ui";

/* Phone-width web journey on the left, demo guide on the right.
   Stacks into one column below 1024px. */
function Device() {
  const { st } = useDemo();
  return (
    <main className="device" aria-label="Claim intimation prototype">
      <div className="device-chrome">
        <Icon size={16}>
          <Lock aria-hidden="true" />
        </Icon>
        <Typography textStyle="label-md-regular" color="secondary" truncate className="flex-1">
          {urlFor(st)}
        </Typography>
        <Badge color="grey" size="sm">
          Prototype
        </Badge>
      </div>
      {/* key resets scroll position on every screen change */}
      <div className="device-screen" key={st.screen}>
        <JourneyScreen />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <DemoProvider>
      <div className="section-container stage">
        <Device />
        <aside aria-label="Demo guide">
          <Guide />
        </aside>
      </div>
    </DemoProvider>
  );
}
