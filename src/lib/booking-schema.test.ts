import { expect, it } from 'vitest';
import { bookingSchema } from './booking-schema';
const request={journey:'Hourly',pickup:'Airport terminal',destination:'',pickupKind:'Address',date:'2099-01-01',time:'12:00',returnDate:'',returnTime:'',hours:2,stops:[],flight:'',vehicle:'Executive Sedan',vehicleModel:'BMW 5 Series',passengers:1,luggage:0,childSeats:0,name:'Test traveller',email:'traveller@example.test',phone:'+61400000000',otherPassenger:false,passengerName:'',passengerPhone:'',payment:'Discuss with team',notes:''};
it('accepts the requested BMW option in the executive category',()=>expect(bookingSchema.safeParse(request).success).toBe(true));
it('rejects an MPV model in the executive category',()=>expect(bookingSchema.safeParse({...request,vehicleModel:'Kia Carnival'}).success).toBe(false));
it('accepts Rolls-Royce as a prestige request',()=>expect(bookingSchema.safeParse({...request,vehicle:'Prestige Saloon',vehicleModel:'Rolls-Royce Ghost'}).success).toBe(true));
it('accepts G-Wagon as a luxury SUV reference model',()=>expect(bookingSchema.safeParse({...request,vehicle:'Luxury SUV',vehicleModel:'Mercedes-Benz G-Wagon (G-Class)'}).success).toBe(true));
it('rejects removed Range Rover and BMW X5 reference models',()=>{
  expect(bookingSchema.safeParse({...request,vehicle:'Luxury SUV',vehicleModel:'Range Rover'}).success).toBe(false);
  expect(bookingSchema.safeParse({...request,vehicle:'Luxury SUV',vehicleModel:'BMW X5'}).success).toBe(false);
});
it('preserves the existing three-passenger executive limit',()=>expect(bookingSchema.safeParse({...request,passengers:4}).success).toBe(false));
it('accepts and retains Black as a preferred colour',()=>expect(bookingSchema.parse({...request,preferredColor:'Black'}).preferredColor).toBe('Black'));
it('accepts and retains White as a preferred colour',()=>expect(bookingSchema.parse({...request,preferredColor:'White'}).preferredColor).toBe('White'));
it('retains a custom colour supplied by the customer',()=>expect(bookingSchema.parse({...request,preferredColor:'Custom',customColor:'Silver'}).customColor).toBe('Silver'));
it('requires a colour description when Custom is selected',()=>expect(bookingSchema.safeParse({...request,preferredColor:'Custom',customColor:''}).success).toBe(false));
it('accepts a custom executive model without People Mover seating',()=>{
  const parsed=bookingSchema.parse({...request,vehicleModel:'',customModel:'Mercedes-Benz E-Class',seatingCapacity:''});
  expect(parsed.customModel).toBe('Mercedes-Benz E-Class');
  expect(parsed.seatingCapacity).toBe('');
});
it('requires seating capacity only when a People Mover is selected',()=>{
  expect(bookingSchema.safeParse({...request,vehicle:'People Mover',vehicleModel:'',seatingCapacity:''}).success).toBe(false);
  expect(bookingSchema.safeParse({...request,vehicle:'People Mover',vehicleModel:'',seatingCapacity:'12 Seater'}).success).toBe(true);
});