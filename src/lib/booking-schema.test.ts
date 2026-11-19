import { expect, it } from 'vitest';
import { bookingSchema } from './booking-schema';
const request={journey:'Hourly',pickup:'Airport terminal',destination:'',pickupKind:'Address',date:'2099-01-01',time:'12:00',returnDate:'',returnTime:'',hours:2,stops:[],flight:'',vehicle:'Executive Sedan',vehicleModel:'BMW 5 Series',passengers:1,luggage:0,childSeats:0,name:'Test traveller',email:'traveller@example.test',phone:'+61400000000',otherPassenger:false,passengerName:'',passengerPhone:'',payment:'Discuss with team',notes:''};
it('accepts the requested BMW option in the executive category',()=>expect(bookingSchema.safeParse(request).success).toBe(true));
it('rejects an MPV model in the executive category',()=>expect(bookingSchema.safeParse({...request,vehicleModel:'Kia Carnival'}).success).toBe(false));
it('accepts Rolls-Royce as a prestige request',()=>expect(bookingSchema.safeParse({...request,vehicle:'Prestige Saloon',vehicleModel:'Rolls-Royce Ghost'}).success).toBe(true));
it('accepts Range Rover as a luxury SUV request',()=>expect(bookingSchema.safeParse({...request,vehicle:'Luxury SUV',vehicleModel:'Range Rover'}).success).toBe(true));
it('preserves the existing three-passenger executive limit',()=>expect(bookingSchema.safeParse({...request,passengers:4}).success).toBe(false));