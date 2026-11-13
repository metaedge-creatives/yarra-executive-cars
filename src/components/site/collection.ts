import sclass from '@/assets/collection-sclass.png';
import eclass from '@/assets/collection-eclass.png';
import bmw from '@/assets/collection-bmw.png';
import ghost from '@/assets/collection-ghost.png';
import bentley from '@/assets/collection-bentley.png';
import range from '@/assets/collection-range-rover.png';
import vclass from '@/assets/collection-vclass.png';
import ferrari from '@/assets/collection-ferrari.png';
export const collection = [
 {brand:'Mercedes-Benz',model:'S-Class',type:'Sedan',image:sclass,note:'Flagship executive comfort'},
 {brand:'Mercedes-Benz',model:'E-Class',type:'Sedan',image:eclass,note:'Everyday business refinement'},
 {brand:'BMW',model:'7 Series',type:'Sedan',image:bmw,note:'A contemporary executive arrival'},
 {brand:'Rolls-Royce',model:'Ghost',type:'Prestige',image:ghost,note:'Quiet, considered luxury'},
 {brand:'Bentley',model:'Flying Spur',type:'Prestige',image:bentley,note:'Grand touring elegance'},
 {brand:'Range Rover',model:'Range Rover',type:'SUV',image:range,note:'Space and commanding presence'},
 {brand:'Mercedes-Benz',model:'V-Class',type:'People mover',image:vclass,note:'Together, in exceptional comfort'},
 {brand:'Ferrari',model:'F8 Tributo',type:'Sports',image:ferrari,note:'Specialist sports-car reference, not a chauffeur sedan'},
] as const;
