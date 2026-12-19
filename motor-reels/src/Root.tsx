import { MyComposition } from "./Composition";
import { CarrosselNatal } from "./Carrossel";
import { ShowreelComp } from "./Showreel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <CarrosselNatal />
      <ShowreelComp />
    </>
  );
};
