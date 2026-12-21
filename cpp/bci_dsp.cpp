#include "bci_dsp.h"
// Transposed direct form II. Coefficients are prewarped for Fs = 200 Hz.
struct Stage {
    double z1,z2;
    double run(double x,double b0,double b1,double b2,double a1,double a2) {
        const double y=b0*x+z1;
        z1=b1*x-a1*y+z2;
        z2=b2*x-a2*y;
        return y;
    }
};
struct Channel { Stage notch,band; double squares[20],sum; unsigned index; };
static Channel channels[4];
static int frequency=60;
void dsp_reset(int mains){
    frequency=mains;
    for(auto &channel:channels) channel={};
}
double dsp_sample(int i,double x){
    if(i<0||i>=4||!__builtin_isfinite(x))return 0;
    Channel &s=channels[i];
    // Q=20 line rejection, then a 1–45 Hz second-order Butterworth bandpass.
    const double a=frequency==50?.9756097560975611:.9767757758358028;
    const double b=frequency==50?0:.6036806288540737;
    const double n=s.notch.run(x,a,b,a,b,2*a-1);
    const double y=s.band.run(n,.4527360844103589,0,-.4527360844103589,-1.0655461796197905,.09452783117928205);
    s.sum+=y*y-s.squares[s.index]; s.squares[s.index]=y*y;
    s.index=(s.index+1)%20;
    return y;
}
double dsp_rms(int i){
    return i>=0&&i<4&&channels[i].sum>0 ? __builtin_sqrt(channels[i].sum/20) : 0;
}
double spring_velocity(double x,double v,double target,double k,double c,double mass,double dt){
    return v+(k*(target-x)-c*v)*dt/mass;
}
