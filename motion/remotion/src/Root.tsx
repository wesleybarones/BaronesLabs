import React from 'react';
import { Composition, Still } from 'remotion';
import { ShotcraftTest } from './ShotcraftTest';
import { LemoNeonTest } from './LemoNeonTest';
import { VIDEO } from './brand';
import { ReelsLinkBio } from './reels-link-bio/ReelsLinkBio';
import { ReelsLinkBioCover } from './reels-link-bio/Cover';

export const Root: React.FC = () => (
  <>
    <Composition id="ShotcraftTest" component={ShotcraftTest} durationInFrames={300} {...VIDEO} />
    <Composition id="LemoNeonTest" component={LemoNeonTest} durationInFrames={300} {...VIDEO} />
    <Composition id="ReelsLinkBio" component={ReelsLinkBio} durationInFrames={765} {...VIDEO} />
    <Still id="ReelsLinkBioCover" component={ReelsLinkBioCover} width={1080} height={1920} />
  </>
);
