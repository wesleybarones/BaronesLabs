import React from 'react';
import { Composition, Still } from 'remotion';
import { ShotcraftTest } from './ShotcraftTest';
import { LemoNeonTest } from './LemoNeonTest';
import { VIDEO } from './brand';
import { ReelsLinkBio } from './reels-link-bio/ReelsLinkBio';
import { ReelsLinkBioCover } from './reels-link-bio/Cover';
import { VoxSite, DURATION as VOX_DUR } from './vox-site/VoxSite';
import { VoxCover } from './vox-site/VoxCover';
import { VoxSiteV2, DURATION_V2 } from './vox-site/VoxSiteV2';
import { GooglePost } from './google-post/GooglePost';
import { GooglePostTrio, GooglePostReview, GooglePostAntesDepois } from './google-post/GooglePostOptions';
import { StoryAbertura, StoryProjeto1, StoryProjeto2, StoryProjeto3, StoryPergunta, StoryFechamento } from './stories-projetos/Stories';

export const Root: React.FC = () => (
  <>
    <Composition id="ShotcraftTest" component={ShotcraftTest} durationInFrames={300} {...VIDEO} />
    <Composition id="LemoNeonTest" component={LemoNeonTest} durationInFrames={300} {...VIDEO} />
    <Composition id="ReelsLinkBio" component={ReelsLinkBio} durationInFrames={765} {...VIDEO} />
    <Still id="ReelsLinkBioCover" component={ReelsLinkBioCover} width={1080} height={1920} />
    <Composition id="Story1Abertura" component={StoryAbertura} durationInFrames={150} {...VIDEO} />
    <Composition id="Story2Lizano" component={StoryProjeto1} durationInFrames={210} {...VIDEO} />
    <Composition id="Story3Laryssa" component={StoryProjeto2} durationInFrames={210} {...VIDEO} />
    <Composition id="Story4PapelDeParede" component={StoryProjeto3} durationInFrames={210} {...VIDEO} />
    <Composition id="Story5Pergunta" component={StoryPergunta} durationInFrames={180} {...VIDEO} />
    <Composition id="Story6Fechamento" component={StoryFechamento} durationInFrames={180} {...VIDEO} />
    <Still id="GooglePost" component={GooglePost} width={1200} height={900} />
    <Still id="GooglePostTrio" component={GooglePostTrio} width={1200} height={900} />
    <Still id="GooglePostReview" component={GooglePostReview} width={1200} height={900} />
    <Still id="GooglePostAntesDepois" component={GooglePostAntesDepois} width={1200} height={900} />
    <Composition id="VoxSite" component={VoxSite} durationInFrames={VOX_DUR} {...VIDEO} defaultProps={{ withAudio: false }} />
    <Composition id="VoxSiteV2" component={VoxSiteV2} durationInFrames={DURATION_V2} {...VIDEO} defaultProps={{ withAudio: false }} />
    <Still id="VoxCover" component={VoxCover} width={1080} height={1920} />
  </>
);
