// Original UGN lighting silhouettes. A glow coefficient is used only for
// luminous cores; the frame and stem keep normal world lighting.
const part=(x,y,z,w,h,d,color,glow=0)=>({x,y,z,w,h,d,color,glow});
const metal=0x344357,brass=0xc19862;
function torch(core,tip,collar){
 return [
  part(0,-.28,0,.10,.44,.10,0x795239),
  part(0,-.43,0,.13,.08,.13,metal),part(0,-.08,0,.15,.10,.15,collar),
  part(0,.005,0,.17,.10,.17,core,.72),part(.022,.085,0,.12,.10,.12,tip,1),
  part(-.025,.14,0,.065,.055,.065,core,.9)
 ];
}
function lantern(core,tip,trim=brass,stellar=false){
 const p=[
  part(0,-.452,0,.36,.095,.36,metal),part(0,-.391,0,.31,.035,.31,trim),
  part(0,-.23,0,.205,.29,.205,core,.9),
  part(0,-.18,0,.11,.34,.11,tip,.85),
  ...[-.145,.145].flatMap(x=>[-.145,.145].map(z=>part(x,-.225,z,.047,.34,.047,metal))),
  part(0,-.045,0,.37,.065,.37,metal),part(0,.005,0,.27,.035,.27,trim),
  ...[-.065,.065].map(x=>part(x,.062,0,.035,.10,.045,metal)),
  part(0,.115,0,.16,.035,.045,metal)
 ];
 if(stellar){
  p.push(...[-.166,.166].map(x=>part(x,-.25,0,.025,.13,.12,trim)),
   ...[-.166,.166].map(z=>part(0,-.25,z,.12,.13,.025,trim)),
   part(0,-.07,0,.12,.035,.12,core,.7));
 }
 return p;
}
export const lampParts={
 'Torch':torch(0xee8734,0xffe2a3,brass),
 'Soul Torch':torch(0x329ccc,0xaaefff,0x627fa6),
 'Redstone Torch':torch(0xe34651,0xffb698,0x654b55),
 'Lantern':lantern(0xffb650,0xffe1a4),
 'Soul Lantern':lantern(0x319ecf,0xc1f4ff,0x80a4bd),
 'Stellar Lantern':lantern(0x63dccc,0xd3fff5,0x9583df,true)
};
