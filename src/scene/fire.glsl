varying vec2 v;
uniform vec2 center,screen;
uniform float clockTime,wipe,back;

float bell(float x){return exp(-x*x);}
float plume(vec2 p,float t){
  float lift=max(0.,p.y);
  float curl=sin(lift*33.-t*8.)*.35+sin(lift*56.-t*11.)*.18;
  float drift=turbulence(p*vec2(14.,8.)-vec2(0.,t*2.7))-.5;
  p.x+=(drift+curl)*lift*.39;
  float f=turbulence(p*vec2(63.,20.)-vec2(t*.4,t*4.));
  float w=.009+.19*lift;
  return bell(p.x/w)*smoothstep(.02,.14,lift)*(1.-smoothstep(.18,.42,lift))*smoothstep(.28,.68,f);
}

void main(){
 float t=clockTime;
 if(t<.78 && back==0.)discard;
 float unit=min(screen.x,screen.y);
 vec2 q=(v-center)*screen/unit;
 float d=length(q);
 if(back>0.){
   #ifdef CUTOUT
    discard;
   #endif
   if(d>.45)discard;
   float s=plume(q,t)*.57*sin(back*3.14159);
   gl_FragColor=vec4(vec3(.36,.33,.31)*s,s);
   return;
 }
 // Accelerating combustion front. Keep the two passes on exactly the same boundary.
 float radius=wipe*(length(max(center,1.-center)*screen)/unit+.45);
 if(d>radius+.44)discard;
 if(wipe>0. && d<radius-.4){
   #ifdef CUTOUT
    gl_FragColor=vec4(1.);return;
   #else
    discard;
   #endif
 }
 float progress=smoothstep(.0,.16,wipe);
 vec2 flow=q*vec2(9.,5.)-vec2(.38*t,4.6*t);
 float roll=turbulence(flow);
 vec2 warp=vec2(roll,noise(flow*.8+3.7))-.5;
 float fold=turbulence(flow*2.3+warp*3.);
 // Lift the flame front above the match before the lower edge catches.
 float lift=.14*(1.-smoothstep(.12,.78,wipe));
 float edge=d-radius+progress*((roll-.5)*.32+(fold-.5)*.21-(.047+lift)*q.y);
 float hole=progress*(1.-smoothstep(-.048,-.019,edge));
 #ifdef CUTOUT
   gl_FragColor=vec4(0.,0.,0.,hole);return;
 #endif

 float catchFire=smoothstep(.79,.91,t);
 float flash=bell((t-.91)*20.);
 float power=catchFire*(1.+.37*flash+.05*sin(67.*t)+.08*sin(28.*t));
 float y=q.y+.007;
 float height=.215*power;
 float u=clamp(y/max(.001,height),0.,1.25);
 // Advect fine detail up a slower, bending plume anchored to the head.
 vec2 gas=q*vec2(26.,13.)-vec2(0.,t*8.);
 float eddy=turbulence(gas+warp*1.4)-.5;
 float x=q.x+u*(.012*sin(27.*y-12.*t)+.012*sin(44.*y-7.*t)+.045*eddy);
 float flick=turbulence(gas*2.4+eddy*2.+vec2(0.,-t*4.));
 float width=(.021+.027*sin(3.14*sqrt(min(1.,u))))*(1.-u*.88)*power;
 float sdf=width-abs(x)+(.008+u*.033)*(flick-.51);
 float fuel=smoothstep(-.006,.005,sdf)*smoothstep(-.018,.017,y)*(1.-smoothstep(.78,1.1,u+eddy*.35));
 float core=smoothstep(.0,.026,sdf+.01*eddy)*(1.-smoothstep(.18,.79,u));
 float base=bell((y-.009)*63.)*bell(x*36.);
 vec3 hot=mix(vec3(1.,.29,.025),vec3(1.,.78,.18),smoothstep(-.006,.014,sdf));
 hot=mix(hot,vec3(1.,.992,.845),core);
 hot=mix(hot,vec3(.54,.76,1.),base*.79);
 float ember=bell(d*41.)*catchFire;
 float alpha=max(ember,fuel*catchFire);
 float glow=bell(length(q*vec2(8.,6.)-vec2(0.,.38)))*power;
 vec3 light=vec3(1.,.37,.055)*(.35*glow+.57*bell(d*17.)*power+flash*.52*bell(d*5.));
 float smoke=d<.43 ? plume(q,t)*.22*catchFire : 0.;
 vec3 rgb=hot*alpha+light+vec3(.37,.33,.31)*smoke*(1.-alpha);
 alpha+=smoke*(1.-alpha);

 // Smoke, incandescent paper fibres and a thin hot edge instead of a solid ring.
 float tongues=progress*smoothstep(.22,.72,fold+warp.y*.19);
 float front=bell((edge+.012)*32.)*progress;
 float heat=front+bell((edge-.027)*17.)*tongues;
 float charred=progress*bell((edge-.015)*15.)*(.75+.22*roll);
 float veil=progress*bell((edge-.09)*9.)*roll*.62;
 vec3 fire=mix(vec3(.93,.11,.008),vec3(1.,.54,.045),smoothstep(.18,.85,heat));
 fire=mix(fire,vec3(1.,.96,.63),smoothstep(.85,1.46,heat));
 float flame=smoothstep(.16,.95,heat);
 float soot=max(charred,veil);
 rgb=mix(rgb,vec3(.105,.049,.027)*soot,progress);
 rgb=mix(rgb,fire,flame)+vec3(1.,.27,.016)*(.28*progress*bell(edge*10.)+.12*front);
 alpha=mix(alpha,soot,progress);
 alpha=mix(alpha,1.,flame);
 gl_FragColor=vec4(rgb,alpha)*(1.-hole);
}
