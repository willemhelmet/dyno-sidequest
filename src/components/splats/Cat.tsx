import { useMemo } from "react";
import { SplatMesh, dyno } from "@sparkjsdev/spark";

export const CatWithDyno = () => {
  const catSplat = useMemo(() => {
    const animateT = dyno.dynoFloat(0);
    const cat = new SplatMesh({
      url: "/cat.sog",
      objectModifier: dyno.dynoBlock(
        { gsplat: dyno.Gsplat },
        { gsplat: dyno.Gsplat },
        ({ gsplat }) => {
          const animated = new dyno.Dyno({
            inTypes: { gsplat: dyno.Gsplat, t: "float" },
            outTypes: { gsplat: dyno.Gsplat },
            globals: () => [
              dyno.defineGsplat,
              dyno.unindent(`
                vec3 wiggle(vec3 pos, float t) {
                  vec3 newPos = pos;
                  // quadratic falloff curve
                  float amplitude = pos.y * pos.y * 0.05;
                  newPos.x += sin(pos.y + t) * amplitude;
                  return newPos;
                }
                vec3 recolor(vec3 pos, vec3 catColor, float t) {
                  vec3 color = vec3(0.41176, 1.0, 0.96863);
                  float baseFreq = 8.0;
                  float increaseRate = 1.0;
                  float speed = 0.45;
                  float wave = 0.5 * sin((pos.y + t * speed) * (baseFreq)) + 0.5;
                 return mix(catColor, color, pow(wave, 14.0));
                }
              `),
            ],
            statements: ({ inputs, outputs }) =>
              dyno.unindentLines(`
                ${outputs.gsplat} = ${inputs.gsplat};
                ${outputs.gsplat}.center = wiggle(${inputs.gsplat}.center, ${inputs.t});
                ${outputs.gsplat}.rgba.rgb = recolor(${inputs.gsplat}.center, ${inputs.gsplat}.rgba.rgb, ${inputs.t});
              `),
          });
          gsplat = animated.apply({ gsplat, t: animateT }).gsplat;
          return { gsplat };
        },
      ),
      onFrame({ mesh, time }) {
        animateT.value = time;
        mesh.updateVersion();
      },
    });
    return cat;
  }, []);

  return (
    <>
      <group rotation={[Math.PI, 0, 0]}>
        <primitive object={catSplat} />
      </group>
    </>
  );
};
