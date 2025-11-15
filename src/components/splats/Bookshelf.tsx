import { useMemo } from "react";
import { SplatMesh, dyno } from "@sparkjsdev/spark";

interface BookshelfProps {
  animationX: dyno.DynoFloat<string>;
  animationY: dyno.DynoFloat;
}
export const Bookshelf = ({ animationX, animationY }: BookshelfProps) => {
  const elapsedTime = useMemo(() => dyno.dynoFloat(0), []);
  const bookshelfHeight = useMemo(() => dyno.dynoFloat(2.61), []);

  const bookshelfSplat = useMemo(() => {
    const bookshelf = new SplatMesh({
      url: "Bookshelf.sog",
      objectModifier: dyno.dynoBlock(
        { gsplat: dyno.Gsplat },
        { gsplat: dyno.Gsplat },
        ({ gsplat }) => {
          const myDyno = new dyno.Dyno({
            inTypes: {
              gsplat: dyno.Gsplat,
              animationX: "float",
              animationY: "float",
              elapsedTime: "float",
              height: "float",
            },
            outTypes: { gsplat: dyno.Gsplat },
            globals: () => [
              dyno.defineGsplat,
              dyno.unindent(`
                float getEdgeGlow(float positionY, float edgeCenter, float bandThickness) {
                  float halfThickness = bandThickness / 2.0;
                  // Create a smooth "pulse" or "band" that is 1.0 at the center
                  // of the edge and 0.0 outside of it.
                  float band = smoothstep(edgeCenter - halfThickness, edgeCenter, positionY) -
                              smoothstep(edgeCenter, edgeCenter + halfThickness, positionY);
                  return band;
                }

                vec4 recolor(vec3 pos, vec3 scale, vec4 color, vec3 animation) {
                  vec4 finalColor = vec4(color);

                  float edgeThicknessX = 1.0;
                  float edgeThicknessY = 0.2;

                  float edgeGlowX = getEdgeGlow(-pos.y, animation.x * 2.61, edgeThicknessX);
                  float edgeGlowY = getEdgeGlow(-pos.y, animation.y * 2.61, edgeThicknessY);

                  float fadeOutX = smoothstep(1.0, 0.9, animation.x);
                  float fadeOutY = smoothstep(1.0, 0.9, animation.y);

                  edgeGlowX *= fadeOutX;
                  edgeGlowY *= fadeOutY;

                  vec3 highlightColor1 = vec3(0.0, 1.0, 1.0);
                  vec3 highlightColor2 = vec3(1.0, 1.0, 0.0);
                
                  finalColor.rgb += highlightColor1 * edgeGlowX;
                  finalColor.rgb += highlightColor2 * edgeGlowY;
                  return finalColor;
                }

                vec3 floaterMovement(vec3 pos, float time, vec3 animation) {
                  vec3 floatyPos = vec3(pos.x, pos.y + sin(pos.x * 291.0 + time) * sin(pos.x * 100.0 + time) * 0.1, pos.z);
                  return mix(floatyPos, pos, step(-pos.y, animation.y * 2.61));
                }

                vec2 shockwaveMovement(vec3 pos, vec3 animation) {
                  vec3 shockwavePos = vec3(pos.x, pos.y, pos.z);
                  float shockwaveFactor = getEdgeGlow(-pos.y, animation.y * 2.61, 0.3);
                  vec2 radialDir = normalize(pos.xz);
                  float radialStrength = 0.05;
                  return shockwavePos.xz + (radialDir * radialStrength * shockwaveFactor);
                }

                vec3 getCombinedScale(vec3 pos, vec3 scale, vec3 animation) {
                    // --- 1. Logic from shockwaveScale (Additive) ---
                    // Calculate the shockwave factor
                    float fadeOut = smoothstep(1.0, 0.9, animation.y);
                    float shockwaveFactor = getEdgeGlow(-pos.y, animation.y * 2.61, 0.3) * fadeOut;
                    float radialStrength = 0.005;
                    
                    // Apply the additive scale adjustment
                    vec3 adjustedScale = scale + (radialStrength * shockwaveFactor);
                    
                    // --- 2. Logic from floaterScale (Multiplicative) ---
                    // Calculate the two multiplicative factors
                    float floaterFactor1 = mix(0.3, 1.0, step(-pos.y, animation.y * 2.61));
                    float floaterFactor2 = (1.0 - step(mod(animation.x * 2.61, 2.611), -pos.y));
                    
                    // Apply the multiplicative factors to the already-adjusted scale
                    vec3 finalScale = adjustedScale * floaterFactor1 * floaterFactor2;

                    return finalScale;
                }
              `),
            ],
            statements: ({ inputs, outputs }) =>
              dyno.unindentLines(`
                vec3 animation = vec3(${inputs.animationX}, ${inputs.animationY}, 0.0);
                ${outputs.gsplat} = ${inputs.gsplat};
                ${outputs.gsplat}.rgba = recolor(${inputs.gsplat}.center, ${inputs.gsplat}.scales, ${inputs.gsplat}.rgba, animation);
                ${outputs.gsplat}.center = floaterMovement(${inputs.gsplat}.center, ${inputs.elapsedTime}, animation);
                ${outputs.gsplat}.center.xz = shockwaveMovement(${inputs.gsplat}.center, animation);
                ${outputs.gsplat}.scales = getCombinedScale(${inputs.gsplat}.center, ${inputs.gsplat}.scales, animation);
              `),
          });
          gsplat = myDyno.apply({
            gsplat,
            animationX: animationX,
            animationY: animationY,
            elapsedTime: elapsedTime,
            height: bookshelfHeight,
          }).gsplat;
          return { gsplat };
        },
      ),
      onFrame({ mesh, time }) {
        elapsedTime.value = time;
        mesh.updateVersion();
        // console.log(animationTime.value);
      },
    });

    return bookshelf;
  }, [animationX, animationY, elapsedTime, bookshelfHeight]);
  return (
    <>
      <group rotation={[Math.PI, 0, 0]} position={[0, 0, 0]}>
        <primitive object={bookshelfSplat} />
      </group>
    </>
  );
};
