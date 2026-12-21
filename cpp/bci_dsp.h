#pragma once
#ifdef __cplusplus
extern "C" {
#endif
void dsp_reset(int mains);
double dsp_sample(int channel, double microvolts);
double dsp_rms(int channel);
double spring_velocity(double x,double v,double target,double k,double c,double mass,double dt);
#ifdef __cplusplus
}
#endif
