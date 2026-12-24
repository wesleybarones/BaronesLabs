import { MyComposition, ReelLaryssa, ReelPapelRj } from "./Composition";
import { CarrosselNatal } from "./Carrossel";
import { PresencaComp } from "./Presenca";
import { Presenca2Comp } from "./Presenca2";
import { Teste3DComp } from "./tres/Teste3D";
import { Reel3DComp } from "./tres/Reel3D";
import { Presenca3Comp } from "./Presenca3";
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
      <Teste3DComp />
      <Reel3DComp />
      <Presenca3Comp />
    </>
  );
};
