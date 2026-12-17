import React from 'react';
import { Composition } from 'remotion';
import { ShotcraftTest } from './ShotcraftTest';
import { LemoNeonTest } from './LemoNeonTest';
import { VIDEO } from './brand';

export const Root: React.FC = () => (
  <>
    <Composition id="ShotcraftTest" component={ShotcraftTest} durationInFrames={300} {...VIDEO} />
    <Composition id="LemoNeonTest" component={LemoNeonTest} durationInFrames={300} {...VIDEO} />
  </>
);
