// lib
import { useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { useControls, button } from "leva";
import { CameraControls } from "@react-three/drei";
import { dyno } from "@sparkjsdev/spark";
import { SparkRenderer } from "./spark/SparkRenderer";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import * as THREE from "three";
// whp
import { CatWithDyno } from "./splats/Cat";
import { SplatPlaneWithDyno } from "./splats/SplatPlaneWithDyno";
import { Bookshelf } from "./splats/Bookshelf";

export const Scene = () => {
  const renderer = useThree((state) => state.gl);
  const animateT: dyno.DynoVec3<THREE.Vector3> = useMemo(
    () => dyno.dynoVec3(new THREE.Vector3(0, 0, 0)),
    [],
  );
  const [animationTrigger, setAnimationTrigger] = useState(0);

  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.set(animateT.value, { x: 0, y: 0 });
      tl.to(animateT.value, {
        x: 1,
        duration: 1.5,
        ease: "power1.inOut",
      });
      tl.to(animateT.value, {
        y: 1,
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
        {activeSplat === "bookshelf" && <Bookshelf animationTime={animateT} />}
      </SparkRenderer>
      {/* <axesHelper /> */}
    </>
  );
};
