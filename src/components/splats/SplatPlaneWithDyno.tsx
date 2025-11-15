import { useMemo } from "react";
import { SplatMesh, type PackedSplats, dyno } from "@sparkjsdev/spark";
import * as THREE from "three";

export const SplatPlaneWithDyno = () => {
  const planeMesh = useMemo(() => {
    const animateT = dyno.dynoFloat(0);

    const plane = new SplatMesh({
      constructSplats: (splats: PackedSplats) => {
        const NUM_SPLATS = 10_000;
        const center = new THREE.Vector3();
        const scales = new THREE.Vector3().setScalar(0.008);
        const quaternion = new THREE.Quaternion();
        const opacity = 1;
        const color = new THREE.Color(1, 1, 1);
        for (let i = 0; i < NUM_SPLATS; i++) {
          // Distribute stars on a 50x50x50 cube
          center
            .set(Math.random() - 0.5, 0, Math.random() - 0.5)
            .multiplyScalar(1);
          splats.pushSplat(center, scales, quaternion, opacity, color);
        }
      },
      objectModifier: dyno.dynoBlock(
        { gsplat: dyno.Gsplat }, // input
        { gsplat: dyno.Gsplat }, // output
        ({ gsplat }) => {
          const animated = new dyno.Dyno({
            inTypes: { gsplat: dyno.Gsplat, t: "float" },
            outTypes: { gsplat: dyno.Gsplat },
            globals: () => [
              dyno.defineGsplat,
              dyno.unindent(`
                vec3 sinWave(vec3 pos, float t) {
                  vec3 newPos = pos;
                  newPos.y += sin(pos.x * 10.0 + t) * 0.1;
                  return newPos;
                }
                vec4 recolor(vec3 pos, float t) {
                  vec4 color = vec4(
                    pos.x + 0.5,
                    pos.z + 0.5,
                    sin(t) * 0.5 + 0.5,
                    1.0
                  );
                  return color;
                }
              `),
            ],
            statements: ({ inputs, outputs }) =>
              dyno.unindentLines(`
                ${outputs.gsplat} = ${inputs.gsplat};
                ${outputs.gsplat}.center = sinWave(${inputs.gsplat}.center, ${inputs.t});
                ${outputs.gsplat}.rgba = recolor(${inputs.gsplat}.center, ${inputs.t});
              `),
          });
          gsplat = animated.apply({ gsplat, t: animateT }).gsplat;
          return { gsplat };
        },
      ),
      onFrame: ({ mesh, time }) => {
        animateT.value = time;
        mesh.updateVersion();
      },
    });
    return plane;
  }, []);

  return <primitive object={planeMesh} />;
};
