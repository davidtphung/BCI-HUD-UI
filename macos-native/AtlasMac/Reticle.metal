#include <metal_stdlib>
using namespace metal;
struct Vertex { float4 pos [[position]]; float2 uv; };
vertex Vertex quad(uint id [[vertex_id]]) {
    float2 point = float2((id << 1) & 2, id & 2);
    return {float4(point * 2 - 1, 0, 1), float2(point.x, 1-point.y)};
}
struct Frame { float2 cursor, goal, size; float tension, era; };
fragment float4 hud(Vertex in [[stage_in]], constant Frame &s [[buffer(0)]]) {
    float2 offset = (in.uv - s.cursor) * s.size;
    float r = length(offset);
    float target = length((in.uv-s.goal)*s.size);
    float ring = 21.0 + s.tension*3.0*cos(atan2(offset.y,offset.x)*2);
    float3 color = float3(.06,.07,.14)+float3(.16,.09,.42)*exp(-r*.018);
    float2 dots = fmod(in.uv*s.size,20.0)-10.;
    if (length(dots)<1.) color+=.1;
    if (target<8. || abs(target-28.)<1.5) color=float3(.3,.97,.81);
    if (r<5. || abs(r-ring)<1.3) color=float3(.99);
    if (abs(r-30.)<.85) color=float3(.68,.5,.98);
    return float4(color,1.);
}
