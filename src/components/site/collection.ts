import bmw5 from "@/assets/fleet-bmw5-grounded-yarra.webp";
import gls from "@/assets/fleet-gls-grounded-yarra.webp";
import x7 from "@/assets/fleet-x7-grounded-yarra.webp";
import sprinter from "@/assets/fleet-sprinter-grounded-yarra.webp";
import sclass from '@/assets/fleet-sclass-grounded-yarra.webp';
import eclass from '@/assets/fleet-eclass-grounded-yarra.webp';
import bmw from '@/assets/fleet-bmw-grounded-yarra.webp';
import ghost from '@/assets/fleet-ghost-grounded-yarra.webp';
import bentley from '@/assets/fleet-bentley-grounded-yarra.webp';
import range from '@/assets/fleet-range-rover-grounded-yarra.webp';
import vclass from '@/assets/fleet-vclass-grounded-yarra.webp';
import ferrari from '@/assets/fleet-ferrari-grounded-yarra.webp';
export const collection = [
 {brand:'Mercedes-Benz',model:'S-Class',type:'Sedan',image:sclass,alternate:sclass,note:'Flagship executive comfort'},
 {brand:'Mercedes-Benz',model:'E-Class',type:'Sedan',image:eclass,alternate:eclass,note:'Everyday business refinement'},
 {brand:'BMW',model:'7 Series',type:'Sedan',image:bmw,alternate:bmw,note:'A contemporary executive arrival'},
 {brand:'Rolls-Royce',model:'Ghost',type:'Prestige',image:ghost,alternate:ghost,note:'Quiet, considered luxury'},
 {brand:'Bentley',model:'Flying Spur',type:'Prestige',image:bentley,alternate:bentley,note:'Grand touring elegance'},
 {brand:'Range Rover',model:'Range Rover',type:'SUV',image:range,alternate:range,note:'Space and commanding presence'},
 {brand:'Mercedes-Benz',model:'V-Class',type:'People mover',image:vclass,alternate:vclass,note:'Together, in exceptional comfort'},
 {brand:'Ferrari',model:'F8 Tributo',type:'Sports',image:ferrari,alternate:ferrari,note:'Specialist sports-car reference, not a chauffeur sedan'},
 {brand:'BMW',model:'5 Series',type:'Sedan',image:bmw5,alternate:bmw5,note:'Executive chauffeur travel for your business day'},
 {brand:'Mercedes-Benz',model:'GLS',type:'SUV',image:gls,alternate:gls,note:'Spacious chauffeur comfort and a refined arrival'},
 {brand:'BMW',model:'X7',type:'SUV',image:x7,alternate:x7,note:'Luxury SUV chauffeur travel for guests and families'},
 {brand:'Mercedes-Benz',model:'Sprinter',type:'People mover',image:sprinter,alternate:sprinter,note:'Group chauffeur travel, seating confirmed by our team'},
] as const;