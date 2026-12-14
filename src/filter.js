// Cubic reconstruction with nine bilinear samples. Applied only on magnification.
// The kernel is separable, with Catmull-Rom tangents. Keep source texels untouched.
export function cubicSampling(shader){
  // Preserve straight rays at silhouettes where neighboring depths vary sharply.
  const vary='varying vec3 sourceRay;\n'
  shader.vertexShader=vary+shader.vertexShader.replace('#include <uv_vertex>',
    '#include <uv_vertex>\n sourceRay = vec3(uv, 1.0) * -position.z;')
  shader.fragmentShader=vary+shader.fragmentShader.replace('#include <map_fragment>', `
    vec2 projectedUv = sourceRay.xy / sourceRay.z;
    vec2 dims = vec2(textureSize(map, 0));
    vec2 uvPixel = projectedUv * dims;
    vec2 footprint = fwidth(uvPixel);
    vec4 light = texture2D(map,projectedUv);
    if(max(footprint.x,footprint.y)<1.0) {
      vec2 p = floor(uvPixel - 0.5) + 0.5;
      vec2 t = uvPixel - p;
      vec2 w0 = -0.5*t*(1.0-t)*(1.0-t);
      vec2 w1 = 1.0 + t*t*(1.5*t-2.5);
      vec2 w2 = t*(0.5+t*(2.0-1.5*t));
      vec2 w3 = -0.5*t*t*(1.0-t);
      vec2 w12 = w1+w2;
      vec2 a = (p-1.0)/dims;
      vec2 b = (p+w2/w12)/dims;
      vec2 c = (p+2.0)/dims;
      vec4 cubic =
        textureLod(map,a,0.0)*w0.x*w0.y+
        textureLod(map,vec2(b.x,a.y),0.0)*w12.x*w0.y+
        textureLod(map,vec2(c.x,a.y),0.0)*w3.x*w0.y+
        textureLod(map,vec2(a.x,b.y),0.0)*w0.x*w12.y+
        textureLod(map,b,0.0)*w12.x*w12.y+
        textureLod(map,vec2(c.x,b.y),0.0)*w3.x*w12.y+
        textureLod(map,vec2(a.x,c.y),0.0)*w0.x*w3.y+
        textureLod(map,vec2(b.x,c.y),0.0)*w12.x*w3.y+
        textureLod(map,c,0.0)*w3.x*w3.y;
      light = mix(light,clamp(cubic,light*0.55,light*1.45),1.0-smoothstep(0.7,1.0,max(footprint.x,footprint.y)));
    }
    diffuseColor *= light;
  `)
}
