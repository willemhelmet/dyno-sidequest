import { useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { useControls, button } from "leva";
import { CameraControls } from "@react-three/drei";
import { dyno } from "@sparkjsdev/spark";
import { SparkRenderer } from "./spark/SparkRenderer";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
// whp
import { CatWithDyno } from "./splats/Cat";
import { SplatPlaneWithDyno } from "./splats/SplatPlaneWithDyno";
import { Bookshelf } from "./splats/Bookshelf";

export const Scene = () => {
  const renderer = useThree((state) => state.gl);
  const animateX = useMemo(
    () => dyno.dynoFloat(0) as dyno.DynoFloat<"value">,
    [],
  );
  const animateY = useMemo(
    () => dyno.dynoFloat(0) as dyno.DynoFloat<"value">,
    [],
  );
  const [animationTrigger, setAnimationTrigger] = useState(0);

  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.set(animateX, { value: 0 });
      tl.set(animateY, { value: 0 });
      tl.to(animateX, {
        value: 1,
        duration: 1.5,
        ease: "power1.inOut",
      });
      tl.to(animateY, {
        value: 1,
        duration: 1.5,
        delay: 0.5,
        ease: "power1.inOut",
      });
    },
    { dependencies: [animationTrigger] },
  );

  const { activeSplat } = useControls({
    activeSplat: {
      value: "bookshelf",
      options: {
        Cat: "cat",
        Plane: "plane",
        Bookshelf: "bookshelf",
      },
    },
  });

  useControls(
    {
      "Replay Animation": button(() => setAnimationTrigger((prev) => prev + 1)),
    },
    [activeSplat],
  );

  // Memoize the elements inside the `<SparkRenderer />` `args` prop so that we don't re-create the `<SparkRenderer />` on every render
  const sparkRendererArgs = useMemo(() => {
    return { renderer };
  }, [renderer]);

  return (
    <>
      <CameraControls
        azimuthAngle={Math.PI * 0.125}
        polarAngle={Math.PI * 0.35}
      />
      <SparkRenderer args={[sparkRendererArgs]}>
        {activeSplat === "cat" && <CatWithDyno />}
        {activeSplat === "plane" && <SplatPlaneWithDyno />}
        {activeSplat === "bookshelf" && (
          <Bookshelf animationX={animateX} animationY={animateY} />
        )}
      </SparkRenderer>
      {/* <axesHelper /> */}
    </>
  );
};
