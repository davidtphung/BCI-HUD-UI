#include <initializer_list>
#include "bci_dsp.h"
#include <cassert>
#include <cmath>
int main(){
  for(int hz:{50,60}){
    dsp_reset(hz);
    for(int t=0;t<1600;t++){
      dsp_sample(0,std::sin(t*hz*3.141592653589/100));
      dsp_sample(1,std::sin(t*.1*3.141592653589));
      dsp_sample(2,1);
    }
    assert(dsp_rms(0)<.001 && dsp_rms(1)>.65 && dsp_rms(2)<.001);
    assert(dsp_rms(3)==0 && dsp_sample(-1,1)==0);
  }
  assert(spring_velocity(0,0,100,180,18,1,.005)==90);
}
