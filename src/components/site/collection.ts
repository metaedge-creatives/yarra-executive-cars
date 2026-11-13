import ferrariDetail from '@/assets/collection-ferrari-detail.webp';
import vclassDetail from '@/assets/collection-vclass-detail.webp';
import rangeDetail from '@/assets/collection-range-rover-detail.webp';
import bentleyDetail from '@/assets/collection-bentley-detail.webp';
import ghostDetail from '@/assets/collection-ghost-detail.webp';
import bmwDetail from '@/assets/collection-bmw-detail.webp';
import eclassDetail from '@/assets/collection-eclass-detail.webp';
import sclassDetail from '@/assets/collection-sclass-detail.webp';
import sclass from '@/assets/collection-sclass.webp';
import eclass from '@/assets/collection-eclass.webp';
import bmw from '@/assets/collection-bmw.webp';
import ghost from '@/assets/collection-ghost.webp';
import bentley from '@/assets/collection-bentley.webp';
import range from '@/assets/collection-range-rover.webp';
import vclass from '@/assets/collection-vclass.webp';
import ferrari from '@/assets/collection-ferrari.webp';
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
