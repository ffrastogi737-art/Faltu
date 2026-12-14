import React from "react";
import {registerRoot, Composition} from "remotion";
import {Edit} from "./Edit";

// Props come from work/plan.json via `--props`. Duration is set from the plan in calculateMetadata.
registerRoot(() => (
  <Composition
    id="KlayoEdit"
    component={Edit}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={90}
    defaultProps={{plan: null as any, showSafeZone: false}}
    calculateMetadata={async ({props}: any) => ({durationInFrames: Math.max(30, Math.round((props.plan?.duration ?? 3) * 30))})}
  />
));
