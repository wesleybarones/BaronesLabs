import { MyComposition, ReelLaryssa, ReelPapelRj } from "./Composition";
import { CarrosselNatal } from "./Carrossel";
import { PresencaComp } from "./Presenca";
import { Presenca2Comp } from "./Presenca2";
import { CapaShowreelComp, ShowreelComp, ShowreelOriginalComp } from "./Showreel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <ReelLaryssa />
      <ReelPapelRj />
      <CarrosselNatal />
      <ShowreelComp />
      <ShowreelOriginalComp />
      <CapaShowreelComp />
      <PresencaComp />
      <Presenca2Comp />
    </>
  );
};
