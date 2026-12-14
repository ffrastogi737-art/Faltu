import React from "react";
import {registerRoot, Composition, AbsoluteFill, useCurrentFrame, spring, useVideoConfig} from "remotion";
const Caption: React.FC = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const s = spring({frame: f, fps});
  return <AbsoluteFill style={{background:"#111",justifyContent:"center",alignItems:"center"}}><div style={{color:"#fff",fontSize:120,fontWeight:900,transform:`scale(${s})`}}>HELLO हिंदी</div></AbsoluteFill>; };
registerRoot(() => <Composition id="Test" component={Caption} durationInFrames={30} fps={30} width={1080} height={1920} />);
