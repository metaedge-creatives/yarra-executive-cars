import ferrariDetail from '@/assets/collection-ferrari-rear-branded.webp';
import vclassDetail from '@/assets/collection-vclass-rear-branded.webp';
import rangeDetail from '@/assets/collection-range-rover-rear-branded.webp';
import bentleyDetail from '@/assets/collection-bentley-rear-branded.webp';
import ghostDetail from '@/assets/collection-ghost-rear-branded.webp';
import bmwDetail from '@/assets/collection-bmw-rear-branded.webp';
import eclassDetail from '@/assets/collection-eclass-rear-branded.webp';
import sclassDetail from '@/assets/collection-sclass-rear-branded.webp';
import sclass from '@/assets/collection-sclass-branded.webp';
import eclass from '@/assets/collection-eclass-branded.webp';
import bmw from '@/assets/collection-bmw-branded.webp';
import ghost from '@/assets/collection-ghost-branded.webp';
import bentley from '@/assets/collection-bentley-branded.webp';
import range from '@/assets/collection-range-rover-branded.webp';
import vclass from '@/assets/collection-vclass-branded.webp';
import ferrari from '@/assets/collection-ferrari-branded.webp';
export const collection = [
 {brand:'Mercedes-Benz',model:'S-Class',type:'Sedan',image:sclass,alternate:sclassDetail,note:'Flagship executive comfort'},
 {brand:'Mercedes-Benz',model:'E-Class',type:'Sedan',image:eclass,alternate:eclassDetail,note:'Everyday business refinement'},
 {brand:'BMW',model:'7 Series',type:'Sedan',image:bmw,alternate:bmwDetail,note:'A contemporary executive arrival'},
 {brand:'Rolls-Royce',model:'Ghost',type:'Prestige',image:ghost,alternate:ghostDetail,note:'Quiet, considered luxury'},
 {brand:'Bentley',model:'Flying Spur',type:'Prestige',image:bentley,alternate:bentleyDetail,note:'Grand touring elegance'},
 {brand:'Range Rover',model:'Range Rover',type:'SUV',image:range,alternate:rangeDetail,note:'Space and commanding presence'},
 {brand:'Mercedes-Benz',model:'V-Class',type:'People mover',image:vclass,alternate:vclassDetail,note:'Together, in exceptional comfort'},
 {brand:'Ferrari',model:'F8 Tributo',type:'Sports',image:ferrari,alternate:ferrariDetail,note:'Specialist sports-car reference, not a chauffeur sedan'},
] as const;
